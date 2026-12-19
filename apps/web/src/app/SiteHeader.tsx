import { useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { AuthNav, useSession } from '../features/auth';
import { BrandMark } from '../shared/ui/Brand';
import { CloseIcon, MenuIcon } from '../shared/ui/icons';
import { navLinkClass } from '../shared/ui/navLinkClass';

const LINKS = [
  { to: '/', label: 'Inicio' },
  { to: '/explorar', label: 'Explorar' },
  // Only with a session: someone who has not signed up has no collections yet.
  { to: '/colecciones', label: 'Colecciones', private: true },
  { to: '/manual', label: 'Manual' },
];

/** A bar on wide screens; on narrow ones the same links open in a panel. */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { status } = useSession();
  const links = LINKS.filter((link) => !link.private || status === 'authenticated');
  const { pathname } = useLocation();
  const [lastPath, setLastPath] = useState(pathname);

  // Going to another page closes the panel.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  return (
    <header className="border-o-line/70 bg-o-canvas/80 sticky top-0 z-40 border-b backdrop-blur-xl">
      <nav
        aria-label="Principal"
        className="page-shell flex min-h-16 items-center justify-between gap-4"
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false);
        }}
      >
        <NavLink
          to="/"
          className="font-display flex items-center gap-2.5 text-lg font-semibold tracking-tight"
        >
          <BrandMark />
          Órbita
        </NavLink>
        <button
          type="button"
          className="border-o-field hover:border-o-accent inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold lg:hidden"
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
          Menú
        </button>
        <ul
          id="main-menu"
          className={`${open ? 'flex' : 'hidden'} bg-o-canvas/95 fixed inset-x-0 top-16 bottom-0 flex-col gap-1 overflow-y-auto p-6 backdrop-blur-xl motion-safe:animate-o-enter lg:static lg:flex lg:flex-row lg:items-center lg:gap-1 lg:overflow-visible lg:bg-transparent lg:p-0 lg:backdrop-blur-none lg:motion-safe:animate-none`}
        >
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.to === '/'} className={navLinkClass}>
                {link.label}
              </NavLink>
            </li>
          ))}
          <AuthNav />
        </ul>
      </nav>
    </header>
  );
}
