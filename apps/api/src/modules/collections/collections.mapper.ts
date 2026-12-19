import type {
  CollectionDetail,
  CollectionSummary,
  NasaImage,
  TimelineResponse,
} from '@orbita/contracts';
import type {
  CollectionDetailRecord,
  CollectionRecord,
  CollectionSummaryRecord,
} from './collections.repository.js';
import type { buildTimeline } from './timeline.js';

export function toPublicCollection(record: CollectionRecord) {
  return {
    id: record.id,
    name: record.name,
    description: record.description,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

/** `presentImage` comes from `images`, which owns the public shape of an image. */
export function toPublicDetail(
  record: CollectionDetailRecord,
  presentImage: (image: CollectionDetailRecord['items'][number]['image']) => NasaImage,
): CollectionDetail {
  return {
    ...toPublicCollection(record),
    imageCount: record.imageCount,
    items: record.items.map((item) => ({
      image: presentImage(item.image),
      note: item.note,
      position: item.position,
      addedAt: item.addedAt.toISOString(),
    })),
  };
}

export function toPublicTimeline(
  record: CollectionDetailRecord,
  timeline: ReturnType<typeof buildTimeline<CollectionDetailRecord['items'][number]['image']>>,
  presentImage: (image: CollectionDetailRecord['items'][number]['image']) => NasaImage,
): TimelineResponse {
  return {
    groupBy: timeline.groupBy,
    imageCount: record.imageCount,
    groups: timeline.groups.map((group) => ({
      period: group.period,
      count: group.items.length,
      emptyBefore: group.emptyBefore,
      items: group.items.map(presentImage),
    })),
  };
}

export function toPublicSummary(record: CollectionSummaryRecord): CollectionSummary {
  return {
    ...toPublicCollection(record),
    imageCount: record.imageCount,
    thumbnails: record.thumbnails,
  };
}
