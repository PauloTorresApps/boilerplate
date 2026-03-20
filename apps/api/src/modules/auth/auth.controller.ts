import type { Request, Response } from "express";
import { authCookieNames, setCsrfCookie } from "../../core/security/cookies.js";
import { authService } from "./auth.service.js";
import { randomToken } from "../../core/security/token.js";
import { auditService } from "../audit/audit.service.js";

export const authController = {
  async signup(req: Request, res: Response) {
    const signupResult = await authService.signup(req.body);
    await auditService.log({
      actorId: signupResult.userId,
      action: "AUTH_SIGNUP",
      resource: "user",
      metadata: { email: signupResult.email },
      ipAddress: req.ip,
      userAgent: req.get("user-agent")
    });
    res.status(201).json({ message: "Signup created. Check your email to activate account." });
  },

  async verifyEmail(req: Request, res: Response) {
    const verificationResult = await authService.verifyEmail(req.body);
    await auditService.log({
      actorId: verificationResult.userId,
      action: "AUTH_VERIFY_EMAIL",
      resource: "user",
      ipAddress: req.ip,
      userAgent: req.get("user-agent")
    });
    res.status(200).json({ message: "Account verified" });
  },

  async login(req: Request, res: Response) {
    const user = await authService.login(req.body, res, req.ip, req.get("user-agent"));
    await auditService.log({
      actorId: user.id,
      action: "AUTH_LOGIN",
      resource: "session",
      metadata: { roles: user.roles },
      ipAddress: req.ip,
      userAgent: req.get("user-agent")
    });
    setCsrfCookie(res, randomToken(24));
    res.status(200).json({ user });
  },

  async refresh(req: Request, res: Response) {
    const refreshResult = await authService.refresh(req.cookies?.[authCookieNames.refreshCookieName], res, req.ip, req.get("user-agent"));
    await auditService.log({
      actorId: refreshResult.userId,
      action: "AUTH_REFRESH",
      resource: "session",
      ipAddress: req.ip,
      userAgent: req.get("user-agent")
    });
    setCsrfCookie(res, randomToken(24));
    res.status(200).json({ message: "Session refreshed" });
  },

  async logout(req: Request, res: Response) {
    const logoutResult = await authService.logout(req.cookies?.[authCookieNames.refreshCookieName], res);
    await auditService.log({
      actorId: logoutResult.userId,
      action: "AUTH_LOGOUT",
      resource: "session",
      ipAddress: req.ip,
      userAgent: req.get("user-agent")
    });
    res.status(200).json({ message: "Session closed" });
  },

  async csrf(_req: Request, res: Response) {
    const token = randomToken(24);
    setCsrfCookie(res, token);
    res.status(200).json({ csrfToken: token });
  },

  async forgotPassword(req: Request, res: Response) {
    const forgotPasswordResult = await authService.forgotPassword(req.body);
    await auditService.log({
      actorId: forgotPasswordResult.userId,
      action: "AUTH_FORGOT_PASSWORD",
      resource: "user",
      metadata: { dispatched: forgotPasswordResult.dispatched },
      ipAddress: req.ip,
      userAgent: req.get("user-agent")
    });
    res.status(200).json({ message: "If account exists, reset instructions were sent." });
  },

  async resetPassword(req: Request, res: Response) {
    const resetPasswordResult = await authService.resetPassword(req.body);
    await auditService.log({
      actorId: resetPasswordResult.userId,
      action: "AUTH_RESET_PASSWORD",
      resource: "user",
      ipAddress: req.ip,
      userAgent: req.get("user-agent")
    });
    res.status(200).json({ message: "Password updated" });
  }
};
