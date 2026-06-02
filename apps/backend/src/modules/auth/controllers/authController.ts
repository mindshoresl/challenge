import type { Response } from 'express';
import * as authService from '../services/authService.js';
import type { AuthRequest } from '../middleware/authMiddleware.js';

export async function register(req: AuthRequest, res: Response): Promise<void> {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    console.error('[Auth] Register failed:', (err as Error).message);
    res.status(400).json({ error: 'Registration failed' });
  }
}

export async function login(req: AuthRequest, res: Response): Promise<void> {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Login failed';
    console.error('[Auth] Login failed:', message);
    res.status(401).json({ error: message });
  }
}

export async function refresh(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken || typeof refreshToken !== 'string') {
      res.status(400).json({ error: 'refreshToken is required' });
      return;
    }

    const result = await authService.refresh(refreshToken);
    res.json(result);
  } catch (err) {
    console.error('[Auth] Refresh failed:', (err as Error).message);
    res.status(401).json({ error: 'Invalid refresh token' });
  }
}

export async function logout(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { refreshToken } = req.body;

    if (refreshToken && typeof refreshToken === 'string') {
      await authService.logout(refreshToken);
    }

    res.status(204).end();
  } catch (err) {
    console.error('[Auth] Logout failed:', (err as Error).message);
    res.status(500).json({ error: 'Logout failed' });
  }
}

export async function me(req: AuthRequest, res: Response): Promise<void> {
  try {
    const result = await authService.getMe(req.userId!);
    res.json(result);
  } catch (err) {
    console.error('[Auth] Get profile failed:', (err as Error).message);
    res.status(500).json({ error: 'Failed to get profile' });
  }
}
