import { type ComponentProps, useId } from 'react';
import { FIELD_CLASSES } from './Input';

type SelectProps = ComponentProps<'select'> & { label: string; error?: string };

export function Select({ label, error, className = '', children, ...props }: SelectProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-o-muted text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        className={`${FIELD_CLASSES} min-h-12 px-4 ${className}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className="text-o-danger text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
