import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { loadEnvFile } from "node:process";
import { fileURLToPath } from "node:url";

const packageRoot = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const workspaceRoot = dirname(dirname(packageRoot));
const envFile = join(workspaceRoot, ".env");

if (existsSync(envFile)) {
  loadEnvFile(envFile);
}

type Env = {
  databaseUrl: string;
  host: string;
  port: number;
  corsOrigin: string;
  jwtSecret: string;
  jwtTtlHours: number;
  nasaApiKey: string;
  openaiApiKey: string | undefined;
  openaiModel: string;
  rateLimitPerSecond: number;
  rateLimitBurst: number;
};

export const env: Env = {
  databaseUrl: required("DATABASE_URL"),
  host: optional("API_HOST", "0.0.0.0"),
  port: positiveNumber("API_PORT", 8080),
  corsOrigin: optional("CORS_ORIGIN", "http://localhost:5173"),
  jwtSecret: required("JWT_SECRET"),
  jwtTtlHours: positiveNumber("JWT_TTL_HOURS", 24),
  nasaApiKey: optional("NASA_API_KEY", "DEMO_KEY"),
  openaiApiKey: optionalSecret("OPENAI_API_KEY"),
  openaiModel: optional("OPENAI_MODEL", "gpt-5-mini"),
  rateLimitPerSecond: positiveNumber("RATE_LIMIT_PER_SECOND", 2),
  rateLimitBurst: positiveNumber("RATE_LIMIT_BURST", 20),
};

function required(name: string) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
}

function optional(name: string, fallback: string) {
  return process.env[name]?.trim() || fallback;
}

function optionalSecret(name: string) {
  return process.env[name]?.trim() || undefined;
}

function positiveNumber(name: string, fallback: number) {
  const value = process.env[name]?.trim();

  if (!value) {
    return fallback;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive number`);
  }

  return parsed;
}
