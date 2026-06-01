import { Spinner } from '@/shared/ui/spinner';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/shared/ui/empty';
import { CollectionItemCard } from './collection-item-card';
import type { Collection, CollectionItem } from '@/entities/collection/types';

interface CollectionViewProps {
  collection: Collection;
  items: CollectionItem[];
  loading: boolean;
  error?: string | null;
  onRemoveItem: (nasaId: string) => Promise<void>;
}

export function CollectionView({
  collection,
  items,
  loading,
  error,
  onRemoveItem,
}: CollectionViewProps) {
  return (
    <div className="mt-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold">{collection.name}</h2>
        {collection.description && (
          <p className="mt-1 text-sm text-muted-foreground">{collection.description}</p>
        )}
        <p className="mt-0.5 text-xs text-muted-foreground">
          {collection.itemCount} {collection.itemCount === 1 ? 'imagen' : 'imágenes'}
        </p>
      </div>

      {error && (
        <div className="flex justify-center py-6">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {loading && (
        <div className="flex justify-center py-12">
          <Spinner className="size-6" />
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="flex justify-center py-12">
          <Empty>
            <EmptyHeader>
              <EmptyTitle>Colección vacía</EmptyTitle>
              <EmptyDescription>Aún no hay imágenes en esta colección.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 sm:gap-6">
          {items.map((item) => (
            <CollectionItemCard key={item.nasaId} item={item} onRemove={onRemoveItem} />
          ))}
        </div>
      )}
    </div>
  );
}
