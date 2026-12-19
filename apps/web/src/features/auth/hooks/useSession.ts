import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { refreshSession } from '../../../shared/session/refreshSession';
import {
  restoreRequested,
  selectSession,
  sessionEnded,
} from '../../../shared/session/sessionSlice';
import { useLogoutMutation } from '../api';

/** The only way the rest of the app reads or changes the session. */
export function useSession() {
  const dispatch = useDispatch();
  const { status, user } = useSelector(selectSession);
  const [logout] = useLogoutMutation();

  const signOut = useCallback(async () => {
    try {
      await logout().unwrap();
    } catch {
      // Even if the server cannot be reached, this browser forgets the session.
    }
    dispatch(sessionEnded());
  }, [logout, dispatch]);

  const retryRestore = useCallback(() => {
    dispatch(restoreRequested());
  }, [dispatch]);

  return { status, user, isAuthenticated: status === 'authenticated', signOut, retryRestore };
}

/** Recovers the session when the page loads. Mount it once, from the layout. */
export function useRestoreSession(): void {
  const dispatch = useDispatch();
  const { status } = useSelector(selectSession);

  useEffect(() => {
    if (status === 'unknown') void refreshSession(dispatch);
  }, [status, dispatch]);
}
