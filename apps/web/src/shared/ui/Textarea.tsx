import { type ComponentProps, useId } from 'react';
import { FIELD_CLASSES } from './Input';

type TextareaProps = ComponentProps<'textarea'> & { label: string; error?: string };

export function Textarea({ label, error, className = '', ...props }: TextareaProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-o-muted text-sm font-medium">
        {label}
      </label>
      <textarea
        id={id}
        rows={3}
        className={`${FIELD_CLASSES} px-4 py-3 ${className}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-o-danger text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
