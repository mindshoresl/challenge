import { Link, ScrollRestoration, useParams } from 'react-router';
import { CHAPTERS, ChapterView, ManualSidebar } from '../features/manual';
import { usePageTitle } from '../shared/hooks/usePageTitle';
import { BrandMark } from '../shared/ui/Brand';
import { LinkButton } from '../shared/ui/Button';
import { EmptyState } from '../shared/ui/EmptyState';

/** Outside the layout: the manual has its own header and index, and needs no API. */
export default function ManualPage() {
  const { chapter: slug } = useParams();
  const index = slug ? CHAPTERS.findIndex((chapter) => chapter.slug === slug) : 0;
  const chapter = CHAPTERS[index];
  usePageTitle(chapter ? `${chapter.title} · Manual` : 'Manual');

  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <a href="#content" className="skip-link">
        Saltar al contenido
      </a>
      <div
        aria-hidden="true"
        className="o-aurora pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem]"
      />
      <header className="border-o-line bg-o-canvas/80 sticky top-0 z-40 border-b backdrop-blur-xl">
        <div className="page-shell flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2">
          <Link to="/manual" className="font-display flex items-center gap-2 text-lg font-semibold">
            <BrandMark className="size-7" />
            Órbita{' '}
            {/* On the smallest phones the bar keeps one line, so the index under it fits. */}
            <span className="text-o-muted hidden font-sans font-normal min-[400px]:inline">
              · Manual
            </span>
          </Link>
          <LinkButton to="/">Ir a la aplicación</LinkButton>
        </div>
      </header>
      <div className="page-shell flex flex-1 flex-col gap-8 pb-16 lg:flex-row lg:gap-12 lg:pt-12">
        <ManualSidebar chapters={CHAPTERS} current={chapter} />
        <main id="content" className="flex min-w-0 flex-1">
          {chapter ? (
            <ChapterView
              // A new chapter starts from scratch, without state of the previous one.
              key={chapter.slug}
              chapter={chapter}
              previous={CHAPTERS[index - 1]}
              next={CHAPTERS[index + 1]}
            />
          ) : (
            <div className="flex-1">
              <EmptyState
                title="Ese capítulo no existe"
                action={<LinkButton to="/manual">Ir al primer capítulo</LinkButton>}
              />
            </div>
          )}
        </main>
      </div>
      <ScrollRestoration />
    </div>
  );
}
