import { Link } from 'react-router';
import { ArrowUpRightIcon } from '../../../shared/ui/icons';

const TONES = {
  solid: { link: 'bg-o-ink text-o-void hover:bg-o-accent', arrow: 'bg-o-void text-o-ink' },
  outline: {
    link: 'border border-o-field text-o-ink hover:border-o-ink',
    arrow: 'bg-o-ink text-o-void',
  },
};

interface CtaLinkProps {
  to: string;
  children: string;
  tone?: keyof typeof TONES;
  className?: string;
}

/**
 * The calls to action of the home. They stand out by contrast and size; on hover the label rolls
 * up to a copy of itself and the arrow turns. The copy is hidden from screen readers.
 */
export function CtaLink({ to, children, tone = 'solid', className = '' }: CtaLinkProps) {
  const look = TONES[tone];

  return (
    <Link
      to={to}
      className={`group/cta inline-flex min-h-12 items-center gap-3 rounded-full py-1.5 pr-1.5 pl-5 text-sm font-semibold whitespace-nowrap transition-colors duration-300 sm:min-h-14 sm:pl-6 sm:text-base ${look.link} ${className}`}
    >
      <span className="relative overflow-hidden">
        <span className="ease-orbit block transition-transform duration-500 group-hover/cta:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden="true"
          className="ease-orbit absolute inset-0 block translate-y-full transition-transform duration-500 group-hover/cta:translate-y-0"
        >
          {children}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`ease-orbit grid size-9 place-items-center rounded-full transition-transform duration-500 group-hover/cta:rotate-45 sm:size-11 ${look.arrow}`}
      >
        <ArrowUpRightIcon />
      </span>
    </Link>
  );
}
