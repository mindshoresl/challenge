import { Prisma } from './generated/client.js';

/** A write rejected by a unique constraint. Each repository says what that means for it. */
export function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}
