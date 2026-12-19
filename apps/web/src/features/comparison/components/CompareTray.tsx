import { MAX_COMPARED_IMAGES, MIN_COMPARED_IMAGES } from '@orbita/contracts';
import { AnimatePresence, m } from 'motion/react';
import { useLocation } from 'react-router';
import { Button, LinkButton } from '../../../shared/ui/Button';
import { useCompareTray } from '../hooks/useCompareTray';
import { comparisonPath } from '../lib/comparisonUrl';
import { TrayThumbnail } from './TrayThumbnail';

/** Stays at the bottom of the window while there is something chosen. It rises as it appears. */
export function CompareTray() {
  const { ids, remove, clear } = useCompareTray();
  const { pathname } = useLocation();

  // The home presents the application, and the comparison already shows the images. The choice
  // is kept: the tray is back on any other page.
  const visible = ids.length > 0 && pathname !== '/' && pathname !== '/comparar';

  return (
    <AnimatePresence>
      {visible && (
        <m.aside
          key="tray"
          aria-label="Imágenes para comparar"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="border-o-line bg-o-raised/95 shadow-o-card sticky bottom-0 z-30 border-t backdrop-blur-xl"
        >
          <div className="page-shell flex flex-wrap items-center gap-3 py-3">
            <ul className="flex flex-wrap gap-2">
              {ids.map((id, index) => (
                <TrayThumbnail key={id} id={id} place={index + 1} onRemove={() => remove(id)} />
              ))}
            </ul>
            <p role="status" className="text-o-muted text-sm">
              {ids.length} de {MAX_COMPARED_IMAGES}
            </p>
            <div className="ml-auto flex gap-2">
              <Button variant="secondary" onClick={clear}>
                Vaciar
              </Button>
              {ids.length >= MIN_COMPARED_IMAGES ? (
                <LinkButton to={comparisonPath(ids)}>Ver comparación</LinkButton>
              ) : (
                <Button disabled>Elige otra</Button>
              )}
            </div>
          </div>
        </m.aside>
      )}
    </AnimatePresence>
  );
}
