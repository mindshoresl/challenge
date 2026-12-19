import type { ImageTag, Tag } from '@orbita/contracts';
import type { ImageTagRecord, TagRecord } from './tags.repository.js';

export function toPublicTag(record: TagRecord): Tag {
  return { id: record.id, name: record.name, count: record.count };
}

export function toPublicImageTag(record: ImageTagRecord): ImageTag {
  return { id: record.id, name: record.name, origin: record.origin };
}
