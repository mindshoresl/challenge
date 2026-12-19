const LOGIN_PATH = '/login';

/** Accepts only paths inside this app. Anything else (other sites, `//host`, `/\host`) becomes `/`. */
export function safeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return '/';
  }

  try {
    const url = new URL(value, 'http://internal.invalid');
    if (url.origin !== 'http://internal.invalid') return '/';
  } catch {
    return '/';
  }

  return value;
}

/** Where someone goes once signed in: the page they asked for, or else into the application. */
export function afterAuthPath(next: string | null): string {
  const destination = safeNextPath(next);
  return destination === '/' ? '/explorar' : destination;
}

/** The login screen, remembering where the person was going. */
export function loginPath(next: string): string {
  const destination = safeNextPath(next);
  return destination === '/' ? LOGIN_PATH : `${LOGIN_PATH}?next=${encodeURIComponent(destination)}`;
}

/** Carries the destination from one auth screen to the other (login <-> register). */
export function withNext(path: string, next: string | null): string {
  const destination = safeNextPath(next);
  return destination === '/' ? path : `${path}?next=${encodeURIComponent(destination)}`;
}
