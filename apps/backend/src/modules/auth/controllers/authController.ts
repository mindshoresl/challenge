import type { Response } from 'express';
import * as authService from '../services/authService.js';
import type { AuthRequest } from '../middleware/authMiddleware.js';

export async function register(req: AuthRequest, res: Response): Promise<void> {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch {
    res.status(400).json({ error: 'Registration failed' });
  }
}

export async function login(req: AuthRequest, res: Response): Promise<void> {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login failed';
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
  } catch {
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
  } catch {
    res.status(204).end();
  }
}

export async function me(req: AuthRequest, res: Response): Promise<void> {
  try {
    const result = await authService.getMe(req.userId!);
    res.json(result);
  } catch {
    res.status(404).json({ error: 'Failed to get profile' });
  }
}
