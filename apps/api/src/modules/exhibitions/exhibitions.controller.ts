import { Controller, Get, Param } from '@nestjs/common';
import type { PublicExhibition } from '@orbita/contracts';
import { Public } from '../../common/auth/public.decorator.js';
import { ExhibitionsService } from './exhibitions.service.js';

@Controller('exhibitions')
export class ExhibitionsController {
  constructor(private readonly exhibitions: ExhibitionsService) {}

  @Public()
  @Get(':slug')
  findPublic(@Param('slug') slug: string): Promise<PublicExhibition> {
    return this.exhibitions.findPublic(slug);
  }
}
