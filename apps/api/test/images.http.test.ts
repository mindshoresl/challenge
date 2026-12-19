import 'reflect-metadata';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import {
  errorResponseSchema,
  imageFiltersResponseSchema,
  imageSearchResponseSchema,
} from '@orbita/contracts';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { loadEnv } from '../src/config/env.js';
import { AppError } from '../src/common/errors/app-error.js';
import { AuthRepository } from '../src/modules/auth/auth.repository.js';
import { ImagesRepository } from '../src/modules/images/images.repository.js';
import { NasaHttpClient } from '../src/modules/images/sources/nasa-http.client.js';
import { nasaFixture } from './support/fixtures.js';
import { InMemoryAuthRepository } from './support/in-memory-auth.repository.js';
import { InMemoryImagesRepository } from './support/in-memory-images.repository.js';

const env = loadEnv({
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/db',
  LOG_LEVEL: 'silent',
  TRUST_PROXY: '1',
  NASA_RATE_LIMIT_PER_MINUTE: '3',
});

let app: NestExpressApplication;
const repository = new InMemoryImagesRepository();
const nasa = { calls: 0, down: false };
let ipCounter = 0;

const fakeNasa = {
  async getJson(): Promise<unknown> {
    nasa.calls++;
    // Long enough for a second request to arrive while this one is in flight.
    await new Promise((resolve) => setTimeout(resolve, 30));
    if (nasa.down) throw new AppError('NASA_UNAVAILABLE', 'NASA no responde');
    return nasaFixture('library-search');
  },
};

/** Each request comes from its own IP unless the test says otherwise. */
function get(url: string, ip = `10.1.0.${++ipCounter}`) {
  return request(app.getHttpServer()).get(url).set('X-Forwarded-For', ip);
}

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(env)] })
    .overrideProvider(AuthRepository)
    .useValue(new InMemoryAuthRepository())
    .overrideProvider(ImagesRepository)
    .useValue(repository)
    .overrideProvider(NasaHttpClient)
    .useValue(fakeNasa)
    .compile();

  app = moduleRef.createNestApplication<NestExpressApplication>({
    bodyParser: false,
    logger: false,
  });
  configureApp(app, env);
  // Listening once lets two requests run at the same time against the same server.
  await app.listen(0);
});

beforeEach(() => {
  repository.images.clear();
  repository.cache.clear();
  nasa.calls = 0;
  nasa.down = false;
});

afterAll(async () => {
  await app.close();
});

describe('GET /images/search', () => {
  it('is public and returns our own ids', async () => {
    const response = await get('/api/images/search?q=mars').expect(200);

    const body = imageSearchResponseSchema.parse(response.body);
    expect(body).toMatchObject({ page: 1, pageSize: 24, total: 3068, stale: false });
    expect(body.items.map((item) => item.id)).toEqual(['img-1', 'img-2']);
  });

  it('does not call NASA again for the same search, nor duplicate images', async () => {
    await get('/api/images/search?q=mars').expect(200);
    await get('/api/images/search?q=MARS').expect(200);
    expect(nasa.calls).toBe(1);

    repository.expireCache();
    await get('/api/images/search?q=mars').expect(200);

    expect(nasa.calls).toBe(2);
    expect(repository.images.size).toBe(2);
  });

  it('shares one call between identical simultaneous searches', async () => {
    await Promise.all([get('/api/images/search?q=moon'), get('/api/images/search?q=moon')]);

    expect(nasa.calls).toBe(1);
  });

  it('serves the expired entry when NASA fails', async () => {
    await get('/api/images/search?q=mars').expect(200);
    repository.expireCache();
    nasa.down = true;

    const response = await get('/api/images/search?q=mars').expect(200);

    expect(imageSearchResponseSchema.parse(response.body).stale).toBe(true);
  });

  it('answers 503 when NASA fails and there is nothing saved', async () => {
    nasa.down = true;

    const response = await get('/api/images/search?q=mars').expect(503);

    expect(errorResponseSchema.parse(response.body).error.code).toBe('NASA_UNAVAILABLE');
  });

  it('rejects invalid combinations and unknown missions', async () => {
    const mixed = await get('/api/images/search?mode=library&rover=curiosity').expect(400);
    const mission = await get('/api/images/search?mission=nada').expect(400);

    expect(errorResponseSchema.parse(mixed.body).error.details[0]?.path).toBe('rover');
    expect(errorResponseSchema.parse(mission.body).error.details[0]?.path).toBe('mission');
    expect(nasa.calls).toBe(0);
  });

  it('limits searches per IP', async () => {
    for (let index = 0; index < 3; index++) {
      await get('/api/images/search', '192.0.2.90').expect(200);
    }

    await get('/api/images/search', '192.0.2.90').expect(429);
    await get('/api/images/filters', '192.0.2.90').expect(200);
  });
});

describe('GET /images/filters and /images/:id', () => {
  it('lists rovers, cameras and missions', async () => {
    const response = await get('/api/images/filters').expect(200);

    const filters = imageFiltersResponseSchema.parse(response.body);
    expect(filters.rovers.map((rover) => rover.id)).toEqual(['curiosity', 'perseverance']);
    expect(filters.missions.length).toBeGreaterThan(0);
  });

  it('returns a saved image and 404 for an unknown one', async () => {
    await get('/api/images/search?q=mars').expect(200);

    const found = await get('/api/images/img-1').expect(200);
    expect(found.body).toMatchObject({ id: 'img-1', sourceId: 'PIA24915' });

    await get('/api/images/nope').expect(404);
  });
});
