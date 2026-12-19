/**
 * Links of the main menu: large in the mobile panel, compact in the desktop bar. The current
 * page has a mark besides its colour, so colour is never the only sign.
 */
export const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `relative flex min-h-12 items-center rounded-full px-4 font-display text-2xl tracking-tight transition-colors lg:min-h-10 lg:font-sans lg:text-sm lg:font-medium lg:tracking-normal ${
    isActive
      ? 'text-o-ink before:bg-o-accent before:absolute before:left-0 before:h-6 before:w-1 before:rounded-full lg:bg-o-surface lg:before:hidden'
      : 'text-o-muted hover:text-o-ink'
  }`;
