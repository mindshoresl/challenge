import { z } from 'zod';

/** Only used outside production, so a local setup works without extra configuration. */
const DEV_JWT_SECRET = 'solo-para-desarrollo-local-no-usar-en-produccion';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z
      .string({ error: 'es obligatoria' })
      .regex(/^postgres(ql)?:\/\//, 'debe ser una URL de PostgreSQL'),
    /** Number of reverse proxies in front of the API. */
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(100),
    /** Login and registration, per IP. */
    AUTH_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(5),
    /** Image searches, per IP. */
    NASA_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(30),
    /** PDF exports, per user. */
    EXPORT_RATE_LIMIT_PER_HOUR: z.coerce.number().int().positive().default(5),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error', 'silent']).default('info'),
    JWT_SECRET: z.string().min(32, 'debe tener al menos 32 caracteres').optional(),
    /** `mock` answers example texts, without a key or network. */
    AI_PROVIDER: z.enum(['mock', 'openai-compatible']).default('mock'),
    AI_BASE_URL: z.string().optional(),
    AI_API_KEY: z.string().optional(),
    AI_MODEL: z.string().optional(),
    AI_EMBEDDING_MODEL: z.string().optional(),
    /**
     * How much the model thinks before answering. More takes longer and can pass the
     * timeout. Empty leaves it out, for models that do not accept it.
     */
    AI_REASONING_EFFORT: z.enum(['', 'minimal', 'low', 'medium', 'high']).default('low'),
    /** AI generations, per user. */
    AI_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(10),
    AI_DAILY_LIMIT: z.coerce.number().int().positive().default(50),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production' && !env.JWT_SECRET) {
      ctx.addIssue({
        code: 'custom',
        path: ['JWT_SECRET'],
        message: 'es obligatoria en producción',
      });
    }
    if (env.AI_PROVIDER === 'openai-compatible') {
      for (const name of ['AI_BASE_URL', 'AI_API_KEY', 'AI_MODEL', 'AI_EMBEDDING_MODEL'] as const) {
        if (!env[name]) {
          ctx.addIssue({
            code: 'custom',
            path: [name],
            message: 'es obligatoria con AI_PROVIDER=openai-compatible',
          });
        }
      }
    }
  })
  .transform((env) => ({ ...env, JWT_SECRET: env.JWT_SECRET ?? DEV_JWT_SECRET }));

export type Env = z.infer<typeof envSchema>;

export const ENV = Symbol('ENV');

export function loadEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');

    throw new Error(`Configuración inválida. Revisar las variables de entorno:\n${problems}`);
  }

  return result.data;
}
