import type { NasaImage } from '@orbita/contracts';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { formatDate } from './formatDate';
import { SafeImage } from './SafeImage';

interface ImageCardProps {
  image: NasaImage;
  /** Travels with the link, so the detail page can lead back to the same results. */
  linkState?: unknown;
  /** Slot for whatever the page wants to offer over an image. */
  actions?: ReactNode;
}

export function ImageCard({ image, linkState, actions }: ImageCardProps) {
  return (
    <article className="group rounded-card border-o-line bg-o-surface hover:border-o-field flex flex-col overflow-hidden border transition-colors duration-300">
      <Link to={`/imagenes/${image.id}`} state={linkState} className="flex grow flex-col">
        <span className="bg-o-void block overflow-hidden">
          <SafeImage
            src={image.thumbUrl}
            alt={image.title}
            loading="lazy"
            className="ease-orbit aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </span>
        <span className="flex flex-col gap-1 p-3 sm:p-4">
          <span className="line-clamp-2 text-sm font-semibold">{image.title}</span>
          <span className="text-o-muted text-xs">
            {image.takenAt ? formatDate(image.takenAt) : 'Sin fecha'}
            {image.sol !== null && ` · Sol ${image.sol}`}
          </span>
        </span>
      </Link>
      {actions && <div className="flex flex-wrap gap-2 p-3 pt-0 sm:p-4 sm:pt-0">{actions}</div>}
    </article>
  );
}
