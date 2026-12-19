import { Injectable } from '@nestjs/common';
import {
  DEFAULT_PAGE_SIZE,
  type SemanticSearchQuery,
  type SemanticSearchResponse,
} from '@orbita/contracts';
import { AiProvider } from '../ai/ai-provider.js';
import { ImagesService } from '../images/images.service.js';
import type { SearchStrategy } from './strategies/search-strategy.js';
import { TextSearch } from './strategies/text-search.js';
import { VectorSearch } from './strategies/vector-search.js';

@Injectable()
export class SemanticSearchService {
  private readonly strategy: SearchStrategy;

  constructor(
    ai: AiProvider,
    vectorSearch: VectorSearch,
    textSearch: TextSearch,
    private readonly images: ImagesService,
  ) {
    this.strategy = ai.comparesMeaning ? vectorSearch : textSearch;
  }

  async search(userId: string, { q, page }: SemanticSearchQuery): Promise<SemanticSearchResponse> {
    const { matches, total } = await this.strategy.search({
      userId,
      q,
      limit: DEFAULT_PAGE_SIZE,
      offset: (page - 1) * DEFAULT_PAGE_SIZE,
    });
    const images = await this.images.findByIds(
      matches.map((match) => match.imageId),
      userId,
    );
    const similarities = new Map(matches.map((match) => [match.imageId, match.similarity]));

    return {
      items: images.map((image) => ({ ...image, similarity: similarities.get(image.id) ?? null })),
      page,
      pageSize: DEFAULT_PAGE_SIZE,
      total,
      catalogSize: await this.strategy.catalogSize(),
      mode: this.strategy.mode,
    };
  }
}
