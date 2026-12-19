import { z } from 'zod';
import { collectionDetailQuerySchema } from './collections.js';
import { imageSchema } from './images.js';

export const TIMELINE_SCALES = ['year', 'month', 'day'] as const;

export const timelineScaleSchema = z.enum(TIMELINE_SCALES);

/** Query of `GET /collections/:id/timeline`: the same tag filter as the detail, plus the scale. */
export const timelineQuerySchema = collectionDetailQuerySchema.extend({
  /** Without it, the scale depends on how long a time the images cover. */
  groupBy: timelineScaleSchema.optional(),
});

export const timelineGroupSchema = z.object({
  /** `2023`, `2023-07` or `2023-07-15`, in UTC. Null for the images without a date. */
  period: z.string().nullable(),
  count: z.number().int(),
  /** Periods with no images between the previous group and this one. */
  emptyBefore: z.number().int(),
  items: z.array(imageSchema),
});

export const timelineResponseSchema = z.object({
  groupBy: timelineScaleSchema,
  /** All the images of the collection, even when the groups are filtered by tags. */
  imageCount: z.number().int(),
  /** Oldest first; the images without a date go last. */
  groups: z.array(timelineGroupSchema),
});

export type TimelineScale = z.infer<typeof timelineScaleSchema>;
export type TimelineQuery = z.infer<typeof timelineQuerySchema>;
export type TimelineGroup = z.infer<typeof timelineGroupSchema>;
export type TimelineResponse = z.infer<typeof timelineResponseSchema>;
