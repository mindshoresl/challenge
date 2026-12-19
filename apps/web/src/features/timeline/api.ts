import {
  type TimelineResponse,
  timelineResponseSchema,
  type TimelineScale,
} from '@orbita/contracts';
import { baseApi } from '../../shared/api/baseApi';

interface TimelineArgs {
  id: string;
  /** The images must have all of them. Empty shows the whole collection. */
  tagIds: string[];
  /** Without it, the API picks the scale. */
  scale?: TimelineScale;
}

const timelineApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTimeline: build.query<TimelineResponse, TimelineArgs>({
      query: ({ id, tagIds, scale }) => {
        const params = new URLSearchParams(tagIds.map((tagId) => ['tag', tagId]));
        if (scale) params.set('groupBy', scale);

        return { url: `collections/${encodeURIComponent(id)}/timeline`, params };
      },
      transformResponse: (response) => timelineResponseSchema.parse(response),
      // The collection tag makes it read again when images are added or removed.
      providesTags: (_result, _error, { id, tagIds }) => {
        const collection = { type: 'Collection' as const, id };
        return tagIds.length > 0 ? [collection, 'Tag'] : [collection];
      },
    }),
  }),
});

export const { useGetTimelineQuery } = timelineApi;
