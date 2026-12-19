import 'reflect-metadata';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  collectionSummarySchema,
  errorResponseSchema,
  exhibitionDraftSchema,
  exhibitionSchema,
  publicExhibitionSchema,
} from '@orbita/contracts';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { loadEnv } from '../src/config/env.js';
import { AiProvider } from '../src/modules/ai/ai-provider.js';
import { MockAiProvider } from '../src/modules/ai/providers/mock.provider.js';
import { AuthRepository } from '../src/modules/auth/auth.repository.js';
import { CollectionsRepository } from '../src/modules/collections/collections.repository.js';
import { MembershipRepository } from '../src/modules/collections/membership/membership.repository.js';
import { exhibitionSlug } from '../src/modules/exhibitions/exhibition-slug.js';
import { ExhibitionsRepository } from '../src/modules/exhibitions/exhibitions.repository.js';
import { ImagesRepository } from '../src/modules/images/images.repository.js';
import { InMemoryAuthRepository } from './support/in-memory-auth.repository.js';
import { InMemoryCollectionsRepository } from './support/in-memory-collections.repository.js';
import { InMemoryExhibitionsRepository } from './support/in-memory-exhibitions.repository.js';
import { InMemoryImagesRepository } from './support/in-memory-images.repository.js';

const env = loadEnv({
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/db',
  LOG_LEVEL: 'silent',
  RATE_LIMIT_PER_MINUTE: '10000',
});

const images = new InMemoryImagesRepository();
const collections = new InMemoryCollectionsRepository(images);
const exhibitions = new InMemoryExhibitionsRepository(collections);
const provider = new MockAiProvider();
const generate = vi.spyOn(provider, 'generateObject');
let app: NestExpressApplication;
let ana: string;
let beto: string;
let collectionId: string;

const PRIVATE_NOTE = 'nota que nadie debe ver';

function api(token?: string) {
  const server = app.getHttpServer();
  const auth = (test: request.Test) =>
    token ? test.set('Authorization', `Bearer ${token}`) : test;

  return {
    get: (url: string) => auth(request(server).get(`/api/${url}`)),
    post: (url: string, body: object = {}) => auth(request(server).post(`/api/${url}`)).send(body),
    patch: (url: string, body: object) => auth(request(server).patch(`/api/${url}`)).send(body),
    delete: (url: string) => auth(request(server).delete(`/api/${url}`)),
  };
}

const route = () => `collections/${collectionId}/exhibition`;
const code = (response: request.Response) => errorResponseSchema.parse(response.body).error.code;
const content = (title = 'Viaje a Marte', imageIds = ['img-3', 'img-1', 'img-2']) => ({
  title,
  introduction: 'Un recorrido.',
  aiAssisted: false,
  items: imageIds.map((imageId) => ({ imageId, text: `Escena ${imageId.slice(-1)}` })),
});

async function publish(body = content()) {
  const response = await api(ana).post(route(), body).expect(200);
  return exhibitionSchema.parse(response.body);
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
    .overrideProvider(ExhibitionsRepository)
    .useValue(exhibitions)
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
    [1, 2, 3, 4].map((index) => ({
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
      credit: 'NASA',
      keywords: [],
    })),
  );

  const jwt = app.get(JwtService, { strict: false });
  ana = await jwt.signAsync({ sub: 'ana' });
  beto = await jwt.signAsync({ sub: 'beto' });
});

beforeEach(async () => {
  collections.rows.length = 0;
  exhibitions.rows.clear();
  generate.mockClear();

  const created = await api(ana).post('collections', { name: 'Marte', description: '' });
  collectionId = collectionSummarySchema.parse(created.body).id;
  for (const imageId of ['img-1', 'img-2', 'img-3']) {
    await api(ana).post(`collections/${collectionId}/items`, { imageId }).expect(204);
  }
  await api(ana)
    .patch(`collections/${collectionId}/items/img-1`, { note: PRIVATE_NOTE })
    .expect(204);
});

afterAll(async () => {
  await app.close();
});

describe('exhibitions', () => {
  it('proposes a text for every image without saving or sending notes', async () => {
    const response = await api(ana).post(`${route()}/draft`).expect(200);

    const draft = exhibitionDraftSchema.parse(response.body);
    expect(draft.items.map((item) => item.imageId)).toEqual(['img-1', 'img-2', 'img-3']);
    expect(generate.mock.calls[0]![0].prompt).not.toContain(PRIVATE_NOTE);
    expect(exhibitions.rows.size).toBe(0);
  });

  it('does not propose for a collection with too few images', async () => {
    await api(ana).delete(`collections/${collectionId}/items/img-3`).expect(204);

    expect(code(await api(ana).post(`${route()}/draft`).expect(409))).toBe('CONFLICT');
    expect(generate).not.toHaveBeenCalled();
  });

  it('publishes a page that anyone can read, without private data', async () => {
    const { slug } = await publish();

    const response = await api().get(`exhibitions/${slug}`).expect(200);

    const page = publicExhibitionSchema.parse(response.body);
    expect(slug).toMatch(/^viaje-a-marte-[0-9a-f]{16}$/);
    expect(page.items.map((item) => item.image.title)).toEqual([
      'Imagen 3',
      'Imagen 1',
      'Imagen 2',
    ]);
    const body = JSON.stringify(response.body);
    for (const secret of [PRIVATE_NOTE, 'ana', 'img-1', collectionId, '"note"', '"userId"']) {
      expect(body).not.toContain(secret);
    }
  });

  it('keeps the address when it is published again', async () => {
    const first = await publish();
    const second = await publish(content('Otro título'));

    expect(second.slug).toBe(first.slug);
    expect((await api().get(`exhibitions/${first.slug}`)).body.title).toBe('Otro título');
  });

  it('does not change when the collection does', async () => {
    const { slug } = await publish();

    await api(ana).delete(`collections/${collectionId}/items/img-1`).expect(204);

    const response = await api().get(`exhibitions/${slug}`).expect(200);
    expect(publicExhibitionSchema.parse(response.body).items).toHaveLength(3);
  });

  it('stops answering once it is withdrawn', async () => {
    const { slug } = await publish();

    await api(ana).delete(route()).expect(204);

    await api().get(`exhibitions/${slug}`).expect(404);
    await api(ana).get(route()).expect(404);
  });

  it.each([
    ['fewer than three images', content('T', ['img-1', 'img-2'])],
    ['repeated images', content('T', ['img-1', 'img-1', 'img-2'])],
    ['an image of outside the collection', content('T', ['img-1', 'img-2', 'img-4'])],
    ['an empty title', content('')],
  ])('rejects %s', async (_case, body) => {
    expect(code(await api(ana).post(route(), body).expect(400))).toBe('VALIDATION_ERROR');
  });

  it('answers 404 to another person and requires a session', async () => {
    await publish();

    await api(beto).get(route()).expect(404);
    await api(beto).post(`${route()}/draft`).expect(404);
    await api(beto).post(route(), content()).expect(404);
    await api(beto).delete(route()).expect(404);
    await api().get(route()).expect(401);
    await api().post(route(), content()).expect(401);
    expect(exhibitions.rows.size).toBe(1);
  });

  it('builds a readable address from the title', () => {
    expect(exhibitionSlug('  ¡Atardecer: Año 1!  ', 'abc')).toBe('atardecer-ano-1-abc');
    expect(exhibitionSlug('***', 'abc')).toBe('exhibicion-abc');
  });
});
