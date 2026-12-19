import { describe, expect, it } from 'vitest';
import { afterAuthPath, loginPath, safeNextPath } from '../src/features/auth/lib/redirect';

describe('safeNextPath', () => {
  it('keeps internal paths with their query', () => {
    expect(safeNextPath('/cuenta')).toBe('/cuenta');
    expect(safeNextPath('/buscar?q=luna&page=2')).toBe('/buscar?q=luna&page=2');
  });

  it.each([
    'https://evil.example/robo',
    '//evil.example',
    '/\\evil.example',
    'javascript:alert(1)',
    'cuenta',
    '',
    null,
    undefined,
  ])('falls back to the home page for %s', (value) => {
    expect(safeNextPath(value)).toBe('/');
  });
});

describe('afterAuthPath', () => {
  it('goes into the application when no page was asked for', () => {
    expect(afterAuthPath(null)).toBe('/explorar');
    expect(afterAuthPath('//evil.example')).toBe('/explorar');
  });

  it('returns to the page that was asked for', () => {
    expect(afterAuthPath('/colecciones')).toBe('/colecciones');
  });
});

describe('loginPath', () => {
  it('remembers the destination', () => {
    expect(loginPath('/cuenta?tab=1')).toBe('/login?next=%2Fcuenta%3Ftab%3D1');
  });

  it('drops a destination that is not internal', () => {
    expect(loginPath('//evil.example')).toBe('/login');
  });
});
