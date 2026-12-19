import { Controller, Get, Param, Query, Res, StreamableFile } from '@nestjs/common';
import { type ExportQuery, exportQuerySchema } from '@orbita/contracts';
import type { Response } from 'express';
import type { AuthUser } from '../../common/auth/authenticated-request.js';
import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { ExportsService } from './exports.service.js';

@Controller('collections/:id')
export class ExportsController {
  constructor(private readonly exports: ExportsService) {}

  @Get('export.pdf')
  async exportPdf(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Query(new ZodValidationPipe(exportQuerySchema)) query: ExportQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<StreamableFile> {
    const cancelled = new AbortController();
    response.on('close', () => {
      if (!response.writableFinished) cancelled.abort();
    });

    const { filename, content } = await this.exports.export(user.id, id, query, cancelled.signal);

    return new StreamableFile(content, {
      type: 'application/pdf',
      disposition: `attachment; filename="${filename}"`,
      length: content.length,
    });
  }
}
