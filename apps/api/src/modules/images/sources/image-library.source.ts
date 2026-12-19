import { Injectable } from '@nestjs/common';
import type { ImageSearchQuery } from '@orbita/contracts';
import { z } from 'zod';
import { MISSIONS } from '../images.catalog.js';
import type { ImageSource, NewImage, SourceResult } from './image-source.js';
import { NasaHttpClient } from './nasa-http.client.js';
import { parseItems, parseResponse, toDate, toHttps } from './source-utils.js';

const BASE_URL = 'https://images-api.nasa.gov/search';

const envelopeSchema = z.object({
  collection: z.object({
    items: z.array(z.unknown()),
    metadata: z.object({ total_hits: z.number().int() }),
  }),
});

const itemSchema = z.object({
  data: z.tuple(
    [
      z.object({
        nasa_id: z.string().min(1),
        title: z.string(),
        description: z.string().optional(),
        date_created: z.string().optional(),
        keywords: z.array(z.string()).optional(),
        center: z.string().optional(),
        secondary_creator: z.string().optional(),
      }),
    ],
    z.unknown(),
  ),
  links: z.array(z.object({ href: z.string(), rel: z.string().optional() })),
});

type LibraryItem = z.infer<typeof itemSchema>;

@Injectable()
export class ImageLibrarySource implements ImageSource {
  constructor(private readonly http: NasaHttpClient) {}

  async search(query: ImageSearchQuery): Promise<SourceResult> {
    const params = new URLSearchParams({
      media_type: 'image',
      page: String(query.page),
      page_size: String(query.pageSize),
    });

    const term = MISSIONS.find((mission) => mission.id === query.mission)?.term;
    const text = [term, query.q].filter(Boolean).join(' ');
    if (text) params.set('q', text);
    if (query.yearFrom) params.set('year_start', String(query.yearFrom));
    if (query.yearTo) params.set('year_end', String(query.yearTo));

    const body = await this.http.getJson(`${BASE_URL}?${params}`);
    const { collection } = parseResponse(envelopeSchema, body);
    const items = parseItems(itemSchema, collection.items, 'Image Library');

    return { items: items.flatMap(toImage), total: collection.metadata.total_hits };
  }
}

/** An item without any preview cannot be shown, so it is left out. */
function toImage({ data: [data], links }: LibraryItem): NewImage[] {
  const bySize = (size: string) => links.find((link) => link.href.includes(`~${size}.`))?.href;

  const thumb = bySize('thumb') ?? links.find((link) => link.rel === 'preview')?.href;
  if (!thumb) return [];

  const medium = bySize('medium') ?? bySize('small') ?? thumb;
  const original = bySize('orig') ?? bySize('large') ?? medium;
  const keywords = data.keywords ?? [];
  const searchable = `${data.title} ${keywords.join(' ')}`.toLowerCase();

  return [
    {
      source: 'LIBRARY',
      sourceId: data.nasa_id,
      title: data.title,
      description: data.description ?? null,
      takenAt: toDate(data.date_created),
      mission: MISSIONS.find((mission) => searchable.includes(mission.term))?.name ?? null,
      rover: null,
      camera: null,
      sol: null,
      thumbUrl: toHttps(thumb),
      mediumUrl: toHttps(medium),
      originalUrl: toHttps(original),
      credit: data.secondary_creator ?? (data.center ? `NASA/${data.center}` : 'NASA'),
      keywords,
    },
  ];
}
