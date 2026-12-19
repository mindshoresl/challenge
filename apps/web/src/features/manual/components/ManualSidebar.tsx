import { useState } from 'react';
import { NavLink } from 'react-router';
import { Button } from '../../../shared/ui/Button';
import { CloseIcon, MenuIcon } from '../../../shared/ui/icons';
import type { ManualChapter } from '../types';

interface ManualSidebarProps {
  chapters: ManualChapter[];
  /** Named in the bar of narrow screens, so one knows where one is with the index closed. */
  current?: ManualChapter;
}

/**
 * Index of chapters. On wide screens a column that stays in view; on narrow ones a bar under
 * the header that stays at hand and opens the index.
 */
export function ManualSidebar({ chapters, current }: ManualSidebarProps) {
  const [open, setOpen] = useState(false);
  const groups = [...new Set(chapters.map((chapter) => chapter.group))];

  return (
    <div className="border-o-line bg-o-canvas/90 sticky top-16 z-30 -mx-[clamp(1rem,4vw,4rem)] border-b px-[clamp(1rem,4vw,4rem)] py-2 backdrop-blur-xl lg:top-24 lg:mx-0 lg:max-h-[calc(100dvh-7rem)] lg:w-64 lg:shrink-0 lg:self-start lg:overflow-y-auto lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
      <div className="flex items-center gap-3 lg:hidden">
        <Button
          variant="secondary"
          aria-expanded={open}
          aria-controls="manual-index"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
          Capítulos
        </Button>
        {current && <p className="text-o-muted min-w-0 truncate text-sm">{current.title}</p>}
      </div>
      <nav
        id="manual-index"
        aria-label="Capítulos"
        className={`${open ? 'flex' : 'hidden'} max-h-[calc(100dvh-9rem)] flex-col gap-6 overflow-y-auto py-4 lg:flex lg:max-h-none lg:overflow-visible lg:py-0`}
      >
        {groups.map((group) => (
          <div key={group} className="flex flex-col gap-1">
            <p className="text-o-muted px-3 text-xs font-semibold tracking-[0.2em] uppercase">
              {group}
            </p>
            <ul className="flex flex-col">
              {chapters
                .filter((chapter) => chapter.group === group)
                .map((chapter) => (
                  <li key={chapter.slug}>
                    <NavLink
                      to={`/manual/${chapter.slug}`}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `relative flex min-h-11 items-center rounded-xl px-3 transition-colors ${isActive ? 'bg-o-surface text-o-ink before:bg-o-accent font-semibold before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full' : 'text-o-muted hover:bg-o-surface/60 hover:text-o-ink'}`
                      }
                    >
                      {chapter.title}
                    </NavLink>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}
