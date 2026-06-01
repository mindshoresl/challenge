import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import useSWR from 'swr';
import { searchNasa } from '@/entities/search/api/search-api';
import { SearchForm } from '@/features/search/ui/search-form';
import { SearchResults } from '@/features/search/ui/search-results';
import { useDebounce } from '@/shared/lib/use-debounce';
import type { SearchFilters } from '@/entities/search/types';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [input, setInput] = useState(() => searchParams.get('q') ?? '');
  const urlQ = searchParams.get('q') ?? '';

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
          const entries: [string, string | undefined][] = [
            ['rover', next.rover],
            ['camera', next.camera],
            ['mission', next.mission],
            ['media_type', next.mediaType],
            ['year_start', next.yearStart],
            ['year_end', next.yearEnd],
          ];
          for (const [key, val] of entries) {
            if (val) prev.set(key, val);
            else prev.delete(key);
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

  const swrKey = useMemo(() => {
    if (!urlQ && !filters.rover && !filters.camera && !filters.mission) return null;
    return { q: urlQ, filters, semantic };
  }, [urlQ, filters, semantic]);

  const { data, error, isValidating } = useSWR(swrKey, ({ q, filters }) => searchNasa(q, filters), {
    keepPreviousData: true,
  });

  return (
    <div className="min-h-full p-4 flex items-center justify-center mt-[100px] max-sm:mt-[60px]">
      <div
        className="w-full"
        style={{
          display: 'grid',
          gridTemplateRows: '.1fr 1fr',
          gap: '2rem',
        }}
      >
        <div className="w-full max-w-xl  justify-self-center ">
          <SearchForm
            value={input}
            onChange={setInput}
            filters={filters}
            onFiltersChange={handleFiltersChange}
            semantic={semantic}
            onSemanticChange={handleSemanticChange}
          />
        </div>
        <div className="w-full max-w-[70%] max-sm:max-w-full justify-self-center">
          {(data || urlQ) && (
            <SearchResults
              results={data ?? null}
              query={urlQ}
              loading={isValidating && !data}
              error={error?.message ?? null}
            />
          )}
        </div>
      </div>
    </div>
  );
}
