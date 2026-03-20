import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error.js";
import { verifyAccessToken } from "../security/jwt.js";
import { authCookieNames } from "../security/cookies.js";

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[authCookieNames.accessCookieName] as string | undefined;
  if (!token) {
    throw new AppError("Authentication required", 401, "UNAUTHORIZED");
  }

  try {
    req.auth = verifyAccessToken(token);
    next();
  } catch {
    throw new AppError("Invalid or expired session", 401, "UNAUTHORIZED");
  }
}
