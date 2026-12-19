import { Module } from '@nestjs/common';
import { ImagesModule } from '../images/images.module.js';
import { CollectionsController } from './collections.controller.js';
import { CollectionsRepository } from './collections.repository.js';
import { CollectionsService } from './collections.service.js';
import { CollectionEventsModule } from './events/collection-events.module.js';

@Module({
  imports: [ImagesModule, CollectionEventsModule],
  controllers: [CollectionsController],
  providers: [CollectionsService, CollectionsRepository],
  exports: [CollectionsService],
})
export class CollectionsModule {}
