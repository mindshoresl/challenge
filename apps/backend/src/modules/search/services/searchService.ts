import { createHash } from 'node:crypto';
import { redis } from '../../../lib/redis.js';
import type { SearchQuery, SearchItem, SearchResponse } from '../model/searchTypes.js';

const NASA_API = 'https://images-api.nasa.gov/search';

function cacheKey(query: SearchQuery): string {
  const hash = createHash('sha1').update(JSON.stringify(query)).digest('hex');
  return `nasa:search:${hash}`;
}

function transformItem(raw: Record<string, unknown>): SearchItem | null {
  const data = (raw.data as Array<Record<string, unknown>> | undefined)?.[0];
  if (!data) return null;

  const thumbnail =
    (
      (raw.links as Array<Record<string, unknown>> | undefined)?.find(
        (l) => (l as Record<string, string>).rel === 'preview',
      ) as Record<string, string> | undefined
    )?.href ?? '';

  return {
    id: (data.nasa_id as string) ?? '',
    title: (data.title as string) ?? '',
    description: (data.description as string) ?? '',
    keywords: (data.keywords as string[]) ?? [],
    mediaType: (data.media_type as 'image' | 'video' | 'audio') ?? 'image',
    dateCreated: (data.date_created as string) ?? '',
    center: (data.center as string) ?? '',
    thumbnail,
    photographer: data.photographer as string | undefined,
    location: data.location as string | undefined,
    album: data.album as string | undefined,
    secondaryCreator: data.secondary_creator as string | undefined,
  };
}

export async function search(query: SearchQuery): Promise<SearchResponse> {
  const cKey = cacheKey(query);

  const cached = await redis.get(cKey);
  if (cached) {
    return JSON.parse(cached) as SearchResponse;
  }

  const params = new URLSearchParams();
  params.set('q', query.q);
  if (query.media_type) params.set('media_type', query.media_type);
  if (query.title) params.set('title', query.title);
  if (query.keywords) params.set('keywords', query.keywords);
  if (query.year_start) params.set('year_start', query.year_start);
  if (query.year_end) params.set('year_end', query.year_end);
  if (query.page) params.set('page', String(query.page));

  const url = `${NASA_API}?${params.toString()}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`NASA API responded with ${res.status}`);
  }

  const body = await res.json();

  const items: SearchItem[] = ((body.collection?.items as Array<Record<string, unknown>>) ?? [])
    .map(transformItem)
    .filter((item): item is SearchItem => item !== null);

  const result: SearchResponse = {
    items,
    totalHits: body.collection?.metadata?.total_hits ?? 0,
    page: query.page ?? 1,
  };

  await redis.setex(cKey, 300, JSON.stringify(result));
  return result;
}
