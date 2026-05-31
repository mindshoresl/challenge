import * as userEntity from '../model/userEntity.js';
import type { CreateUserDTO } from '../model/userTypes.js';

export async function createUser(data: CreateUserDTO) {
  if (!data.email || !data.name) {
    throw new Error('email and name are required');
  }

  return userEntity.createUser(data);
}

export async function getUser(id: string) {
  const user = await userEntity.findUserById(id);

  if (!user) {
    return null;
  }

  return user;
}

export async function getUsers() {
  return userEntity.listUsers();
}
