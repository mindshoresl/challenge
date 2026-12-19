import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module.js';
import { ImagesModule } from '../images/images.module.js';
import { EnrichmentController } from './enrichment.controller.js';
import { EnrichmentRepository } from './enrichment.repository.js';
import { EnrichmentService } from './enrichment.service.js';

@Module({
  imports: [AiModule, ImagesModule],
  controllers: [EnrichmentController],
  providers: [EnrichmentService, EnrichmentRepository],
  exports: [EnrichmentService],
})
export class EnrichmentModule {}
