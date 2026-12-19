import { JwtService } from '@nestjs/jwt';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../src/common/errors/app-error.js';
import { loadEnv } from '../src/config/env.js';
import { REFRESH_GRACE_MS, REFRESH_TOKEN_TTL_MS } from '../src/modules/auth/auth.constants.js';
import { AuthService } from '../src/modules/auth/auth.service.js';
import { PasswordHasher } from '../src/modules/auth/password-hasher.js';
import { InMemoryAuthRepository } from './support/in-memory-auth.repository.js';

const env = loadEnv({
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/db',
});

const account = { email: 'ana@example.com', password: 'una-clave-larga', displayName: 'Ana' };

describe('AuthService: refresh token rotation', () => {
  let repository: InMemoryAuthRepository;
  let service: AuthService;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    repository = new InMemoryAuthRepository();
    service = new AuthService(
      repository.asRepository(),
      new PasswordHasher(),
      new JwtService({ secret: env.JWT_SECRET }),
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  async function signUp() {
    const session = await service.register(account);
    return session.refreshToken!.value;
  }

  it('rotates: the new token works and the old one is no longer current', async () => {
    const first = await signUp();

    const renewed = await service.refresh(first);

    expect(renewed.refreshToken?.value).toBeTruthy();
    expect(renewed.refreshToken?.value).not.toBe(first);
    expect(repository.tokens).toHaveLength(2);
    expect(repository.usable(repository.tokens[0]!.familyId)).toHaveLength(1);
  });

  it('inside the grace window a rotated token gets an access token and no new refresh token', async () => {
    const first = await signUp();
    await service.refresh(first);

    vi.advanceTimersByTime(REFRESH_GRACE_MS - 1);
    const again = await service.refresh(first);

    expect(again.accessToken).toBeTruthy();
    expect(again.refreshToken).toBeNull();
    expect(repository.tokens).toHaveLength(2);
  });

  it('outside the grace window reuse revokes the whole family', async () => {
    const first = await signUp();
    const second = (await service.refresh(first)).refreshToken!.value;

    vi.advanceTimersByTime(REFRESH_GRACE_MS + 1);
    await expect(service.refresh(first)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });

    // The legitimate holder of the newest token is out too: someone stole the family.
    await expect(service.refresh(second)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    expect(repository.usable(repository.tokens[0]!.familyId)).toHaveLength(0);
  });

  it('rejects an expired token', async () => {
    const first = await signUp();

    vi.advanceTimersByTime(REFRESH_TOKEN_TTL_MS + 1);

    await expect(service.refresh(first)).rejects.toBeInstanceOf(AppError);
  });

  it('rejects a missing or unknown token', async () => {
    await expect(service.refresh(undefined)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    await expect(service.refresh('inventado')).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
  });

  it('two simultaneous renewals leave a single usable token', async () => {
    const first = await signUp();
    const familyId = repository.tokens[0]!.familyId;

    const [a, b] = await Promise.all([service.refresh(first), service.refresh(first)]);

    const issued = [a, b].filter((session) => session.refreshToken !== null);
    expect(issued).toHaveLength(1);
    expect(repository.usable(familyId)).toHaveLength(1);
  });

  it('logout revokes the family, so the previous token stops working', async () => {
    const first = await signUp();
    const second = (await service.refresh(first)).refreshToken!.value;

    await service.logout(second);

    await expect(service.refresh(second)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
  });

  it('deletes expired tokens when someone logs in', async () => {
    await signUp();
    vi.advanceTimersByTime(REFRESH_TOKEN_TTL_MS + 1);

    await service.login({ email: account.email, password: account.password });

    expect(repository.tokens).toHaveLength(1);
  });
});
