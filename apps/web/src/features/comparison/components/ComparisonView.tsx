import { readApiProblem } from '../../../shared/api/apiProblem';
import type { AiPanelSession } from '../../../shared/ui/AiPanel';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { LoadingStatus, Skeleton } from '../../../shared/ui/Skeleton';
import { useGetComparedImagesQuery } from '../api';
import { AnalysisPanel } from './AnalysisPanel';
import { ImageSlider } from './ImageSlider';
import { MetadataTable } from './MetadataTable';
import { SideBySide } from './SideBySide';

export function ComparisonView({ ids, ...session }: AiPanelSession & { ids: string[] }) {
  const { currentData, isError, error, refetch } = useGetComparedImagesQuery(ids);

  return (
    <AsyncContent
      data={currentData}
      isError={isError}
      errorMessage={error ? readApiProblem(error).message : undefined}
      onRetry={() => void refetch()}
      loading={
        <LoadingStatus className="grid gap-4 md:grid-cols-2">
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="aspect-square w-full" />
        </LoadingStatus>
      }
    >
      {({ items }) => {
        const [first, second] = items;

        return (
          <div className="flex flex-col gap-8">
            <SideBySide images={items} />
            {items.length === 2 && first && second && (
              <section aria-labelledby="slider-title" className="flex flex-col gap-3">
                <h2 id="slider-title" className="font-display text-xl font-semibold tracking-tight">
                  Superponer
                </h2>
                <ImageSlider
                  left={{ src: first.mediumUrl, alt: first.title }}
                  right={{ src: second.mediumUrl, alt: second.title }}
                />
              </section>
            )}
            <MetadataTable images={items} />
            {/* A new set of images starts without the previous analysis. */}
            <AnalysisPanel key={ids.join(',')} images={items} {...session} />
          </div>
        );
      }}
    </AsyncContent>
  );
}
