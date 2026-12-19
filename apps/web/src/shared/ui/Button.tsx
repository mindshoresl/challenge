import type { ComponentProps } from 'react';
import { Link } from 'react-router';

/**
 * One main action per view. `primary` stands out by contrast alone: a solid colour, no glow;
 * `danger` is for confirming what cannot be undone.
 */
const VARIANTS = {
  primary: 'bg-o-accent text-o-void hover:bg-o-ink',
  secondary:
    'border border-o-field bg-o-void/40 text-o-ink hover:border-o-ink hover:bg-o-ink hover:text-o-void',
  tertiary: 'px-2 text-o-accent underline-offset-4 hover:text-o-accent-strong hover:underline',
  danger: 'bg-o-danger text-o-canvas hover:bg-o-danger-strong',
};

const SIZES = {
  md: 'min-h-11 px-5 text-sm',
  lg: 'min-h-14 px-7 text-base',
};

type Variant = keyof typeof VARIANTS;
type Size = keyof typeof SIZES;

interface Look {
  variant?: Variant;
  size?: Size;
}

const classesFor = ({ variant = 'primary', size = 'md' }: Look, className: string) =>
  `group/button inline-flex items-center justify-center gap-2 rounded-full py-2 text-center font-semibold tracking-wide transition-[color,background-color,border-color,transform] duration-200 ease-orbit active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 aria-busy:cursor-progress ${SIZES[size]} ${VARIANTS[variant]} ${className}`;

type ButtonProps = ComponentProps<'button'> &
  Look & {
    /** Waiting for the answer of this action: it cannot be used again meanwhile. */
    busy?: boolean;
  };

export function Button({ variant, size, busy, disabled, className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={classesFor({ variant, size }, className)}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    />
  );
}

type LinkButtonProps = ComponentProps<typeof Link> & Look;

/** A link that looks like a button, for actions that are a navigation. */
export function LinkButton({ variant, size, className = '', ...props }: LinkButtonProps) {
  return <Link className={classesFor({ variant, size }, className)} {...props} />;
}
