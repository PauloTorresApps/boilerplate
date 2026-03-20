import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error.js";
import { hasPermission } from "../security/permissions.js";

export function requireRole(allowedRoles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const isAllowed = req.auth.roles.some((role) => allowedRoles.includes(role));
    if (!isAllowed) {
      throw new AppError("Insufficient role", 403, "FORBIDDEN");
    }

    next();
  };
}

export function requirePermission(permission: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    if (!hasPermission(req.auth.roles, permission)) {
      throw new AppError("Insufficient permission", 403, "FORBIDDEN");
    }

    next();
  };
}
