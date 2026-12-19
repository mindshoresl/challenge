import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import {
  type Comparison,
  type CreateComparisonRequest,
  createComparisonRequestSchema,
} from '@orbita/contracts';
import type { AuthUser } from '../../common/auth/authenticated-request.js';
import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { ComparisonsService } from './comparisons.service.js';

@Controller('comparisons')
export class ComparisonsController {
  constructor(private readonly comparisons: ComparisonsService) {}

  @Post()
  @HttpCode(200)
  compare(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(createComparisonRequestSchema)) body: CreateComparisonRequest,
  ): Promise<Comparison> {
    return this.comparisons.compare(user.id, body.imageIds);
  }
}
