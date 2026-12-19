import type { Exhibition, PublicExhibition } from '@orbita/contracts';
import { exhibitionContentSchema } from './exhibition-content.js';
import type { ExhibitionRecord } from './exhibitions.repository.js';

export function toOwnerExhibition(record: ExhibitionRecord): Exhibition {
  const { title, introduction, aiAssisted, items } = exhibitionContentSchema.parse(record.content);

  return {
    slug: record.slug,
    title,
    introduction,
    aiAssisted,
    publishedAt: record.publishedAt.toISOString(),
    items: items.map((item) => ({ imageId: item.imageId, text: item.text })),
  };
}

/** Names every field that goes out, so a new private one cannot slip into the public answer. */
export function toPublicExhibition(record: ExhibitionRecord): PublicExhibition {
  const { title, introduction, aiAssisted, items } = exhibitionContentSchema.parse(record.content);

  return {
    title,
    introduction,
    aiAssisted,
    publishedAt: record.publishedAt.toISOString(),
    items: items.map(({ text, image }) => ({
      text,
      image: {
        title: image.title,
        takenAt: image.takenAt,
        mission: image.mission,
        rover: image.rover,
        camera: image.camera,
        credit: image.credit,
        mediumUrl: image.mediumUrl,
        originalUrl: image.originalUrl,
      },
    })),
  };
}
