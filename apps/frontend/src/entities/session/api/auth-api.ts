import api from '@/shared/api/client';
import type { LoginResponse, User } from '../lib/types';

export async function loginUser(data: { email: string; password: string }): Promise<LoginResponse> {
  const response = await api.post('/api/login', data);
  return response.data;
}

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}): Promise<LoginResponse> {
  const response = await api.post('/api/register', data);
  return response.data;
}

export async function refreshTokenApi(token: string): Promise<{
  accessToken: string;
  refreshToken: string;
}> {
  const response = await api.post('/api/refresh', { refreshToken: token });
  return response.data;
}

export async function logoutUser(token: string): Promise<void> {
  await api.post('/api/logout', { refreshToken: token });
}

export async function getMe(): Promise<User> {
  const response = await api.get('/api/me');
  return response.data;
}
