import { config } from "dotenv";
import { z } from "zod";

config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_PORT: z.coerce.number().int().positive().default(3000),
  APP_ORIGIN: z.string().url().default("http://localhost"),
  CORS_ORIGINS: z.string().default("http://localhost"),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().default("15m"),
  JWT_REFRESH_TTL: z.string().default("7d"),
  COOKIE_DOMAIN: z.string().optional(),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((value) => value === "true"),
  COOKIE_SAME_SITE: z.enum(["lax", "strict", "none"]).default("lax"),
  SMTP_HOST: z.string().default("mailhog"),
  SMTP_PORT: z.coerce.number().int().positive().default(1025),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().email().default("no-reply@boilerplate.local"),
  ENABLE_HSTS: z
    .string()
    .optional()
    .transform((value) => value === "true"),
  METRICS_ENABLED: z
    .string()
    .optional()
    .transform((value) => value !== "false")
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ");
  throw new Error(`Invalid environment variables: ${issues}`);
}

export const env = {
  ...parsed.data,
  cookieSecure: parsed.data.COOKIE_SECURE || parsed.data.NODE_ENV === "production",
  cookieDomain: parsed.data.COOKIE_DOMAIN && parsed.data.COOKIE_DOMAIN.trim().length > 0 ? parsed.data.COOKIE_DOMAIN : undefined,
  enableHsts: parsed.data.ENABLE_HSTS || parsed.data.NODE_ENV === "production",
  metricsEnabled: parsed.data.METRICS_ENABLED,
  corsOrigins: parsed.data.CORS_ORIGINS.split(",").map((item) => item.trim())
};
