import { ErrorState } from '../../../shared/ui/ErrorState';
import { PageSkeleton } from '../../../shared/ui/Skeleton';
import { useSession } from '../hooks/useSession';

/** What stands in place of a screen while it is not known whether there is a session. */
export function SessionPending({ status }: { status: 'unknown' | 'unavailable' }) {
  const { retryRestore } = useSession();

  if (status === 'unknown') return <PageSkeleton label="Comprobando tu sesión" />;

  return <ErrorState message="No pudimos comprobar tu sesión." onRetry={retryRestore} />;
}
