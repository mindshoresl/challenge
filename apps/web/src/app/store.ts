import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { compareTrayReducer } from '../features/comparison';
import { baseApi } from '../shared/api/baseApi';
import {
  type SessionRootState,
  type SessionState,
  sessionEnded,
  sessionReducer,
  sessionStarted,
} from '../shared/session/sessionSlice';

/** A factory, so each test gets an empty store. */
export function makeStore(preloadedSession?: SessionState) {
  const listener = createListenerMiddleware();

  // When a session ends, the cache goes too: the next person must not see the previous one's data.
  listener.startListening({
    actionCreator: sessionEnded,
    effect: (_action, api) => {
      const before = api.getOriginalState() as SessionRootState;
      if (before.session.status === 'authenticated') api.dispatch(baseApi.util.resetApiState());
    },
  });

  // Images read before signing in do not say in which collections they are: ask again.
  listener.startListening({
    actionCreator: sessionStarted,
    effect: (_action, api) => {
      const before = api.getOriginalState() as SessionRootState;
      if (before.session.status !== 'authenticated') {
        api.dispatch(baseApi.util.invalidateTags(['Image']));
      }
    },
  });

  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      session: sessionReducer,
      compareTray: compareTrayReducer,
    },
    preloadedState: preloadedSession && { session: preloadedSession },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(listener.middleware).concat(baseApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
