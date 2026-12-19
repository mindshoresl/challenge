import type { ReactNode } from 'react';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { TextSkeleton } from './Skeleton';

interface AsyncContentProps<T> {
  data: T | undefined;
  isError: boolean;
  onRetry: () => void;
  children: (data: T) => ReactNode;
  isEmpty?: (data: T) => boolean;
  /** A skeleton with the shape of the content. */
  loading?: ReactNode;
  empty?: ReactNode;
  errorMessage?: string;
}

/** Resolves loading, error, empty and content the same way in every view. */
export function AsyncContent<T>({
  data,
  isError,
  onRetry,
  children,
  isEmpty,
  loading = <TextSkeleton />,
  empty = <EmptyState title="No hay nada para mostrar" />,
  errorMessage,
}: AsyncContentProps<T>) {
  // Data already on screen stays there if a later refresh fails.
  if (data !== undefined) {
    return isEmpty?.(data) ? empty : children(data);
  }

  if (isError) {
    return <ErrorState message={errorMessage} onRetry={onRetry} />;
  }

  return loading;
}
