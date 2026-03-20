import { Router } from "express";
import { env } from "../config/env.js";
import { metricsRegistry } from "../metrics/metrics.js";
import { prisma } from "../../infrastructure/prisma/client.js";
import { authRouter } from "../../modules/auth/auth.routes.js";
import { adminRouter } from "../../modules/admin/admin.routes.js";
import { profileRouter } from "../../modules/profile/profile.routes.js";
import { usersRouter } from "../../modules/users/users.routes.js";

export const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

router.get("/ready", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: "ready" });
  } catch {
    res.status(503).json({ status: "not_ready" });
  }
});

router.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "api" });
});

router.get("/api/v1", (_req, res) => {
  res.status(200).json({
    name: "corporate-boilerplate-api",
    version: "0.1.0",
    message: "API baseline ready"
  });
});

router.get("/api/metrics", async (_req, res) => {
  if (!env.metricsEnabled) {
    return res.status(404).json({ message: "Metrics disabled" });
  }
  res.setHeader("Content-Type", metricsRegistry.contentType);
  res.status(200).send(await metricsRegistry.metrics());
});

router.use("/api/v1/auth", authRouter);
router.use("/api/v1", profileRouter);
router.use("/api/v1/admin", adminRouter);
router.use("/api/v1/users", usersRouter);
