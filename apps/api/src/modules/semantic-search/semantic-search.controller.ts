import { Controller, Get, Query } from '@nestjs/common';
import {
  type SemanticSearchQuery,
  semanticSearchQuerySchema,
  type SemanticSearchResponse,
} from '@orbita/contracts';
import type { AuthUser } from '../../common/auth/authenticated-request.js';
import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { SemanticSearchService } from './semantic-search.service.js';

/** Needs a session: each new description spends quota of the AI provider. */
@Controller('images')
export class SemanticSearchController {
  constructor(private readonly semanticSearch: SemanticSearchService) {}

  @Get('semantic-search')
  search(
    @CurrentUser() user: AuthUser,
    @Query(new ZodValidationPipe(semanticSearchQuerySchema)) query: SemanticSearchQuery,
  ): Promise<SemanticSearchResponse> {
    return this.semanticSearch.search(user.id, query);
  }
}
