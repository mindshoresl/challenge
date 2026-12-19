import { m } from 'motion/react';
import { useId } from 'react';

interface SegmentedControlProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  /** Undefined while it is not known yet. */
  value: T | undefined;
  onChange: (value: T) => void;
}

/** A few exclusive options side by side. The highlight slides to the one chosen. */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  // One highlight per control, so two of them on a screen do not share it.
  const highlightId = useId();

  return (
    <div
      role="group"
      aria-label={label}
      className="border-o-line bg-o-surface/70 inline-flex max-w-full flex-wrap gap-1 self-start rounded-3xl border p-1"
    >
      {options.map((option) => {
        const pressed = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(option.value)}
            className={`relative isolate min-h-11 rounded-full px-4 text-sm font-semibold transition-colors duration-200 ${pressed ? 'text-o-canvas' : 'text-o-muted hover:text-o-ink'}`}
          >
            {pressed && (
              <m.span
                layoutId={highlightId}
                aria-hidden="true"
                className="bg-o-accent absolute inset-0 -z-10 rounded-full"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }}
              />
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
