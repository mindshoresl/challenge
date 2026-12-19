import type { CSSProperties, ReactNode } from 'react';

/** The place of a line in the entrance, so each one rises a little after the previous. */
const order = (index: number) => ({ '--o-i': index }) as CSSProperties;

const TITLE_LINES = ['Tu archivo', 'del cosmos.'];

interface HeroProps {
  /** The calls to action of the visitor: to sign up, or to go on if already signed in. */
  actions: ReactNode;
}

/**
 * The first screen: the title and the ways in. Its entrance is CSS only, so it is on screen
 * before any library loads.
 */
export function Hero({ actions }: HeroProps) {
  return (
    <section
      data-hero
      aria-labelledby="hero-title"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col"
    >
      {/* Keeps the text readable whatever crosses the sky behind it. */}
      <div
        aria-hidden="true"
        className="from-o-void/80 via-o-void/35 pointer-events-none absolute inset-0 -z-10 bg-linear-to-b to-transparent md:bg-linear-to-r md:from-o-void/85 md:via-o-void/45"
      />
      <div
        data-hero-content
        className="page-shell flex flex-1 flex-col justify-center gap-5 py-8 sm:gap-6"
      >
        <p className="text-o-muted flex items-center gap-3 text-xs font-medium tracking-[0.25em] uppercase">
          <span aria-hidden="true" className="bg-o-accent size-1.5 rounded-full" />
          Archivo público de la NASA
        </p>
        <h1
          id="hero-title"
          // As large as the window allows in both directions, so the screen still fits in one view.
          className="font-display text-[clamp(2.5rem,min(9vw,12svh),8.5rem)] leading-[0.92] font-semibold tracking-[-0.03em]"
        >
          {TITLE_LINES.map((line, index) => (
            <span key={line}>
              {/* The space keeps the words apart for screen readers, between the masks. */}
              {index > 0 && ' '}
              <span className="o-line">
                <span
                  style={order(index)}
                  className={index === TITLE_LINES.length - 1 ? 'text-o-accent-strong' : ''}
                >
                  {line}
                </span>
              </span>
            </span>
          ))}
        </h1>
        <p className="text-o-muted max-w-md sm:text-lg">
          Busca entre las imágenes públicas de la NASA y entiéndelas con IA, sin crear cuenta. Con
          una cuenta, además las guardas en tus colecciones.
        </p>
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      </div>
    </section>
  );
}
