import type { Request, Response } from "express";
import { auditService } from "../audit/audit.service.js";
import { profileService } from "./profile.service.js";

export const profileController = {
  async me(req: Request, res: Response) {
    const result = await profileService.getMe(req.auth!.sub);
    res.status(200).json(result);
  },

  async updateMe(req: Request, res: Response) {
    const result = await profileService.updateMe(req.auth!.sub, req.body);
    await auditService.log({
      actorId: req.auth?.sub,
      action: "PROFILE_UPDATE",
      resource: "profile",
      metadata: {
        fields: Object.keys(req.body || {})
      },
      ipAddress: req.ip,
      userAgent: req.get("user-agent")
    });
    res.status(200).json(result);
  }
};
