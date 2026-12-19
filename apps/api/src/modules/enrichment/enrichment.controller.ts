import { Controller, Get, HttpCode, Param, Post, Req } from '@nestjs/common';
import type { ImageEnrichment } from '@orbita/contracts';
import type { Request } from 'express';
import type { AuthUser } from '../../common/auth/authenticated-request.js';
import { OptionalUser } from '../../common/auth/current-user.decorator.js';
import { Public } from '../../common/auth/public.decorator.js';
import { EnrichmentService } from './enrichment.service.js';

/** Open to everyone: the context of an image is shared and needs no account. */
@Public()
@Controller('images/:id/enrichment')
export class EnrichmentController {
  constructor(private readonly enrichment: EnrichmentService) {}

  @Get()
  find(@Param('id') id: string): Promise<ImageEnrichment> {
    return this.enrichment.find(id);
  }

  @Post()
  @HttpCode(200)
  generate(
    @OptionalUser() user: AuthUser | undefined,
    @Req() request: Request,
    @Param('id') id: string,
  ): Promise<ImageEnrichment> {
    // Without a session the AI limit counts by address, so nobody gets more by not signing in.
    return this.enrichment.generate(user?.id ?? `ip:${request.ip ?? 'unknown'}`, id);
  }
}
