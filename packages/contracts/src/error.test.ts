import { describe, expect, it } from 'vitest';
import { errorResponseSchema } from './error.js';

const validError = {
  code: 'NOT_FOUND',
  message: 'No encontrado',
  details: [],
  requestId: 'abc',
};

describe('errorResponseSchema', () => {
  it('accepts the agreed error format', () => {
    expect(errorResponseSchema.safeParse({ error: validError }).success).toBe(true);
  });

  it('rejects an unknown error code', () => {
    const result = errorResponseSchema.safeParse({ error: { ...validError, code: 'OTHER' } });

    expect(result.success).toBe(false);
  });
});
