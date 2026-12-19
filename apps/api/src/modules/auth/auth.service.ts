import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { LoginRequest, PublicUser, RegisterRequest } from '@orbita/contracts';
import { unauthenticated } from '../../common/auth/unauthenticated.js';
import { AppError } from '../../common/errors/app-error.js';
import { REFRESH_GRACE_MS } from './auth.constants.js';
import { toPublicUser } from './auth.mapper.js';
import { AuthRepository, type RefreshTokenRecord, type UserRecord } from './auth.repository.js';
import { PasswordHasher } from './password-hasher.js';
import {
  hashRefreshToken,
  type IssuedRefreshToken,
  issueRefreshToken,
  newFamilyId,
} from './refresh-token.js';

export interface AuthSession {
  user: PublicUser;
  accessToken: string;
  /** `null` when the request fell inside the grace window: the cookie already holds the new one. */
  refreshToken: Pick<IssuedRefreshToken, 'value' | 'expiresAt'> | null;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly repository: AuthRepository,
    private readonly hasher: PasswordHasher,
    private readonly jwt: JwtService,
  ) {}

  async register(input: RegisterRequest): Promise<AuthSession> {
    const passwordHash = await this.hasher.hash(input.password);
    const user = await this.repository.createUser({
      email: input.email,
      passwordHash,
      displayName: input.displayName,
    });

    if (!user) {
      throw new AppError('CONFLICT', 'Ya existe una cuenta con ese correo electrónico');
    }

    return this.openSession(user);
  }

  async login(input: LoginRequest): Promise<AuthSession> {
    const user = await this.repository.findUserByEmail(input.email);
    // Verified even when the user does not exist, so both failures take the same time.
    const matches = await this.hasher.verify(user?.passwordHash ?? null, input.password);

    if (!user || !matches) {
      throw new AppError('UNAUTHENTICATED', 'Correo electrónico o contraseña incorrectos');
    }

    return this.openSession(user);
  }

  /** Rotates the refresh token. Reusing one that was already rotated revokes its whole family. */
  async refresh(rawToken: string | undefined): Promise<AuthSession> {
    if (!rawToken) throw unauthenticated();

    const record = await this.repository.findRefreshToken(hashRefreshToken(rawToken));
    if (!record) throw unauthenticated();

    const now = new Date();
    if (record.revokedAt || record.expiresAt <= now) throw unauthenticated();
    if (record.rotatedAt) return this.reuseOf(record, now);

    const next = issueRefreshToken(record.userId, record.familyId, now);
    const rotated = await this.repository.rotateRefreshToken(record.id, next.record, now);

    if (!rotated) {
      // A simultaneous request rotated it first. Whether ours is reuse depends on how long ago.
      const current = await this.repository.findRefreshToken(record.tokenHash);
      if (!current) throw unauthenticated();
      return this.reuseOf(current, now);
    }

    const user = await this.repository.findUserById(record.userId);
    if (!user) throw unauthenticated();

    return this.buildSession(user, next);
  }

  /** Revokes the whole family, so no token of this login works again. */
  async logout(rawToken: string | undefined): Promise<void> {
    if (!rawToken) return;

    const record = await this.repository.findRefreshToken(hashRefreshToken(rawToken));
    if (record) await this.repository.revokeFamily(record.familyId, new Date());
  }

  async getProfile(userId: string): Promise<PublicUser> {
    const user = await this.repository.findUserById(userId);
    if (!user) throw unauthenticated();

    return toPublicUser(user);
  }

  /** A token that was already rotated: harmless inside the grace window, an attack outside it. */
  private async reuseOf(record: RefreshTokenRecord, now: Date): Promise<AuthSession> {
    const withinGrace =
      record.rotatedAt !== null &&
      !record.revokedAt &&
      now.getTime() - record.rotatedAt.getTime() <= REFRESH_GRACE_MS;

    if (!withinGrace) {
      await this.repository.revokeFamily(record.familyId, now);
      throw unauthenticated();
    }

    const user = await this.repository.findUserById(record.userId);
    if (!user) throw unauthenticated();

    return this.buildSession(user, null);
  }

  private async openSession(user: UserRecord): Promise<AuthSession> {
    const now = new Date();
    await this.repository.deleteExpiredTokens(now);

    const refreshToken = issueRefreshToken(user.id, newFamilyId(), now);
    await this.repository.createRefreshToken(refreshToken.record);

    return this.buildSession(user, refreshToken);
  }

  private async buildSession(
    user: UserRecord,
    refreshToken: IssuedRefreshToken | null,
  ): Promise<AuthSession> {
    return {
      user: toPublicUser(user),
      accessToken: await this.jwt.signAsync({ sub: user.id }),
      refreshToken: refreshToken && {
        value: refreshToken.value,
        expiresAt: refreshToken.expiresAt,
      },
    };
  }
}
