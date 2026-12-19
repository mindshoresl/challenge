import type { CollectionSummary } from '@orbita/contracts';
import { useState } from 'react';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Button } from '../../../shared/ui/Button';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { useToast } from '../../../shared/ui/Toast';
import { CardGridSkeleton } from '../../../shared/ui/Skeleton';
import { useCollectionList } from '../hooks/useCollectionList';
import { CollectionCard } from './CollectionCard';
import { DeleteCollectionDialog } from './DeleteCollectionDialog';
import { EditCollectionDialog } from './EditCollectionDialog';

const GRID = 'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5';

export function CollectionList() {
  const { data, isError, errorMessage, retry, create } = useCollectionList();
  const [creating, setCreating] = useState(false);
  // The dialog stays mounted after closing, so the focus goes back to the button that opened it.
  const [deleting, setDeleting] = useState<{ target: CollectionSummary; open: boolean } | null>(
    null,
  );
  const toast = useToast();

  const newButton = (
    <Button onClick={() => setCreating(true)}>
      <span aria-hidden="true">+</span>
      Nueva colección
    </Button>
  );

  return (
    <>
      <AsyncContent
        data={data}
        isError={isError}
        errorMessage={errorMessage}
        onRetry={retry}
        loading={
          <CardGridSkeleton count={8} gridClassName={GRID} cardClassName="aspect-[4/5] w-full" />
        }
        isEmpty={(list) => list.items.length === 0}
        empty={
          <EmptyState
            title="Todavía no tienes colecciones"
            description="Crea una para guardar las imágenes que te interesen."
            action={newButton}
          />
        }
      >
        {(list) => (
          <>
            <div>{newButton}</div>
            <ul className={GRID}>
              {list.items.map((collection) => (
                <li key={collection.id} className="grid">
                  <CollectionCard
                    collection={collection}
                    actions={
                      <Button
                        variant="secondary"
                        onClick={() => setDeleting({ target: collection, open: true })}
                        aria-label={`Eliminar ${collection.name}`}
                      >
                        Eliminar
                      </Button>
                    }
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </AsyncContent>

      <EditCollectionDialog
        open={creating}
        title="Nueva colección"
        submitLabel="Crear"
        onClose={() => setCreating(false)}
        onSubmit={async (values) => {
          await create(values);
          setCreating(false);
          toast('Colección creada');
        }}
      />
      {deleting && (
        <DeleteCollectionDialog
          open={deleting.open}
          id={deleting.target.id}
          name={deleting.target.name}
          imageCount={deleting.target.imageCount}
          onClose={() => setDeleting({ ...deleting, open: false })}
        />
      )}
    </>
  );
}
