import { Button } from '../../../shared/ui/Button';
import { useGetTagsQuery } from '../api';

interface TagFilterProps {
  selected: string[];
  onToggle: (id: string) => void;
  onClear: () => void;
}

/** Optional help over a view: without tags, or if they cannot be read, it takes no room. */
export function TagFilter({ selected, onToggle, onClear }: TagFilterProps) {
  const { currentData } = useGetTagsQuery();
  const tags = currentData?.items.filter((tag) => tag.count > 0 || selected.includes(tag.id)) ?? [];
  if (tags.length === 0 && selected.length === 0) return null;

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-o-muted mb-2 text-sm font-medium">Filtrar por tags</legend>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Button
            key={tag.id}
            variant="secondary"
            // A check besides the colour, so the choice does not depend on colour alone.
            className="aria-pressed:border-o-accent aria-pressed:bg-o-accent aria-pressed:text-o-void"
            aria-pressed={selected.includes(tag.id)}
            onClick={() => onToggle(tag.id)}
          >
            {selected.includes(tag.id) && <span aria-hidden="true">✓</span>}
            {tag.name}
          </Button>
        ))}
        {selected.length > 0 && (
          <Button variant="tertiary" onClick={onClear}>
            Limpiar filtro
          </Button>
        )}
      </div>
    </fieldset>
  );
}
