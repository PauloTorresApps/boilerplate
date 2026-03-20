import pino from "pino";
import { pinoHttp } from "pino-http";

export const logger = pino({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.headers.x-csrf-token",
      "password",
      "passwordHash",
      "token",
      "tokenHash"
    ],
    censor: "[REDACTED]"
  }
});

export const httpLogger = pinoHttp({
  logger,
  customLogLevel: (_req: unknown, res: { statusCode: number }, error: unknown) => {
    if (error || res.statusCode >= 500) {
      return "error";
    }
    if (res.statusCode >= 400) {
      return "warn";
    }
    return "info";
  }
});
