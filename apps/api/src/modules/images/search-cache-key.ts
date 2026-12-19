import type { ImageSearchQuery } from '@orbita/contracts';

/** Equivalent searches share a key, whatever the order or capitals of their parameters. */
export function searchCacheKey(query: ImageSearchQuery): string {
  const entries = Object.entries(query)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => [
      name,
      name === 'q' ? String(value).toLowerCase().replace(/\s+/g, ' ').trim() : value,
    ])
    .sort(([a], [b]) => String(a).localeCompare(String(b)));

  return JSON.stringify(entries);
}
