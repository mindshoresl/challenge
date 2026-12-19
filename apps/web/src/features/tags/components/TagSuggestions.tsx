import { Button } from '../../../shared/ui/Button';
import { GenerateWithAi } from '../../../shared/ui/GenerateWithAi';

interface TagSuggestionsProps {
  /** Undefined until they are asked for. */
  suggestions?: string[];
  isSuggesting: boolean;
  errorMessage?: string;
  onRequest: () => void;
  onAccept: (names: string[]) => void;
  onDismiss: (name: string) => void;
}

/** Proposals of the AI, with a dashed frame so they never look like saved tags. */
export function TagSuggestions({
  suggestions,
  isSuggesting,
  errorMessage,
  onRequest,
  onAccept,
  onDismiss,
}: TagSuggestionsProps) {
  if (!suggestions || isSuggesting || errorMessage) {
    return (
      <GenerateWithAi
        label="Sugerir tags con IA"
        busyLabel="Buscando tags"
        busyHint="La IA está mirando la imagen. Puede tardar varios segundos."
        isGenerating={isSuggesting}
        errorMessage={errorMessage}
        onGenerate={onRequest}
      />
    );
  }

  if (suggestions.length === 0) {
    return <p className="text-o-muted text-sm">No quedan sugerencias.</p>;
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-o-muted text-sm">
        Sugeridos por IA, todavía sin guardar. Pueden estar equivocados.
      </p>
      <ul className="flex flex-wrap gap-2">
        {suggestions.map((name) => (
          <li
            key={name}
            className="border-o-nebula flex items-center rounded-full border border-dashed"
          >
            <button
              type="button"
              className="text-o-ink hover:text-o-accent-strong min-h-11 rounded-full pl-4 pr-2 break-all"
              aria-label={`Aceptar ${name}`}
              onClick={() => onAccept([name])}
            >
              + {name}
            </button>
            <button
              type="button"
              className="text-o-muted hover:text-o-ink min-h-11 min-w-11 rounded-full"
              aria-label={`Descartar ${name}`}
              onClick={() => onDismiss(name)}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <Button variant="secondary" onClick={() => onAccept(suggestions)}>
        Aceptar todos
      </Button>
    </div>
  );
}
