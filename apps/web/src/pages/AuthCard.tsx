import type { ReactNode } from 'react';
import { BrandMark } from '../shared/ui/Brand';

interface AuthCardProps {
  title: string;
  children: ReactNode;
  /** The way to the other form. */
  footer: ReactNode;
}

/** The frame shared by the login and the sign-up: one card in the middle of the screen. */
export function AuthCard({ title, children, footer }: AuthCardProps) {
  return (
    <div className="flex justify-center py-4 sm:py-10">
      <div className="rounded-panel border-o-line bg-o-surface/80 shadow-o-card relative flex w-full max-w-md flex-col gap-6 overflow-hidden border p-6 backdrop-blur sm:p-10">
        <span
          aria-hidden="true"
          className="o-stars-far pointer-events-none absolute inset-x-0 top-0 h-32 opacity-60"
        />
        <div className="relative flex flex-col gap-4">
          <BrandMark className="size-10" />
          <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
        </div>
        <div className="relative">{children}</div>
        <p className="border-o-line text-o-muted relative border-t pt-5">{footer}</p>
      </div>
    </div>
  );
}
