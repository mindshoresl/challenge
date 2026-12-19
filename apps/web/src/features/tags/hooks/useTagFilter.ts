import { MAX_TAGS_PER_IMAGE } from '@orbita/contracts';
import { useSearchParams } from 'react-router';

/** The tags that filter the view live in the URL, as repeated `tag` parameters. */
export function useTagFilter() {
  const [params, setParams] = useSearchParams();
  const selected = params.getAll('tag').slice(0, MAX_TAGS_PER_IMAGE);

  function apply(tagIds: string[]) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('tag');
        tagIds.forEach((id) => next.append('tag', id));
        return next;
      },
      { replace: true },
    );
  }

  return {
    selected,
    toggle: (id: string) =>
      apply(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id]),
    clear: () => apply([]),
  };
}
