import { randomUUID } from 'node:crypto';
import type {
  AuthRepository,
  RefreshTokenRecord,
  UserRecord,
} from '../../src/modules/auth/auth.repository.js';
import type { NewRefreshToken } from '../../src/modules/auth/refresh-token.js';

/** Behaves like `AuthRepository` without a database, so the auth tests run anywhere. */
export class InMemoryAuthRepository {
  readonly users: UserRecord[] = [];
  readonly tokens: RefreshTokenRecord[] = [];

  async createUser(data: {
    email: string;
    passwordHash: string;
    displayName: string;
  }): Promise<UserRecord | null> {
    if (this.users.some((user) => user.email === data.email)) return null;

    const user = { id: randomUUID(), createdAt: new Date(), ...data };
    this.users.push(user);
    return user;
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    return this.users.find((user) => user.id === id) ?? null;
  }

  async createRefreshToken(data: NewRefreshToken): Promise<void> {
    this.tokens.push({ id: randomUUID(), rotatedAt: null, revokedAt: null, ...data });
  }

  async findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null> {
    const found = this.tokens.find((token) => token.tokenHash === tokenHash);
    // A copy, like a database row: later changes must not alter what the caller holds.
    return found ? { ...found } : null;
  }

  async rotateRefreshToken(currentId: string, next: NewRefreshToken, now: Date): Promise<boolean> {
    const current = this.tokens.find((token) => token.id === currentId);
    if (!current || current.rotatedAt || current.revokedAt) return false;

    current.rotatedAt = now;
    await this.createRefreshToken(next);
    return true;
  }

  async revokeFamily(familyId: string, now: Date): Promise<void> {
    for (const token of this.tokens) {
      if (token.familyId === familyId && !token.revokedAt) token.revokedAt = now;
    }
  }

  async deleteExpiredTokens(now: Date): Promise<void> {
    for (let index = this.tokens.length - 1; index >= 0; index--) {
      if (this.tokens[index]!.expiresAt < now) this.tokens.splice(index, 1);
    }
  }

  /** Tokens of a family that could still be used to renew the session. */
  usable(familyId: string): RefreshTokenRecord[] {
    return this.tokens.filter(
      (token) => token.familyId === familyId && !token.rotatedAt && !token.revokedAt,
    );
  }

  asRepository(): AuthRepository {
    return this as unknown as AuthRepository;
  }
}
