import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import {
  type AddCollectionItemRequest,
  addCollectionItemRequestSchema,
  type CollectionDetail,
  type CollectionDetailQuery,
  collectionDetailQuerySchema,
  type CollectionListResponse,
  type CollectionSummary,
  type CreateCollectionRequest,
  createCollectionRequestSchema,
  type TimelineQuery,
  timelineQuerySchema,
  type TimelineResponse,
  type UpdateCollectionItemRequest,
  updateCollectionItemRequestSchema,
  type UpdateCollectionRequest,
  updateCollectionRequestSchema,
} from '@orbita/contracts';
import type { AuthUser } from '../../common/auth/authenticated-request.js';
import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { CollectionsService } from './collections.service.js';

@Controller('collections')
export class CollectionsController {
  constructor(private readonly collections: CollectionsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser): Promise<CollectionListResponse> {
    return this.collections.list(user.id);
  }

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(createCollectionRequestSchema)) body: CreateCollectionRequest,
  ): Promise<CollectionSummary> {
    return this.collections.create(user.id, body);
  }

  @Get(':id')
  getById(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Query(new ZodValidationPipe(collectionDetailQuerySchema)) query: CollectionDetailQuery,
  ): Promise<CollectionDetail> {
    return this.collections.getById(user.id, id, query.tag);
  }

  @Get(':id/timeline')
  getTimeline(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Query(new ZodValidationPipe(timelineQuerySchema)) query: TimelineQuery,
  ): Promise<TimelineResponse> {
    return this.collections.getTimeline(user.id, id, query);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateCollectionRequestSchema)) body: UpdateCollectionRequest,
  ): Promise<CollectionSummary> {
    return this.collections.update(user.id, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<void> {
    return this.collections.delete(user.id, id);
  }

  @Post(':id/items')
  @HttpCode(204)
  addItem(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(addCollectionItemRequestSchema)) body: AddCollectionItemRequest,
  ): Promise<void> {
    return this.collections.addItem(user.id, id, body.imageId);
  }

  @Patch(':id/items/:imageId')
  @HttpCode(204)
  updateItem(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Param('imageId') imageId: string,
    @Body(new ZodValidationPipe(updateCollectionItemRequestSchema))
    body: UpdateCollectionItemRequest,
  ): Promise<void> {
    return this.collections.updateItem(user.id, id, imageId, body);
  }

  @Delete(':id/items/:imageId')
  @HttpCode(204)
  removeItem(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Param('imageId') imageId: string,
  ): Promise<void> {
    return this.collections.removeItem(user.id, id, imageId);
  }
}
