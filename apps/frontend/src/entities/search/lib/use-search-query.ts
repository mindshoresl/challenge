import { useMemo } from 'react';
import useSWR from 'swr';
import { searchNasa } from '../api/search-api';
import { useDebounce } from '@/shared/lib/use-debounce';
import type { SearchFilters } from '../types';

interface UseSearchQueryParams {
  input: string;
  filters: SearchFilters;
  semantic: boolean;
}

export function useSearchQuery({ input, filters, semantic }: UseSearchQueryParams) {
  const debounced = useDebounce(input, 400);
  const trimmed = debounced.trim();
  const isEmpty = !trimmed && !filters.rover && !filters.camera && !filters.mission;

  const swrKey = useMemo(() => {
    if (isEmpty) return null;
    return { q: trimmed, filters, semantic };
  }, [trimmed, filters, semantic, isEmpty]);

  const { data, error, isValidating } = useSWR(
    swrKey,
    ({ q, filters, semantic }) => searchNasa(q, filters, semantic),
    {
      keepPreviousData: true,
    },
  );

  return {
    data,
    error,
    isValidating,
    query: trimmed,
    isEmpty,
  };
}
