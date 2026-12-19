import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module.js';
import { ImagesModule } from '../images/images.module.js';
import { ComparisonsController } from './comparisons.controller.js';
import { ComparisonsRepository } from './comparisons.repository.js';
import { ComparisonsService } from './comparisons.service.js';

@Module({
  imports: [AiModule, ImagesModule],
  controllers: [ComparisonsController],
  providers: [ComparisonsService, ComparisonsRepository],
})
export class ComparisonsModule {}
