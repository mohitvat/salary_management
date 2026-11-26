// Reads and checks environment variables.
import "dotenv/config";
import { z } from "zod";

const Env = z.object({
  NODE_ENV: z.string().default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  CORS_ORIGINS: z.string().default("http://localhost:5173"),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_JWT_SECRET: z.string().optional(),
  AUTH_DEV_BYPASS: z.enum(["true", "false"]).default("false"),
  APP_TIMEZONE: z.string().default("UTC"),
});

export type Config = ReturnType<typeof loadConfig>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  const parsed = Env.parse(env);
  const isProduction = parsed.NODE_ENV === "production";
  const devBypass = parsed.AUTH_DEV_BYPASS === "true" && !isProduction;
  if (!devBypass && !parsed.SUPABASE_URL) {
    throw new Error(isProduction ? "SUPABASE_URL is required." : "SUPABASE_URL is required (or set AUTH_DEV_BYPASS=true for local development).");
  }
  return {
    ...parsed,
    isProduction,
    devBypass,
    corsOrigins: parsed.CORS_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean),
  };
}

export function todayIn(timeZone: string, now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
