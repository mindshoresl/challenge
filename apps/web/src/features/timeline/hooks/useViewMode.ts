import { useSearchParams } from 'react-router';

export type ViewMode = 'grid' | 'timeline';

/** How a collection is shown, kept in the URL. The grid is the default. */
export function useViewMode() {
  const [params, setParams] = useSearchParams();
  const view: ViewMode = params.get('view') === 'timeline' ? 'timeline' : 'grid';

  return {
    view,
    setView: (next: ViewMode) =>
      setParams(
        (current) => {
          const updated = new URLSearchParams(current);
          if (next === 'timeline') {
            updated.set('view', next);
          } else {
            updated.delete('view');
            updated.delete('scale');
          }
          return updated;
        },
        { replace: true },
      ),
  };
}
