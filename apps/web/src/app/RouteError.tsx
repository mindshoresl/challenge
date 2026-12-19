import { ErrorState } from '../shared/ui/ErrorState';

/** Keeps the layout on screen when a page fails to load or to render. */
export function RouteError() {
  return (
    <ErrorState
      message="No pudimos mostrar esta pantalla."
      onRetry={() => window.location.reload()}
    />
  );
}
