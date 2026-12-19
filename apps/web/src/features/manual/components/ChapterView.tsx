import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { ArrowLeftIcon, ArrowRightIcon } from '../../../shared/ui/icons';
import { useActiveSection } from '../hooks/useActiveSection';
import type { ManualChapter } from '../types';

interface ChapterViewProps {
  chapter: ManualChapter;
  previous?: ManualChapter;
  next?: ManualChapter;
}

/**
 * One chapter. On very wide screens the "on this page" index takes a column of its own and
 * stays in view, marking the section being read; on the rest it goes under the title.
 */
export function ChapterView({ chapter, previous, next }: ChapterViewProps) {
  const { sections } = chapter;
  const active = useActiveSection(sections.map((section) => section.id));
  // The side index spans the header, every section and the pager.
  const rows = { '--toc-rows': sections.length + 2 } as CSSProperties;

  return (
    <article
      style={rows}
      className="grid min-w-0 flex-1 grid-cols-1 content-start gap-12 xl:grid-cols-[minmax(0,1fr)_14rem] xl:gap-x-16"
    >
      <header className="border-o-line flex flex-col gap-4 border-b pb-8 xl:col-start-1">
        <p className="eyebrow">{chapter.group}</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">
          {chapter.title}
        </h1>
        <p className="text-o-muted max-w-[60ch] text-lg sm:text-xl">{chapter.summary}</p>
      </header>

      {sections.length > 1 && (
        <nav aria-label="En esta página" className="xl:col-start-2 xl:row-[1/span_var(--toc-rows)]">
          <div className="flex flex-col gap-3 xl:sticky xl:top-24">
            <p className="text-o-muted text-xs font-semibold tracking-[0.2em] uppercase">
              En esta página
            </p>
            <ul className="flex flex-wrap gap-2 xl:flex-col xl:flex-nowrap xl:gap-0 xl:border-l xl:border-o-line">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    aria-current={section.id === active ? 'location' : undefined}
                    className="border-o-line text-o-muted hover:border-o-accent hover:text-o-ink aria-[current=location]:text-o-ink inline-flex min-h-11 items-center rounded-full border px-4 text-sm transition-colors xl:-ml-px xl:min-h-10 xl:rounded-none xl:border-0 xl:border-l-2 xl:border-transparent xl:px-4 xl:aria-[current=location]:border-o-accent"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}

      {sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          className="flex scroll-mt-36 flex-col gap-5 xl:col-start-1 lg:scroll-mt-24"
        >
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {section.title}
          </h2>
          {section.body}
        </section>
      ))}

      <nav
        aria-label="Capítulo anterior y siguiente"
        className="border-o-line grid gap-4 border-t pt-8 sm:grid-cols-2 xl:col-start-1"
      >
        {previous ? <PagerLink chapter={previous} direction="previous" /> : <span />}
        {next && <PagerLink chapter={next} direction="next" />}
      </nav>
    </article>
  );
}

function PagerLink({
  chapter,
  direction,
}: {
  chapter: ManualChapter;
  direction: 'previous' | 'next';
}) {
  const next = direction === 'next';

  return (
    <Link
      to={`/manual/${chapter.slug}`}
      className={`group rounded-panel border-o-line bg-o-surface hover:border-o-accent flex flex-col gap-2 border p-5 transition-colors sm:p-6 ${next ? 'sm:col-start-2 sm:items-end sm:text-right' : ''}`}
    >
      <span className="text-o-muted flex items-center gap-2 text-sm">
        {!next && (
          <ArrowLeftIcon className="size-4 transition-transform duration-200 group-hover:-translate-x-1" />
        )}
        {next ? 'Siguiente' : 'Anterior'}
        {next && (
          <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
        )}
      </span>
      <span className="font-display text-o-ink text-lg font-semibold tracking-tight">
        {chapter.title}
      </span>
    </Link>
  );
}
