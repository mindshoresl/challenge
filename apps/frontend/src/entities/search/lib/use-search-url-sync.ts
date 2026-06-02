import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebounce } from '@/shared/lib/use-debounce';
import type { SearchFilters } from '../types';

const FILTER_KEYS: [keyof SearchFilters, string][] = [
  ['rover', 'rover'],
  ['camera', 'camera'],
  ['mission', 'mission'],
  ['mediaType', 'media_type'],
  ['yearStart', 'year_start'],
  ['yearEnd', 'year_end'],
];

export function useSearchUrlSync() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [input, setInput] = useState(() => searchParams.get('q') ?? '');
  const debounced = useDebounce(input, 400);
  const trimmed = debounced.trim();

  useEffect(() => {
    setSearchParams(
      (prev) => {
        if (trimmed) prev.set('q', trimmed);
        else prev.delete('q');
        return prev;
      },
      { replace: true },
    );
  }, [trimmed, setSearchParams]);

  const query = searchParams.get('q') ?? '';

  const filters = useMemo<SearchFilters>(() => {
    const get = (k: string) => searchParams.get(k) ?? undefined;
    return {
      rover: get('rover'),
      camera: get('camera'),
      mission: get('mission'),
      mediaType: get('media_type') as SearchFilters['mediaType'],
      yearStart: get('year_start'),
      yearEnd: get('year_end'),
    };
  }, [searchParams]);

  const semantic = searchParams.get('semantic') === '1';

  const handleFiltersChange = useCallback(
    (next: SearchFilters) => {
      setSearchParams(
        (prev) => {
          for (const [key, paramKey] of FILTER_KEYS) {
            const val = next[key];
            if (val) prev.set(paramKey, val);
            else prev.delete(paramKey);
          }
          return prev;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const handleSemanticChange = useCallback(
    (checked: boolean) => {
      setSearchParams(
        (prev) => {
          if (checked) prev.set('semantic', '1');
          else prev.delete('semantic');
          return prev;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return {
    input,
    setInput,
    query,
    filters,
    handleFiltersChange,
    semantic,
    handleSemanticChange,
  };
}
