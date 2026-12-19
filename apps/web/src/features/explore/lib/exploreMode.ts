import type { SearchMode } from '@orbita/contracts';

/** The two searches of NASA, plus the one by description over our own catalog. */
export type ExploreMode = SearchMode | 'describe';

export function readExploreMode(params: URLSearchParams): ExploreMode {
  const mode = params.get('mode');
  return mode === 'mars' || mode === 'describe' ? mode : 'library';
}

/** Changing the mode starts from a clean search. */
export function modeParams(mode: ExploreMode): Record<string, string> {
  return mode === 'library' ? {} : { mode };
}
