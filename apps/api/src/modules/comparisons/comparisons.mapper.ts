import { type Comparison, comparisonContentSchema } from '@orbita/contracts';
import type { ComparisonRecord } from './comparisons.repository.js';
import { idsFromKey } from './image-set-key.js';

export function toPublicComparison(record: ComparisonRecord): Comparison {
  return {
    imageIds: idsFromKey(record.imageSetKey),
    content: comparisonContentSchema.parse(record.content),
    model: record.model,
    createdAt: record.createdAt.toISOString(),
  };
}
