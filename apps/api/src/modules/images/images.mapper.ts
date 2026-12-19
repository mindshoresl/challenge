import type { NasaImage } from '@orbita/contracts';
import type { ImageRecord } from './images.repository.js';

export function toPublicImage(record: ImageRecord): NasaImage {
  return {
    id: record.id,
    source: record.source,
    sourceId: record.sourceId,
    title: record.title,
    description: record.description,
    takenAt: record.takenAt?.toISOString() ?? null,
    mission: record.mission,
    rover: record.rover,
    camera: record.camera,
    sol: record.sol,
    thumbUrl: record.thumbUrl,
    mediumUrl: record.mediumUrl,
    originalUrl: record.originalUrl,
    credit: record.credit,
    keywords: record.keywords,
  };
}
