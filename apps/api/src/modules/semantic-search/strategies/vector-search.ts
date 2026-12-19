import { Injectable } from '@nestjs/common';
import { SingleFlight } from '../../../common/async/single-flight.js';
import { AiProvider } from '../../ai/ai-provider.js';
import { AiUsageLimiter } from '../../ai/ai-usage-limiter.js';
import { queryText } from '../embedding-text.js';
import { type Matches, SemanticSearchRepository } from '../semantic-search.repository.js';
import type { SearchRequest, SearchStrategy } from './search-strategy.js';

/**
 * Below this similarity an image is not a result. Measured with `pnpm search:eval` on the
 * catalog: absurd queries reached 0.63, and the fifth result of real ones was 0.68 or more.
 * It depends on the embedding model: measure again if the model changes.
 */
export const MIN_SIMILARITY = 0.66;

const MAX_REMEMBERED_QUERIES = 500;

/** Compares the meaning of the description with the meaning of each image. */
@Injectable()
export class VectorSearch implements SearchStrategy {
  readonly mode = 'semantic';
  /** Kept in memory: the same words always give the same vector. */
  private readonly vectors = new Map<string, number[]>();
  private readonly flight = new SingleFlight<number[]>();

  constructor(
    private readonly ai: AiProvider,
    private readonly limiter: AiUsageLimiter,
    private readonly repository: SemanticSearchRepository,
  ) {}

  async search({ userId, q, limit, offset }: SearchRequest): Promise<Matches> {
    return this.repository.searchByVector({
      vector: await this.embedQuery(userId, q),
      model: this.ai.embeddingModel,
      minSimilarity: MIN_SIMILARITY,
      limit,
      offset,
    });
  }

  catalogSize(): Promise<number> {
    return this.repository.count(this.ai.embeddingModel);
  }

  private async embedQuery(userId: string, q: string): Promise<number[]> {
    const key = q.toLowerCase().replace(/\s+/g, ' ');
    const known = this.vectors.get(key);
    if (known) return known;

    return this.flight.run(key, async () => {
      // Only a new description reaches the provider, so only that one counts.
      this.limiter.consume(userId);
      const [vector] = await this.ai.embed([queryText(key)]);
      this.remember(key, vector!);
      return vector!;
    });
  }

  private remember(key: string, vector: number[]): void {
    this.vectors.set(key, vector);

    // A Map keeps the insertion order: the first key is the oldest.
    const oldest = this.vectors.keys().next().value;
    if (this.vectors.size > MAX_REMEMBERED_QUERIES && oldest !== undefined) {
      this.vectors.delete(oldest);
    }
  }
}
