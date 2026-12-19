import type { SemanticSearchMode } from '@orbita/contracts';
import type { Matches } from '../semantic-search.repository.js';

export interface SearchRequest {
  userId: string;
  q: string;
  limit: number;
  offset: number;
}

/** One way of finding images of the catalog from a description. */
export interface SearchStrategy {
  readonly mode: SemanticSearchMode;
  search(request: SearchRequest): Promise<Matches>;
  catalogSize(): Promise<number>;
}
