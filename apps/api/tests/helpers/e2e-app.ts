import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "../../src/core/config/env.js";
import { errorHandler } from "../../src/core/errors/error-handler.js";
import { router } from "../../src/core/http/routes.js";
import { csrfProtection } from "../../src/core/middleware/csrf.middleware.js";

export function createE2EApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet({ crossOriginResourcePolicy: { policy: "same-site" } }));
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true
    })
  );
  app.use(express.json());
  app.use(cookieParser());
  app.use(csrfProtection);
  app.use(router);
  app.use(errorHandler);
  return app;
}
