import type { TimelineScale } from '@orbita/contracts';
import { formatDate } from '../../../shared/image/formatDate';

const month = new Intl.DateTimeFormat('es-ES', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** `period` comes as `2023`, `2023-07` or `2023-07-15`; null means no date. */
export function periodLabel(period: string | null, scale: TimelineScale): string {
  if (period === null) return 'Sin fecha';
  if (scale === 'year') return period;
  if (scale === 'month') return month.format(new Date(`${period}-01T00:00:00Z`));
  return formatDate(`${period}T00:00:00Z`);
}

const UNITS: Record<TimelineScale, string> = { year: 'años', month: 'meses', day: 'días' };

/** One empty period is not worth a mark: only longer gaps are told. */
export function gapLabel(emptyPeriods: number, scale: TimelineScale): string | null {
  return emptyPeriods > 1 ? `${emptyPeriods} ${UNITS[scale]} sin imágenes` : null;
}
