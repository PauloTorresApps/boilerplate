import type { Request, Response } from "express";
import { auditService } from "../audit/audit.service.js";

export const adminController = {
  async dashboard(req: Request, res: Response) {
    await auditService.log({
      actorId: req.auth?.sub,
      action: "ADMIN_DASHBOARD_ACCESS",
      resource: "admin_dashboard",
      metadata: { roles: req.auth?.roles || [] },
      ipAddress: req.ip,
      userAgent: req.get("user-agent")
    });
    res.status(200).json({ area: "admin", message: "Admin/Manager dashboard data" });
  }
};
