import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module.js';
import { CollectionsModule } from '../collections/collections.module.js';
import { CollectionExhibitionController } from './collection-exhibition.controller.js';
import { ExhibitionsController } from './exhibitions.controller.js';
import { ExhibitionsRepository } from './exhibitions.repository.js';
import { ExhibitionsService } from './exhibitions.service.js';

@Module({
  imports: [AiModule, CollectionsModule],
  controllers: [CollectionExhibitionController, ExhibitionsController],
  providers: [ExhibitionsService, ExhibitionsRepository],
})
export class ExhibitionsModule {}
