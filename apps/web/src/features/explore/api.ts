import {
  type ImageFiltersResponse,
  imageFiltersResponseSchema,
  type ImageSearchResponse,
  imageSearchResponseSchema,
  type SemanticSearchResponse,
  semanticSearchResponseSchema,
} from '@orbita/contracts';
import { baseApi } from '../../shared/api/baseApi';
import { imageTags } from '../../shared/api/imageTags';

/** NASA can take a while, and the API retries once. */
const SEARCH_TIMEOUT_MS = 30_000;

export const exploreApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    searchImages: build.query<ImageSearchResponse, string>({
      // The argument is the query string, already validated.
      query: (search) => ({ url: `images/search?${search}`, timeout: SEARCH_TIMEOUT_MS }),
      transformResponse: (response) => imageSearchResponseSchema.parse(response),
      providesTags: imageTags,
    }),
    searchByDescription: build.query<SemanticSearchResponse, string>({
      query: (search) => ({
        url: `images/semantic-search?${search}`,
        timeout: SEARCH_TIMEOUT_MS,
      }),
      transformResponse: (response) => semanticSearchResponseSchema.parse(response),
      providesTags: imageTags,
    }),
    getImageFilters: build.query<ImageFiltersResponse, void>({
      query: () => 'images/filters',
      transformResponse: (response) => imageFiltersResponseSchema.parse(response),
    }),
  }),
});

export const { useSearchImagesQuery, useSearchByDescriptionQuery, useGetImageFiltersQuery } =
  exploreApi;
