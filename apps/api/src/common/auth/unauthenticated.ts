import { AppError } from '../errors/app-error.js';

/** The same answer wherever a session is missing or no longer valid. */
export function unauthenticated(): AppError {
  return new AppError('UNAUTHENTICATED', 'Se necesita iniciar sesión');
}
