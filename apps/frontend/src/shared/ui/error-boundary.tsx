import { Component, type ReactNode, type ErrorInfo } from 'react';
import { Button } from './button';
import { AlertTriangleIcon } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 p-8">
          <AlertTriangleIcon className="size-12 text-destructive" />
          <h2 className="text-xl font-bold">Algo salió mal</h2>
          <p className="max-w-md text-center text-sm text-muted-foreground">
            Ocurrió un error inesperado. Recargá la página e intentá de nuevo.
          </p>
          <Button onClick={() => window.location.reload()}>Recargar página</Button>
        </div>
      );
    }

    return this.props.children;
  }
}
