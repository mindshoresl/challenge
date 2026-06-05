import { eq } from "drizzle-orm";

import { db } from "../../db/client";
import { users } from "../../db/schema";
import { requireRow } from "../../shared/rows";

export type UserRow = typeof users.$inferSelect;

export async function findUserByEmail(email: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);

  return user;
}

export async function findUserById(id: string) {
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return user;
}

export async function createUser(input: { name: string; email: string; passwordHash: string }) {
  const [user] = await db
    .insert(users)
    .values({
      name: input.name.trim(),
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
    })
    .returning();

  return requireRow(user);
}
