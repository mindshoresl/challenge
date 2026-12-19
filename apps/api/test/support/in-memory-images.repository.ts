import type { ImageRecord, SearchCacheRecord } from '../../src/modules/images/images.repository.js';
import type { NewImage } from '../../src/modules/images/sources/image-source.js';

export class InMemoryImagesRepository {
  readonly images = new Map<string, ImageRecord>();
  readonly cache = new Map<string, SearchCacheRecord>();

  upsertImages(images: NewImage[]): Promise<string[]> {
    const ids = images.map((image) => {
      const existing = [...this.images.values()].find(
        (row) => row.source === image.source && row.sourceId === image.sourceId,
      );
      const id = existing?.id ?? `img-${this.images.size + 1}`;
      this.images.set(id, { ...image, id });
      return id;
    });

    return Promise.resolve(ids);
  }

  findByIds(ids: string[]): Promise<ImageRecord[]> {
    return Promise.resolve(ids.flatMap((id) => this.images.get(id) ?? []));
  }

  findById(id: string): Promise<ImageRecord | null> {
    return Promise.resolve(this.images.get(id) ?? null);
  }

  findCache(key: string): Promise<SearchCacheRecord | null> {
    return Promise.resolve(this.cache.get(key) ?? null);
  }

  saveCache(entry: SearchCacheRecord): Promise<void> {
    this.cache.set(entry.key, entry);
    return Promise.resolve();
  }

  deleteCacheFetchedBefore(date: Date): Promise<void> {
    for (const [key, entry] of this.cache) {
      if (entry.fetchedAt < date) this.cache.delete(key);
    }
    return Promise.resolve();
  }

  /** Makes every cached search look expired. */
  expireCache(): void {
    for (const entry of this.cache.values()) entry.expiresAt = new Date(0);
  }
}
