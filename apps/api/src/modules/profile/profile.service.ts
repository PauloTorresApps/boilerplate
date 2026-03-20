import { AppError } from "../../core/errors/app-error.js";
import { prisma } from "../../infrastructure/prisma/client.js";

export const profileService = {
  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        userRoles: { include: { role: true } }
      }
    });

    if (!user) {
      throw new AppError("User not found", 404, "NOT_FOUND");
    }

    return {
      id: user.id,
      email: user.email,
      status: user.status,
      roles: user.userRoles.map((item) => item.role.name),
      profile: user.profile
    };
  },

  async updateMe(userId: string, payload: { fullName?: string; avatarUrl?: string; locale?: string; timezone?: string }) {
    const profile = await prisma.profile.upsert({
      where: { userId },
      update: payload,
      create: { userId, ...payload }
    });

    return profile;
  }
};
