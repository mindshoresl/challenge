import { useParams } from 'react-router';
import { useGetCollectionQuery } from '../features/collections';
import { ExhibitionEditor } from '../features/exhibition';
import { readApiProblem } from '../shared/api/apiProblem';
import { AsyncContent } from '../shared/ui/AsyncContent';
import { BackLink } from '../shared/ui/BackLink';
import { PageHeader } from '../shared/ui/PageHeader';
import { TextSkeleton } from '../shared/ui/Skeleton';

export default function ExhibitionEditorPage() {
  const { id = '' } = useParams();
  const { currentData, isError, error, refetch } = useGetCollectionQuery({ id, tagIds: [] });

  return (
    <div className="flex flex-col gap-6">
      <BackLink to={`/colecciones/${id}`}>Volver a la colección</BackLink>
      <AsyncContent
        data={currentData}
        isError={isError}
        errorMessage={error ? readApiProblem(error).message : undefined}
        onRetry={() => void refetch()}
        loading={<TextSkeleton lines={4} />}
      >
        {(collection) => (
          <div className="flex flex-col gap-8">
            <PageHeader eyebrow="Exhibición" title={`Exhibición de ${collection.name}`} />
            <ExhibitionEditor
              key={collection.id}
              collectionId={collection.id}
              images={collection.items.map((item) => item.image)}
            />
          </div>
        )}
      </AsyncContent>
    </div>
  );
}
