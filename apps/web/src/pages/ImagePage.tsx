import { useLocation, useParams } from 'react-router';
import { CompareToggle } from '../features/comparison';
import { ImageDetail } from '../features/explore';
import { BackLink } from '../shared/ui/BackLink';
import { ImageContext } from './ImageContext';
import { SaveImageAction } from './SaveImageAction';

export default function ImagePage() {
  const { id = '' } = useParams();
  const state = useLocation().state as { search?: string } | null;

  return (
    <div className="flex flex-col gap-6">
      <BackLink to={`/explorar${state?.search ?? ''}`}>Volver a explorar</BackLink>
      <ImageDetail
        id={id}
        renderActions={(image) => (
          <>
            <SaveImageAction image={image} />
            <CompareToggle image={image} />
          </>
        )}
        renderPanel={(image) => <ImageContext imageId={image.id} />}
      />
    </div>
  );
}
