import { Injectable } from '@nestjs/common';
import { type ImageSearchQuery, ROVER_MISSIONS } from '@orbita/contracts';
import { z } from 'zod';
import { applyFeedFilters } from './feed-conditions.js';
import type { ImageSource, NewImage, SourceResult } from './image-source.js';
import { NasaHttpClient } from './nasa-http.client.js';
import { parseItems, parseResponse, toDate, toHttps } from './source-utils.js';

const BASE_URL = 'https://mars.nasa.gov/api/v1/raw_image_items/';

const envelopeSchema = z.object({
  items: z.array(z.unknown()),
  total: z.coerce.number().int(),
});

const itemSchema = z
  .object({
    imageid: z.string().min(1),
    https_url: z.string().nullish(),
    url: z.string().nullish(),
    sol: z.number().int().nullish(),
    instrument: z.string().nullish(),
    date_taken: z.string().nullish(),
    title: z.string().nullish(),
    description: z.string().nullish(),
    image_credit: z.string().nullish(),
  })
  .refine((item) => item.https_url || item.url, { message: 'sin URL de imagen' });

@Injectable()
export class CuriositySource implements ImageSource {
  constructor(private readonly http: NasaHttpClient) {}

  async search(query: ImageSearchQuery): Promise<SourceResult> {
    const params = new URLSearchParams({
      order: 'sol desc',
      per_page: String(query.pageSize),
      // The feed counts pages from 0, our API from 1.
      page: String(query.page - 1),
      condition_1: 'msl:mission',
    });
    applyFeedFilters(params, query);

    const body = await this.http.getJson(`${BASE_URL}?${params}`);
    const response = parseResponse(envelopeSchema, body);
    const items = parseItems(itemSchema, response.items, 'Curiosity');

    return { items: items.map(toImage), total: response.total };
  }
}

/** The feed publishes a single file per image. */
function toImage(item: z.infer<typeof itemSchema>): NewImage {
  const url = toHttps((item.https_url || item.url)!);

  return {
    source: 'MARS_RAW',
    sourceId: item.imageid,
    title: item.title ?? `Curiosity ${item.imageid}`,
    description: item.description ?? null,
    takenAt: toDate(item.date_taken),
    mission: ROVER_MISSIONS.curiosity,
    rover: 'curiosity',
    camera: item.instrument ?? null,
    sol: item.sol ?? null,
    thumbUrl: url,
    mediumUrl: url,
    originalUrl: url,
    credit: item.image_credit ?? 'NASA/JPL-Caltech',
    keywords: [],
  };
}
