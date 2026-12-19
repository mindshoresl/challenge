import type { PublicExhibition } from '@orbita/contracts';
import { useEffect } from 'react';
import { Button } from '../../../shared/ui/Button';
import { useSceneNavigation } from '../hooks/useSceneNavigation';
import { ExhibitionScene } from './ExhibitionScene';

interface ExhibitionTourProps {
  exhibition: Omit<PublicExhibition, 'publishedAt'>;
  /** The public page is the tour itself: its title is the main one and it takes the focus. */
  fullScreen?: boolean;
  className?: string;
}

/** A cover and one scene per image. The same for the preview and the public page. */
export function ExhibitionTour({ exhibition, fullScreen, className = '' }: ExhibitionTourProps) {
  const { title, introduction, aiAssisted, items } = exhibition;
  const total = items.length + 1;
  const { scroller, current, goTo, onScroll, onKeyDown } = useSceneNavigation(total);
  const Title = fullScreen ? 'h1' : 'h2';

  useEffect(() => {
    if (fullScreen) scroller.current?.focus();
  }, [fullScreen, scroller]);

  return (
    <div className={`flex min-h-0 flex-col ${className}`}>
      <div
        ref={scroller}
        role="group"
        aria-label="Recorrido. Usa las flechas para avanzar"
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        className="relative min-h-0 flex-1 snap-y snap-proximity overflow-y-auto scroll-smooth motion-reduce:scroll-auto"
      >
        <header className="relative isolate flex min-h-full snap-start flex-col items-center justify-center gap-6 overflow-hidden p-6 text-center">
          <span aria-hidden="true" className="o-stars-far absolute inset-0 -z-10 opacity-70" />
          <span
            aria-hidden="true"
            className="o-planet absolute top-[78%] left-1/2 -z-10 aspect-square w-[170%] -translate-x-1/2 md:w-[110%]"
          />
          <p className="eyebrow">Exhibición</p>
          <Title className="font-display max-w-5xl text-4xl font-semibold tracking-tight break-words sm:text-6xl">
            {title}
          </Title>
          <p className="text-o-muted max-w-2xl text-lg whitespace-pre-line">{introduction}</p>
          {aiAssisted && (
            <p className="text-o-muted text-sm">
              Los textos se prepararon con ayuda de IA y pueden tener errores.
            </p>
          )}
        </header>
        {items.map(({ image, text }, index) => (
          <ExhibitionScene
            key={`${index}-${image.mediumUrl}`}
            image={image}
            text={text}
            aiAssisted={aiAssisted}
            label={`Imagen ${index + 1} de ${items.length}`}
          />
        ))}
      </div>
      <nav
        aria-label="Recorrido"
        className="border-o-line bg-o-canvas/80 flex items-center justify-center gap-4 border-t p-3 backdrop-blur"
      >
        <Button variant="secondary" disabled={current === 0} onClick={() => goTo(current - 1)}>
          Anterior
        </Button>
        <p aria-live="polite" className="text-o-muted min-w-16 text-center text-sm tabular-nums">
          {current + 1} de {total}
        </p>
        <Button onClick={() => goTo(current === total - 1 ? 0 : current + 1)}>
          {current === total - 1 ? 'Volver al principio' : 'Siguiente'}
        </Button>
      </nav>
    </div>
  );
}
