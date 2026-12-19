import { describe, expect, it } from 'vitest';
import { loginRequestSchema, registerRequestSchema } from './auth.js';

describe('registerRequestSchema', () => {
  const valid = { email: 'ana@example.com', password: 'una-clave-larga', displayName: 'Ana' };

  it('normalizes the email to lowercase without spaces', () => {
    const result = registerRequestSchema.parse({ ...valid, email: '  Ana@Example.COM ' });

    expect(result.email).toBe('ana@example.com');
  });

  it('rejects a short password and an empty name, field by field', () => {
    const result = registerRequestSchema.safeParse({
      ...valid,
      password: 'corta',
      displayName: ' ',
    });

    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((issue) => issue.path.join('.'));
    expect(paths).toEqual(['password', 'displayName']);
  });
});

describe('loginRequestSchema', () => {
  it('does not apply the registration length rule', () => {
    const result = loginRequestSchema.safeParse({ email: 'ana@example.com', password: 'corta' });

    expect(result.success).toBe(true);
  });
});
