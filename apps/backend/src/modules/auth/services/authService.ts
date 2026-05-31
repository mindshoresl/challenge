import { randomUUID } from 'node:crypto';
import * as userEntity from '../../user/model/userEntity.js';
import * as tokenEntity from '../../user/model/tokenEntity.js';
import { hashPassword, comparePassword } from '../../../lib/password.js';
import { signAccessToken } from '../../../lib/jwt.js';
import type { RegisterDTO, LoginDTO, TokenResponse } from '../model/authTypes.js';

export async function register(
  data: RegisterDTO,
): Promise<TokenResponse & { user: { id: string; email: string; name: string } }> {
  const email = data.email.toLowerCase().trim();
  const name = data.name.replace(/<[^>]*>/g, '').trim();

  const existing = await userEntity.findUserByEmail(email);

  if (existing) {
    throw new Error('Registration failed');
  }

  const passwordHash = await hashPassword(data.password);
  const userId = randomUUID();

  const user = await userEntity.createUser({
    id: userId,
    email,
    name,
    passwordHash,
  });

  const accessToken = signAccessToken(userId);
  const refreshToken = await tokenEntity.createRefreshToken(userId);

  return {
    accessToken,
    refreshToken,
    user: { id: user.id, email: user.email, name: user.name },
  };
}

export async function login(
  data: LoginDTO,
): Promise<TokenResponse & { user: { id: string; email: string; name: string } }> {
  const email = data.email.toLowerCase().trim();
  const user = await userEntity.findUserByEmail(email);

  if (!user) {
    throw new Error('Invalid email or password');
  }

  const valid = await comparePassword(data.password, user.passwordHash);

  if (!valid) {
    throw new Error('Invalid email or password');
  }

  const accessToken = signAccessToken(user.id);
  const refreshToken = await tokenEntity.createRefreshToken(user.id);

  return {
    accessToken,
    refreshToken,
    user: { id: user.id, email: user.email, name: user.name },
  };
}

export async function refresh(token: string): Promise<TokenResponse> {
  const item = await tokenEntity.findRefreshToken(token);

  if (!item) {
    throw new Error('Invalid refresh token');
  }

  const claimed = await tokenEntity.consumeRefreshToken(token, item.userId);

  if (!claimed) {
    await tokenEntity.deleteAllUserTokens(item.userId);
    throw new Error('Invalid refresh token');
  }

  const accessToken = signAccessToken(item.userId);
  const newRefreshToken = await tokenEntity.createRefreshToken(item.userId);

  return { accessToken, refreshToken: newRefreshToken };
}

export async function logout(token: string): Promise<void> {
  const item = await tokenEntity.findRefreshToken(token);
  if (!item) return;

  await tokenEntity.consumeRefreshToken(token, item.userId);
}

export async function getMe(userId: string) {
  const user = await userEntity.findUserById(userId);

  if (!user) {
    throw new Error('User not found');
  }

  return { id: user.id, email: user.email, name: user.name };
}
