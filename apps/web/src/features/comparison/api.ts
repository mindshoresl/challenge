import { type Comparison, comparisonSchema, imageSchema, type NasaImage } from '@orbita/contracts';
import { baseApi } from '../../shared/api/baseApi';
import { imageTags } from '../../shared/api/imageTags';

const comparisonApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** The images of a comparison, read together so the view has one loading and one error. */
    getComparedImages: build.query<{ items: NasaImage[] }, string[]>({
      async queryFn(ids, _api, _extra, baseQuery) {
        const results = await Promise.all(
          ids.map((id) => baseQuery(`images/${encodeURIComponent(id)}`)),
        );
        const failed = results.find((result) => result.error);
        if (failed?.error) return { error: failed.error };

        return { data: { items: results.map((result) => imageSchema.parse(result.data)) } };
      },
      providesTags: imageTags,
    }),
    createComparison: build.mutation<Comparison, string[]>({
      query: (imageIds) => ({ url: 'comparisons', method: 'POST', body: { imageIds } }),
      transformResponse: (response) => comparisonSchema.parse(response),
    }),
  }),
});

export const { useGetComparedImagesQuery, useCreateComparisonMutation } = comparisonApi;
