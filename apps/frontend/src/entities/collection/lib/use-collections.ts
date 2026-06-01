import { useCallback } from 'react';
import useSWR from 'swr';
import {
  getCollections,
  createCollection as createColApi,
  deleteCollection as deleteColApi,
} from '../api/collection-api';
import type { Collection } from '../types';

const COLLECTIONS_KEY = 'collections';

export function useCollections() {
  const { data, isLoading, error, mutate } = useSWR(COLLECTIONS_KEY, () => getCollections());

  const create = useCallback(
    async (name: string, description?: string): Promise<Collection> => {
      const col = await createColApi({ name, description });
      await mutate();
      return col;
    },
    [mutate],
  );

  const remove = useCallback(
    async (id: string) => {
      await deleteColApi(id);
      await mutate();
    },
    [mutate],
  );

  return {
    collections: data ?? [],
    isLoading,
    error,
    create,
    remove,
    mutate,
  };
}
