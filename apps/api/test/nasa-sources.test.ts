import 'reflect-metadata';
import { imageSearchQuerySchema } from '@orbita/contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { searchCacheKey } from '../src/modules/images/search-cache-key.js';
import { CuriositySource } from '../src/modules/images/sources/curiosity.source.js';
import { ImageLibrarySource } from '../src/modules/images/sources/image-library.source.js';
import { NasaHttpClient } from '../src/modules/images/sources/nasa-http.client.js';
import { PerseveranceSource } from '../src/modules/images/sources/perseverance.source.js';
import { nasaFixture } from './support/fixtures.js';

/** A client that always answers the same and records the URLs it was asked for. */
function fakeHttp(body: unknown) {
  const urls: URL[] = [];
  const client = {
    getJson: (url: string) => {
      urls.push(new URL(url));
      return Promise.resolve(body);
    },
  } as NasaHttpClient;

  return { client, urls };
}

const query = (params: Record<string, string>) => imageSearchQuerySchema.parse(params);
const missing = nasaFixture('missing-fields') as Record<string, unknown>;

describe('ImageLibrarySource', () => {
  it('converts the response into our model', async () => {
    const { client } = fakeHttp(nasaFixture('library-search'));

    const result = await new ImageLibrarySource(client).search(query({ q: 'mars' }));

    expect(result.total).toBe(3068);
    expect(result.items[0]).toMatchObject({
      source: 'LIBRARY',
      sourceId: 'PIA24915',
      thumbUrl: 'https://images-assets.nasa.gov/image/PIA24915/PIA24915~thumb.jpg',
      originalUrl: 'https://images-assets.nasa.gov/image/PIA24915/PIA24915~orig.jpg',
      credit: 'NASA/JPL-Caltech',
    });
  });

  it('sends the mission as words, together with the text and the years', async () => {
    const { client, urls } = fakeHttp(nasaFixture('library-empty'));

    await new ImageLibrarySource(client).search(
      query({ q: 'moon', mission: 'apollo', yearFrom: '1969', yearTo: '1972' }),
    );

    expect(Object.fromEntries(urls[0]!.searchParams)).toMatchObject({
      q: 'apollo moon',
      year_start: '1969',
      year_end: '1972',
      page: '1',
    });
  });

  it('keeps an item with few fields and drops an invalid one', async () => {
    const { client } = fakeHttp(missing.library);

    const result = await new ImageLibrarySource(client).search(query({}));

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({ description: null, takenAt: null, keywords: [] });
  });

  it('rejects a response without the expected shape', async () => {
    const { client } = fakeHttp({ unexpected: true });

    await expect(new ImageLibrarySource(client).search(query({}))).rejects.toMatchObject({
      code: 'NASA_INVALID_RESPONSE',
    });
  });
});

describe('CuriositySource', () => {
  const mars = { mode: 'mars', rover: 'curiosity' };

  it('counts pages from 0 and makes the end date inclusive', async () => {
    const { client, urls } = fakeHttp(nasaFixture('curiosity'));

    await new CuriositySource(client).search(
      query({ ...mars, page: '3', dateFrom: '2020-01-01', dateTo: '2020-01-31' }),
    );

    const params = urls[0]!.searchParams;
    expect(params.get('page')).toBe('2');
    expect(params.get('condition_2')).toBe('2020-01-01:date_taken:gte');
    expect(params.get('condition_3')).toBe('2020-02-01:date_taken:lt');
  });

  it('filters by camera and sol', async () => {
    const { client, urls } = fakeHttp(nasaFixture('curiosity'));

    const result = await new CuriositySource(client).search(
      query({ ...mars, camera: 'MAST_LEFT', sol: '1000' }),
    );

    expect(urls[0]!.searchParams.get('search')).toBe('MAST_LEFT');
    expect(urls[0]!.searchParams.get('condition_2')).toBe('1000:sol:gte');
    expect(urls[0]!.searchParams.get('condition_3')).toBe('1000:sol:lte');
    expect(result.total).toBe(438);
    expect(result.items[0]).toMatchObject({ camera: 'MAST_LEFT', sol: 1000 });
  });

  it('keeps an item with few fields and drops an invalid one', async () => {
    const { client } = fakeHttp(missing.curiosity);

    const result = await new CuriositySource(client).search(query(mars));

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({ camera: null, takenAt: null });
  });
});

describe('PerseveranceSource', () => {
  const mars = { mode: 'mars', rover: 'perseverance' };

  it('converts the response, reading dates without zone as UTC', async () => {
    const { client } = fakeHttp(nasaFixture('perseverance'));

    const result = await new PerseveranceSource(client).search(query(mars));

    expect(result.total).toBe(151);
    expect(result.items[0]).toMatchObject({ camera: 'MCZ_LEFT', rover: 'perseverance' });
    expect(result.items[0]!.takenAt!.toISOString()).toBe('2023-12-13T08:58:38.087Z');
  });

  it('keeps an item with few fields and drops an invalid one', async () => {
    const { client } = fakeHttp(missing.perseverance);

    const result = await new PerseveranceSource(client).search(query(mars));

    expect(result.items).toHaveLength(1);
  });
});

describe('searchCacheKey', () => {
  it('does not depend on the order or the capitals of the text', () => {
    expect(searchCacheKey(query({ q: 'Mars  Sunset', yearFrom: '2020' }))).toBe(
      searchCacheKey(query({ yearFrom: '2020', q: 'mars sunset' })),
    );
  });
});

describe('NasaHttpClient', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('retries once on a server error', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(new NasaHttpClient().getJson('https://nasa.test')).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('gives up after two network failures', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('offline'));
    vi.stubGlobal('fetch', fetchMock);

    await expect(new NasaHttpClient().getJson('https://nasa.test')).rejects.toMatchObject({
      code: 'NASA_UNAVAILABLE',
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
