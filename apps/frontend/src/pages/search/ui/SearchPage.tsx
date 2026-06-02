import { useCallback } from 'react';
import { AlertTriangle } from 'lucide-react';
import { SearchForm } from '@/features/search/ui/search-form';
import { SearchResults } from '@/features/search/ui/search-results';
import { CollectionView } from '@/features/collection/ui/collection-view';
import { useCollections } from '@/entities/collection/lib/use-collections';
import { useCollectionItems } from '@/entities/collection/lib/use-collection-items';
import { useCollectionUI } from '@/entities/collection/lib/ui-store';
import { useSearchUrlSync } from '@/entities/search/lib/use-search-url-sync';
import { useSearchQuery } from '@/entities/search/lib/use-search-query';

export function SearchPage() {
  const { input, setInput, query, filters, handleFiltersChange, semantic, handleSemanticChange } =
    useSearchUrlSync();

  const { data, error, isValidating } = useSearchQuery({ input, filters, semantic });

  const {
    collections,
    create: createCollection,
    remove: removeCollection,
    error: collectionsError,
  } = useCollections();
  const { selectedId, select } = useCollectionUI();
  const {
    items: collectionItems,
    isLoading: itemsLoading,
    removeItem,
    error: itemsError,
  } = useCollectionItems(selectedId);

  const selectedCollection = selectedId
    ? (collections.find((c) => c.id === selectedId) ?? null)
    : null;

  const handleDeleteCollection = useCallback(
    async (id: string) => {
      await removeCollection(id);
      if (selectedId === id) select(null);
    },
    [removeCollection, selectedId, select],
  );

  const handleRemoveItem = useCallback(
    async (nasaId: string) => {
      await removeItem(nasaId);
    },
    [removeItem],
  );

  return (
    <div className="min-h-full p-4 flex items-center justify-center mt-[100px] max-sm:mt-[60px]">
      <div
        className="w-full"
        style={{ display: 'grid', gridTemplateRows: '.1fr 1fr', gap: '2rem' }}
      >
        <div className="w-full max-w-xl justify-self-center">
          {!query && (filters.yearStart || filters.yearEnd) && (
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
              <AlertTriangle className="size-4 shrink-0" />
              <span>No se puede buscar solo por años. Ingresa un término de búsqueda.</span>
            </div>
          )}
          <SearchForm
            value={input}
            onChange={setInput}
            filters={filters}
            onFiltersChange={handleFiltersChange}
            semantic={semantic}
            onSemanticChange={handleSemanticChange}
            collections={collections}
            collectionsError={collectionsError?.message ?? null}
            selectedCollectionId={selectedId}
            onSelectCollection={select}
            onCreateCollection={createCollection}
            onDeleteCollection={handleDeleteCollection}
          />
        </div>
        <div className="w-full max-w-[70%] max-sm:max-w-full justify-self-center">
          {selectedCollection ? (
            <CollectionView
              collection={selectedCollection}
              items={collectionItems}
              loading={itemsLoading}
              error={itemsError?.message ?? null}
              onRemoveItem={handleRemoveItem}
            />
          ) : (
            (data || query) && (
              <SearchResults
                results={data ?? null}
                query={query}
                loading={isValidating && !data}
                error={error?.message ?? null}
              />
            )
          )}
        </div>
      </div>
    </div>
  );
}
