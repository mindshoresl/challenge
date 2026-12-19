import 'reflect-metadata';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  collectionSummarySchema,
  errorResponseSchema,
  semanticSearchResponseSchema,
} from '@orbita/contracts';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { AppError } from '../src/common/errors/app-error.js';
import { loadEnv } from '../src/config/env.js';
import { AiProvider } from '../src/modules/ai/ai-provider.js';
import { MockAiProvider } from '../src/modules/ai/providers/mock.provider.js';
import { AuthRepository } from '../src/modules/auth/auth.repository.js';
import { CollectionsRepository } from '../src/modules/collections/collections.repository.js';
import { MembershipRepository } from '../src/modules/collections/membership/membership.repository.js';
import { ImagesRepository } from '../src/modules/images/images.repository.js';
import type { NewImage } from '../src/modules/images/sources/image-source.js';
import { SemanticSearchRepository } from '../src/modules/semantic-search/semantic-search.repository.js';
import { InMemoryAuthRepository } from './support/in-memory-auth.repository.js';
import { InMemoryCollectionsRepository } from './support/in-memory-collections.repository.js';
import { InMemoryImagesRepository } from './support/in-memory-images.repository.js';
import { InMemorySemanticRepository } from './support/in-memory-semantic.repository.js';

const env = loadEnv({
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/db',
  LOG_LEVEL: 'silent',
  RATE_LIMIT_PER_MINUTE: '10000',
});

/** Behaves like a real provider, with vectors chosen by each test. */
class KnownVectorsProvider extends MockAiProvider {
  override readonly embeddingModel = 'known';
  override readonly comparesMeaning = true;
}

const provider = new KnownVectorsProvider();
const embed = vi.spyOn(provider, 'embed');
const images = new InMemoryImagesRepository();
const collections = new InMemoryCollectionsRepository(images);
const embeddings = new InMemorySemanticRepository(images);
let app: NestExpressApplication;
let ana: string;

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

const entry = (imageId: string, vector: number[], model = 'known') => ({
  imageId,
  vector,
  model,
  contentHash: 'x',
});

const bearer = () => ({ Authorization: `Bearer ${ana}` });
const get = (query: string) =>
  request(app.getHttpServer()).get(`/api/images/semantic-search?${query}`).set(bearer());
const search = async (query: string) =>
  semanticSearchResponseSchema.parse((await get(query).expect(200)).body);

async function save(imageId: string): Promise<void> {
  const created = await request(app.getHttpServer())
    .post('/api/collections')
    .set(bearer())
    .send({ name: `C ${imageId}`, description: '' })
    .expect(201);
  const { id } = collectionSummarySchema.parse(created.body);

  await request(app.getHttpServer())
    .post(`/api/collections/${id}/items`)
    .set(bearer())
    .send({ imageId })
    .expect(204);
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
    .overrideProvider(SemanticSearchRepository)
    .useValue(embeddings)
    .overrideProvider(AiProvider)
    .useValue(provider)
    .compile();

  app = moduleRef.createNestApplication<NestExpressApplication>({
    bodyParser: false,
    logger: false,
  });
  configureApp(app, env);
  await app.listen(0);

  ana = await app.get(JwtService, { strict: false }).signAsync({ sub: 'ana' });
});

beforeEach(async () => {
  embed.mockReset();
  embed.mockImplementation((texts) => Promise.resolve(texts.map(() => [1, 0])));
  collections.rows.length = 0;
  embeddings.rows.clear();
  images.images.clear();
  await images.upsertImages([1, 2, 3, 4].map(newImage));
});

afterAll(async () => {
  await app.close();
});

describe('GET /images/semantic-search', () => {
  it('needs a session and a description of 3 to 200 characters', async () => {
    await request(app.getHttpServer()).get('/api/images/semantic-search?q=marte').expect(401);
    await get('q=ab').expect(400);
    await get(`q=${'a'.repeat(201)}`).expect(400);
  });

  it('orders by similarity, applies the threshold and ignores other models', async () => {
    await embeddings.save([
      entry('img-1', [0.8, 0.6]),
      entry('img-2', [1, 0]),
      entry('img-3', [0, 1]),
      entry('img-4', [1, 0], 'another'),
    ]);

    const body = await search('q=orden+por+similitud');

    expect(body.items.map((item) => item.id)).toEqual(['img-2', 'img-1']);
    expect(body.items[0]?.similarity).toBeCloseTo(1);
    expect(body.items[0]?.collectionIds).toEqual([]);
    expect(body).toMatchObject({ total: 2, catalogSize: 3, mode: 'semantic' });
  });

  it('asks the provider once for a repeated description', async () => {
    await search('q=repetida');
    await search('q=Repetida');

    expect(embed).toHaveBeenCalledTimes(1);
    expect(embed).toHaveBeenCalledWith(['task: search result | query: repetida']);
  });
});

describe('indexing saved images', () => {
  it('calculates the vector of an image added to a collection', async () => {
    await save('img-1');

    await vi.waitFor(() => expect(embeddings.rows.get('img-1')?.model).toBe('known'));
  });

  it('saves the image even if the vector fails', async () => {
    embed.mockRejectedValue(new AppError('AI_UNAVAILABLE', 'Caído'));

    await save('img-2');

    await vi.waitFor(() => expect(embed).toHaveBeenCalled());
    expect(embeddings.rows.has('img-2')).toBe(false);
    expect(collections.rows[0]?.items).toHaveLength(1);
  });

  it('answers the error of the provider when searching', async () => {
    embed.mockRejectedValue(new AppError('AI_UNAVAILABLE', 'Caído'));

    const response = await get('q=sin+proveedor').expect(503);

    expect(errorResponseSchema.parse(response.body).error.code).toBe('AI_UNAVAILABLE');
  });
});
