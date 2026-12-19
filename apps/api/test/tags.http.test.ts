import 'reflect-metadata';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  collectionDetailSchema,
  collectionSummarySchema,
  errorResponseSchema,
  imageTagsResponseSchema,
  tagListResponseSchema,
  tagSuggestionsResponseSchema,
} from '@orbita/contracts';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { loadEnv } from '../src/config/env.js';
import { AuthRepository } from '../src/modules/auth/auth.repository.js';
import { CollectionsRepository } from '../src/modules/collections/collections.repository.js';
import { MembershipRepository } from '../src/modules/collections/membership/membership.repository.js';
import { ImagesRepository } from '../src/modules/images/images.repository.js';
import type { NewImage } from '../src/modules/images/sources/image-source.js';
import { pickSuggestions } from '../src/modules/tags/tag-suggestions.js';
import { TagsRepository } from '../src/modules/tags/tags.repository.js';
import { InMemoryAuthRepository } from './support/in-memory-auth.repository.js';
import { InMemoryCollectionsRepository } from './support/in-memory-collections.repository.js';
import { InMemoryImagesRepository } from './support/in-memory-images.repository.js';
import { InMemoryTagsRepository } from './support/in-memory-tags.repository.js';

const env = loadEnv({
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/db',
  LOG_LEVEL: 'silent',
  RATE_LIMIT_PER_MINUTE: '10000',
});

const images = new InMemoryImagesRepository();
const tags = new InMemoryTagsRepository();
const collections = new InMemoryCollectionsRepository(images, tags);
let app: NestExpressApplication;
let ana: string;
let beto: string;

const newImage = (index: number): NewImage => ({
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
});

function api(token?: string) {
  const server = app.getHttpServer();
  const auth = (test: request.Test) =>
    token ? test.set('Authorization', `Bearer ${token}`) : test;

  return {
    get: (url: string) => auth(request(server).get(`/api/${url}`)),
    post: (url: string, body: object) => auth(request(server).post(`/api/${url}`)).send(body),
    put: (url: string, body: object) => auth(request(server).put(`/api/${url}`)).send(body),
    patch: (url: string, body: object) => auth(request(server).patch(`/api/${url}`)).send(body),
    delete: (url: string) => auth(request(server).delete(`/api/${url}`)),
  };
}

const manual = (...names: string[]) => ({
  tags: names.map((name) => ({ name, origin: 'MANUAL' })),
});

async function tagImage(token: string, imageId: string, ...names: string[]) {
  const response = await api(token)
    .put(`images/${imageId}/tags`, manual(...names))
    .expect(200);
  return imageTagsResponseSchema.parse(response.body).items;
}

async function listTags(token: string) {
  const response = await api(token).get('tags').expect(200);
  return tagListResponseSchema.parse(response.body).items;
}

const code = (response: request.Response) => errorResponseSchema.parse(response.body).error.code;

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
    .overrideProvider(TagsRepository)
    .useValue(tags)
    .compile();

  app = moduleRef.createNestApplication<NestExpressApplication>({
    bodyParser: false,
    logger: false,
  });
  configureApp(app, env);
  await app.listen(0);

  const jwt = app.get(JwtService, { strict: false });
  ana = await jwt.signAsync({ sub: 'ana' });
  beto = await jwt.signAsync({ sub: 'beto' });
});

beforeEach(async () => {
  tags.rows = [];
  tags.links = [];
  collections.rows.length = 0;
  images.images.clear();
  await images.upsertImages([newImage(1), newImage(2), newImage(3)]);
});

afterAll(async () => {
  await app.close();
});

describe('image tags', () => {
  it('requires a session', async () => {
    await api().get('tags').expect(401);
    await api().get('images/img-1/tags').expect(401);
  });

  it('replaces the whole list and counts the uses', async () => {
    await tagImage(ana, 'img-1', 'Polvo', 'Roca');
    await tagImage(ana, 'img-2', 'polvo');
    const saved = await tagImage(ana, 'img-1', '  Polvo ', 'Cielo');

    expect(saved.map((tag) => tag.name).sort()).toEqual(['Cielo', 'Polvo']);
    expect((await listTags(ana)).map((tag) => [tag.name, tag.count])).toEqual([
      ['Cielo', 1],
      ['Polvo', 2],
      ['Roca', 0],
    ]);
  });

  it('does not duplicate tags that only differ in capitals or accents', async () => {
    const saved = await tagImage(ana, 'img-1', 'Cráter', 'crater', 'año', 'ano');

    expect(saved.map((tag) => tag.name).sort()).toEqual(['Cráter', 'ano', 'año']);
  });

  it('enforces the maximums and the image', async () => {
    const many = Array.from({ length: 11 }, (_, index) => `t${index}`);

    await api(ana)
      .put('images/img-1/tags', manual(...many))
      .expect(400);
    await api(ana)
      .put('images/img-1/tags', manual('a'.repeat(31)))
      .expect(400);
    await api(ana).put('images/nope/tags', manual('Roca')).expect(404);
  });

  it('renames, rejects a name that exists and deletes', async () => {
    await tagImage(ana, 'img-1', 'Roca', 'Polvo');
    const [polvo, roca] = await listTags(ana);

    const conflict = await api(ana).patch(`tags/${roca!.id}`, { name: 'POLVO' }).expect(409);
    expect(code(conflict)).toBe('CONFLICT');
    const renamed = await api(ana).patch(`tags/${roca!.id}`, { name: 'Rocas' }).expect(200);
    expect(renamed.body).toEqual({ id: roca!.id, name: 'Rocas', count: 1 });

    await api(ana).delete(`tags/${polvo!.id}`).expect(204);
    expect((await listTags(ana)).map((tag) => tag.name)).toEqual(['Rocas']);
  });

  it('keeps the tags of each user apart', async () => {
    await tagImage(ana, 'img-1', 'Roca');
    const [roca] = await listTags(ana);

    expect(await listTags(beto)).toEqual([]);
    expect((await api(beto).get('images/img-1/tags').expect(200)).body).toEqual({ items: [] });
    await api(beto).patch(`tags/${roca!.id}`, { name: 'Mía' }).expect(404);
    await api(beto).delete(`tags/${roca!.id}`).expect(404);

    await tagImage(beto, 'img-1');
    expect((await listTags(ana))[0]).toMatchObject({ name: 'Roca', count: 1 });
  });
});

describe('tag filter of a collection', () => {
  it('shows only the images that have every tag', async () => {
    const created = await api(ana).post('collections', { name: 'Marte', description: '' });
    const { id } = collectionSummarySchema.parse(created.body);
    for (const imageId of ['img-1', 'img-2', 'img-3']) {
      await api(ana).post(`collections/${id}/items`, { imageId }).expect(204);
    }
    await tagImage(ana, 'img-1', 'Roca', 'Polvo');
    await tagImage(ana, 'img-2', 'Roca');
    const [polvo, roca] = await listTags(ana);

    const filtered = async (query: string) => {
      const response = await api(ana).get(`collections/${id}?${query}`).expect(200);
      const detail = collectionDetailSchema.parse(response.body);
      expect(detail.imageCount).toBe(3);
      return detail.items.map((item) => item.image.id);
    };

    expect(await filtered(`tag=${roca!.id}`)).toEqual(['img-1', 'img-2']);
    expect(await filtered(`tag=${roca!.id}&tag=${polvo!.id}`)).toEqual(['img-1']);
    await api(beto).get(`collections/${id}?tag=${roca!.id}`).expect(404);
  });
});

describe('tag suggestions', () => {
  it('proposes without saving anything', async () => {
    const response = await api(ana).post('images/img-1/tags/suggestions', {}).expect(200);
    const { items } = tagSuggestionsResponseSchema.parse(response.body);

    expect(items.length).toBeGreaterThanOrEqual(3);
    expect(await listTags(ana)).toEqual([]);
  });

  it('puts the known tags first, as written, and drops what the image has', () => {
    const proposed = ['cielo', 'crater', 'Roca', 'ROCA', ' ', 'a'.repeat(31)];

    expect(pickSuggestions(proposed, ['Cráter', 'Roca'], ['roca'])).toEqual(['Cráter', 'cielo']);
  });
});
