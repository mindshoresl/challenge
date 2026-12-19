import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../src/common/errors/app-error.js';
import { MockAiProvider } from '../src/modules/ai/providers/mock.provider.js';
import type { NewImage } from '../src/modules/images/sources/image-source.js';
import { buildCatalog } from '../src/modules/semantic-search/catalog/build-catalog.js';
import {
  type CatalogEntry,
  decodeVector,
  encodeVector,
  readCatalog,
  writeCatalog,
} from '../src/modules/semantic-search/catalog/catalog-file.js';
import { loadCatalog } from '../src/modules/semantic-search/catalog/load-catalog.js';
import { InMemoryImagesRepository } from './support/in-memory-images.repository.js';
import { InMemorySemanticRepository } from './support/in-memory-semantic.repository.js';

const image = (index: number): NewImage => ({
  source: 'LIBRARY',
  sourceId: `PIA${index}`,
  title: `Imagen ${index}`,
  description: null,
  takenAt: new Date('2020-01-01T00:00:00Z'),
  mission: null,
  rover: null,
  camera: null,
  sol: null,
  thumbUrl: 'https://images-assets.nasa.gov/thumb.jpg',
  mediumUrl: 'https://images-assets.nasa.gov/medium.jpg',
  originalUrl: 'https://images-assets.nasa.gov/orig.jpg',
  credit: null,
  keywords: [],
});

const entry = (index: number): CatalogEntry => ({
  image: image(index),
  model: 'known',
  contentHash: `hash-${index}`,
  vector: encodeVector([0.1, -0.05]),
});

describe('catalog', () => {
  it('keeps the direction of a vector in one byte per component', () => {
    expect(decodeVector(encodeVector([0.1, -0.05, 0]))).toEqual([127, -63, 0]);
  });

  it('writes and reads the file', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'catalog-'));
    const path = join(directory, 'catalog.jsonl.gz');

    expect(await readCatalog(path)).toEqual([]);
    await writeCatalog(path, [entry(1), entry(2)]);

    expect(await readCatalog(path)).toEqual([entry(1), entry(2)]);
    await rm(directory, { recursive: true });
  });

  it('loads only what is missing, so seeding twice writes nothing', async () => {
    const images = new InMemoryImagesRepository();
    const embeddings = new InMemorySemanticRepository(images);

    expect(await loadCatalog([entry(1), entry(2)], images, embeddings)).toBe(2);
    expect(await loadCatalog([entry(1), entry(2)], images, embeddings)).toBe(0);
    expect(embeddings.rows.size).toBe(2);
    expect(images.images.size).toBe(2);
  });

  it('resumes, skips what did not change and falls back to one text at a time', async () => {
    const ai = new MockAiProvider();
    const vectors = ai.embed.bind(ai);
    const embed = vi
      .spyOn(ai, 'embed')
      .mockImplementation((texts) =>
        texts.length > 1
          ? Promise.reject(new AppError('AI_INVALID_RESPONSE', 'Un solo vector'))
          : vectors(texts),
      );
    let saved: CatalogEntry[] = [];
    const build = () =>
      buildCatalog({
        images: [image(1), image(2)],
        previous: saved,
        ai,
        save: async (entries) => {
          saved = [...entries];
        },
        wait: async () => {},
      });

    expect(await build()).toBe(0);
    expect(saved).toHaveLength(2);

    embed.mockClear();
    expect(await build()).toBe(0);
    expect(embed).not.toHaveBeenCalled();
  });
});
