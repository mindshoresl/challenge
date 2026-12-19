import type { ComparisonContent } from '@orbita/contracts';
import type {
  ComparisonKey,
  ComparisonRecord,
} from '../../src/modules/comparisons/comparisons.repository.js';

export class InMemoryComparisonsRepository {
  readonly rows = new Map<string, ComparisonRecord>();

  find(key: ComparisonKey): Promise<ComparisonRecord | null> {
    return Promise.resolve(this.rows.get(JSON.stringify(key)) ?? null);
  }

  save(key: ComparisonKey, content: ComparisonContent): Promise<ComparisonRecord> {
    const record = { ...key, content, createdAt: new Date() };
    this.rows.set(JSON.stringify(key), record);
    return Promise.resolve(record);
  }
}
