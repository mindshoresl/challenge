import { imageSchema, type NasaImage } from '@orbita/contracts';
import { baseApi } from './baseApi';

/** One image by id. Shared because the detail page and the compare tray both read it. */
const imagesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getImage: build.query<NasaImage, string>({
      query: (id) => `images/${encodeURIComponent(id)}`,
      transformResponse: (response) => imageSchema.parse(response),
      providesTags: (_result, _error, id) => [{ type: 'Image', id }],
    }),
  }),
});

export const { useGetImageQuery } = imagesApi;
