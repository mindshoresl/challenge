import bcrypt from "bcryptjs";

import { badRequest, unauthorized } from "../../shared/errors";
import type { AuthResponse, User } from "../../shared/types";
import { createUser, findUserByEmail, findUserById, type UserRow } from "./repository";

type JwtService = {
  sign(payload: { sub: string; email: string }): Promise<string>;
};

export type CurrentUser = {
  id: string;
  email: string;
};

export async function register(
  input: { name: string; email: string; password: string },
  jwt: JwtService,
): Promise<AuthResponse> {
  const existing = await findUserByEmail(input.email);

  if (existing) {
    throw badRequest("email already registered");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await createUser({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  return authResponse(user, jwt);
}

export async function login(
  input: { email: string; password: string },
  jwt: JwtService,
): Promise<AuthResponse> {
  const user = await findUserByEmail(input.email);

  if (!user) {
    throw unauthorized();
  }

  const validPassword = await bcrypt.compare(input.password, user.passwordHash);

  if (!validPassword) {
    throw unauthorized();
  }

  return authResponse(user, jwt);
}

export async function me(currentUser: CurrentUser): Promise<User> {
  const user = await findUserById(currentUser.id);

  if (!user) {
    throw unauthorized();
  }

  return toUser(user);
}

async function authResponse(user: UserRow, jwt: JwtService): Promise<AuthResponse> {
  const token = await jwt.sign({
    sub: user.id,
    email: user.email,
  });

  return {
    token,
    user: toUser(user),
  };
}

function toUser(user: UserRow): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    created_at: user.createdAt.toISOString(),
  };
}
