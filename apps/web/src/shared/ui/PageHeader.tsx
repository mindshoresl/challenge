import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: ReactNode;
  /** A short word over the title that says where one is. */
  eyebrow?: string;
  description?: ReactNode;
  /** The actions of the whole screen, next to the title on wide screens. */
  actions?: ReactNode;
}

/** The top of every screen inside the application, so all of them start the same way. */
export function PageHeader({ title, eyebrow, description, actions }: PageHeaderProps) {
  return (
    <header className="border-o-line flex flex-col gap-5 border-b pb-6 md:flex-row md:items-end md:justify-between">
      <div className="flex min-w-0 flex-col gap-3">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="font-display text-3xl font-semibold tracking-tight break-words sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {description && <div className="text-o-muted max-w-2xl">{description}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
