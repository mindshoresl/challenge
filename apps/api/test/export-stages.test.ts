import { type CollectionDetail, MAX_EXPORT_IMAGES } from '@orbita/contracts';
import { describe, expect, it } from 'vitest';
import {
  DOWNLOAD_CONCURRENCY,
  downloadPictures,
} from '../src/modules/exports/download-pictures.js';
import {
  buildExportDocument,
  MAX_DESCRIPTION_LENGTH,
} from '../src/modules/exports/export-document.js';
import { exportFilename } from '../src/modules/exports/export-filename.js';

const collection = (images: number): CollectionDetail => ({
  id: 'c1',
  name: 'Año en Marte',
  description: '',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  imageCount: images,
  items: Array.from({ length: images }, (_, index) => ({
    note: 'Mi nota',
    position: index,
    addedAt: '2026-01-01T00:00:00.000Z',
    image: {
      id: `img-${index}`,
      source: 'MARS_RAW',
      sourceId: `${index}`,
      title: `Imagen ${index}`,
      description: 'a'.repeat(MAX_DESCRIPTION_LENGTH + 100),
      takenAt: '2023-05-01T23:00:00.000Z',
      mission: null,
      rover: 'curiosity',
      camera: 'MAHLI',
      sol: 100,
      thumbUrl: 'https://mars.nasa.gov/t.jpg',
      mediumUrl: 'https://mars.nasa.gov/m.jpg',
      originalUrl: 'https://mars.nasa.gov/o.jpg',
      credit: null,
      keywords: [],
    },
  })),
});

const build = (images: number, includeNotes = false) =>
  buildExportDocument({
    collection: collection(images),
    enrichments: new Map(),
    pictures: [],
    includeNotes,
    now: new Date('2026-12-17T12:00:00.000Z'),
  });

describe('export document', () => {
  it('keeps the first images and the total of the collection', () => {
    const data = build(MAX_EXPORT_IMAGES + 5);

    expect(data.sheets).toHaveLength(MAX_EXPORT_IMAGES);
    expect(data.sheets[0]?.imageId).toBe('img-0');
    expect(data.imageCount).toBe(MAX_EXPORT_IMAGES + 5);
  });

  it('leaves the notes out unless asked for', () => {
    expect(build(1).sheets[0]?.note).toBeNull();
    expect(build(1, true).sheets[0]?.note).toBe('Mi nota');
  });

  it('shortens long descriptions and credits NASA when nobody else is named', () => {
    const sheet = build(1).sheets[0]!;

    expect(sheet.description).toHaveLength(MAX_DESCRIPTION_LENGTH + 1);
    expect(sheet.facts).toContainEqual({ label: 'Fecha', value: '1 de mayo de 2023' });
    expect(sheet.facts).toContainEqual({ label: 'Crédito', value: 'NASA' });
    expect(sheet.facts.map((fact) => fact.label)).not.toContain('Misión');
  });
});

describe('export pictures', () => {
  it('keeps the order, a few at a time, and survives failures', async () => {
    let running = 0;
    let peak = 0;
    const urls = Array.from({ length: 10 }, (_, index) => `${index}`);

    const pictures = await downloadPictures(
      urls,
      async (url) => {
        peak = Math.max(peak, ++running);
        await new Promise((resolve) => setTimeout(resolve, 5));
        running--;
        if (url === '3') throw new Error('caída');
        return url === '4' ? 'data:image/gif;base64,x' : `data:image/png;base64,${url}`;
      },
      new AbortController().signal,
    );

    expect(peak).toBe(DOWNLOAD_CONCURRENCY);
    expect(pictures[2]).toBe('data:image/png;base64,2');
    expect(pictures[3]).toBeNull();
    expect(pictures[4]).toBeNull();
    expect(pictures[9]).toBe('data:image/png;base64,9');
  });

  it('stops asking once it is cancelled', async () => {
    const cancelled = new AbortController();
    const asked: string[] = [];

    await downloadPictures(
      Array.from({ length: 20 }, (_, index) => `${index}`),
      (url) => {
        asked.push(url);
        cancelled.abort();
        return Promise.reject(new Error('cancelada'));
      },
      cancelled.signal,
    );

    expect(asked).toHaveLength(1);
  });
});

describe('export filename', () => {
  it('has no accents, spaces or quotes', () => {
    expect(exportFilename('Año "rojo" / Marte')).toBe('ano-rojo-marte.pdf');
    expect(exportFilename('🚀')).toBe('coleccion.pdf');
  });
});
