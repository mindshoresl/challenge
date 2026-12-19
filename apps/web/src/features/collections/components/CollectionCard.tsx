import type { CollectionSummary } from '@orbita/contracts';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { imagesLabel } from '../../../shared/image/imagesLabel';
import { SafeImage } from '../../../shared/image/SafeImage';

interface CollectionCardProps {
  collection: CollectionSummary;
  actions?: ReactNode;
}

export function CollectionCard({ collection, actions }: CollectionCardProps) {
  return (
    <article className="group rounded-card border-o-line bg-o-surface hover:border-o-field flex flex-col overflow-hidden border transition-colors duration-300">
      <Link to={`/colecciones/${collection.id}`} className="flex grow flex-col">
        <Cover thumbnails={collection.thumbnails} />
        <span className="flex flex-col gap-1 p-4">
          <span className="font-display font-semibold tracking-tight break-words">
            {collection.name}
          </span>
          <span className="text-o-muted text-sm">{imagesLabel(collection.imageCount)}</span>
        </span>
      </Link>
      {actions && <div className="flex flex-wrap gap-2 p-4 pt-0">{actions}</div>}
    </article>
  );
}

/** Up to four thumbnails. They are decoration: the name already identifies the collection. */
function Cover({ thumbnails }: { thumbnails: string[] }) {
  if (thumbnails.length === 0) {
    return (
      <span className="bg-o-raised text-o-muted relative flex aspect-square items-center justify-center overflow-hidden text-sm">
        <span aria-hidden="true" className="o-stars-far absolute inset-0 opacity-60" />
        <span className="relative">Sin imágenes</span>
      </span>
    );
  }

  return (
    <span
      className={`bg-o-void grid aspect-square gap-px overflow-hidden ${thumbnails.length > 1 ? 'grid-cols-2' : ''}`}
    >
      {thumbnails.map((url) => (
        <SafeImage
          key={url}
          src={url}
          alt=""
          loading="lazy"
          className="ease-orbit size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ))}
    </span>
  );
}
