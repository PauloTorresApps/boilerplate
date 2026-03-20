import { Router } from "express";
import { asyncHandler } from "../../core/http/async-handler.js";
import { requireAuth } from "../../core/middleware/auth.middleware.js";
import { requirePermission } from "../../core/middleware/rbac.middleware.js";
import { usersController } from "./users.controller.js";

export const usersRouter = Router();

usersRouter.get("/dashboard", requireAuth, requirePermission("dashboard.user.read"), asyncHandler(usersController.dashboard));
