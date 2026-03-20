import type { NextFunction, Request, Response } from "express";
import { httpRequestDurationSeconds } from "../metrics/metrics.js";

export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = process.hrtime.bigint();

  res.on("finish", () => {
    const end = process.hrtime.bigint();
    const durationSeconds = Number(end - start) / 1_000_000_000;
    const route = req.route?.path || req.path || "unknown";

    httpRequestDurationSeconds
      .labels(req.method, typeof route === "string" ? route : "unknown", String(res.statusCode))
      .observe(durationSeconds);
  });

  next();
}
