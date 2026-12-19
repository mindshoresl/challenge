import type { CookieOptions, Request, Response } from 'express';
import type { Env } from '../../config/env.js';
import { REFRESH_COOKIE, REFRESH_COOKIE_PATH } from './auth.constants.js';

function baseOptions(env: Env): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: REFRESH_COOKIE_PATH,
  };
}

export function setRefreshCookie(res: Response, env: Env, value: string, expiresAt: Date): void {
  res.cookie(REFRESH_COOKIE, value, { ...baseOptions(env), expires: expiresAt });
}

export function clearRefreshCookie(res: Response, env: Env): void {
  res.clearCookie(REFRESH_COOKIE, baseOptions(env));
}

/** Reads one cookie from the raw header. The API needs no more than this one. */
export function readRefreshCookie(req: Request): string | undefined {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const separator = part.indexOf('=');

    if (separator > 0 && part.slice(0, separator).trim() === REFRESH_COOKIE) {
      return part.slice(separator + 1).trim() || undefined;
    }
  }

  return undefined;
}
