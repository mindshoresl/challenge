import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { PublicUser, SessionResponse } from '@orbita/contracts';

/**
 * - `unknown`: the session has not been recovered yet (page just loaded).
 * - `unavailable`: it could not be recovered because the server did not answer.
 */
export type SessionStatus = 'unknown' | 'authenticated' | 'anonymous' | 'unavailable';

export interface SessionState {
  status: SessionStatus;
  /** Only in memory: never written to localStorage or sessionStorage. */
  accessToken: string | null;
  user: PublicUser | null;
}

/** The part of the store the session needs. Lets `shared` read it without knowing the whole store. */
export interface SessionRootState {
  session: SessionState;
}

const initialState: SessionState = { status: 'unknown', accessToken: null, user: null };

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    sessionStarted: (_state, action: PayloadAction<SessionResponse>): SessionState => ({
      status: 'authenticated',
      accessToken: action.payload.accessToken,
      user: action.payload.user,
    }),
    sessionEnded: (): SessionState => ({ status: 'anonymous', accessToken: null, user: null }),
    /** A network failure says nothing about the session, so a live one is kept. */
    sessionUnavailable: (state) => {
      if (state.status === 'unknown') state.status = 'unavailable';
    },
    restoreRequested: (state) => {
      if (state.status === 'unavailable') state.status = 'unknown';
    },
  },
});

export const { sessionStarted, sessionEnded, sessionUnavailable, restoreRequested } =
  sessionSlice.actions;
export const sessionReducer = sessionSlice.reducer;

export const selectSession = (state: SessionRootState) => state.session;
export const selectAccessToken = (state: SessionRootState) => state.session.accessToken;
