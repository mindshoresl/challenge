import { Link, useLocation, useNavigate } from 'react-router';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { usePageTitle } from '../../../shared/hooks/usePageTitle';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { BrandMark } from '../../../shared/ui/Brand';
import { Button, LinkButton } from '../../../shared/ui/Button';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { LoadingStatus, Skeleton } from '../../../shared/ui/Skeleton';
import { useGetPublicExhibitionQuery } from '../api';
import { ExhibitionTour } from './ExhibitionTour';

export function PublicExhibitionView({ slug }: { slug: string }) {
  const { currentData, isError, error, refetch } = useGetPublicExhibitionQuery(slug);
  usePageTitle(currentData?.title);

  return (
    <AsyncContent
      data={currentData}
      isError={isError}
      errorMessage={error ? readApiProblem(error).message : undefined}
      onRetry={() => void refetch()}
      loading={<CoverSkeleton />}
      isEmpty={(exhibition) => exhibition === null}
      empty={
        <div className="page-shell flex flex-1 items-center py-12">
          <div className="w-full">
            <EmptyState
              title="Esta exhibición no está disponible"
              description="El enlace no existe o su autor la retiró."
              action={<LinkButton to="/">Ir a Órbita</LinkButton>}
            />
          </div>
        </div>
      }
    >
      {(exhibition) => (
        <>
          <TourHeader title={exhibition!.title} />
          <ExhibitionTour exhibition={exhibition!} fullScreen className="flex-1" />
        </>
      )}
    </AsyncContent>
  );
}

/** The cover of the tour, while it arrives. */
function CoverSkeleton() {
  return (
    <LoadingStatus className="flex flex-1 flex-col items-center justify-center gap-5 p-6">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-12 w-4/5 max-w-2xl sm:h-16" />
      <Skeleton className="h-4 w-3/4 max-w-xl" />
      <Skeleton className="h-4 w-1/2 max-w-md" />
    </LoadingStatus>
  );
}

/** Stays in view during the whole tour: where one is and how to leave. */
function TourHeader({ title }: { title: string }) {
  const navigate = useNavigate();
  // The first entry of a visit has nothing behind it inside the app, as with a shared link.
  const cameFromApp = useLocation().key !== 'default';

  return (
    <header className="border-o-line bg-o-canvas/80 flex items-center gap-3 border-b px-4 py-2 backdrop-blur">
      {cameFromApp ? (
        <Button variant="secondary" onClick={() => void navigate(-1)}>
          Volver
        </Button>
      ) : (
        <LinkButton variant="secondary" to="/">
          Ir al inicio
        </LinkButton>
      )}
      <p className="min-w-0 flex-1 truncate font-medium">{title}</p>
      <Link to="/" className="font-display flex items-center gap-2 font-semibold">
        <BrandMark className="size-6" />
        Órbita
      </Link>
    </header>
  );
}
