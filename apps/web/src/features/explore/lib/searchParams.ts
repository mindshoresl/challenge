import { type ImageSearchQuery, imageSearchQuerySchema, type SearchMode } from '@orbita/contracts';
import { readPage } from './readPage';

/** The filters live in the URL: these are the parameters the search understands. */
export const FILTER_NAMES = [
  'q',
  'mission',
  'yearFrom',
  'yearTo',
  'rover',
  'camera',
  'dateFrom',
  'dateTo',
  'sol',
] as const;

export type FilterName = (typeof FILTER_NAMES)[number];
export type FilterValues = Partial<Record<FilterName, string>>;
export type FilterChanges = Partial<Record<FilterName, string | undefined>>;

export interface SearchState {
  mode: SearchMode;
  values: FilterValues;
  page: number;
  /** `null` while the filters are not valid. */
  query: ImageSearchQuery | null;
  errors: Partial<Record<string, string>>;
  /** What is sent to the API. */
  apiSearch: string;
}

export function readSearchState(params: URLSearchParams): SearchState {
  const mode: SearchMode = params.get('mode') === 'mars' ? 'mars' : 'library';

  const values: FilterValues = {};
  for (const name of FILTER_NAMES) {
    const value = params.get(name);
    if (value?.trim()) values[name] = value;
  }
  // The rover mode always needs one, so it starts with Curiosity.
  if (mode === 'mars') values.rover ??= 'curiosity';

  const page = readPage(params);
  const input = { mode, ...values, page: String(page) };
  const result = imageSearchQuerySchema.safeParse(input);

  const errors: SearchState['errors'] = {};
  if (!result.success) {
    for (const issue of result.error.issues) errors[issue.path.join('.')] ??= issue.message;
  }

  return {
    mode,
    values,
    page,
    query: result.success ? result.data : null,
    errors,
    apiSearch: new URLSearchParams(input).toString(),
  };
}

/** Changing a filter goes back to the first page. */
export function applyFilters(params: URLSearchParams, changes: FilterChanges): URLSearchParams {
  const next = new URLSearchParams(params);
  next.delete('page');

  for (const [name, value] of Object.entries(changes)) {
    if (value) next.set(name, value);
    else next.delete(name);
  }

  return next;
}
