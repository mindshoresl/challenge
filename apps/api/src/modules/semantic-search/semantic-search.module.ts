import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module.js';
import { CollectionEventsModule } from '../collections/events/collection-events.module.js';
import { ImagesModule } from '../images/images.module.js';
import { EmbeddingIndexer } from './embedding-indexer.js';
import { SemanticSearchController } from './semantic-search.controller.js';
import { SemanticSearchRepository } from './semantic-search.repository.js';
import { SemanticSearchService } from './semantic-search.service.js';
import { TextSearch } from './strategies/text-search.js';
import { VectorSearch } from './strategies/vector-search.js';

@Module({
  imports: [AiModule, ImagesModule, CollectionEventsModule],
  controllers: [SemanticSearchController],
  providers: [
    SemanticSearchService,
    SemanticSearchRepository,
    EmbeddingIndexer,
    VectorSearch,
    TextSearch,
  ],
})
export class SemanticSearchModule {}
