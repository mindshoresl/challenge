import type { ExhibitionContent } from '../../src/modules/exhibitions/exhibition-content.js';
import type { ExhibitionRecord } from '../../src/modules/exhibitions/exhibitions.repository.js';
import type { InMemoryCollectionsRepository } from './in-memory-collections.repository.js';

export class InMemoryExhibitionsRepository {
  /** By collection id: a collection has at most one. */
  readonly rows = new Map<string, ExhibitionRecord>();

  constructor(private readonly collections: InMemoryCollectionsRepository) {}

  findOwn(userId: string, collectionId: string): Promise<ExhibitionRecord | null> {
    const own = this.owns(userId, collectionId);
    return Promise.resolve((own && this.rows.get(collectionId)) || null);
  }

  publish(
    userId: string,
    collectionId: string,
    slug: string,
    content: ExhibitionContent,
  ): Promise<ExhibitionRecord | 'missing'> {
    if (!this.owns(userId, collectionId)) return Promise.resolve('missing');

    const record = {
      slug: this.rows.get(collectionId)?.slug ?? slug,
      content: structuredClone(content),
      publishedAt: new Date(),
    };
    this.rows.set(collectionId, record);
    return Promise.resolve(record);
  }

  delete(userId: string, collectionId: string): Promise<boolean> {
    if (!this.owns(userId, collectionId)) return Promise.resolve(false);
    return Promise.resolve(this.rows.delete(collectionId));
  }

  findBySlug(slug: string): Promise<ExhibitionRecord | null> {
    return Promise.resolve([...this.rows.values()].find((row) => row.slug === slug) ?? null);
  }

  private owns(userId: string, collectionId: string): boolean {
    return this.collections.rows.some((row) => row.id === collectionId && row.userId === userId);
  }
}
