import type { ReactNode } from 'react';

/** A block with the shape of what is coming. Decoration: `LoadingStatus` says what happens. */
export function Skeleton({ className = 'h-4 w-full' }: { className?: string }) {
  return <div aria-hidden="true" className={`o-shimmer rounded-card ${className}`} />;
}

interface LoadingStatusProps {
  /** What screen readers announce. */
  label?: string;
  className?: string;
  children: ReactNode;
}

/** Announces a wait and shows its skeleton. Every loading state goes through here. */
export function LoadingStatus({
  label = 'Cargando',
  className = '',
  children,
}: LoadingStatusProps) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Paragraphs, as the text an AI or a description is going to fill. */
export function TextSkeleton({ lines = 3, label }: { lines?: number; label?: string }) {
  return (
    <LoadingStatus label={label} className="flex flex-col gap-2.5 py-1">
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={`h-4 ${index === lines - 1 ? 'w-2/3' : 'w-full'}`} />
      ))}
    </LoadingStatus>
  );
}

/** Rows of a list, such as the tags or the collections to choose from. */
export function ListSkeleton({ rows = 4, label }: { rows?: number; label?: string }) {
  return (
    <LoadingStatus label={label} className="flex flex-col gap-2">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-14 w-full" />
      ))}
    </LoadingStatus>
  );
}

interface CardGridSkeletonProps {
  count?: number;
  label?: string;
  /** The same grid as the cards that will replace it. */
  gridClassName: string;
  cardClassName?: string;
}

export function CardGridSkeleton({
  count = 8,
  label,
  gridClassName,
  cardClassName = 'aspect-square w-full',
}: CardGridSkeletonProps) {
  return (
    <LoadingStatus label={label} className={gridClassName}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className={cardClassName} />
      ))}
    </LoadingStatus>
  );
}

/** A whole screen whose content is not known yet: title, text and a grid. */
export function PageSkeleton({ label }: { label?: string }) {
  return (
    <LoadingStatus label={label} className="flex flex-col gap-6">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-10 w-3/4 max-w-xl sm:h-12" />
      <Skeleton className="h-4 w-full max-w-2xl" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="aspect-square w-full" />
        ))}
      </div>
    </LoadingStatus>
  );
}
