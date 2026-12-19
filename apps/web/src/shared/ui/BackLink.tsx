import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowLeftIcon } from './icons';

/** Back to the screen this one hangs from. */
export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="group text-o-accent hover:text-o-accent-strong inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold"
    >
      <ArrowLeftIcon className="size-4 transition-transform duration-200 group-hover:-translate-x-1" />
      {children}
    </Link>
  );
}
