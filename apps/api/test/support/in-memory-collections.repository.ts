import type {
  CollectionData,
  CollectionDetailRecord,
  CollectionSummaryRecord,
  ItemChanges,
} from '../../src/modules/collections/collections.repository.js';
import type { Membership } from '../../src/modules/collections/membership/membership.repository.js';
import type { InMemoryImagesRepository } from './in-memory-images.repository.js';
import type { InMemoryTagsRepository } from './in-memory-tags.repository.js';

interface Item {
  imageId: string;
  note: string;
  addedAt: Date;
}

interface Row extends CollectionData {
  id: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  /** The array order is the position. */
  items: Item[];
}

/** Stands in for the collections and membership repositories, which share the data. */
export class InMemoryCollectionsRepository {
  readonly rows: Row[] = [];
  private nextId = 0;

  constructor(
    private readonly images: InMemoryImagesRepository,
    private readonly tags?: InMemoryTagsRepository,
  ) {}

  list(userId: string): Promise<CollectionSummaryRecord[]> {
    const own = this.rows.filter((row) => row.userId === userId).reverse();
    return Promise.resolve(own.map((row) => this.summary(row)));
  }

  findSummary(userId: string, id: string): Promise<CollectionSummaryRecord | null> {
    const row = this.own(userId, id);
    return Promise.resolve(row ? this.summary(row) : null);
  }

  findDetail(userId: string, id: string, tagIds: string[]): Promise<CollectionDetailRecord | null> {
    const row = this.own(userId, id);
    if (!row) return Promise.resolve(null);

    const items = row.items
      .map(({ imageId, note, addedAt }, position) => ({
        image: this.images.images.get(imageId)!,
        note,
        position,
        addedAt,
      }))
      .filter((item) => tagIds.every((tagId) => this.tags?.has(userId, item.image.id, tagId)));

    return Promise.resolve({ ...row, items, imageCount: row.items.length });
  }

  create(
    userId: string,
    data: CollectionData,
    max: number,
  ): Promise<{ id: string } | 'limit' | 'duplicate'> {
    const own = this.rows.filter((row) => row.userId === userId);
    if (own.length >= max) return Promise.resolve('limit');
    if (own.some((row) => row.name === data.name)) return Promise.resolve('duplicate');

    const id = `col-${++this.nextId}`;
    const now = new Date();
    this.rows.push({ ...data, id, userId, createdAt: now, updatedAt: now, items: [] });
    return Promise.resolve({ id });
  }

  update(
    userId: string,
    id: string,
    data: Partial<CollectionData>,
  ): Promise<'ok' | 'missing' | 'duplicate'> {
    const row = this.own(userId, id);
    if (!row) return Promise.resolve('missing');

    const repeated = this.rows.some(
      (other) => other !== row && other.userId === userId && other.name === data.name,
    );
    if (repeated) return Promise.resolve('duplicate');

    Object.assign(row, data, { updatedAt: new Date() });
    return Promise.resolve('ok');
  }

  delete(userId: string, id: string): Promise<boolean> {
    const row = this.own(userId, id);
    if (!row) return Promise.resolve(false);

    this.rows.splice(this.rows.indexOf(row), 1);
    return Promise.resolve(true);
  }

  addItem(
    userId: string,
    collectionId: string,
    imageId: string,
    max: number,
  ): Promise<'ok' | 'missing' | 'limit'> {
    const row = this.own(userId, collectionId);
    if (!row) return Promise.resolve('missing');
    if (row.items.some((item) => item.imageId === imageId)) return Promise.resolve('ok');
    if (row.items.length >= max) return Promise.resolve('limit');

    row.items.push({ imageId, note: '', addedAt: new Date() });
    return Promise.resolve('ok');
  }

  removeItem(userId: string, collectionId: string, imageId: string): Promise<'ok' | 'missing'> {
    const row = this.own(userId, collectionId);
    if (!row) return Promise.resolve('missing');

    row.items = row.items.filter((item) => item.imageId !== imageId);
    return Promise.resolve('ok');
  }

  updateItem(
    userId: string,
    collectionId: string,
    imageId: string,
    changes: ItemChanges,
  ): Promise<'ok' | 'missing' | 'missing-item'> {
    const row = this.own(userId, collectionId);
    if (!row) return Promise.resolve('missing');

    const index = row.items.findIndex((item) => item.imageId === imageId);
    const item = row.items[index];
    if (!item) return Promise.resolve('missing-item');

    if (changes.note !== undefined) item.note = changes.note;
    if (changes.position !== undefined) {
      row.items.splice(index, 1);
      row.items.splice(changes.position, 0, item);
    }
    return Promise.resolve('ok');
  }

  find(userId: string, imageIds: string[]): Promise<Membership[]> {
    const memberships = this.rows
      .filter((row) => row.userId === userId)
      .flatMap((row) => row.items.map((item) => ({ imageId: item.imageId, collectionId: row.id })));

    return Promise.resolve(memberships.filter((entry) => imageIds.includes(entry.imageId)));
  }

  private own(userId: string, id: string): Row | undefined {
    return this.rows.find((row) => row.id === id && row.userId === userId);
  }

  private summary(row: Row): CollectionSummaryRecord {
    return {
      ...row,
      imageCount: row.items.length,
      thumbnails: row.items
        .slice(0, 4)
        .map((item) => this.images.images.get(item.imageId)!.thumbUrl),
    };
  }
}
