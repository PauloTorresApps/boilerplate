import client from "prom-client";

const register = new client.Registry();

client.collectDefaultMetrics({ register, prefix: "boilerplate_" });

export const httpRequestDurationSeconds = new client.Histogram({
  name: "boilerplate_http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
  registers: [register]
});

export const metricsRegistry = register;
