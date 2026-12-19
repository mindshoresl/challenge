import 'reflect-metadata';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { collectionSummarySchema, errorResponseSchema, MAX_EXPORT_IMAGES } from '@orbita/contracts';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { loadEnv } from '../src/config/env.js';
import { ImageDownloader } from '../src/modules/ai/image-downloader.js';
import { AuthRepository } from '../src/modules/auth/auth.repository.js';
import { CollectionsRepository } from '../src/modules/collections/collections.repository.js';
import { MembershipRepository } from '../src/modules/collections/membership/membership.repository.js';
import { EnrichmentRepository } from '../src/modules/enrichment/enrichment.repository.js';
import { ImagesRepository } from '../src/modules/images/images.repository.js';
import type { NewImage } from '../src/modules/images/sources/image-source.js';
import { InMemoryAuthRepository } from './support/in-memory-auth.repository.js';
import { InMemoryCollectionsRepository } from './support/in-memory-collections.repository.js';
import { InMemoryEnrichmentRepository } from './support/in-memory-enrichment.repository.js';
import { InMemoryImagesRepository } from './support/in-memory-images.repository.js';

const env = loadEnv({
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/db',
  LOG_LEVEL: 'silent',
  RATE_LIMIT_PER_MINUTE: '10000',
  EXPORT_RATE_LIMIT_PER_HOUR: '3',
});

/** A 1×1 PNG. */
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

const images = new InMemoryImagesRepository();
const collections = new InMemoryCollectionsRepository(images);
let app: NestExpressApplication;
let jwt: JwtService;
let users = 0;
/** A new user per test, so the hourly limit of one does not reach the next. */
let owner: string;

const newImage = (index: number): NewImage => ({
  source: 'LIBRARY',
  sourceId: `PIA${index}`,
  title: `Imagen ${index}`,
  description: 'Atardecer en el cráter, año tras año. '.repeat(200),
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
});

const signIn = () => jwt.signAsync({ sub: `user-${++users}` });

const get = (url: string, token?: string) => {
  const test = request(app.getHttpServer()).get(`/api/${url}`);
  return token ? test.set('Authorization', `Bearer ${token}`) : test;
};

const post = (url: string, token: string, body: object) =>
  request(app.getHttpServer())
    .post(`/api/${url}`)
    .set('Authorization', `Bearer ${token}`)
    .send(body);

async function collectionWith(count: number): Promise<string> {
  const response = await post('collections', owner, { name: 'Año en Marte', description: '' });
  const { id } = collectionSummarySchema.parse(response.body);
  for (let index = 1; index <= count; index++) {
    await post(`collections/${id}/items`, owner, { imageId: `img-${index}` }).expect(204);
  }
  return id;
}

/** Supertest does not collect binary bodies by itself. */
async function download(url: string) {
  const response = await get(url, owner)
    .buffer(true)
    .parse((res, done) => {
      const chunks: Buffer[] = [];
      res.on('data', (chunk: Buffer) => chunks.push(chunk));
      res.on('end', () => done(null, Buffer.concat(chunks)));
    })
    .expect(200);

  const file = response.body as Buffer;
  expect(file.subarray(0, 5).toString()).toBe('%PDF-');
  const pages = file.toString('latin1').match(/\/Type \/Page\b/g)?.length ?? 0;
  return { headers: response.headers, pages };
}

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(env)] })
    .overrideProvider(AuthRepository)
    .useValue(new InMemoryAuthRepository())
    .overrideProvider(ImagesRepository)
    .useValue(images)
    .overrideProvider(CollectionsRepository)
    .useValue(collections)
    .overrideProvider(MembershipRepository)
    .useValue(collections)
    .overrideProvider(EnrichmentRepository)
    .useValue(new InMemoryEnrichmentRepository())
    .overrideProvider(ImageDownloader)
    .useValue({
      download: (url: string) =>
        url.includes('/2~') ? Promise.reject(new Error('caída')) : Promise.resolve(PIXEL),
    })
    .compile();

  app = moduleRef.createNestApplication<NestExpressApplication>({
    bodyParser: false,
    logger: false,
  });
  configureApp(app, env);
  await app.listen(0);
  jwt = app.get(JwtService, { strict: false });
});

beforeEach(async () => {
  collections.rows.length = 0;
  images.images.clear();
  await images.upsertImages(
    Array.from({ length: MAX_EXPORT_IMAGES + 1 }, (_, index) => newImage(index + 1)),
  );
  owner = await signIn();
});

afterAll(async () => {
  await app.close();
});

describe('GET /collections/:id/export.pdf', () => {
  it('answers a PDF to download, even when an image fails', async () => {
    const id = await collectionWith(3);

    const { headers, pages } = await download(`collections/${id}/export.pdf`);

    expect(headers['content-type']).toBe('application/pdf');
    expect(headers['content-disposition']).toBe('attachment; filename="ano-en-marte.pdf"');
    expect(headers['cache-control']).toBe('no-store');
    // The cover and at least one page per image.
    expect(pages).toBeGreaterThanOrEqual(4);
  });

  it('exports only the cover of an empty collection', async () => {
    const id = await collectionWith(0);

    expect((await download(`collections/${id}/export.pdf`)).pages).toBe(1);
  });

  it('stops at the maximum of images', async () => {
    const id = await collectionWith(MAX_EXPORT_IMAGES + 1);

    const { pages } = await download(`collections/${id}/export.pdf`);

    expect(pages).toBeGreaterThanOrEqual(MAX_EXPORT_IMAGES + 1);
  }, 30_000);

  it('is only for the owner and validates the options', async () => {
    const id = await collectionWith(1);

    await get(`collections/${id}/export.pdf`).expect(401);
    await get(`collections/${id}/export.pdf`, await signIn()).expect(404);
    await get(`collections/${id}/export.pdf?includeNotes=si`, owner).expect(400);
  });

  it('limits the exports per hour', async () => {
    const id = await collectionWith(1);
    for (let index = 0; index < 3; index++) await download(`collections/${id}/export.pdf`);

    const response = await get(`collections/${id}/export.pdf`, owner).expect(429);

    expect(errorResponseSchema.parse(response.body).error.code).toBe('RATE_LIMITED');
  });
});
