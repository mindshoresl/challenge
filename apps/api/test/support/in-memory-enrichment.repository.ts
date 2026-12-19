import type { EnrichmentContent } from '@orbita/contracts';
import type {
  EnrichmentKey,
  EnrichmentRecord,
} from '../../src/modules/enrichment/enrichment.repository.js';

export class InMemoryEnrichmentRepository {
  readonly rows = new Map<string, EnrichmentRecord>();

  find(key: EnrichmentKey): Promise<EnrichmentRecord | null> {
    return Promise.resolve(this.rows.get(JSON.stringify(key)) ?? null);
  }

  save(key: EnrichmentKey, content: EnrichmentContent): Promise<EnrichmentRecord> {
    const record = { ...key, content, createdAt: new Date() };
    this.rows.set(JSON.stringify(key), record);
    return Promise.resolve(record);
  }
}
