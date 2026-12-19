import type { NasaImage } from '@orbita/contracts';
import type { ReactNode } from 'react';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { useGetImageQuery } from '../../../shared/api/images';
import { cameraName, roverName } from '../../../shared/image/describeImage';
import { formatDate } from '../../../shared/image/formatDate';
import { SafeImage } from '../../../shared/image/SafeImage';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { LoadingStatus, Skeleton } from '../../../shared/ui/Skeleton';

interface ImageDetailProps {
  id: string;
  renderActions?: (image: NasaImage) => ReactNode;
  /** Shown under the NASA data, as its own block. */
  renderPanel?: (image: NasaImage) => ReactNode;
}

/** The picture takes most of the width; the data goes beside it on wide screens. */
const COLUMNS = 'grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(22rem,2fr)] lg:gap-12';

export function ImageDetail({ id, renderActions, renderPanel }: ImageDetailProps) {
  const { currentData, isError, error, refetch } = useGetImageQuery(id);

  return (
    <AsyncContent
      data={currentData}
      isError={isError}
      errorMessage={error ? readApiProblem(error).message : undefined}
      onRetry={() => void refetch()}
      loading={<DetailSkeleton />}
    >
      {(image) => (
        <Detail image={image} actions={renderActions?.(image)} panel={renderPanel?.(image)} />
      )}
    </AsyncContent>
  );
}

function DetailSkeleton() {
  return (
    <LoadingStatus className={COLUMNS}>
      <Skeleton className="rounded-panel aspect-square w-full lg:aspect-[4/3]" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-4/5" />
        <Skeleton className="h-11 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </LoadingStatus>
  );
}

interface DetailProps {
  image: NasaImage;
  actions?: ReactNode;
  panel?: ReactNode;
}

function Detail({ image, actions, panel }: DetailProps) {
  const metadata = [
    ['Fecha', image.takenAt && formatDate(image.takenAt)],
    ['Misión', image.mission],
    ['Rover', roverName(image)],
    ['Cámara', cameraName(image)],
    ['Sol', image.sol?.toString()],
    ['Crédito', image.credit],
    ['Identificador', image.sourceId],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <article className={COLUMNS}>
      {/* On wide screens the picture stays in view while the text beside it is read. */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <SafeImage
          key={image.id}
          src={image.mediumUrl}
          alt={image.title}
          className="rounded-panel bg-o-void max-h-[80dvh] min-h-64 w-full object-contain"
        />
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-3">
          <p className="eyebrow">Datos de NASA</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight break-words sm:text-4xl">
            {image.title}
          </h1>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        {image.description && (
          <p className="text-o-muted leading-relaxed whitespace-pre-line">{image.description}</p>
        )}
        <dl className="rounded-panel border-o-line bg-o-surface/60 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border p-5 text-sm">
          {metadata.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-o-muted">{label}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <a
          href={image.originalUrl}
          target="_blank"
          rel="noreferrer"
          className="text-o-accent hover:text-o-accent-strong self-start underline underline-offset-4"
        >
          Ver la imagen original
        </a>
        {panel}
      </div>
    </article>
  );
}
