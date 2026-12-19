import type { NasaImage } from '@orbita/contracts';
import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { modeParams, readExploreMode } from '../lib/exploreMode';
import { DescribeExplorer } from './DescribeExplorer';
import { FilterExplorer } from './FilterExplorer';
import { ModeTabs } from './ModeTabs';

interface ExplorerProps {
  /** Actions the page offers over each image. */
  renderActions?: (image: NasaImage) => ReactNode;
  /** Lets the page require something, like a session, to search by description. */
  guardDescribe?: (content: ReactNode) => ReactNode;
}

export function Explorer({ renderActions, guardDescribe = (content) => content }: ExplorerProps) {
  const [params, setParams] = useSearchParams();
  const mode = readExploreMode(params);

  return (
    <div className="flex flex-col gap-4">
      <ModeTabs mode={mode} onChange={(next) => setParams(modeParams(next))} />

      {mode === 'describe' ? (
        guardDescribe(<DescribeExplorer renderActions={renderActions} />)
      ) : (
        <FilterExplorer renderActions={renderActions} />
      )}
    </div>
  );
}
