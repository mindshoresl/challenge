import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DYNAMODB_ENDPOINT: z.string().default('http://localhost:8000'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  WORKSPACE_TABLE: z.string().default('workspace'),
  JWT_SECRET: z.string().default('dev-secret-change-in-production'),
  ACCESS_TOKEN_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_EXPIRES_IN_MS: z.coerce.number().default(7 * 24 * 60 * 60 * 1000),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().default(''),
  OPENAI_API_KEY: z.string().default(''),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
