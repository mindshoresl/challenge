import { Navigate, Outlet, useLocation } from 'react-router';
import { useSession } from '../hooks/useSession';
import { SessionPending } from './SessionPending';
import { loginPath } from '../lib/redirect';

/** Route wrapper: sends anonymous visitors to login and brings them back afterwards. */
export function RequireAuth() {
  const { status } = useSession();
  const location = useLocation();

  if (status === 'unknown' || status === 'unavailable') return <SessionPending status={status} />;

  if (status === 'anonymous') {
    return <Navigate to={loginPath(location.pathname + location.search)} replace />;
  }

  return <Outlet />;
}
