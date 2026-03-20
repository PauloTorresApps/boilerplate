import { createServer } from "node:http";
import { createApp } from "./app.js";
import { env } from "./core/config/env.js";
import { logger } from "./core/logger/logger.js";
import { prisma } from "./infrastructure/prisma/client.js";

const app = createApp();
const server = createServer(app);

server.listen(env.API_PORT, () => {
  logger.info({ port: env.API_PORT }, "API server started");
});

async function gracefulShutdown(signal: string) {
  logger.info({ signal }, "Shutting down");
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => void gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => void gracefulShutdown("SIGTERM"));
