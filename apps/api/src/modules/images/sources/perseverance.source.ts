import { Injectable } from '@nestjs/common';
import { type ImageSearchQuery, ROVER_MISSIONS } from '@orbita/contracts';
import { z } from 'zod';
import { applyFeedFilters } from './feed-conditions.js';
import type { ImageSource, NewImage, SourceResult } from './image-source.js';
import { NasaHttpClient } from './nasa-http.client.js';
import { parseItems, parseResponse, toDate, toHttps } from './source-utils.js';

const BASE_URL = 'https://mars.nasa.gov/rss/api/';

const envelopeSchema = z.object({
  images: z.array(z.unknown()),
  total_results: z.coerce.number().int(),
});

const itemSchema = z.object({
  imageid: z.string().min(1),
  sol: z.number().int().nullish(),
  camera: z.object({ instrument: z.string().nullish() }).nullish(),
  image_files: z
    .object({
      small: z.string().nullish(),
      medium: z.string().nullish(),
      large: z.string().nullish(),
      full_res: z.string().nullish(),
    })
    .refine((files) => files.small || files.medium || files.large, { message: 'sin imagen' }),
  date_taken_utc: z.string().nullish(),
  title: z.string().nullish(),
  caption: z.string().nullish(),
  credit: z.string().nullish(),
});

@Injectable()
export class PerseveranceSource implements ImageSource {
  constructor(private readonly http: NasaHttpClient) {}

  async search(query: ImageSearchQuery): Promise<SourceResult> {
    const params = new URLSearchParams({
      feed: 'raw_images',
      category: 'mars2020',
      feedtype: 'json',
      ver: '1.2',
      order: 'sol desc',
      num: String(query.pageSize),
      // The feed counts pages from 0, our API from 1.
      page: String(query.page - 1),
    });
    applyFeedFilters(params, query);

    const body = await this.http.getJson(`${BASE_URL}?${params}`);
    const response = parseResponse(envelopeSchema, body);
    const items = parseItems(itemSchema, response.images, 'Perseverance');

    return { items: items.map(toImage), total: response.total_results };
  }
}

function toImage(item: z.infer<typeof itemSchema>): NewImage {
  const { small, medium, large, full_res: fullRes } = item.image_files;
  const thumb = (small || medium || large)!;
  const middle = large || medium || thumb;

  return {
    source: 'MARS_RAW',
    sourceId: item.imageid,
    title: item.title ?? `Perseverance ${item.imageid}`,
    description: item.caption ?? null,
    takenAt: toDate(item.date_taken_utc),
    mission: ROVER_MISSIONS.perseverance,
    rover: 'perseverance',
    camera: item.camera?.instrument ?? null,
    sol: item.sol ?? null,
    thumbUrl: toHttps(thumb),
    mediumUrl: toHttps(middle),
    originalUrl: toHttps(fullRes || middle),
    credit: item.credit ?? 'NASA/JPL-Caltech',
    keywords: [],
  };
}
