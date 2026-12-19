import { Injectable } from '@nestjs/common';
import {
  type CollectionDetail,
  type Exhibition,
  type ExhibitionDraft,
  MAX_EXHIBITION_IMAGES,
  MIN_EXHIBITION_IMAGES,
  type PublicExhibition,
  type PublishExhibitionRequest,
} from '@orbita/contracts';
import { AppError } from '../../common/errors/app-error.js';
import { AiProvider } from '../ai/ai-provider.js';
import { AiUsageLimiter } from '../ai/ai-usage-limiter.js';
import { CollectionsService } from '../collections/collections.service.js';
import { buildContent } from './exhibition-content.js';
import { draftSchemaFor, fitDraft } from './exhibition-draft.js';
import { buildExample, buildPrompt } from './exhibition.prompt.js';
import { exhibitionSlug } from './exhibition-slug.js';
import { toOwnerExhibition, toPublicExhibition } from './exhibitions.mapper.js';
import { ExhibitionsRepository } from './exhibitions.repository.js';

@Injectable()
export class ExhibitionsService {
  constructor(
    private readonly repository: ExhibitionsRepository,
    private readonly collections: CollectionsService,
    private readonly ai: AiProvider,
    private readonly usage: AiUsageLimiter,
  ) {}

  async find(userId: string, collectionId: string): Promise<Exhibition> {
    // Another person's collection answers as one that does not exist.
    await this.collection(userId, collectionId);

    const saved = await this.repository.findOwn(userId, collectionId);
    if (!saved) throw notPublished();

    return toOwnerExhibition(saved);
  }

  /** A proposal of the AI. Nothing is saved until the person publishes it. */
  async draft(userId: string, collectionId: string): Promise<ExhibitionDraft> {
    const { name, items } = await this.collection(userId, collectionId);
    const images = items.map((item) => item.image);

    if (images.length < MIN_EXHIBITION_IMAGES || images.length > MAX_EXHIBITION_IMAGES) {
      throw new AppError(
        'CONFLICT',
        `La colección tiene que tener entre ${MIN_EXHIBITION_IMAGES} y ${MAX_EXHIBITION_IMAGES} imágenes`,
      );
    }

    this.usage.consume(userId);
    const draft = await this.ai.generateObject({
      name: 'exhibition',
      schema: draftSchemaFor(images.map((image) => image.id)),
      prompt: buildPrompt(name, images),
      example: buildExample(name, images),
    });

    return fitDraft(draft);
  }

  async publish(
    userId: string,
    collectionId: string,
    request: PublishExhibitionRequest,
  ): Promise<Exhibition> {
    const { items } = await this.collection(userId, collectionId);
    const content = buildContent(
      request,
      items.map((item) => item.image),
    );
    if (!content) {
      throw new AppError('VALIDATION_ERROR', 'La solicitud no es válida', [
        { path: 'items', message: 'Alguna imagen ya no está en la colección' },
      ]);
    }

    const slug = exhibitionSlug(content.title);
    const saved = await this.repository.publish(userId, collectionId, slug, content);
    if (saved === 'missing') throw new AppError('NOT_FOUND', 'La colección no existe');

    return toOwnerExhibition(saved);
  }

  async withdraw(userId: string, collectionId: string): Promise<void> {
    await this.collection(userId, collectionId);
    if (!(await this.repository.delete(userId, collectionId))) throw notPublished();
  }

  async findPublic(slug: string): Promise<PublicExhibition> {
    const saved = await this.repository.findBySlug(slug);
    if (!saved) throw new AppError('NOT_FOUND', 'La exhibición no existe o ya no está publicada');

    return toPublicExhibition(saved);
  }

  private collection(userId: string, id: string): Promise<CollectionDetail> {
    return this.collections.getById(userId, id, []);
  }
}

function notPublished(): AppError {
  return new AppError('NOT_FOUND', 'Esta colección no tiene una exhibición publicada');
}
