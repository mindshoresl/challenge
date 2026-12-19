import type { TimelineGroup, TimelineScale } from '@orbita/contracts';
import { periodLabel } from '../lib/periodLabel';

interface TimelineSummaryProps {
  groups: TimelineGroup[];
  scale: TimelineScale;
  activePeriod: string | null | undefined;
  onJump: (period: string | null) => void;
}

/** How many images each period has, to jump to one. */
export function TimelineSummary({ groups, scale, activePeriod, onJump }: TimelineSummaryProps) {
  return (
    <nav aria-label="Períodos">
      <ul className="flex gap-2 overflow-x-auto p-1">
        {groups.map((group) => (
          <li key={group.period ?? ''} className="shrink-0">
            <button
              type="button"
              className="border-o-line bg-o-surface hover:border-o-field aria-[current]:border-o-accent aria-[current]:bg-o-accent/15 aria-[current]:text-o-accent-strong min-h-11 rounded-full border px-4 text-sm whitespace-nowrap transition-colors"
              aria-current={group.period === activePeriod ? 'true' : undefined}
              onClick={() => onJump(group.period)}
            >
              {periodLabel(group.period, scale)}{' '}
              <span className="text-o-muted">({group.count})</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
