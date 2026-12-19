import { Button } from './Button';

interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export function ErrorState({ message = 'Algo salió mal.', onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-panel border-o-danger/50 bg-o-surface/70 flex flex-col items-center gap-4 border p-6 text-center"
    >
      <p className="text-o-danger">{message}</p>
      <Button variant="secondary" onClick={onRetry}>
        Reintentar
      </Button>
    </div>
  );
}
