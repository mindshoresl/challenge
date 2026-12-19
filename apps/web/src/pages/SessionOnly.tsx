import type { ReactNode } from 'react';
import { useLocation } from 'react-router';
import { loginPath, SessionPending, useSession } from '../features/auth';
import { LinkButton } from '../shared/ui/Button';
import { EmptyState } from '../shared/ui/EmptyState';

/** A part of a public page that needs a session. A whole route uses `RequireAuth`. */
export function SessionOnly({ title, children }: { title: string; children: ReactNode }) {
  const { status } = useSession();
  const location = useLocation();

  if (status === 'authenticated') return children;
  if (status === 'unknown' || status === 'unavailable') return <SessionPending status={status} />;

  return (
    <EmptyState
      title={title}
      action={
        <LinkButton to={loginPath(location.pathname + location.search)}>Iniciar sesión</LinkButton>
      }
    />
  );
}
