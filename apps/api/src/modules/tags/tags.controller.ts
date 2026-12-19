import { Body, Controller, Delete, Get, HttpCode, Param, Patch } from '@nestjs/common';
import {
  type Tag,
  type TagListResponse,
  type UpdateTagRequest,
  updateTagRequestSchema,
} from '@orbita/contracts';
import type { AuthUser } from '../../common/auth/authenticated-request.js';
import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { TagsService } from './tags.service.js';

@Controller('tags')
export class TagsController {
  constructor(private readonly tags: TagsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser): Promise<TagListResponse> {
    return this.tags.list(user.id);
  }

  @Patch(':id')
  rename(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateTagRequestSchema)) body: UpdateTagRequest,
  ): Promise<Tag> {
    return this.tags.rename(user.id, id, body.name);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<void> {
    return this.tags.delete(user.id, id);
  }
}
