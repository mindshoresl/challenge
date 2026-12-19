import { MAX_COMPARED_IMAGES } from '@orbita/contracts';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowUpRightIcon } from '../../../shared/ui/icons';

const ROUTES = [
  {
    number: '01',
    title: 'Explora',
    text: 'El Archivo NASA, los rovers en Marte o lo que describas con tus palabras.',
    to: '/explorar',
  },
  {
    number: '02',
    title: 'Colecciona',
    text: 'Guarda imágenes con notas y tags, y recórrelas en una línea de tiempo.',
    to: '/colecciones',
  },
  {
    number: '03',
    title: 'Compara',
    text: `Hasta ${MAX_COMPARED_IMAGES} imágenes lado a lado, con el análisis de la IA.`,
    to: '/explorar?q=nebula',
  },
  {
    number: '04',
    title: 'Exhibe',
    text: 'Convierte una colección en un recorrido con su propio enlace.',
    to: '/colecciones',
  },
];

/**
 * The second screen: what can be done, as a list of ways in. Each row is a link; the camera has
 * dropped to the horizon of the planet behind them.
 */
export function Steps({ closing }: { closing?: ReactNode }) {
  return (
    <section
      id="pasos"
      data-steps
      aria-labelledby="pasos-title"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center py-8"
    >
      <div
        aria-hidden="true"
        className="from-o-void/80 via-o-void/55 to-o-void/30 pointer-events-none absolute inset-0 -z-10 bg-linear-to-b"
      />
      <div className="page-shell flex flex-col gap-6 sm:gap-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2
            id="pasos-title"
            className="font-display text-[clamp(2.25rem,min(6vw,9svh),5.5rem)] leading-[0.95] font-semibold tracking-[-0.02em]"
          >
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-rise className="block">
                Cuatro maneras
              </span>
            </span>{' '}
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-rise className="text-o-accent-strong block">
                de mirar el cielo
              </span>
            </span>
          </h2>
          <div className="flex flex-col items-start gap-4 lg:max-w-sm">
            {/* Left out on a phone, so the screen still fits in one view. */}
            <p className="text-o-muted hidden sm:block">
              Todo empieza con una búsqueda. Lo demás llega cuando guardas lo que te gusta.
            </p>
            {closing && <div className="flex flex-wrap items-center gap-3">{closing}</div>}
          </div>
        </div>

        <ul className="border-o-line border-t">
          {ROUTES.map((route) => (
            <li key={route.number} data-row className="border-o-line border-b">
              <Link
                to={route.to}
                className="group hover:bg-o-ink/5 grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-3 transition-colors sm:grid-cols-[4rem_minmax(0,14rem)_minmax(0,1fr)_auto] sm:gap-x-6 sm:py-4"
              >
                <span className="text-o-muted row-span-2 self-start pt-2 text-sm tabular-nums sm:row-span-1 sm:self-center sm:pt-0">
                  {route.number}
                </span>
                <span className="font-display ease-orbit text-2xl font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-2 sm:text-4xl">
                  {route.title}
                </span>
                <span className="text-o-muted col-start-2 row-start-2 text-sm sm:col-start-3 sm:row-start-1 sm:text-base">
                  {route.text}
                </span>
                <span
                  aria-hidden="true"
                  className="border-o-field group-hover:bg-o-ink group-hover:text-o-void ease-orbit col-start-3 row-span-2 row-start-1 grid size-10 place-items-center rounded-full border transition-[background-color,color,transform] duration-500 group-hover:rotate-45 sm:col-start-4 sm:row-span-1 sm:size-12"
                >
                  <ArrowUpRightIcon />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
