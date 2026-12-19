import { CollectionList } from '../features/collections';
import { LinkButton } from '../shared/ui/Button';
import { PageHeader } from '../shared/ui/PageHeader';

export default function CollectionsPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Tu archivo"
        title="Tus colecciones"
        description="Agrupa imágenes, míralas en el tiempo, compáralas y arma exhibiciones."
        actions={
          <LinkButton to="/etiquetas" variant="secondary">
            Administrar tags
          </LinkButton>
        }
      />
      <CollectionList />
    </div>
  );
}
