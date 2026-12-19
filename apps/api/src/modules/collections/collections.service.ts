import { Injectable } from '@nestjs/common';
import {
  type CollectionDetail,
  type CollectionListResponse,
  type CollectionSummary,
  type CreateCollectionRequest,
  MAX_COLLECTIONS_PER_USER,
  MAX_IMAGES_PER_COLLECTION,
  type TimelineQuery,
  type TimelineResponse,
  type UpdateCollectionItemRequest,
  type UpdateCollectionRequest,
} from '@orbita/contracts';
import { AppError } from '../../common/errors/app-error.js';
import { ImagesService } from '../images/images.service.js';
import { toPublicDetail, toPublicSummary, toPublicTimeline } from './collections.mapper.js';
import { CollectionsRepository } from './collections.repository.js';
import { CollectionEvents } from './events/collection-events.js';
import { buildTimeline } from './timeline.js';

@Injectable()
export class CollectionsService {
  constructor(
    private readonly repository: CollectionsRepository,
    private readonly images: ImagesService,
    private readonly events: CollectionEvents,
  ) {}

  /** A user has at most 50 collections, so the list always comes in a single page. */
  async list(userId: string): Promise<CollectionListResponse> {
    const collections = await this.repository.list(userId);

    return {
      items: collections.map(toPublicSummary),
      page: 1,
      pageSize: MAX_COLLECTIONS_PER_USER,
      total: collections.length,
    };
  }

  /** With tags, only the images that have all of them. */
  async getById(userId: string, id: string, tagIds: string[]): Promise<CollectionDetail> {
    const collection = await this.repository.findDetail(userId, id, tagIds);
    if (!collection) throw notFound();

    return toPublicDetail(collection, (image) => this.images.present(image));
  }

  /** The same images as `getById`, grouped by date. */
  async getTimeline(
    userId: string,
    id: string,
    { tag, groupBy }: TimelineQuery,
  ): Promise<TimelineResponse> {
    const collection = await this.repository.findDetail(userId, id, tag);
    if (!collection) throw notFound();

    const timeline = buildTimeline(
      collection.items.map((item) => item.image),
      groupBy,
    );

    return toPublicTimeline(collection, timeline, (image) => this.images.present(image));
  }

  async create(userId: string, data: CreateCollectionRequest): Promise<CollectionSummary> {
    const result = await this.repository.create(userId, data, MAX_COLLECTIONS_PER_USER);

    if (result === 'duplicate') throw duplicateName();
    if (result === 'limit') {
      throw new AppError('CONFLICT', `Puedes tener hasta ${MAX_COLLECTIONS_PER_USER} colecciones`);
    }

    return this.summary(userId, result.id);
  }

  async update(
    userId: string,
    id: string,
    changes: UpdateCollectionRequest,
  ): Promise<CollectionSummary> {
    const result = await this.repository.update(userId, id, changes);

    if (result === 'missing') throw notFound();
    if (result === 'duplicate') throw duplicateName();

    return this.summary(userId, id);
  }

  async delete(userId: string, id: string): Promise<void> {
    if (!(await this.repository.delete(userId, id))) throw notFound();
  }

  /** Adding an image that is already there succeeds without duplicating it. */
  async addItem(userId: string, id: string, imageId: string): Promise<void> {
    // Fails with NOT_FOUND if the image was never seen in a search.
    await this.images.getById(imageId);

    const result = await this.repository.addItem(userId, id, imageId, MAX_IMAGES_PER_COLLECTION);

    if (result === 'missing') throw notFound();
    if (result === 'limit') {
      throw new AppError(
        'CONFLICT',
        `Una colección admite hasta ${MAX_IMAGES_PER_COLLECTION} imágenes`,
      );
    }

    this.events.imageSaved(imageId);
  }

  async removeItem(userId: string, id: string, imageId: string): Promise<void> {
    if ((await this.repository.removeItem(userId, id, imageId)) === 'missing') throw notFound();
  }

  async updateItem(
    userId: string,
    id: string,
    imageId: string,
    changes: UpdateCollectionItemRequest,
  ): Promise<void> {
    const result = await this.repository.updateItem(userId, id, imageId, changes);

    if (result === 'missing') throw notFound();
    if (result === 'missing-item') {
      throw new AppError('NOT_FOUND', 'La imagen no está en la colección');
    }
  }

  private async summary(userId: string, id: string): Promise<CollectionSummary> {
    const collection = await this.repository.findSummary(userId, id);
    if (!collection) throw notFound();

    return toPublicSummary(collection);
  }
}

function notFound(): AppError {
  return new AppError('NOT_FOUND', 'La colección no existe');
}

function duplicateName(): AppError {
  const message = 'Ya tienes una colección con ese nombre';
  return new AppError('CONFLICT', message, [{ path: 'name', message }]);
}
