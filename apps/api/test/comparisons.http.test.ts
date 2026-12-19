import 'reflect-metadata';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { comparisonSchema, errorResponseSchema } from '@orbita/contracts';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { loadEnv } from '../src/config/env.js';
import { AiProvider } from '../src/modules/ai/ai-provider.js';
import { MockAiProvider } from '../src/modules/ai/providers/mock.provider.js';
import { AuthRepository } from '../src/modules/auth/auth.repository.js';
import { ComparisonsRepository } from '../src/modules/comparisons/comparisons.repository.js';
import { ImagesRepository } from '../src/modules/images/images.repository.js';
import { InMemoryAuthRepository } from './support/in-memory-auth.repository.js';
import { InMemoryComparisonsRepository } from './support/in-memory-comparisons.repository.js';
import { InMemoryImagesRepository } from './support/in-memory-images.repository.js';

const env = loadEnv({
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/db',
  LOG_LEVEL: 'silent',
});

const images = new InMemoryImagesRepository();
const provider = new MockAiProvider();
const generate = vi.spyOn(provider, 'generateObject');
let app: NestExpressApplication;
let ana: string;
let beto: string;

const compare = (token: string, imageIds: string[]) =>
  request(app.getHttpServer())
    .post('/api/comparisons')
    .set({ Authorization: `Bearer ${token}` })
    .send({ imageIds });
const code = (response: request.Response) => errorResponseSchema.parse(response.body).error.code;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(env)] })
    .overrideProvider(AuthRepository)
    .useValue(new InMemoryAuthRepository())
    .overrideProvider(ImagesRepository)
    .useValue(images)
    .overrideProvider(ComparisonsRepository)
    .useValue(new InMemoryComparisonsRepository())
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
    [1, 2, 3, 4, 5].map((index) => ({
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

describe('comparisons', () => {
  it('requires a session', async () => {
    await request(app.getHttpServer())
      .post('/api/comparisons')
      .send({ imageIds: ['img-1', 'img-2'] })
      .expect(401);
  });

  it.each([
    ['fewer than two images', ['img-1']],
    ['more than four images', ['img-1', 'img-2', 'img-3', 'img-4', 'img-5']],
    ['repeated images', ['img-1', 'img-1']],
  ])('rejects %s', async (_case, ids) => {
    expect(code(await compare(ana, ids).expect(400))).toBe('VALIDATION_ERROR');
  });

  it('answers 404 for an unknown image without calling the provider', async () => {
    await compare(ana, ['img-1', 'nope']).expect(404);
    expect(generate).not.toHaveBeenCalled();
  });

  it('generates once for the same images in any order and for any user', async () => {
    const first = await compare(ana, ['img-2', 'img-1']).expect(200);
    const second = await compare(beto, ['img-1', 'img-2']).expect(200);

    expect(comparisonSchema.parse(first.body).imageIds).toEqual(['img-1', 'img-2']);
    expect(second.body).toEqual(first.body);
    expect(generate).toHaveBeenCalledTimes(1);
  });
});
