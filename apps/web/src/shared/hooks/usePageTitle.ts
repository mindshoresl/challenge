import { useEffect } from 'react';

const APP_NAME = 'Órbita';

/** Title of the tab: it tells tabs and history entries apart, and is read on arrival. */
export function usePageTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME;
  }, [title]);
}
