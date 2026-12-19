import type { NasaImage, TimelineGroup, TimelineScale } from '@orbita/contracts';
import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router';
import { formatDate } from '../../../shared/image/formatDate';
import { SafeImage } from '../../../shared/image/SafeImage';
import { gapLabel, periodLabel } from '../lib/periodLabel';

interface TimelineAxisProps {
  groups: TimelineGroup[];
  scale: TimelineScale;
  /** Highlighted, so choosing it shows even when there is nothing to scroll. */
  activePeriod: string | null | undefined;
  onFocusPeriod: (period: string | null) => void;
  renderActions?: (image: NasaImage) => ReactNode;
}

/** One list, two layouts: a vertical axis on small screens and a horizontal one from `md` up. */
export function TimelineAxis({
  groups,
  scale,
  activePeriod,
  onFocusPeriod,
  renderActions,
}: TimelineAxisProps) {
  return (
    <ol className="flex flex-col gap-6 p-1 motion-safe:scroll-smooth md:flex-row md:overflow-x-auto md:pb-4">
      {groups.map((group) => {
        const gap = gapLabel(group.emptyBefore, scale);
        const label = periodLabel(group.period, scale);
        const active = group.period === activePeriod;

        return (
          <Fragment key={group.period ?? ''}>
            {gap && (
              <li className="text-o-muted border-o-line shrink-0 border-l-2 border-dashed pl-4 text-sm md:w-24 md:border-t-2 md:border-l-0 md:pt-3 md:pl-0">
                {gap}
              </li>
            )}
            <li
              data-period={group.period ?? ''}
              className={`motion-safe:animate-appear flex shrink-0 flex-col gap-3 border-l-2 pl-4 transition-colors md:border-t-2 md:border-l-0 md:pt-3 md:pl-0 ${active ? 'border-o-accent' : 'border-o-line'}`}
              onFocus={() => onFocusPeriod(group.period)}
            >
              <h2
                className={`font-display font-semibold tracking-tight ${active ? 'text-o-accent-strong' : ''}`}
              >
                {label}
              </h2>
              <ul aria-label={label} className="flex flex-col gap-3 md:flex-row">
                {group.items.map((image) => (
                  <li
                    key={image.id}
                    data-timeline-item
                    className="group rounded-card border-o-line bg-o-surface hover:border-o-field flex flex-col overflow-hidden border transition-colors md:w-48"
                  >
                    <TimelineImage image={image} />
                    {renderActions && (
                      <div className="flex flex-wrap gap-2 p-3 pt-0">{renderActions(image)}</div>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

/** The link announces the date and the title. */
function TimelineImage({ image }: { image: NasaImage }) {
  const date = image.takenAt ? formatDate(image.takenAt) : 'Sin fecha';

  return (
    <Link
      to={`/imagenes/${image.id}`}
      data-timeline-link
      aria-label={`${date}: ${image.title}`}
      className="flex grow scroll-mb-40 flex-col"
    >
      <SafeImage
        src={image.thumbUrl}
        alt=""
        loading="lazy"
        className="ease-orbit aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <span className="flex flex-col gap-1 p-3">
        <span className="line-clamp-2 text-sm font-medium">{image.title}</span>
        <span className="text-o-muted text-xs">{date}</span>
      </span>
    </Link>
  );
}
