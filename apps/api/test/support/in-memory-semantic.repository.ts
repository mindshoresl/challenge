import type {
  EmbeddingEntry,
  IndexedImage,
  Matches,
  VectorQuery,
} from '../../src/modules/semantic-search/semantic-search.repository.js';
import type { InMemoryImagesRepository } from './in-memory-images.repository.js';

/** Same rules as the SQL, computed here. The real queries are checked against Postgres. */
export class InMemorySemanticRepository {
  readonly rows = new Map<string, EmbeddingEntry>();
  /** Stands in for the collection items of everyone. */
  savedImageIds: string[] = [];

  constructor(private readonly images: InMemoryImagesRepository) {}

  findIndexed(): Promise<IndexedImage[]> {
    return Promise.resolve(
      [...this.rows.values()].map(({ imageId, model, contentHash }) => {
        const { source, sourceId } = this.images.images.get(imageId)!;
        return { source, sourceId, imageId, model, contentHash };
      }),
    );
  }

  findByImageId(imageId: string): Promise<EmbeddingEntry | null> {
    return Promise.resolve(this.rows.get(imageId) ?? null);
  }

  save(entries: EmbeddingEntry[]): Promise<void> {
    for (const entry of entries) this.rows.set(entry.imageId, entry);
    return Promise.resolve();
  }

  searchByVector({ vector, model, minSimilarity, limit, offset }: VectorQuery): Promise<Matches> {
    const found = [...this.rows.values()]
      .filter((row) => row.model === model)
      .map((row) => ({ imageId: row.imageId, similarity: cosine(vector, row.vector) }))
      .filter((match) => match.similarity >= minSimilarity)
      .sort((a, b) => b.similarity - a.similarity);

    return Promise.resolve({
      matches: found.slice(offset, offset + limit),
      total: found.length,
    });
  }

  searchByText(q: string, limit: number, offset: number): Promise<Matches> {
    const found = [...this.rows.keys()]
      .filter((id) => this.images.images.get(id)!.title.toLowerCase().includes(q.toLowerCase()))
      .map((imageId) => ({ imageId, similarity: null }));

    return Promise.resolve({
      matches: found.slice(offset, offset + limit),
      total: found.length,
    });
  }

  count(model?: string): Promise<number> {
    const rows = [...this.rows.values()];
    return Promise.resolve(rows.filter((row) => !model || row.model === model).length);
  }

  findSavedWithout(model: string): Promise<string[]> {
    return Promise.resolve(this.savedImageIds.filter((id) => this.rows.get(id)?.model !== model));
  }
}

function cosine(a: number[], b: number[]): number {
  const dot = a.reduce((sum, value, index) => sum + value * (b[index] ?? 0), 0);
  return dot / (Math.hypot(...a) * Math.hypot(...b));
}
