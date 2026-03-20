import type { Request, Response } from "express";
import { auditService } from "../audit/audit.service.js";

export const usersController = {
  async dashboard(req: Request, res: Response) {
    await auditService.log({
      actorId: req.auth?.sub,
      action: "USER_DASHBOARD_ACCESS",
      resource: "user_dashboard",
      metadata: { roles: req.auth?.roles || [] },
      ipAddress: req.ip,
      userAgent: req.get("user-agent")
    });
    res.status(200).json({ area: "user", userId: req.auth?.sub, message: "User dashboard data" });
  }
};
