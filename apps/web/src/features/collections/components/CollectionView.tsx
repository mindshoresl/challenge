import type { CollectionDetail, NasaImage } from '@orbita/contracts';
import { type ReactNode, useState } from 'react';
import { useNavigate } from 'react-router';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { EmptyCollection } from '../../../shared/image/EmptyCollection';
import { ImageCard } from '../../../shared/image/ImageCard';
import { imagesLabel } from '../../../shared/image/imagesLabel';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Button } from '../../../shared/ui/Button';
import { LoadingStatus, Skeleton } from '../../../shared/ui/Skeleton';
import { useToast } from '../../../shared/ui/Toast';
import { useGetCollectionQuery, useUpdateCollectionMutation } from '../api';
import { useCollectionItems } from '../hooks/useCollectionItems';
import { CollectionItemControls } from './CollectionItemControls';
import { DeleteCollectionDialog } from './DeleteCollectionDialog';
import { EditCollectionDialog } from './EditCollectionDialog';

interface CollectionViewProps {
  id: string;
  /** Show only the images that have all these tags. */
  tagIds?: string[];
  /** Actions the page offers over each image, apart from the collection ones. */
  renderActions?: (image: NasaImage) => ReactNode;
  /** Actions the page offers over the whole collection, next to edit and delete. */
  renderHeaderActions?: (collection: CollectionDetail) => ReactNode;
  /** Slot between the header and the images. */
  toolbar?: ReactNode;
  /** Shown in place of the grid, when the page offers another way to see the images. */
  content?: ReactNode;
}

export function CollectionView({
  id,
  tagIds = [],
  renderActions,
  renderHeaderActions,
  toolbar,
  content,
}: CollectionViewProps) {
  const { currentData, isError, error, refetch } = useGetCollectionQuery({ id, tagIds });

  return (
    <AsyncContent
      data={currentData}
      isError={isError}
      errorMessage={error ? readApiProblem(error).message : undefined}
      onRetry={() => void refetch()}
      loading={<CollectionSkeleton />}
    >
      {(collection) => (
        <>
          <Header collection={collection} actions={renderHeaderActions?.(collection)} />
          {toolbar}
          {content ?? (
            <Items
              collection={collection}
              filtered={tagIds.length > 0}
              renderActions={renderActions}
            />
          )}
        </>
      )}
    </AsyncContent>
  );
}

function Header({ collection, actions }: { collection: CollectionDetail; actions?: ReactNode }) {
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null);
  const [updateCollection] = useUpdateCollectionMutation();
  const navigate = useNavigate();
  const toast = useToast();
  const { id, name, description, imageCount } = collection;
  const close = () => setDialog(null);

  return (
    <header className="border-o-line flex flex-col gap-5 border-b pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex min-w-0 flex-col gap-3">
        <p className="eyebrow">Colección · {imagesLabel(imageCount)}</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight break-words sm:text-4xl lg:text-5xl">
          {name}
        </h1>
        {description && <p className="text-o-muted max-w-3xl whitespace-pre-line">{description}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {actions}
        <Button variant="secondary" onClick={() => setDialog('edit')}>
          Editar
        </Button>
        <Button
          variant="secondary"
          className="hover:border-o-danger hover:bg-o-danger hover:text-o-void"
          onClick={() => setDialog('delete')}
        >
          Eliminar
        </Button>
      </div>

      <EditCollectionDialog
        open={dialog === 'edit'}
        title="Editar colección"
        submitLabel="Guardar cambios"
        initial={{ name, description }}
        onClose={close}
        onSubmit={async (body) => {
          await updateCollection({ id, body }).unwrap();
          close();
          toast('Cambios guardados');
        }}
      />
      <DeleteCollectionDialog
        open={dialog === 'delete'}
        id={id}
        name={name}
        imageCount={imageCount}
        onClose={close}
        onDeleted={() => void navigate('/colecciones', { replace: true })}
      />
    </header>
  );
}

/** The header and the first cards, while the collection arrives. */
function CollectionSkeleton() {
  return (
    <LoadingStatus className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-10 w-2/3 max-w-lg sm:h-12" />
        <Skeleton className="h-4 w-full max-w-2xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="aspect-[3/4] w-full" />
        ))}
      </div>
    </LoadingStatus>
  );
}

function Items({
  collection,
  filtered,
  renderActions,
}: {
  collection: CollectionDetail;
  filtered: boolean;
  renderActions?: (image: NasaImage) => ReactNode;
}) {
  const { move, saveNote, remove } = useCollectionItems(collection.id);

  if (collection.items.length === 0) {
    return <EmptyCollection filteredOut={filtered && collection.imageCount > 0} />;
  }

  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {collection.items.map((item) => (
        <li key={item.image.id} className="grid">
          <ImageCard
            image={item.image}
            actions={
              <div className="flex w-full flex-col gap-2">
                {renderActions?.(item.image)}
                <CollectionItemControls
                  item={item}
                  total={collection.imageCount}
                  canMove={!filtered}
                  onMove={(position) => move(item.image.id, position)}
                  onSaveNote={(note) => saveNote(item.image.id, note)}
                  onRemove={() => remove(item.image.id)}
                />
              </div>
            }
          />
        </li>
      ))}
    </ol>
  );
}
