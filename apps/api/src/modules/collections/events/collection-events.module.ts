import { Module } from '@nestjs/common';
import { CollectionEvents } from './collection-events.js';

@Module({
  providers: [CollectionEvents],
  exports: [CollectionEvents],
})
export class CollectionEventsModule {}
