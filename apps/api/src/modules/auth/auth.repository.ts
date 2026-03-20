import type { Prisma } from "@prisma/client";
import { prisma } from "../../infrastructure/prisma/client.js";

export const authRepository = {
  findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: { userRoles: { include: { role: true } }, profile: true }
    });
  },

  findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { userRoles: { include: { role: true } }, profile: true }
    });
  },

  createUser(data: Prisma.UserCreateInput) {
    return prisma.user.create({ data, include: { userRoles: { include: { role: true } } } });
  },

  findRoleByName(name: string) {
    return prisma.role.findUnique({ where: { name } });
  },

  createEmailVerificationToken(data: Prisma.EmailVerificationTokenCreateInput) {
    return prisma.emailVerificationToken.create({ data });
  },

  findEmailVerificationToken(tokenHash: string) {
    return prisma.emailVerificationToken.findUnique({ where: { tokenHash } });
  },

  markEmailVerificationTokenUsed(id: string) {
    return prisma.emailVerificationToken.update({ where: { id }, data: { usedAt: new Date() } });
  },

  activateUser(userId: string) {
    return prisma.user.update({ where: { id: userId }, data: { status: "ACTIVE" } });
  },

  createRefreshToken(data: Prisma.RefreshTokenCreateInput) {
    return prisma.refreshToken.create({ data });
  },

  findRefreshToken(tokenHash: string) {
    return prisma.refreshToken.findUnique({ where: { tokenHash } });
  },

  revokeRefreshToken(id: string, replacedById?: string) {
    return prisma.refreshToken.update({ where: { id }, data: { revokedAt: new Date(), replacedById } });
  },

  revokeRefreshFamily(familyId: string) {
    return prisma.refreshToken.updateMany({ where: { familyId, revokedAt: null }, data: { revokedAt: new Date() } });
  },

  revokeAllUserRefreshTokens(userId: string) {
    return prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
  },

  createPasswordResetToken(data: Prisma.PasswordResetTokenCreateInput) {
    return prisma.passwordResetToken.create({ data });
  },

  findPasswordResetToken(tokenHash: string) {
    return prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  },

  markPasswordResetTokenUsed(id: string) {
    return prisma.passwordResetToken.update({ where: { id }, data: { usedAt: new Date() } });
  },

  updateUserPassword(userId: string, passwordHash: string) {
    return prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  },

  updateLastLogin(userId: string) {
    return prisma.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });
  }
};
