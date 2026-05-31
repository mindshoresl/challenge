import type { Request, Response } from 'express';
import * as userService from '../services/userService.js';

export async function createUser(req: Request, res: Response) {
  try {
    const user = await userService.createUser(req.body);
    res.status(201).json(user);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create user';
    res.status(400).json({ error: message });
  }
}

export async function getUser(req: Request, res: Response) {
  const user = await userService.getUser(req.params.id as string);

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json(user);
}

export async function listUsers(_req: Request, res: Response) {
  const users = await userService.getUsers();
  res.json(users);
}
