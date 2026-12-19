import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module.js';
import { CollectionsModule } from '../collections/collections.module.js';
import { EnrichmentModule } from '../enrichment/enrichment.module.js';
import { ExportLimiter } from './export-limiter.js';
import { ExportsController } from './exports.controller.js';
import { ExportsService } from './exports.service.js';

@Module({
  imports: [AiModule, CollectionsModule, EnrichmentModule],
  controllers: [ExportsController],
  providers: [ExportsService, ExportLimiter],
})
export class ExportsModule {}
