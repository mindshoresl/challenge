import type { PublicUser } from '@orbita/contracts';
import type { UserRecord } from './auth.repository.js';

/** The only way a user leaves the API. It never includes the password hash. */
export function toPublicUser(user: UserRecord): PublicUser {
  return { id: user.id, email: user.email, displayName: user.displayName };
}
