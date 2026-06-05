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

export const env = {
  get databaseUrl() {
    return required("DATABASE_URL");
  },
  get host() {
    return optional("API_HOST", "0.0.0.0");
  },
  get port() {
    return positiveNumber("API_PORT", 8080);
  },
  get corsOrigin() {
    return optional("CORS_ORIGIN", "http://localhost:5173");
  },
  get jwtSecret() {
    return required("JWT_SECRET");
  },
  get jwtTtlHours() {
    return positiveNumber("JWT_TTL_HOURS", 24);
  },
  get nasaApiKey() {
    return optional("NASA_API_KEY", "DEMO_KEY");
  },
  get openaiApiKey() {
    return optionalSecret("OPENAI_API_KEY");
  },
  get openaiModel() {
    return optional("OPENAI_MODEL", "gpt-5-mini");
  },
  get rateLimitPerSecond() {
    return positiveNumber("RATE_LIMIT_PER_SECOND", 2);
  },
  get rateLimitBurst() {
    return positiveNumber("RATE_LIMIT_BURST", 20);
  },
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
