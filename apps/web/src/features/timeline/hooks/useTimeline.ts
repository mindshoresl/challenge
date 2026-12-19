import { TIMELINE_SCALES, type TimelineScale } from '@orbita/contracts';
import { type KeyboardEvent, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useGetTimelineQuery } from '../api';

const ITEM = '[data-timeline-item]';
const LINK = '[data-timeline-link]';

/** Where each key leads from the image at `index`. Both axes work in both layouts. */
const KEYS: Record<string, (index: number, last: number) => number> = {
  ArrowLeft: (index) => index - 1,
  ArrowUp: (index) => index - 1,
  ArrowRight: (index) => index + 1,
  ArrowDown: (index) => index + 1,
  Home: () => 0,
  End: (_index, last) => last,
};

/** Scale (kept in the URL), active period and moving around the timeline. */
export function useTimeline(id: string, tagIds: string[]) {
  const [params, setParams] = useSearchParams();
  const scale = TIMELINE_SCALES.find((value) => value === params.get('scale'));
  const query = useGetTimelineQuery({ id, tagIds, scale });
  const [activePeriod, setActivePeriod] = useState<string | null>();
  const containerRef = useRef<HTMLDivElement>(null);

  const links = () => [...(containerRef.current?.querySelectorAll<HTMLElement>(LINK) ?? [])];

  return {
    query,
    containerRef,
    /** The one asked for, or the one the API picked. */
    scale: scale ?? query.currentData?.groupBy,
    setScale: (next: TimelineScale) =>
      setParams(
        (current) => {
          const updated = new URLSearchParams(current);
          updated.set('scale', next);
          return updated;
        },
        { replace: true },
      ),
    activePeriod,
    setActivePeriod,
    /** Focusing the first image of the period also scrolls to it. */
    jumpTo(period: string | null) {
      setActivePeriod(period);
      const selector = `[data-period="${period ?? ''}"] ${LINK}`;
      containerRef.current?.querySelector<HTMLElement>(selector)?.focus();
    },
    onKeyDown(event: KeyboardEvent) {
      const move = KEYS[event.key];
      const item = (event.target as HTMLElement).closest(ITEM);
      // With a modifier the key belongs to the browser.
      if (!move || !item || event.altKey || event.ctrlKey || event.metaKey) return;

      event.preventDefault();
      const all = links();
      const current = all.findIndex((link) => item.contains(link));
      all[move(current, all.length - 1)]?.focus();
    },
  };
}
