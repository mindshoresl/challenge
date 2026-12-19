import { Body, Controller, Get, HttpCode, Param, Post, Put } from '@nestjs/common';
import {
  type ImageTagsResponse,
  type PutImageTagsRequest,
  putImageTagsRequestSchema,
  type TagSuggestionsResponse,
} from '@orbita/contracts';
import type { AuthUser } from '../../common/auth/authenticated-request.js';
import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { TagsService } from './tags.service.js';

@Controller('images/:id/tags')
export class ImageTagsController {
  constructor(private readonly tags: TagsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<ImageTagsResponse> {
    return this.tags.listForImage(user.id, id);
  }

  @Put()
  replace(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(putImageTagsRequestSchema)) body: PutImageTagsRequest,
  ): Promise<ImageTagsResponse> {
    return this.tags.replaceForImage(user.id, id, body);
  }

  @Post('suggestions')
  @HttpCode(200)
  suggest(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<TagSuggestionsResponse> {
    return this.tags.suggest(user.id, id);
  }
}
