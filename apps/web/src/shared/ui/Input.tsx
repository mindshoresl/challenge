import { type ComponentProps, type ReactNode, useId } from 'react';

type InputProps = ComponentProps<'input'> & {
  label: string;
  error?: string;
  /** A control drawn inside the field, at its end. */
  trailing?: ReactNode;
};

export const FIELD_CLASSES =
  'rounded-card border border-o-field bg-o-canvas text-o-ink placeholder:text-o-muted transition-colors duration-200 hover:border-o-accent/80 focus:border-o-accent aria-invalid:border-o-danger';

export function Input({ label, error, trailing, className = '', ...props }: InputProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-o-muted text-sm font-medium">
        {label}
      </label>
      <div className="relative flex flex-col">
        <input
          id={id}
          className={`${FIELD_CLASSES} min-h-12 px-4 ${trailing ? 'pr-14' : ''} ${className}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      {error && (
        <p id={errorId} className="text-o-danger text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
