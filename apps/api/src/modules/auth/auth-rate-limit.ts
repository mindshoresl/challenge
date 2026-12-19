import { Reflector } from '@nestjs/core';
import { SetMetadata, type ExecutionContext } from '@nestjs/common';

export const AUTH_THROTTLER = 'auth';
const AUTH_RATE_LIMITED = 'authRateLimited';

/** Applies the stricter login and registration limit to a route. */
export const AuthRateLimited = () => SetMetadata(AUTH_RATE_LIMITED, true);

const reflector = new Reflector();

/** The `auth` throttler counts only the routes marked with `@AuthRateLimited()`. */
export function skipUnlessAuthRateLimited(context: ExecutionContext): boolean {
  return !reflector.get<boolean | undefined>(AUTH_RATE_LIMITED, context.getHandler());
}
