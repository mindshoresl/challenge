import { type FormEvent, useId, useState } from 'react';
import { Button } from './Button';
import { FIELD_CLASSES } from './Input';

interface TagInputProps {
  label: string;
  values: string[];
  /** Offered while typing. */
  options: string[];
  maxValues: number;
  maxLength: number;
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
}

/**
 * A list of short labels. The native `datalist` gives the autocomplete with its keyboard
 * handling: Enter adds what is written, and each label is removed with its own button.
 */
export function TagInput({
  label,
  values,
  options,
  maxValues,
  maxLength,
  onAdd,
  onRemove,
}: TagInputProps) {
  const [text, setText] = useState('');
  const id = useId();
  const listId = `${id}-options`;
  const full = values.length >= maxValues;

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = text.trim();
    if (!value || full) return;

    onAdd(value);
    setText('');
  }

  return (
    <div className="flex flex-col gap-2">
      {values.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {values.map((value) => (
            <li
              key={value}
              className="border-o-field bg-o-surface flex items-center rounded-full border pl-4"
            >
              <span className="break-all">{value}</span>
              <button
                type="button"
                className="text-o-muted hover:text-o-ink min-h-11 min-w-11 rounded-full"
                aria-label={`Quitar ${value}`}
                onClick={() => onRemove(value)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="flex flex-col gap-1">
        <label htmlFor={id} className="text-o-muted text-sm font-medium">
          {label}
        </label>
        <div className="flex gap-2">
          <input
            id={id}
            list={listId}
            value={text}
            maxLength={maxLength}
            disabled={full}
            autoComplete="off"
            onChange={(event) => setText(event.target.value)}
            className={`${FIELD_CLASSES} min-h-12 min-w-0 flex-1 px-4 disabled:opacity-50`}
          />
          <Button type="submit" variant="secondary" disabled={full}>
            Agregar
          </Button>
        </div>
        <datalist id={listId}>
          {options.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>
        {full && <p className="text-o-muted text-sm">Has llegado al máximo de {maxValues}.</p>}
      </form>
    </div>
  );
}
