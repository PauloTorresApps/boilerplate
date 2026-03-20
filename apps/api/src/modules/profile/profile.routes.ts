import { Router } from "express";
import { requireAuth } from "../../core/middleware/auth.middleware.js";
import { asyncHandler } from "../../core/http/async-handler.js";
import { validateBody } from "../../core/middleware/validate.middleware.js";
import { requirePermission } from "../../core/middleware/rbac.middleware.js";
import { profileController } from "./profile.controller.js";
import { updateProfileSchema } from "./profile.schemas.js";

export const profileRouter = Router();

profileRouter.get("/me", requireAuth, requirePermission("profile.read"), asyncHandler(profileController.me));
profileRouter.patch("/me", requireAuth, requirePermission("profile.update"), validateBody(updateProfileSchema), asyncHandler(profileController.updateMe));
