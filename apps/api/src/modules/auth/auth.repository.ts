import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { isUniqueViolation } from '../../database/unique-violation.js';
import type { NewRefreshToken } from './refresh-token.js';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  createdAt: Date;
}

export interface RefreshTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  familyId: string;
  expiresAt: Date;
  rotatedAt: Date | null;
  revokedAt: Date | null;
}

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Returns `null` when the email is already taken. */
  async createUser(data: {
    email: string;
    passwordHash: string;
    displayName: string;
  }): Promise<UserRecord | null> {
    try {
      return await this.prisma.user.create({ data });
    } catch (error) {
      if (isUniqueViolation(error)) return null;
      throw error;
    }
  }

  findUserByEmail(email: string): Promise<UserRecord | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findUserById(id: string): Promise<UserRecord | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async createRefreshToken(data: NewRefreshToken): Promise<void> {
    await this.prisma.refreshToken.create({ data });
  }

  findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null> {
    return this.prisma.refreshToken.findUnique({ where: { tokenHash } });
  }

  /**
   * Marks the token as rotated and stores its successor, or does nothing.
   * The update only matches a token nobody has rotated or revoked, so of two
   * simultaneous requests exactly one gets `true` and creates a successor.
   */
  rotateRefreshToken(currentId: string, next: NewRefreshToken, now: Date): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.refreshToken.updateMany({
        where: { id: currentId, rotatedAt: null, revokedAt: null },
        data: { rotatedAt: now },
      });

      if (count === 0) return false;

      await tx.refreshToken.create({ data: next });
      return true;
    });
  }

  async revokeFamily(familyId: string, now: Date): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: now },
    });
  }

  async deleteExpiredTokens(now: Date): Promise<void> {
    await this.prisma.refreshToken.deleteMany({ where: { expiresAt: { lt: now } } });
  }
}
