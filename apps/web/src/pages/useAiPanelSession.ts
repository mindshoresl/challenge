import { useLocation } from 'react-router';
import { loginPath, useSession } from '../features/auth';
import type { AiPanelSession } from '../shared/ui/AiPanel';

/** What an AI panel needs to know about the session, so it does not import `auth`. */
export function useAiPanelSession(): AiPanelSession {
  const { status, retryRestore } = useSession();
  const location = useLocation();

  return {
    loginHref: status === 'anonymous' ? loginPath(location.pathname + location.search) : undefined,
    ready: status === 'authenticated',
    onRetrySession: status === 'unavailable' ? retryRestore : undefined,
  };
}
