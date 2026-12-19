import { randomBytes } from 'node:crypto';
import { Injectable, type OnModuleInit } from '@nestjs/common';
import { argon2id, hash, verify } from 'argon2';

@Injectable()
export class PasswordHasher implements OnModuleInit {
  private fillerHash: Promise<string> | undefined;

  /** Computes the filler hash at startup, so the first unknown email is not slower. */
  async onModuleInit(): Promise<void> {
    await this.getFillerHash();
  }

  hash(password: string): Promise<string> {
    return hash(password, { type: argon2id });
  }

  /**
   * Passing `null` (no such user) still verifies against a filler hash,
   * so the response time does not reveal whether the email exists.
   */
  async verify(passwordHash: string | null, password: string): Promise<boolean> {
    const target = passwordHash ?? (await this.getFillerHash());

    try {
      const matches = await verify(target, password);
      return passwordHash !== null && matches;
    } catch {
      return false;
    }
  }

  private getFillerHash(): Promise<string> {
    this.fillerHash ??= this.hash(randomBytes(16).toString('hex'));
    return this.fillerHash;
  }
}
