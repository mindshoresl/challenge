import { useGetImageQuery } from '../../../shared/api/images';
import { SafeImage } from '../../../shared/image/SafeImage';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Skeleton } from '../../../shared/ui/Skeleton';

interface TrayThumbnailProps {
  id: string;
  /** Names the image while its title is unknown. */
  place: number;
  onRemove: () => void;
}

export function TrayThumbnail({ id, place, onRemove }: TrayThumbnailProps) {
  const { currentData, isError, refetch } = useGetImageQuery(id);

  return (
    <li className="relative">
      <AsyncContent
        data={currentData}
        isError={isError}
        errorMessage="No se pudo cargar."
        onRetry={() => void refetch()}
        loading={<Skeleton className="size-16" />}
      >
        {(image) => (
          <SafeImage
            src={image.thumbUrl}
            alt={image.title}
            className="rounded-card size-16 object-cover"
          />
        )}
      </AsyncContent>
      {/* Outside the content, so an image that fails to load can still be removed. */}
      <button
        type="button"
        className="bg-o-canvas border-o-field hover:border-o-danger hover:text-o-danger absolute -top-2 -right-2 size-7 rounded-full border"
        aria-label={`Quitar ${currentData?.title ?? `la imagen ${place}`} de la comparación`}
        onClick={onRemove}
      >
        ×
      </button>
    </li>
  );
}
