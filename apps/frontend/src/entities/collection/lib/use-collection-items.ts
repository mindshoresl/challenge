import { useCallback } from 'react';
import useSWR from 'swr';
import { getCollectionItems, deleteCollectionItem as deleteItemApi } from '../api/collection-api';
import type { CollectionItem } from '../types';

function itemsKey(collectionId: string | null) {
  return collectionId ? ['collections', collectionId] : null;
}

export function useCollectionItems(collectionId: string | null) {
  const { data, isLoading, error, mutate } = useSWR(
    itemsKey(collectionId),
    ([, id]: [string, string]) => getCollectionItems(id),
  );

  const removeItem = useCallback(
    async (nasaId: string) => {
      if (!collectionId) return;
      await deleteItemApi(collectionId, nasaId);
      await mutate();
    },
    [collectionId, mutate],
  );

  return {
    items: (data as CollectionItem[]) ?? [],
    isLoading,
    error,
    removeItem,
    mutate,
  };
}
