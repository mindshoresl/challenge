import { Link, Outlet, useLocation, useMatches } from 'react-router';
import { useRestoreSession, useSession } from '../features/auth';
import { CompareTray } from '../features/comparison';
import { ServerStatusNotice } from '../features/system';
import { usePageTitle } from '../shared/hooks/usePageTitle';
import { BrandMark } from '../shared/ui/Brand';
import { SiteHeader } from './SiteHeader';

interface RouteHandle {
  title?: string;
  /** The page uses the whole width of the window, edge to edge, and lays out its own sides. */
  bleed?: boolean;
}

export function Layout() {
  // Recovers the session once, whichever page the visit starts on.
  useRestoreSession();
  // Each route names its own tab, in `router.tsx`.
  const handle = useMatches().at(-1)?.handle as RouteHandle | undefined;
  usePageTitle(handle?.title);
  const { pathname } = useLocation();
  const bleed = handle?.bleed ?? false;
  const { status } = useSession();
  // The home is a presentation page and a visitor is not told about the API. While the server
  // wakes the session is still unknown, so the notice cannot wait for it to be confirmed.
  const showServerNotice = pathname !== '/' && status !== 'anonymous';

  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <a href="#content" className="skip-link">
        Saltar al contenido
      </a>
      <div
        aria-hidden="true"
        className="o-aurora pointer-events-none absolute inset-x-0 top-0 -z-10 h-[40rem]"
      />
      <SiteHeader />
      <main
        id="content"
        className={
          bleed ? 'flex flex-1 flex-col' : 'page-shell flex flex-1 flex-col gap-6 py-8 sm:py-12'
        }
      >
        {showServerNotice && <ServerStatusNotice />}
        {/*
          A new page rises a little as it arrives. Only the position moves, never the contrast.
          Not on a bleed page: a transform here would break the sections that page pins on scroll.
        */}
        <div
          key={pathname}
          className={`flex flex-1 flex-col gap-6 ${bleed ? '' : 'motion-safe:animate-o-enter'}`}
        >
          <Outlet />
        </div>
      </main>
      <footer className="border-o-line border-t">
        <div className="page-shell text-o-muted flex flex-col gap-3 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2">
            <BrandMark className="size-5" />
            Imágenes y datos de la NASA, de dominio público. Lo que escribe la IA va marcado.
          </p>
          <Link
            to="/manual"
            className="text-o-accent hover:text-o-accent-strong underline-offset-4 hover:underline"
          >
            Leer el manual de uso
          </Link>
        </div>
      </footer>
      <CompareTray />
    </div>
  );
}
