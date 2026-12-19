import 'reflect-metadata';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { errorResponseSchema, sessionResponseSchema } from '@orbita/contracts';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { loadEnv } from '../src/config/env.js';
import { AuthRepository } from '../src/modules/auth/auth.repository.js';
import { InMemoryAuthRepository } from './support/in-memory-auth.repository.js';

const env = loadEnv({
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/db',
  LOG_LEVEL: 'silent',
  TRUST_PROXY: '1',
  AUTH_RATE_LIMIT_PER_MINUTE: '5',
});

const account = { email: 'ana@example.com', password: 'una-clave-larga', displayName: 'Ana' };

let app: NestExpressApplication;
let repository: InMemoryAuthRepository;
let ipCounter = 0;

/** Each test comes from its own IP, so the rate limit of one does not leak into another. */
function api(ip = `10.0.0.${++ipCounter}`) {
  const server = app.getHttpServer();
  const withIp = (test: request.Test) => test.set('X-Forwarded-For', ip);

  return {
    get: (url: string) => withIp(request(server).get(url)),
    post: (url: string) => withIp(request(server).post(url)),
  };
}

function refreshCookie(response: request.Response): string {
  const cookies = response.headers['set-cookie'] as unknown as string[] | undefined;
  const cookie = cookies?.find((value) => value.startsWith('orbita_refresh='));
  if (!cookie) throw new Error('La respuesta no trae la cookie de refresh');
  return cookie;
}

const cookieHeader = (setCookie: string) => setCookie.split(';')[0]!;

beforeAll(async () => {
  repository = new InMemoryAuthRepository();
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(env)] })
    .overrideProvider(AuthRepository)
    .useValue(repository)
    .compile();

  app = moduleRef.createNestApplication<NestExpressApplication>({
    bodyParser: false,
    logger: false,
  });
  configureApp(app, env);
  await app.init();
});

afterAll(async () => {
  await app.close();
});

describe('POST /auth/register', () => {
  it('creates the account and opens a session with a safe cookie', async () => {
    const response = await api().post('/api/auth/register').send(account).expect(201);

    const session = sessionResponseSchema.parse(response.body);
    expect(session.user).toMatchObject({ email: account.email, displayName: 'Ana' });

    const cookie = refreshCookie(response);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(cookie).toMatch(/Path=\/api\/auth/);
  });

  it('never returns the password or its hash', async () => {
    const response = await api()
      .post('/api/auth/register')
      .send({ ...account, email: 'sin-hash@example.com' })
      .expect(201);

    const text = JSON.stringify(response.body);
    expect(text).not.toContain(account.password);
    expect(text).not.toMatch(/argon2|passwordHash/);
  });

  it('rejects a duplicate email, also written in capitals', async () => {
    await api()
      .post('/api/auth/register')
      .send({ ...account, email: 'dup@example.com' })
      .expect(201);

    const response = await api()
      .post('/api/auth/register')
      .send({ ...account, email: 'DUP@Example.com' })
      .expect(409);

    expect(errorResponseSchema.parse(response.body).error.code).toBe('CONFLICT');
  });

  it('lists the invalid fields', async () => {
    const response = await api()
      .post('/api/auth/register')
      .send({ email: 'no-es-un-email', password: 'corta', displayName: '' })
      .expect(400);

    const paths = errorResponseSchema.parse(response.body).error.details.map((d) => d.path);
    expect(paths.sort()).toEqual(['displayName', 'email', 'password']);
  });
});

describe('POST /auth/login', () => {
  beforeAll(async () => {
    await api()
      .post('/api/auth/register')
      .send({ ...account, email: 'login@example.com' });
  });

  it('opens a session with the right credentials', async () => {
    const response = await api()
      .post('/api/auth/login')
      .send({ email: 'Login@example.com', password: account.password })
      .expect(200);

    expect(sessionResponseSchema.parse(response.body).user.email).toBe('login@example.com');
  });

  it('answers the same for a wrong password and for an unknown email', async () => {
    const wrongPassword = await api()
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'otra-clave-larga' })
      .expect(401);
    const unknownEmail = await api()
      .post('/api/auth/login')
      .send({ email: 'nadie@example.com', password: 'otra-clave-larga' })
      .expect(401);

    const strip = (body: unknown) => {
      const { error } = errorResponseSchema.parse(body);
      return { code: error.code, message: error.message, details: error.details };
    };
    expect(strip(wrongPassword.body)).toEqual(strip(unknownEmail.body));
  });

  it('limits attempts to 5 per minute per IP', async () => {
    const client = api('192.0.2.50');
    const attempt = () =>
      client
        .post('/api/auth/login')
        .send({ email: 'login@example.com', password: 'mala-clave-larga' });

    for (let index = 0; index < 5; index++) await attempt().expect(401);

    const response = await attempt().expect(429);
    expect(errorResponseSchema.parse(response.body).error.code).toBe('RATE_LIMITED');
    // Another IP is not affected.
    await api('192.0.2.51')
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'mala-clave-larga' })
      .expect(401);
  });
});

describe('sessions', () => {
  it('protects a route: no token and a bad token get 401, a good one gets the user', async () => {
    const registered = await api()
      .post('/api/auth/register')
      .send({ ...account, email: 'me@example.com' });
    const { accessToken } = sessionResponseSchema.parse(registered.body);

    await api().get('/api/auth/me').expect(401);
    await api().get('/api/auth/me').set('Authorization', 'Bearer falso').expect(401);

    const me = await api()
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect(me.body).toMatchObject({ email: 'me@example.com' });
  });

  it('refreshes with the cookie and rotates it', async () => {
    const registered = await api()
      .post('/api/auth/register')
      .send({ ...account, email: 'refresh@example.com' });
    const first = cookieHeader(refreshCookie(registered));

    const renewed = await api().post('/api/auth/refresh').set('Cookie', first).expect(200);

    sessionResponseSchema.parse(renewed.body);
    expect(cookieHeader(refreshCookie(renewed))).not.toBe(first);
  });

  it('refuses to refresh without a cookie', async () => {
    const response = await api().post('/api/auth/refresh').expect(401);

    expect(errorResponseSchema.parse(response.body).error.code).toBe('UNAUTHENTICATED');
  });

  it('after logout the previous refresh token no longer works', async () => {
    const registered = await api()
      .post('/api/auth/register')
      .send({ ...account, email: 'logout@example.com' });
    const cookie = cookieHeader(refreshCookie(registered));

    const loggedOut = await api().post('/api/auth/logout').set('Cookie', cookie).expect(204);
    expect(refreshCookie(loggedOut)).toMatch(/orbita_refresh=;/);

    await api().post('/api/auth/refresh').set('Cookie', cookie).expect(401);
  });
});
