import { motion } from 'motion/react';
import { SearchCard } from './search-card';
import { Skeleton } from '@/shared/ui/skeleton';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/shared/ui/empty';
import type { SearchResponse } from '@/entities/search/types';

interface SearchResultsProps {
  results: SearchResponse | null;
  query: string;
  loading: boolean;
  error: string | null;
}

export function SearchResults({ results, query, loading, error }: SearchResultsProps) {
  if (loading) {
    return (
      <div className="mx-auto mt-8 w-full columns-1 sm:columns-2 lg:columns-3 gap-4 sm:gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="break-inside-avoid mb-6">
            <Skeleton className="h-[300px] sm:h-[400px] w-full rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-8 flex justify-center">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  if (!results) return null;

  if (results.items.length === 0) {
    return (
      <div className="mt-8 flex justify-center">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Sin resultados</EmptyTitle>
            <EmptyDescription>
              No se encontraron imágenes para &ldquo;{query}&rdquo;.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-8 w-full columns-1 sm:columns-2 lg:columns-3 gap-4 sm:gap-6">
      {results.items.map((item) => (
        <motion.div
          key={item.id}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="break-inside-avoid mb-6"
        >
          <SearchCard item={item} />
        </motion.div>
      ))}
    </div>
  );
}
