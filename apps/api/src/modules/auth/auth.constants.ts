export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/** A token rotated this recently is not reuse: two tabs may renew at the same time. */
export const REFRESH_GRACE_MS = 10_000;

export const REFRESH_COOKIE = 'orbita_refresh';
/** The cookie is sent only to the auth routes. */
export const REFRESH_COOKIE_PATH = '/api/auth';
