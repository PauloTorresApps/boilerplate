import type { Prisma } from "@prisma/client";
import { prisma } from "../../infrastructure/prisma/client.js";

type AuditInput = {
  actorId?: string | null;
  action: string;
  resource: string;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export const auditService = {
  async log(input: AuditInput) {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId || null,
        action: input.action,
        resource: input.resource,
        metadata: input.metadata,
        ipAddress: input.ipAddress || null,
        userAgent: input.userAgent || null
      }
    });
  }
};
