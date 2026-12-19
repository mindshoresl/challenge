import { Injectable } from '@nestjs/common';
import { type Matches, SemanticSearchRepository } from '../semantic-search.repository.js';
import type { SearchRequest, SearchStrategy } from './search-strategy.js';

/** Word search, for the providers that cannot compare meanings. */
@Injectable()
export class TextSearch implements SearchStrategy {
  readonly mode = 'text';

  constructor(private readonly repository: SemanticSearchRepository) {}

  search({ q, limit, offset }: SearchRequest): Promise<Matches> {
    return this.repository.searchByText(q, limit, offset);
  }

  catalogSize(): Promise<number> {
    return this.repository.count();
  }
}
