import type { NasaImage } from '@orbita/contracts';
import { useParams } from 'react-router';
import { CollectionView } from '../features/collections';
import { CompareToggle } from '../features/comparison';
import { ExportButton } from '../features/export';
import { TagFilter, useTagFilter } from '../features/tags';
import { TimelineView, useViewMode, ViewToggle } from '../features/timeline';
import { BackLink } from '../shared/ui/BackLink';
import { LinkButton } from '../shared/ui/Button';

const compare = (image: NasaImage) => <CompareToggle image={image} />;

export default function CollectionPage() {
  const { id = '' } = useParams();
  const { selected, toggle, clear } = useTagFilter();
  const { view, setView } = useViewMode();

  return (
    <div className="flex flex-col gap-6">
      <BackLink to="/colecciones">Volver a tus colecciones</BackLink>
      <TagFilter selected={selected} onToggle={toggle} onClear={clear} />
      <CollectionView
        id={id}
        tagIds={selected}
        renderActions={compare}
        renderHeaderActions={(collection) => (
          <>
            <ExportButton collectionId={collection.id} imageCount={collection.imageCount} />
            <LinkButton variant="secondary" to={`/colecciones/${collection.id}/exhibicion`}>
              Exhibición
            </LinkButton>
          </>
        )}
        toolbar={<ViewToggle view={view} onChange={setView} />}
        content={
          view === 'timeline' ? (
            <TimelineView collectionId={id} tagIds={selected} renderActions={compare} />
          ) : undefined
        }
      />
    </div>
  );
}
