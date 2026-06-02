import { create } from 'zustand';
import axios, { AxiosError } from 'axios';
import { setupAuthCallbacks } from '@/shared/api/client';
import { loginUser, registerUser, logoutUser, getMe } from '../api/auth-api';
import type { User, LoginResponse } from './types';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface AuthStore {
  user: User | null;
  accessToken: string | null;
  status: 'loading' | 'authenticated' | 'unauthenticated';
  error: string | null;
  login: (data: { email: string; password: string }) => Promise<void>;
  register: (data: { name: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

function extractMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError && err.response?.data) {
    const data = err.response.data as { error?: string };
    return data.error || fallback;
  }
  return err instanceof Error ? err.message : fallback;
}

async function fetchRefresh(token: string): Promise<LoginResponse> {
  const res = await axios.post(`${BASE_URL}/api/refresh`, {
    refreshToken: token,
  });
  return res.data;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  accessToken: null,
  status: 'loading',
  error: null,
  login: async (data) => {
    set({ error: null });
    try {
      const result = await loginUser(data);
      localStorage.setItem('auth:refreshToken', result.refreshToken);
      set({
        user: result.user,
        accessToken: result.accessToken,
        status: 'authenticated',
        error: null,
      });
    } catch (err) {
      const message = extractMessage(err, 'Error al iniciar sesión');
      set({ error: message, status: 'unauthenticated' });
      throw err;
    }
  },

  register: async (data) => {
    set({ error: null });
    try {
      const result = await registerUser(data);
      localStorage.setItem('auth:refreshToken', result.refreshToken);
      set({
        user: result.user,
        accessToken: result.accessToken,
        status: 'authenticated',
        error: null,
      });
    } catch (err) {
      const message = extractMessage(err, 'Error al registrarse');
      set({ error: message, status: 'unauthenticated' });
      throw err;
    }
  },

  logout: async () => {
    const refreshToken = localStorage.getItem('auth:refreshToken');
    if (refreshToken) {
      try {
        await logoutUser(refreshToken);
      } catch {
        // best-effort
      }
    }
    localStorage.removeItem('auth:refreshToken');
    set({
      user: null,
      accessToken: null,
      status: 'unauthenticated',
      error: null,
    });
  },

  clearError: () => set({ error: null }),
}));

async function attemptRefresh(): Promise<LoginResponse | null> {
  const token = localStorage.getItem('auth:refreshToken');
  if (!token) return null;
  try {
    const result = await fetchRefresh(token);
    localStorage.setItem('auth:refreshToken', result.refreshToken);
    useAuthStore.setState({ accessToken: result.accessToken });
    return result;
  } catch {
    localStorage.removeItem('auth:refreshToken');
    return null;
  }
}

(async () => {
  const result = await attemptRefresh();
  if (!result) {
    useAuthStore.setState({ status: 'unauthenticated' });
    return;
  }
  try {
    const user = await getMe();
    useAuthStore.setState({ user, status: 'authenticated' });
  } catch {
    useAuthStore.setState({ status: 'unauthenticated' });
  }
})();

setupAuthCallbacks({
  getAccessToken: () => useAuthStore.getState().accessToken,
  onRefresh: async () => {
    const result = await attemptRefresh();
    if (!result) {
      useAuthStore.getState().logout();
      return null;
    }
    return result.accessToken;
  },
});
