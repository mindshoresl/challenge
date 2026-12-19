import { Injectable, type OnModuleInit } from '@nestjs/common';
import { AiProvider } from '../ai/ai-provider.js';
import { CollectionEvents } from '../collections/events/collection-events.js';
import { ImagesService } from '../images/images.service.js';
import { contentHash, documentText } from './embedding-text.js';
import { SemanticSearchRepository } from './semantic-search.repository.js';

/** Grows the catalog with the images people save. */
@Injectable()
export class EmbeddingIndexer implements OnModuleInit {
  constructor(
    private readonly ai: AiProvider,
    private readonly images: ImagesService,
    private readonly repository: SemanticSearchRepository,
    private readonly events: CollectionEvents,
  ) {}

  onModuleInit(): void {
    this.events.onImageSaved(async (imageId) => {
      await this.index(imageId);
    });
  }

  /** Returns whether a vector was calculated. */
  async index(imageId: string): Promise<boolean> {
    // A vector without meaning would only overwrite a good one.
    if (!this.ai.comparesMeaning) return false;

    const text = documentText(await this.images.getById(imageId));
    const hash = contentHash(text);
    const model = this.ai.embeddingModel;
    const current = await this.repository.findByImageId(imageId);
    if (current?.model === model && current.contentHash === hash) return false;

    const [vector] = await this.ai.embed([text]);
    await this.repository.save([{ imageId, vector: vector!, model, contentHash: hash }]);
    return true;
  }

  findPending(): Promise<string[]> {
    return this.repository.findSavedWithout(this.ai.embeddingModel);
  }
}
