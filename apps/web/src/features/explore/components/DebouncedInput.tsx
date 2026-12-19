import { type ComponentProps, useEffect, useState } from 'react';
import { Input } from '../../../shared/ui/Input';

const DELAY_MS = 400;

type DebouncedInputProps = Omit<ComponentProps<typeof Input>, 'value' | 'onChange'> & {
  value: string;
  onCommit: (value: string) => void;
};

/** Reports the text once the person stops typing. */
export function DebouncedInput({ value, onCommit, ...props }: DebouncedInputProps) {
  const [draft, setDraft] = useState(value);
  const [lastValue, setLastValue] = useState(value);

  // The URL can change from outside: Back button, or a filter removed.
  if (value !== lastValue) {
    setLastValue(value);
    setDraft(value);
  }

  useEffect(() => {
    if (draft === value) return;

    const timer = setTimeout(() => onCommit(draft), DELAY_MS);
    return () => clearTimeout(timer);
  }, [draft, value, onCommit]);

  return <Input {...props} value={draft} onChange={(event) => setDraft(event.target.value)} />;
}
