import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const CSRF_HEADER = "x-csrf-token";
const CSRF_COOKIE = "csrf_token";
const CSRF_SKIP_PREFIXES = [
  "/api/v1/auth/login",
  "/api/v1/auth/signup",
  "/api/v1/auth/verify-email",
  "/api/v1/auth/forgot-password",
  "/api/v1/auth/reset-password",
  "/api/v1/auth/csrf"
];

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

export function csrfProtection(req: Request, _res: Response, next: NextFunction) {
  if (!req.path.startsWith("/api/")) {
    return next();
  }

  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  if (CSRF_SKIP_PREFIXES.some((prefix) => req.path.startsWith(prefix))) {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE] as string | undefined;
  const headerToken = req.get(CSRF_HEADER);

  if (!cookieToken || !headerToken || !safeEqual(cookieToken, headerToken)) {
    throw new AppError("Invalid CSRF token", 403, "CSRF_TOKEN_INVALID");
  }

  return next();
}
