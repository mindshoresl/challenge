import { Body, Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common';
import {
  type Exhibition,
  type ExhibitionDraft,
  type PublishExhibitionRequest,
  publishExhibitionRequestSchema,
} from '@orbita/contracts';
import type { AuthUser } from '../../common/auth/authenticated-request.js';
import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { ExhibitionsService } from './exhibitions.service.js';

/** What the owner does with the exhibition of one collection. */
@Controller('collections/:id/exhibition')
export class CollectionExhibitionController {
  constructor(private readonly exhibitions: ExhibitionsService) {}

  @Get()
  find(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<Exhibition> {
    return this.exhibitions.find(user.id, id);
  }

  @Post('draft')
  @HttpCode(200)
  draft(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<ExhibitionDraft> {
    return this.exhibitions.draft(user.id, id);
  }

  @Post()
  @HttpCode(200)
  publish(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(publishExhibitionRequestSchema)) body: PublishExhibitionRequest,
  ): Promise<Exhibition> {
    return this.exhibitions.publish(user.id, id, body);
  }

  @Delete()
  @HttpCode(204)
  withdraw(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<void> {
    return this.exhibitions.withdraw(user.id, id);
  }
}
