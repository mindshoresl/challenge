import { type ImageSearchResponse, LIBRARY_MAX_RESULTS, type NasaImage } from '@orbita/contracts';
import { type ReactNode, useState } from 'react';
import { useLocation } from 'react-router';
import { ImageGrid } from '../../../shared/image/ImageGrid';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Button } from '../../../shared/ui/Button';
import { Dialog } from '../../../shared/ui/Dialog';
import { useGetImageFiltersQuery } from '../api';
import { useImageSearch } from '../hooks/useImageSearch';
import { ActiveFilters } from './ActiveFilters';
import { LoadingGrid } from './LoadingGrid';
import { NoResults } from './NoResults';
import { Pagination } from './Pagination';
import { SearchFilters } from './SearchFilters';

interface FilterExplorerProps {
  renderActions?: (image: NasaImage) => ReactNode;
}

/** The searches of NASA, narrowed with filters. */
export function FilterExplorer({ renderActions }: FilterExplorerProps) {
  const search = useImageSearch();
  const { data: options } = useGetImageFiltersQuery();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const location = useLocation();

  const filters = (
    <SearchFilters
      mode={search.mode}
      values={search.values}
      errors={search.errors}
      options={options}
      onChange={search.setFilters}
    />
  );

  return (
    <div className="flex flex-col gap-4">
      <Button
        variant="secondary"
        className="self-start md:hidden"
        onClick={() => setFiltersOpen(true)}
      >
        Filtros
      </Button>
      <Dialog open={filtersOpen} onClose={() => setFiltersOpen(false)}>
        <Dialog.Title>Filtros</Dialog.Title>
        <Dialog.Body>{filters}</Dialog.Body>
        <Dialog.Actions>
          <Button onClick={() => setFiltersOpen(false)}>Ver resultados</Button>
        </Dialog.Actions>
      </Dialog>

      <div className="grid gap-6 md:grid-cols-[15rem_1fr] lg:gap-10 xl:grid-cols-[17rem_1fr]">
        {/* Stays at hand while the results go by. */}
        <aside className="rounded-panel border-o-line bg-o-surface/60 hidden self-start border p-5 md:sticky md:top-24 md:block md:max-h-[calc(100dvh-7rem)] md:overflow-y-auto">
          {filters}
        </aside>

        <section aria-label="Resultados" className="flex min-w-0 flex-col gap-4">
          <ActiveFilters
            mode={search.mode}
            values={search.values}
            options={options}
            onRemove={(name) => search.setFilters({ [name]: undefined })}
          />

          {search.query ? (
            <AsyncContent
              data={search.data}
              isError={search.isError}
              errorMessage={search.errorMessage}
              onRetry={search.retry}
              loading={<LoadingGrid />}
              isEmpty={(data) => data.items.length === 0}
              empty={<NoResults />}
            >
              {(data) => (
                <>
                  <Summary data={data} />
                  <ImageGrid
                    images={data.items}
                    linkState={{ search: location.search }}
                    renderActions={renderActions}
                  />
                  <Pagination
                    page={data.page}
                    totalPages={countPages(data, search.mode === 'library')}
                    onChange={search.setPage}
                  />
                </>
              )}
            </AsyncContent>
          ) : (
            <p role="alert" className="text-o-danger">
              Revisa los filtros: {Object.values(search.errors).join('. ')}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function countPages({ total, pageSize }: ImageSearchResponse, isLibrary: boolean): number {
  const pages = Math.ceil(total / pageSize);
  return isLibrary ? Math.min(pages, Math.floor(LIBRARY_MAX_RESULTS / pageSize)) : pages;
}

function Summary({ data }: { data: ImageSearchResponse }) {
  return (
    <>
      <p role="status" className="text-o-muted text-sm">
        {data.total.toLocaleString('es-ES')} resultados
      </p>
      {data.stale && (
        <p className="rounded-card border-o-flare/50 bg-o-surface border p-4 text-sm">
          NASA no responde. Estos son resultados guardados de una búsqueda anterior.
        </p>
      )}
    </>
  );
}
