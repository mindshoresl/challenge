import type { NasaImage } from '@orbita/contracts';
import type { ReactNode } from 'react';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { EmptyCollection } from '../../../shared/image/EmptyCollection';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { SegmentedControl } from '../../../shared/ui/SegmentedControl';
import { LoadingStatus, Skeleton } from '../../../shared/ui/Skeleton';
import { useTimeline } from '../hooks/useTimeline';
import { TimelineAxis } from './TimelineAxis';
import { TimelineSummary } from './TimelineSummary';

const SCALES = [
  { value: 'year', label: 'Año' },
  { value: 'month', label: 'Mes' },
  { value: 'day', label: 'Día' },
] as const;

interface TimelineViewProps {
  collectionId: string;
  /** Show only the images that have all these tags. */
  tagIds?: string[];
  renderActions?: (image: NasaImage) => ReactNode;
}

export function TimelineView({ collectionId, tagIds = [], renderActions }: TimelineViewProps) {
  const { query, containerRef, scale, setScale, activePeriod, setActivePeriod, jumpTo, onKeyDown } =
    useTimeline(collectionId, tagIds);
  const { currentData, isError, error, refetch } = query;

  return (
    <div ref={containerRef} onKeyDown={onKeyDown} className="flex flex-col gap-4">
      {/* Outside the loading states, so changing the scale does not lose the focus. */}
      <SegmentedControl label="Escala" options={SCALES} value={scale} onChange={setScale} />
      <p className="text-o-muted text-sm">
        En el Archivo NASA la fecha puede ser la de publicación y no la de captura.
      </p>

      <AsyncContent
        data={currentData}
        isError={isError}
        errorMessage={error ? readApiProblem(error).message : undefined}
        onRetry={() => void refetch()}
        loading={<TimelineSkeleton />}
        isEmpty={(data) => data.groups.length === 0}
        empty={
          <EmptyCollection filteredOut={tagIds.length > 0 && (currentData?.imageCount ?? 0) > 0} />
        }
      >
        {(data) => (
          <>
            <TimelineSummary
              groups={data.groups}
              scale={data.groupBy}
              activePeriod={activePeriod}
              onJump={jumpTo}
            />
            <TimelineAxis
              groups={data.groups}
              scale={data.groupBy}
              activePeriod={activePeriod}
              onFocusPeriod={setActivePeriod}
              renderActions={renderActions}
            />
          </>
        )}
      </AsyncContent>
    </div>
  );
}

/** Two periods of the axis, with their first pictures. */
function TimelineSkeleton() {
  return (
    <LoadingStatus className="flex flex-col gap-6 md:flex-row">
      {[0, 1].map((period) => (
        <div key={period} className="flex flex-col gap-3">
          <Skeleton className="h-5 w-24" />
          <div className="flex flex-col gap-3 md:flex-row">
            <Skeleton className="aspect-square w-full md:w-48" />
            <Skeleton className="aspect-square w-full md:w-48" />
          </div>
        </div>
      ))}
    </LoadingStatus>
  );
}
