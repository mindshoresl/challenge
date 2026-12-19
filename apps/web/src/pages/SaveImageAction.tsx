import type { NasaImage } from '@orbita/contracts';
import { useLocation } from 'react-router';
import { loginPath, useSession } from '../features/auth';
import { SaveToCollectionButton } from '../features/collections';

/** Joins the session with collections: a feature cannot import another one, a page can. */
export function SaveImageAction({ image }: { image: NasaImage }) {
  const { status } = useSession();
  const location = useLocation();

  return (
    <SaveToCollectionButton
      imageId={image.id}
      savedIn={image.collectionIds}
      loginHref={
        status === 'anonymous' ? loginPath(location.pathname + location.search) : undefined
      }
      disabled={status !== 'authenticated'}
    />
  );
}
