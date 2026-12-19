import type { NasaImage } from '@orbita/contracts';
import type { ReactNode } from 'react';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { useDescribeSearch } from '../hooks/useDescribeSearch';
import { DescribeForm } from './DescribeForm';
import { DescribeResults, NoMatches } from './DescribeResults';
import { LoadingGrid } from './LoadingGrid';

interface DescribeExplorerProps {
  renderActions?: (image: NasaImage) => ReactNode;
}

export function DescribeExplorer({ renderActions }: DescribeExplorerProps) {
  const search = useDescribeSearch();

  return (
    <div className="flex flex-col gap-4">
      <DescribeForm query={search.q} onSearch={search.search} />
      <p className="text-o-muted text-sm">
        La frase que escribas se envía a un servicio externo de IA para interpretarla.
      </p>

      {search.isValid && (
        <section aria-label="Resultados" className="flex min-w-0 flex-col gap-4">
          <AsyncContent
            data={search.data}
            isError={search.isError}
            errorMessage={search.errorMessage}
            onRetry={search.retry}
            loading={<LoadingGrid />}
            isEmpty={(data) => data.items.length === 0}
            empty={search.data && <NoMatches data={search.data} query={search.q} />}
          >
            {(data) => (
              <DescribeResults data={data} onPage={search.setPage} renderActions={renderActions} />
            )}
          </AsyncContent>
        </section>
      )}
    </div>
  );
}
