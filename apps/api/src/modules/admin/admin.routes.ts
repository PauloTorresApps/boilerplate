import { Router } from "express";
import { asyncHandler } from "../../core/http/async-handler.js";
import { requireAuth } from "../../core/middleware/auth.middleware.js";
import { requirePermission, requireRole } from "../../core/middleware/rbac.middleware.js";
import { adminController } from "./admin.controller.js";

export const adminRouter = Router();

adminRouter.get("/dashboard", requireAuth, requireRole(["ADMIN", "MANAGER"]), requirePermission("dashboard.admin.read"), asyncHandler(adminController.dashboard));
