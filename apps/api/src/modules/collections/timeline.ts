import type { TimelineScale } from '@orbita/contracts';

interface Dated {
  takenAt: Date | null;
}

export interface TimelinePeriod<T> {
  period: string | null;
  emptyBefore: number;
  items: T[];
}

const DAY_MS = 86_400_000;
const YEARS_FOR_YEAR_SCALE = 3;
const DAYS_FOR_MONTH_SCALE = 60;

/** Days since 1970 in UTC, so the time of the day does not count. */
const dayNumber = (date: Date) => Math.floor(date.getTime() / DAY_MS);

/** More than 3 years goes by year; more than 60 days, by month; anything shorter, by day. */
export function pickScale(dates: Date[]): TimelineScale {
  const times = dates.map((date) => date.getTime());
  if (times.length === 0) return 'day';

  const first = new Date(Math.min(...times));
  const last = new Date(Math.max(...times));

  const limit = Date.UTC(
    first.getUTCFullYear() + YEARS_FOR_YEAR_SCALE,
    first.getUTCMonth(),
    first.getUTCDate(),
  );
  if (dayNumber(last) > dayNumber(new Date(limit))) return 'year';

  return dayNumber(last) - dayNumber(first) > DAYS_FOR_MONTH_SCALE ? 'month' : 'day';
}

const SCALES: Record<TimelineScale, { keyLength: number; index: (date: Date) => number }> = {
  year: { keyLength: 4, index: (date) => date.getUTCFullYear() },
  month: { keyLength: 7, index: (date) => date.getUTCFullYear() * 12 + date.getUTCMonth() },
  day: { keyLength: 10, index: dayNumber },
};

/**
 * Groups the images by period in UTC, oldest first. Images of the same instant keep the order
 * they came in. The ones without a date go in a last group: none is made up for them.
 */
export function buildTimeline<T extends Dated>(
  images: T[],
  groupBy?: TimelineScale,
): { groupBy: TimelineScale; groups: TimelinePeriod<T>[] } {
  const dated = images
    .flatMap((image) => (image.takenAt ? [{ image, takenAt: image.takenAt }] : []))
    .sort((a, b) => a.takenAt.getTime() - b.takenAt.getTime());
  const scale = groupBy ?? pickScale(dated.map((entry) => entry.takenAt));
  const { keyLength, index } = SCALES[scale];

  const groups: TimelinePeriod<T>[] = [];
  let previous: number | null = null;

  for (const { image, takenAt } of dated) {
    const period = takenAt.toISOString().slice(0, keyLength);
    const last = groups.at(-1);

    if (last?.period === period) {
      last.items.push(image);
    } else {
      const current = index(takenAt);
      const emptyBefore = previous === null ? 0 : current - previous - 1;
      groups.push({ period, emptyBefore, items: [image] });
      previous = current;
    }
  }

  const undated = images.filter((image) => !image.takenAt);
  if (undated.length > 0) groups.push({ period: null, emptyBefore: 0, items: undated });

  return { groupBy: scale, groups };
}
