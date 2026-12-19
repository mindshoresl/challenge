import { MAX_COMPARED_IMAGES, type NasaImage } from '@orbita/contracts';
import { Button } from '../../../shared/ui/Button';
import { useCompareTray } from '../hooks/useCompareTray';

export function CompareToggle({ image }: { image: NasaImage }) {
  const { has, isFull, toggle } = useCompareTray();
  const selected = has(image.id);
  const blocked = !selected && isFull;

  return (
    <Button
      variant="secondary"
      className="aria-pressed:border-o-accent aria-pressed:bg-o-accent aria-pressed:text-o-void"
      aria-pressed={selected}
      aria-label={`Comparar ${image.title}`}
      title={blocked ? `Se comparan hasta ${MAX_COMPARED_IMAGES} imágenes` : undefined}
      disabled={blocked}
      onClick={() => toggle(image.id)}
    >
      {selected ? '✓ Comparar' : 'Comparar'}
    </Button>
  );
}
