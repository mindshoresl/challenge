import { type ImageEnrichment, imageEnrichmentSchema } from '@orbita/contracts';
import { baseApi } from '../../shared/api/baseApi';
import { nullWhenMissing } from '../../shared/api/nullWhenMissing';

const url = (imageId: string) => `images/${encodeURIComponent(imageId)}/enrichment`;

const queries = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** `null` means nobody has generated it yet, which is not an error. */
    getEnrichment: build.query<ImageEnrichment | null, string>({
      async queryFn(imageId, _api, _extra, baseQuery) {
        return nullWhenMissing(await baseQuery(url(imageId)), imageEnrichmentSchema);
      },
    }),
  }),
});

const mutations = queries.injectEndpoints({
  endpoints: (build) => ({
    generateEnrichment: build.mutation<ImageEnrichment, string>({
      query: (imageId) => ({ url: url(imageId), method: 'POST' }),
      transformResponse: (response) => imageEnrichmentSchema.parse(response),
      async onQueryStarted(imageId, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          await dispatch(queries.util.upsertQueryData('getEnrichment', imageId, data));
        } catch {
          // The panel shows the error through the mutation itself.
        }
      },
    }),
  }),
});

export const { useGetEnrichmentQuery } = queries;
export const { useGenerateEnrichmentMutation } = mutations;
