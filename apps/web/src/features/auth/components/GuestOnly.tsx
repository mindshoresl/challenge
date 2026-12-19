import { Navigate, Outlet, useSearchParams } from 'react-router';
import { useSession } from '../hooks/useSession';
import { SessionPending } from './SessionPending';
import { afterAuthPath } from '../lib/redirect';

/**
 * Route wrapper for login and registration. While the session is being recovered it shows
 * a spinner, so a person who is already signed in never sees the form flash by.
 */
export function GuestOnly() {
  const { status } = useSession();
  const [params] = useSearchParams();

  if (status === 'unknown' || status === 'unavailable') return <SessionPending status={status} />;

  if (status === 'authenticated') {
    return <Navigate to={afterAuthPath(params.get('next'))} replace />;
  }

  return <Outlet />;
}
