import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./core/config/env.js";
import { errorHandler } from "./core/errors/error-handler.js";
import { router } from "./core/http/routes.js";
import { httpLogger } from "./core/logger/logger.js";
import { csrfProtection } from "./core/middleware/csrf.middleware.js";
import { metricsMiddleware } from "./core/middleware/metrics.middleware.js";
import { globalRateLimit } from "./core/middleware/rate-limit.middleware.js";
import { requestIdMiddleware } from "./core/middleware/request-id.middleware.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(requestIdMiddleware);
  app.use(httpLogger);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "same-site" },
      hsts: env.enableHsts
        ? {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true
          }
        : false,
      frameguard: { action: "deny" },
      referrerPolicy: { policy: "no-referrer" }
    })
  );
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true
    })
  );
  app.use(globalRateLimit);
  app.use(metricsMiddleware);
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(csrfProtection);

  app.use(router);
  app.use(errorHandler);

  return app;
}
