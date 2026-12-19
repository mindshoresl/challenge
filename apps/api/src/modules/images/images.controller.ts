import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  type ImageFiltersResponse,
  type ImageSearchQuery,
  imageSearchQuerySchema,
  type ImageSearchResponse,
  type NasaImage,
} from '@orbita/contracts';
import type { AuthUser } from '../../common/auth/authenticated-request.js';
import { OptionalUser } from '../../common/auth/current-user.decorator.js';
import { Public } from '../../common/auth/public.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { NasaRateLimited } from './images-rate-limit.js';
import { ImagesService } from './images.service.js';

@Public()
@Controller('images')
export class ImagesController {
  constructor(private readonly images: ImagesService) {}

  @NasaRateLimited()
  @Get('search')
  search(
    @Query(new ZodValidationPipe(imageSearchQuerySchema)) query: ImageSearchQuery,
    @OptionalUser() user: AuthUser | undefined,
  ): Promise<ImageSearchResponse> {
    return this.images.search(query, user?.id);
  }

  @Get('filters')
  filters(): ImageFiltersResponse {
    return this.images.getFilters();
  }

  // Keep it last: it would capture the fixed routes above.
  @Get(':id')
  getById(@Param('id') id: string, @OptionalUser() user: AuthUser | undefined): Promise<NasaImage> {
    return this.images.getById(id, user?.id);
  }
}
