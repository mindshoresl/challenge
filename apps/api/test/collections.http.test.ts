import 'reflect-metadata';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  collectionDetailSchema,
  collectionListResponseSchema,
  collectionSummarySchema,
  errorResponseSchema,
  imageSchema,
  MAX_COLLECTIONS_PER_USER,
  MAX_IMAGES_PER_COLLECTION,
  timelineResponseSchema,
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
import { InMemoryAuthRepository } from './support/in-memory-auth.repository.js';
import { InMemoryCollectionsRepository } from './support/in-memory-collections.repository.js';
import { InMemoryImagesRepository } from './support/in-memory-images.repository.js';

const env = loadEnv({
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/db',
  LOG_LEVEL: 'silent',
  RATE_LIMIT_PER_MINUTE: '10000',
});

const images = new InMemoryImagesRepository();
const collections = new InMemoryCollectionsRepository(images);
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
    patch: (url: string, body: object) => auth(request(server).patch(`/api/${url}`)).send(body),
    delete: (url: string) => auth(request(server).delete(`/api/${url}`)),
  };
}

async function createCollection(token: string, name = 'Marte'): Promise<string> {
  const response = await api(token).post('collections', { name, description: '' }).expect(201);
  return collectionSummarySchema.parse(response.body).id;
}

async function detail(token: string, id: string) {
  const response = await api(token).get(`collections/${id}`).expect(200);
  return collectionDetailSchema.parse(response.body);
}

const add = (token: string, id: string, imageId: string) =>
  api(token).post(`collections/${id}/items`, { imageId });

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
  collections.rows.length = 0;
  images.images.clear();
  await images.upsertImages([newImage(1), newImage(2), newImage(3), newImage(4), newImage(5)]);
});

afterAll(async () => {
  await app.close();
});

describe('collections', () => {
  it('requires a session', async () => {
    await api().get('collections').expect(401);
  });

  it('creates, lists, edits and deletes', async () => {
    const id = await createCollection(ana);
    for (const image of [1, 2, 3, 4, 5]) await add(ana, id, `img-${image}`).expect(204);

    const list = collectionListResponseSchema.parse((await api(ana).get('collections')).body);
    expect(list.total).toBe(1);
    expect(list.items[0]).toMatchObject({ name: 'Marte', imageCount: 5 });
    expect(list.items[0]?.thumbnails).toHaveLength(4);

    const edited = await api(ana).patch(`collections/${id}`, { name: 'Rojo' }).expect(200);
    expect(edited.body).toMatchObject({ name: 'Rojo', imageCount: 5 });

    await api(ana).delete(`collections/${id}`).expect(204);
    await api(ana).get(`collections/${id}`).expect(404);
    expect(images.images.size).toBe(5);
  });

  it('rejects a repeated name and invalid bodies', async () => {
    await createCollection(ana);

    const repeated = await api(ana)
      .post('collections', { name: ' Marte ', description: '' })
      .expect(409);
    expect(errorResponseSchema.parse(repeated.body).error.details[0]?.path).toBe('name');

    await api(ana).post('collections', { name: '', description: '' }).expect(400);
    await api(ana)
      .post('collections', { name: 'a'.repeat(81), description: '' })
      .expect(400);
    // Another user can use the same name.
    await createCollection(beto);
  });

  it('adds an image once, in several collections', async () => {
    const first = await createCollection(ana);
    const second = await createCollection(ana, 'Favoritas');

    await add(ana, first, 'img-1').expect(204);
    await add(ana, first, 'img-1').expect(204);
    await add(ana, second, 'img-1').expect(204);
    await add(ana, first, 'nope').expect(404);

    expect((await detail(ana, first)).items).toHaveLength(1);
    expect((await detail(ana, second)).items).toHaveLength(1);
  });

  it('reorders, edits notes and removes', async () => {
    const id = await createCollection(ana);
    for (const image of [1, 2, 3]) await add(ana, id, `img-${image}`);

    await api(ana)
      .patch(`collections/${id}/items/img-3`, { position: 0, note: 'Primera' })
      .expect(204);
    await api(ana).delete(`collections/${id}/items/img-1`).expect(204);

    const { items } = await detail(ana, id);
    expect(items.map((item) => [item.image.id, item.position, item.note])).toEqual([
      ['img-3', 0, 'Primera'],
      ['img-2', 1, ''],
    ]);

    await api(ana).patch(`collections/${id}/items/img-1`, { position: 0 }).expect(404);
    await api(ana)
      .patch(`collections/${id}/items/img-2`, { note: 'a'.repeat(501) })
      .expect(400);
  });

  it('enforces the maximum of collections and of images', async () => {
    const id = await createCollection(ana);
    for (let index = 1; index < MAX_COLLECTIONS_PER_USER; index++) {
      await collections.create('ana', { name: `C${index}`, description: '' }, Infinity);
    }
    const full = await api(ana).post('collections', { name: 'Otra', description: '' }).expect(409);
    expect(code(full)).toBe('CONFLICT');

    const ids = await images.upsertImages(
      Array.from({ length: MAX_IMAGES_PER_COLLECTION + 1 }, (_, index) => newImage(index + 100)),
    );
    for (const imageId of ids.slice(0, MAX_IMAGES_PER_COLLECTION)) {
      await collections.addItem('ana', id, imageId, Infinity);
    }

    expect(code(await add(ana, id, ids.at(-1)!).expect(409))).toBe('CONFLICT');
  });
});

describe('ownership', () => {
  it('answers 404 to anyone but the owner, and changes nothing', async () => {
    const id = await createCollection(ana);
    await add(ana, id, 'img-1');

    await api(beto).get(`collections/${id}`).expect(404);
    await api(beto).patch(`collections/${id}`, { name: 'Mía' }).expect(404);
    await api(beto).delete(`collections/${id}`).expect(404);
    await add(beto, id, 'img-2').expect(404);
    await api(beto).patch(`collections/${id}/items/img-1`, { note: 'x' }).expect(404);
    await api(beto).delete(`collections/${id}/items/img-1`).expect(404);
    const list = await api(beto).get('collections').expect(200);

    expect(list.body.items).toEqual([]);
    expect(await detail(ana, id)).toMatchObject({
      name: 'Marte',
      items: [{ image: { id: 'img-1' }, note: '' }],
    });
  });
});

describe('timeline', () => {
  const read = async (id: string, query = '') => {
    const response = await api(ana).get(`collections/${id}/timeline${query}`).expect(200);
    return timelineResponseSchema.parse(response.body);
  };

  it('answers an empty collection with no groups', async () => {
    const id = await createCollection(ana);

    expect(await read(id)).toEqual({ groupBy: 'day', imageCount: 0, groups: [] });
  });

  it('groups the images by date, with the scale it is asked for', async () => {
    const id = await createCollection(ana);
    const [old, recent] = await images.upsertImages([
      { ...newImage(10), takenAt: new Date('1969-07-20T00:00:00Z') },
      { ...newImage(11), takenAt: new Date('2023-01-01T00:00:00Z') },
    ]);
    for (const imageId of [recent!, old!, 'img-1']) await add(ana, id, imageId).expect(204);

    const timeline = await read(id);
    expect(timeline.groupBy).toBe('year');
    expect(timeline.groups.map((group) => [group.period, group.count])).toEqual([
      ['1969', 1],
      ['2023', 1],
      [null, 1],
    ]);
    expect((await read(id, '?groupBy=day')).groups[0]?.period).toBe('1969-07-20');
    await api(ana).get(`collections/${id}/timeline?groupBy=week`).expect(400);
  });

  it('is only for the owner', async () => {
    const id = await createCollection(ana);

    await api().get(`collections/${id}/timeline`).expect(401);
    await api(beto).get(`collections/${id}/timeline`).expect(404);
  });
});

describe('optional session on public image routes', () => {
  it('tells each user in which of their collections the image is', async () => {
    const id = await createCollection(ana);
    await add(ana, id, 'img-1');
    const read = async (token?: string) =>
      imageSchema.parse((await api(token).get('images/img-1').expect(200)).body).collectionIds;

    expect(await read(ana)).toEqual([id]);
    expect(await read(beto)).toEqual([]);
    expect(await read()).toBeUndefined();
  });

  it('treats an expired token as an anonymous visit', async () => {
    const jwt = app.get(JwtService, { strict: false });
    const expired = await jwt.signAsync({ sub: 'ana' }, { expiresIn: -10 });

    const response = await api(expired).get('images/img-1').expect(200);

    expect(response.body).not.toHaveProperty('collectionIds');
  });
});
