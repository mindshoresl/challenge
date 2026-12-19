import { healthResponseSchema, type HealthResponse } from '@orbita/contracts';
import { baseApi } from '../../shared/api/baseApi';

const REQUEST_TIMEOUT_MS = 30_000;

export const systemApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getHealth: build.query<HealthResponse, void>({
      query: () => ({ url: 'health', timeout: REQUEST_TIMEOUT_MS }),
      transformResponse: (response) => healthResponseSchema.parse(response),
    }),
  }),
});

export const { useGetHealthQuery } = systemApi;
