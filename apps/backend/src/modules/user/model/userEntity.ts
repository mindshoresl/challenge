import type { CreateUserDTO } from './userTypes.js';

export async function createUser(_data: CreateUserDTO): Promise<{ entity: 'user' }> {
  return { entity: 'user' };
}

export async function findUserById(_id: string): Promise<{ entity: 'user' } | null> {
  return { entity: 'user' };
}

export async function listUsers(): Promise<{ entity: 'user' }[]> {
  return [{ entity: 'user' }];
}
