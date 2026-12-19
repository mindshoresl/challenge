import { TagManager } from '../features/tags';
import { BackLink } from '../shared/ui/BackLink';
import { PageHeader } from '../shared/ui/PageHeader';

export default function TagsPage() {
  return (
    <div className="flex flex-col gap-6">
      <BackLink to="/colecciones">Volver a tus colecciones</BackLink>
      <PageHeader
        eyebrow="Tu archivo"
        title="Tus tags"
        description="Los tags ordenan las imágenes de todas tus colecciones."
      />
      <TagManager />
    </div>
  );
}
