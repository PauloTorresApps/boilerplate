import { z } from "zod";

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(80).optional(),
  avatarUrl: z.string().url().optional(),
  locale: z.string().min(2).max(20).optional(),
  timezone: z.string().min(2).max(64).optional()
});
