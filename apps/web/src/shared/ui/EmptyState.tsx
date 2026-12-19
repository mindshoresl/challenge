import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  /** Suggested next step. */
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-panel border-o-line bg-o-surface/40 flex flex-col items-center gap-3 border border-dashed px-6 py-12 text-center">
      <span aria-hidden="true" className="o-planet mb-2 size-12" />
      <h2 className="font-display text-lg font-semibold tracking-tight">{title}</h2>
      {description && <p className="text-o-muted max-w-md">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
