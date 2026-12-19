import { describe, expect, it } from 'vitest';
import { loadEnv } from '../src/config/env.js';

const DATABASE_URL = 'postgresql://user:password@localhost:5432/db';

describe('loadEnv', () => {
  it('fails naming the missing variable', () => {
    expect(() => loadEnv({})).toThrow(/DATABASE_URL: es obligatoria/);
  });

  it('applies defaults to optional variables', () => {
    const env = loadEnv({ DATABASE_URL });

    expect(env.PORT).toBe(3000);
    expect(env.RATE_LIMIT_PER_MINUTE).toBe(100);
  });
});

describe('loadEnv: AI', () => {
  it('uses the simulated provider by default', () => {
    expect(loadEnv({ DATABASE_URL }).AI_PROVIDER).toBe('mock');
  });

  it('requires the key and models of a real provider', () => {
    expect(() => loadEnv({ DATABASE_URL, AI_PROVIDER: 'openai-compatible' })).toThrow(
      /AI_API_KEY: es obligatoria/,
    );
  });
});

describe('loadEnv: authentication', () => {
  it('requires a JWT secret in production', () => {
    expect(() => loadEnv({ DATABASE_URL, NODE_ENV: 'production' })).toThrow(
      /JWT_SECRET: es obligatoria en producción/,
    );
  });

  it('rejects a short JWT secret', () => {
    expect(() => loadEnv({ DATABASE_URL, JWT_SECRET: 'corto' })).toThrow(/JWT_SECRET/);
  });

  it('gives a development default for the secret', () => {
    const env = loadEnv({ DATABASE_URL });

    expect(env.JWT_SECRET.length).toBeGreaterThanOrEqual(32);
  });
});
