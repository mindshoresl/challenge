import { MAX_COMPARED_IMAGES, MIN_COMPARED_IMAGES } from '@orbita/contracts';
import { useSearchParams } from 'react-router';
import { ComparisonView, parseComparedIds } from '../features/comparison';
import { LinkButton } from '../shared/ui/Button';
import { EmptyState } from '../shared/ui/EmptyState';
import { PageHeader } from '../shared/ui/PageHeader';
import { useAiPanelSession } from './useAiPanelSession';

export default function ComparePage() {
  const [params] = useSearchParams();
  const session = useAiPanelSession();
  const ids = parseComparedIds(params.get('ids'));

  return (
    <div className="flex flex-col gap-8">
      <PageHeader eyebrow="Lado a lado" title="Comparar" />
      {ids ? (
        <ComparisonView ids={ids} {...session} />
      ) : (
        <EmptyState
          title="No hay imágenes para comparar"
          description={`Elige de ${MIN_COMPARED_IMAGES} a ${MAX_COMPARED_IMAGES} imágenes.`}
          action={<LinkButton to="/explorar">Explorar las imágenes</LinkButton>}
        />
      )}
    </div>
  );
}
