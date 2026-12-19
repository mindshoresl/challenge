import { enrichmentContentSchema, type ImageEnrichment } from '@orbita/contracts';
import type { EnrichmentRecord } from './enrichment.repository.js';

export function toPublicEnrichment(record: EnrichmentRecord): ImageEnrichment {
  return {
    imageId: record.imageId,
    content: enrichmentContentSchema.parse(record.content),
    model: record.model,
    createdAt: record.createdAt.toISOString(),
  };
}
