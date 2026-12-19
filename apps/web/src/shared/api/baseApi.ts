import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';

/** The single API client. Each feature adds its endpoints with `injectEndpoints`. */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  /**
   * `Image` is shared: explore reads images and collections changes which ones hold them.
   * `Tag` is shared too: a filtered collection changes when the tags do.
   */
  tagTypes: ['Image', 'Collection', 'Tag', 'Exhibition'],
  endpoints: () => ({}),
});
