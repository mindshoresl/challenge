import {
  type BaseQueryFn,
  type FetchArgs,
  fetchBaseQuery,
  type FetchBaseQueryError,
  type FetchBaseQueryMeta,
} from '@reduxjs/toolkit/query/react';
import { isExpired } from '../session/isExpired';
import { refreshSession } from '../session/refreshSession';
import { selectAccessToken, selectSession, type SessionRootState } from '../session/sessionSlice';
import { API_URL } from './apiUrl';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = selectAccessToken(getState() as SessionRootState);
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

/** A 401 from these routes is the answer, not an expired session: credentials, not renewal. */
function isAuthRoute(args: string | FetchArgs): boolean {
  const url = typeof args === 'string' ? args : args.url;
  return url.startsWith('auth/');
}

/**
 * On a 401 it renews the session once and repeats the request once. Requests that fail
 * together share a single renewal. A second 401 is returned as it is.
 */
export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError,
  object,
  FetchBaseQueryMeta
> = async (args, api, extraOptions) => {
  // Public routes never answer 401: they would treat an expired token as an anonymous visit.
  const current = selectAccessToken(api.getState() as SessionRootState);
  if (current && !isAuthRoute(args) && isExpired(current)) await refreshSession(api.dispatch);

  const sentToken = selectAccessToken(api.getState() as SessionRootState);
  const result = await rawBaseQuery(args, api, extraOptions);

  const state = selectSession(api.getState() as SessionRootState);
  if (result.error?.status !== 401 || isAuthRoute(args) || state.status === 'anonymous') {
    return result;
  }

  // Another request already renewed the token while this one was in flight: just repeat.
  if (state.accessToken !== sentToken) {
    return rawBaseQuery(args, api, extraOptions);
  }

  const outcome = await refreshSession(api.dispatch);
  return outcome === 'refreshed' ? rawBaseQuery(args, api, extraOptions) : result;
};
