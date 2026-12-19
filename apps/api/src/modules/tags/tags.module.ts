import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module.js';
import { ImagesModule } from '../images/images.module.js';
import { ImageTagsController } from './image-tags.controller.js';
import { TagsController } from './tags.controller.js';
import { TagsRepository } from './tags.repository.js';
import { TagsService } from './tags.service.js';

@Module({
  imports: [AiModule, ImagesModule],
  controllers: [TagsController, ImageTagsController],
  providers: [TagsService, TagsRepository],
})
export class TagsModule {}
