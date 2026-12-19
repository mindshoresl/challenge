import { ErrorState } from '../../../shared/ui/ErrorState';
import { useServerStatus } from '../hooks/useServerStatus';

export function ServerStatusNotice() {
  const { status, retry } = useServerStatus();

  if (status === 'unavailable') {
    return <ErrorState message="No pudimos conectar con el servidor." onRetry={retry} />;
  }

  return (
    <div role="status">
      {status === 'waking' && (
        <p className="rounded-card border-o-accent/50 bg-o-surface flex flex-col gap-3 border p-4">
          El servidor está iniciando. Puede tardar cerca de un minuto.
          <span aria-hidden="true" className="o-progress block" />
        </p>
      )}
    </div>
  );
}
