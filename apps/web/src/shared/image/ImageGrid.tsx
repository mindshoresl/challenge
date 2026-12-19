import type { NasaImage } from '@orbita/contracts';
import type { ReactNode } from 'react';
import { CardGridSkeleton } from '../ui/Skeleton';
import { ImageCard } from './ImageCard';

interface ImageGridProps {
  images: NasaImage[];
  linkState?: unknown;
  renderActions?: (image: NasaImage) => ReactNode;
}

/** More columns as the window grows, so wide screens are used. */
const GRID =
  'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 min-[1800px]:grid-cols-6';

export function ImageGrid({ images, linkState, renderActions }: ImageGridProps) {
  return (
    <ul className={GRID}>
      {images.map((image) => (
        <li key={image.id} className="grid">
          <ImageCard image={image} linkState={linkState} actions={renderActions?.(image)} />
        </li>
      ))}
    </ul>
  );
}

/** The grid while its images arrive, with the same columns. */
export function ImageGridSkeleton({ label, count = 10 }: { label?: string; count?: number }) {
  return <CardGridSkeleton label={label} count={count} gridClassName={GRID} />;
}
