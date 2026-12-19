import type { NasaImage } from '@orbita/contracts';
import { Link } from 'react-router';
import { SafeImage } from '../../../shared/image/SafeImage';

const COLUMNS: Record<number, string> = {
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
};

/** Columns on desktop. On mobile, two stacked and the rest in a row that scrolls sideways. */
export function SideBySide({ images }: { images: NasaImage[] }) {
  const rest = images.slice(2);

  return (
    <div className={`flex flex-col gap-3 md:grid ${COLUMNS[images.length]}`}>
      {images.slice(0, 2).map((image) => (
        <Figure key={image.id} image={image} />
      ))}
      {rest.length > 0 && (
        <div
          role="group"
          aria-label="Más imágenes"
          tabIndex={0}
          className="flex snap-x gap-3 overflow-x-auto md:contents"
        >
          {rest.map((image) => (
            <Figure key={image.id} image={image} className="w-4/5 shrink-0 snap-start md:w-auto" />
          ))}
        </div>
      )}
    </div>
  );
}

function Figure({ image, className = '' }: { image: NasaImage; className?: string }) {
  return (
    <figure className={`flex min-w-0 flex-col gap-2 ${className}`}>
      <SafeImage
        src={image.mediumUrl}
        alt={image.title}
        className="rounded-panel bg-o-surface aspect-square w-full object-contain"
      />
      <figcaption className="text-sm font-medium">
        <Link
          to={`/imagenes/${image.id}`}
          className="text-o-accent hover:text-o-accent-strong underline underline-offset-4"
        >
          {image.title}
        </Link>
      </figcaption>
    </figure>
  );
}
