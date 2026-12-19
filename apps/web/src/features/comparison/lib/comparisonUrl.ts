import { MAX_COMPARED_IMAGES, MIN_COMPARED_IMAGES } from '@orbita/contracts';

export function comparisonPath(ids: string[]): string {
  return `/comparar?ids=${ids.map(encodeURIComponent).join(',')}`;
}

/** The ids of the URL, without repeats. `null` when they cannot be compared. */
export function parseComparedIds(value: string | null): string[] | null {
  const ids = [...new Set((value ?? '').split(',').filter(Boolean))];

  return ids.length >= MIN_COMPARED_IMAGES && ids.length <= MAX_COMPARED_IMAGES ? ids : null;
}
