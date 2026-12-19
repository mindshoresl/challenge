import 'reflect-metadata';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { errorResponseSchema, imageEnrichmentSchema } from '@orbita/contracts';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { loadEnv } from '../src/config/env.js';
import { AiProvider } from '../src/modules/ai/ai-provider.js';
import { MockAiProvider } from '../src/modules/ai/providers/mock.provider.js';
import { AuthRepository } from '../src/modules/auth/auth.repository.js';
import { EnrichmentRepository } from '../src/modules/enrichment/enrichment.repository.js';
import { ImagesRepository } from '../src/modules/images/images.repository.js';
import { InMemoryAuthRepository } from './support/in-memory-auth.repository.js';
import { InMemoryEnrichmentRepository } from './support/in-memory-enrichment.repository.js';
import { InMemoryImagesRepository } from './support/in-memory-images.repository.js';

const env = loadEnv({
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/db',
  LOG_LEVEL: 'silent',
  AI_DAILY_LIMIT: '2',
});

const images = new InMemoryImagesRepository();
const provider = new MockAiProvider();
const generate = vi.spyOn(provider, 'generateObject');
let app: NestExpressApplication;
let ana: string;
let beto: string;

const url = (imageId: string) => `/api/images/${imageId}/enrichment`;
const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
const read = (token: string, imageId: string) =>
  request(app.getHttpServer()).get(url(imageId)).set(bearer(token));
const create = (token: string, imageId: string) =>
  request(app.getHttpServer()).post(url(imageId)).set(bearer(token));
const code = (response: request.Response) => errorResponseSchema.parse(response.body).error.code;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(env)] })
    .overrideProvider(AuthRepository)
    .useValue(new InMemoryAuthRepository())
    .overrideProvider(ImagesRepository)
    .useValue(images)
    .overrideProvider(EnrichmentRepository)
    .useValue(new InMemoryEnrichmentRepository())
    .overrideProvider(AiProvider)
    .useValue(provider)
    .compile();

  app = moduleRef.createNestApplication<NestExpressApplication>({
    bodyParser: false,
    logger: false,
  });
  configureApp(app, env);
  await app.listen(0);

  await images.upsertImages(
    [1, 2, 3, 4, 5, 6].map((index) => ({
      source: 'LIBRARY',
      sourceId: `PIA${index}`,
      title: `Imagen ${index}`,
      description: null,
      takenAt: null,
      mission: null,
      rover: null,
      camera: null,
      sol: null,
      thumbUrl: `https://images-assets.nasa.gov/${index}~thumb.jpg`,
      mediumUrl: `https://images-assets.nasa.gov/${index}~medium.jpg`,
      originalUrl: `https://images-assets.nasa.gov/${index}~orig.jpg`,
      credit: null,
      keywords: [],
    })),
  );

  const jwt = app.get(JwtService, { strict: false });
  ana = await jwt.signAsync({ sub: 'ana' });
  beto = await jwt.signAsync({ sub: 'beto' });
});

afterAll(async () => {
  await app.close();
});

// The tests share the saved results and the daily count: they run in order.
describe('image enrichment', () => {
  it('answers 404 for an unknown image and before generating', async () => {
    await read(ana, 'nope').expect(404);
    await create(ana, 'nope').expect(404);
    await read(ana, 'img-1').expect(404);
    expect(generate).not.toHaveBeenCalled();
  });

  it('generates once and shares the result between users', async () => {
    const first = await create(ana, 'img-1').expect(200);
    expect(imageEnrichmentSchema.parse(first.body).content.summary).toContain('ejemplo');

    await create(ana, 'img-1').expect(200);
    await create(beto, 'img-1').expect(200);
    const saved = await read(beto, 'img-1').expect(200);

    expect(saved.body).toEqual(first.body);
    expect(generate).toHaveBeenCalledTimes(1);
  });

  it('calls the provider once for simultaneous requests', async () => {
    generate.mockClear();

    await Promise.all([create(ana, 'img-2').expect(200), create(ana, 'img-2').expect(200)]);

    expect(generate).toHaveBeenCalledTimes(1);
  });

  it('limits generations per user and day, not reading', async () => {
    // Ana already generated two images, which is the limit of this test.
    expect(code(await create(ana, 'img-3').expect(429))).toBe('RATE_LIMITED');

    await create(ana, 'img-1').expect(200);
    await read(ana, 'img-1').expect(200);
    await create(beto, 'img-4').expect(200);
  });

  it('needs no session, and limits a visitor by address', async () => {
    const visitor = (imageId: string) => request(app.getHttpServer()).post(url(imageId));

    await visitor('img-1').expect(200);
    await request(app.getHttpServer()).get(url('img-1')).expect(200);

    await visitor('img-5').expect(200);
    await visitor('img-6').expect(200);
    expect(code(await visitor('img-3').expect(429))).toBe('RATE_LIMITED');
  });
});
