import type {
  ImageTagRecord,
  NewImageTag,
  TagData,
  TagRecord,
} from '../../src/modules/tags/tags.repository.js';

interface Row extends TagData {
  id: string;
  userId: string;
}

interface Link {
  tagId: string;
  imageId: string;
  origin: NewImageTag['origin'];
}

export class InMemoryTagsRepository {
  rows: Row[] = [];
  links: Link[] = [];
  private nextId = 0;

  list(userId: string): Promise<TagRecord[]> {
    const own = this.rows.filter((row) => row.userId === userId);
    own.sort((a, b) => a.slug.localeCompare(b.slug));
    return Promise.resolve(own.map((row) => this.record(row)));
  }

  find(userId: string, id: string): Promise<TagRecord | null> {
    const row = this.own(userId, id);
    return Promise.resolve(row ? this.record(row) : null);
  }

  listForImage(userId: string, imageId: string): Promise<ImageTagRecord[]> {
    const tags = this.links.flatMap((link) => {
      const row = this.own(userId, link.tagId);
      return row && link.imageId === imageId
        ? [{ id: row.id, name: row.name, origin: link.origin }]
        : [];
    });
    return Promise.resolve(tags);
  }

  replaceForImage(userId: string, imageId: string, tags: NewImageTag[]): Promise<void> {
    this.links = this.links.filter(
      (link) => link.imageId !== imageId || !this.own(userId, link.tagId),
    );
    for (const { name, slug, origin } of tags) {
      let row = this.rows.find((other) => other.userId === userId && other.slug === slug);
      if (!row) {
        row = { id: `tag-${++this.nextId}`, userId, name, slug };
        this.rows.push(row);
      }
      this.links.push({ tagId: row.id, imageId, origin });
    }
    return Promise.resolve();
  }

  rename(userId: string, id: string, data: TagData): Promise<'ok' | 'missing' | 'duplicate'> {
    const row = this.own(userId, id);
    if (!row) return Promise.resolve('missing');

    const repeated = this.rows.some(
      (other) => other !== row && other.userId === userId && other.slug === data.slug,
    );
    if (repeated) return Promise.resolve('duplicate');

    Object.assign(row, data);
    return Promise.resolve('ok');
  }

  delete(userId: string, id: string): Promise<boolean> {
    if (!this.own(userId, id)) return Promise.resolve(false);

    this.rows = this.rows.filter((row) => row.id !== id);
    this.links = this.links.filter((link) => link.tagId !== id);
    return Promise.resolve(true);
  }

  /** For the collections repository, which filters by tag. */
  has(userId: string, imageId: string, tagId: string): boolean {
    return (
      Boolean(this.own(userId, tagId)) &&
      this.links.some((link) => link.tagId === tagId && link.imageId === imageId)
    );
  }

  private own(userId: string, id: string): Row | undefined {
    return this.rows.find((row) => row.id === id && row.userId === userId);
  }

  private record(row: Row): TagRecord {
    const count = this.links.filter((link) => link.tagId === row.id).length;
    return { id: row.id, name: row.name, count };
  }
}
