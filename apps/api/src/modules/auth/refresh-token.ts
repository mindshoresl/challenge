import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { REFRESH_TOKEN_TTL_MS } from './auth.constants.js';

export interface NewRefreshToken {
  userId: string;
  tokenHash: string;
  familyId: string;
  expiresAt: Date;
}

export interface IssuedRefreshToken {
  /** The secret that goes in the cookie. Never stored. */
  value: string;
  expiresAt: Date;
  record: NewRefreshToken;
}

export function hashRefreshToken(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export function newFamilyId(): string {
  return randomUUID();
}

export function issueRefreshToken(userId: string, familyId: string, now: Date): IssuedRefreshToken {
  const value = randomBytes(32).toString('base64url');
  const expiresAt = new Date(now.getTime() + REFRESH_TOKEN_TTL_MS);

  return {
    value,
    expiresAt,
    record: { userId, tokenHash: hashRefreshToken(value), familyId, expiresAt },
  };
}
