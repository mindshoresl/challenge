import type { ImageSearchQuery } from '@orbita/contracts';

/** The feeds only offer "lower than", so an inclusive end date becomes the next day. */
function nextDay(date: string): string {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

/** Camera, sol and date filters, written the same way in both JPL feeds. */
export function applyFeedFilters(params: URLSearchParams, query: ImageSearchQuery): void {
  const conditions: string[] = [];

  if (query.sol !== undefined) {
    conditions.push(`${query.sol}:sol:gte`, `${query.sol}:sol:lte`);
  }
  if (query.dateFrom) conditions.push(`${query.dateFrom}:date_taken:gte`);
  if (query.dateTo) conditions.push(`${nextDay(query.dateTo)}:date_taken:lt`);

  if (query.camera) params.set('search', query.camera);
  // `condition_1` is reserved for the mission in the Curiosity feed.
  conditions.forEach((condition, index) => params.set(`condition_${index + 2}`, condition));
}
