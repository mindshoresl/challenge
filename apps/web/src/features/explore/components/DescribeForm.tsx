import { SEARCH_DESCRIPTION_MAX_LENGTH, semanticSearchFormSchema } from '@orbita/contracts';
import { useState } from 'react';
import { useSchemaForm } from '../../../shared/hooks/useSchemaForm';
import { Button } from '../../../shared/ui/Button';
import { SparkleIcon } from '../../../shared/ui/icons';
import { Input } from '../../../shared/ui/Input';

const EXAMPLES = [
  'Atardeceres en Marte',
  'Nebulosas de colores',
  'Astronautas en una caminata espacial',
  'La Tierra de noche',
  'Cohetes despegando',
];

interface DescribeFormProps {
  /** The description being shown. */
  query: string;
  onSearch: (query: string) => void;
}

/** Searches only on submit: each new description spends quota of the AI. */
export function DescribeForm({ query, onSearch }: DescribeFormProps) {
  const form = useSchemaForm(semanticSearchFormSchema, { q: query });
  const [lastQuery, setLastQuery] = useState(query);

  // The URL can change from outside: an example or the Back button.
  if (query !== lastQuery) {
    setLastQuery(query);
    form.setField('q', query);
  }

  return (
    <div className="flex flex-col gap-3">
      <form
        role="search"
        noValidate
        className="flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-start"
        onSubmit={(event) => {
          event.preventDefault();
          const values = form.validate();
          if (values) onSearch(values.q);
        }}
      >
        <div className="flex-1">
          <Input
            label="Describe lo que quieres ver"
            type="search"
            maxLength={SEARCH_DESCRIPTION_MAX_LENGTH}
            className="w-full"
            value={form.values.q}
            onChange={(event) => form.setField('q', event.target.value)}
            error={form.errors.q}
          />
        </div>
        {/* Level with the field: under its label, and as tall. */}
        <Button type="submit" className="sm:mt-[1.625rem] sm:min-h-12">
          <SparkleIcon />
          Buscar
        </Button>
      </form>

      <ul aria-label="Ejemplos" className="flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <li key={example}>
            <button
              type="button"
              onClick={() => onSearch(example)}
              className="border-o-line bg-o-surface text-o-muted hover:border-o-nebula hover:text-o-ink min-h-11 rounded-full border px-4 text-sm transition-colors"
            >
              {example}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
