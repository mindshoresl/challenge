import { CompareToggle } from '../features/comparison';
import { Explorer } from '../features/explore';
import { PageHeader } from '../shared/ui/PageHeader';
import { SaveImageAction } from './SaveImageAction';
import { SessionOnly } from './SessionOnly';

export default function ExplorePage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Archivo de NASA"
        title="Explorar"
        description="Busca en el archivo de imágenes, en las fotos de los rovers o describiendo lo que quieres ver."
      />
      <Explorer
        guardDescribe={(content) => (
          <SessionOnly title="Inicia sesión para buscar describiendo">{content}</SessionOnly>
        )}
        renderActions={(image) => (
          <>
            <SaveImageAction image={image} />
            <CompareToggle image={image} />
          </>
        )}
      />
    </div>
  );
}
