import type { Response } from "express";
import { env } from "../config/env.js";

const accessCookieName = "access_token";
const refreshCookieName = "refresh_token";
const csrfCookieName = "csrf_token";

function buildCookieBase(maxAgeMs: number) {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.COOKIE_SAME_SITE,
    domain: env.cookieDomain,
    path: "/",
    maxAge: maxAgeMs
  } as const;
}

export function setAccessCookie(res: Response, token: string, maxAgeMs: number) {
  res.cookie(accessCookieName, token, buildCookieBase(maxAgeMs));
}

export function setRefreshCookie(res: Response, token: string, maxAgeMs: number) {
  res.cookie(refreshCookieName, token, buildCookieBase(maxAgeMs));
}

export function clearAuthCookies(res: Response) {
  const opts = {
    secure: env.cookieSecure,
    sameSite: env.COOKIE_SAME_SITE,
    domain: env.cookieDomain,
    path: "/"
  } as const;
  res.clearCookie(accessCookieName, opts);
  res.clearCookie(refreshCookieName, opts);
  res.clearCookie(csrfCookieName, {
    secure: env.cookieSecure,
    sameSite: env.COOKIE_SAME_SITE,
    domain: env.cookieDomain,
    path: "/",
    httpOnly: false
  });
}

export function setCsrfCookie(res: Response, token: string) {
  res.cookie(csrfCookieName, token, {
    httpOnly: false,
    secure: env.cookieSecure,
    sameSite: env.COOKIE_SAME_SITE,
    domain: env.cookieDomain,
    path: "/"
  });
}

export const authCookieNames = {
  accessCookieName,
  refreshCookieName,
  csrfCookieName
};
