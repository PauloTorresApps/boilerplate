import type { Response } from "express";
import { prisma } from "../../infrastructure/prisma/client.js";
import { env } from "../../core/config/env.js";
import { AppError } from "../../core/errors/app-error.js";
import { addDuration } from "../../core/security/datetime.js";
import { sha256 } from "../../core/security/hash.js";
import { signAccessToken } from "../../core/security/jwt.js";
import { hashPassword, verifyPassword } from "../../core/security/password.js";
import { randomId, randomToken } from "../../core/security/token.js";
import { clearAuthCookies, setAccessCookie, setRefreshCookie } from "../../core/security/cookies.js";
import { sendMail } from "../../infrastructure/mail/mail.service.js";
import { authRepository } from "./auth.repository.js";
import type { ForgotPasswordInput, LoginInput, ResetPasswordInput, SignupInput, VerifyEmailInput } from "./auth.schemas.js";

const accessMaxAgeMs = 15 * 60 * 1000;
const refreshMaxAgeMs = 7 * 24 * 60 * 60 * 1000;

function buildAppUrl(path: string): string {
  return `${env.APP_ORIGIN}${path}`;
}

async function issueSession(userId: string, ip?: string, userAgent?: string) {
  const user = await authRepository.findUserById(userId);
  if (!user) {
    throw new AppError("User not found", 404, "NOT_FOUND");
  }

  const roles = user.userRoles.map((item) => item.role.name);
  const accessToken = signAccessToken({ sub: user.id, email: user.email, roles });
  const rawRefreshToken = randomToken(48);
  const familyId = randomId();

  const refreshToken = await authRepository.createRefreshToken({
    user: { connect: { id: user.id } },
    tokenHash: sha256(rawRefreshToken),
    familyId,
    expiresAt: addDuration(env.JWT_REFRESH_TTL),
    createdByIp: ip,
    createdUserAgent: userAgent
  });

  return { accessToken, refreshTokenRaw: rawRefreshToken, refreshTokenId: refreshToken.id };
}

export const authService = {
  async signup(input: SignupInput) {
    const existing = await authRepository.findUserByEmail(input.email);
    if (existing && existing.status === "ACTIVE") {
      throw new AppError("Email already registered", 409, "EMAIL_IN_USE");
    }

    const role = await authRepository.findRoleByName("USER");
    if (!role) {
      throw new AppError("Role USER not found. Run seeds first.", 500, "ROLE_NOT_FOUND");
    }

    const passwordHash = await hashPassword(input.password);

    const user =
      existing && existing.status !== "ACTIVE"
        ? await prisma.user.update({ where: { id: existing.id }, data: { passwordHash, status: "PENDING_VERIFICATION" } })
        : await authRepository.createUser({
            email: input.email,
            passwordHash,
            profile: { create: {} },
            userRoles: { create: [{ roleId: role.id }] }
          });

    const verificationRaw = randomToken(32);
    await authRepository.createEmailVerificationToken({
      user: { connect: { id: user.id } },
      tokenHash: sha256(verificationRaw),
      expiresAt: addDuration("24h")
    });

    await sendMail({
      to: input.email,
      subject: "Ative sua conta",
      text: `Use este link para ativar sua conta: ${buildAppUrl(`/verify-email?token=${verificationRaw}`)}`
    });

    return { userId: user.id, email: user.email };
  },

  async verifyEmail(input: VerifyEmailInput) {
    const token = await authRepository.findEmailVerificationToken(sha256(input.token));
    if (!token || token.usedAt || token.expiresAt < new Date()) {
      throw new AppError("Invalid verification token", 400, "INVALID_TOKEN");
    }

    await prisma.$transaction([
      prisma.emailVerificationToken.update({ where: { id: token.id }, data: { usedAt: new Date() } }),
      prisma.user.update({ where: { id: token.userId }, data: { status: "ACTIVE" } })
    ]);

    return { userId: token.userId };
  },

  async login(input: LoginInput, res: Response, ip?: string, userAgent?: string) {
    const user = await authRepository.findUserByEmail(input.email);
    if (!user) {
      throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
    }

    const validPassword = await verifyPassword(user.passwordHash, input.password);
    if (!validPassword) {
      throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
    }

    if (user.status !== "ACTIVE") {
      throw new AppError("Account not active", 403, "ACCOUNT_NOT_ACTIVE");
    }

    const session = await issueSession(user.id, ip, userAgent);
    setAccessCookie(res, session.accessToken, accessMaxAgeMs);
    setRefreshCookie(res, session.refreshTokenRaw, refreshMaxAgeMs);
    await authRepository.updateLastLogin(user.id);

    return {
      id: user.id,
      email: user.email,
      roles: user.userRoles.map((item) => item.role.name)
    };
  },

  async refresh(rawRefreshToken: string | undefined, res: Response, ip?: string, userAgent?: string) {
    if (!rawRefreshToken) {
      throw new AppError("Refresh token missing", 401, "UNAUTHORIZED");
    }

    const tokenHash = sha256(rawRefreshToken);
    const token = await authRepository.findRefreshToken(tokenHash);
    if (!token) {
      clearAuthCookies(res);
      throw new AppError("Invalid refresh token", 401, "UNAUTHORIZED");
    }

    if (token.revokedAt) {
      await authRepository.revokeRefreshFamily(token.familyId);
      clearAuthCookies(res);
      throw new AppError("Token reuse detected", 401, "TOKEN_REUSE_DETECTED");
    }

    if (token.expiresAt < new Date()) {
      await authRepository.revokeRefreshToken(token.id);
      clearAuthCookies(res);
      throw new AppError("Refresh token expired", 401, "UNAUTHORIZED");
    }

    const user = await authRepository.findUserById(token.userId);
    if (!user || user.status !== "ACTIVE") {
      clearAuthCookies(res);
      throw new AppError("User not available", 401, "UNAUTHORIZED");
    }

    const roles = user.userRoles.map((item) => item.role.name);
    const accessToken = signAccessToken({ sub: user.id, email: user.email, roles });
    const nextRawRefresh = randomToken(48);
    const nextToken = await authRepository.createRefreshToken({
      user: { connect: { id: user.id } },
      tokenHash: sha256(nextRawRefresh),
      familyId: token.familyId,
      expiresAt: addDuration(env.JWT_REFRESH_TTL),
      createdByIp: ip,
      createdUserAgent: userAgent
    });

    await authRepository.revokeRefreshToken(token.id, nextToken.id);

    setAccessCookie(res, accessToken, accessMaxAgeMs);
    setRefreshCookie(res, nextRawRefresh, refreshMaxAgeMs);

    return { userId: user.id };
  },

  async logout(rawRefreshToken: string | undefined, res: Response) {
    let userId: string | undefined;
    if (rawRefreshToken) {
      const token = await authRepository.findRefreshToken(sha256(rawRefreshToken));
      if (token && !token.revokedAt) {
        await authRepository.revokeRefreshToken(token.id);
        userId = token.userId;
      }
    }
    clearAuthCookies(res);
    return { userId };
  },

  async forgotPassword(input: ForgotPasswordInput) {
    const user = await authRepository.findUserByEmail(input.email);
    if (!user) {
      return { dispatched: false };
    }

    const rawToken = randomToken(32);
    await authRepository.createPasswordResetToken({
      user: { connect: { id: user.id } },
      tokenHash: sha256(rawToken),
      expiresAt: addDuration("1h")
    });

    await sendMail({
      to: user.email,
      subject: "Recuperacao de senha",
      text: `Use este link para redefinir sua senha: ${buildAppUrl(`/reset-password?token=${rawToken}`)}`
    });

    return { dispatched: true, userId: user.id };
  },

  async resetPassword(input: ResetPasswordInput) {
    const token = await authRepository.findPasswordResetToken(sha256(input.token));
    if (!token || token.usedAt || token.expiresAt < new Date()) {
      throw new AppError("Invalid reset token", 400, "INVALID_TOKEN");
    }

    const passwordHash = await hashPassword(input.newPassword);
    await prisma.$transaction([
      prisma.passwordResetToken.update({ where: { id: token.id }, data: { usedAt: new Date() } }),
      prisma.user.update({ where: { id: token.userId }, data: { passwordHash } }),
      prisma.refreshToken.updateMany({ where: { userId: token.userId, revokedAt: null }, data: { revokedAt: new Date() } })
    ]);

    return { userId: token.userId };
  }
};
