import type { Dispatch, UnknownAction } from '@reduxjs/toolkit';
import { sessionResponseSchema } from '@orbita/contracts';
import { API_URL } from '../api/apiUrl';
import { sessionEnded, sessionStarted, sessionUnavailable } from './sessionSlice';

export type RefreshOutcome = 'refreshed' | 'rejected' | 'unavailable';

/** The API may be waking up: Render's free plan takes close to a minute. */
const REFRESH_TIMEOUT_MS = 90_000;

let inFlight: Promise<RefreshOutcome> | null = null;

/**
 * Renews the session with the refresh cookie. Callers that arrive while a renewal
 * is running share it: the cookie rotates on every use, so two calls would clash.
 */
export function refreshSession(dispatch: Dispatch<UnknownAction>): Promise<RefreshOutcome> {
  inFlight ??= renew(dispatch).finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function renew(dispatch: Dispatch<UnknownAction>): Promise<RefreshOutcome> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REFRESH_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'same-origin',
      signal: controller.signal,
    });

    if (response.ok) {
      dispatch(sessionStarted(sessionResponseSchema.parse(await response.json())));
      return 'refreshed';
    }

    // Only a 401 means the session is over. A 5xx or a 429 says nothing about it.
    if (response.status === 401) {
      dispatch(sessionEnded());
      return 'rejected';
    }
  } catch {
    // Network failure, timeout or an unexpected body: handled below.
  } finally {
    clearTimeout(timer);
  }

  dispatch(sessionUnavailable());
  return 'unavailable';
}
