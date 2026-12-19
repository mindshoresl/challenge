import { AI_DISCLAIMER } from '@orbita/contracts';
import { type ReactNode, useId } from 'react';
import { LinkButton } from './Button';
import { ErrorState } from './ErrorState';
import { SparkleIcon } from './icons';
import { TextSkeleton } from './Skeleton';

export interface AiPanelSession {
  /** Set when there is no session: the panel only invites to sign in. */
  loginHref?: string;
  /** False while the session is being recovered. */
  ready: boolean;
  /** Set when the session could not be checked: offers to try again. */
  onRetrySession?: () => void;
}

interface AiPanelProps extends AiPanelSession {
  title: string;
  /** The invitation to sign in. Only a panel that can ask for a session needs it. */
  loginLabel?: string;
  children: ReactNode;
}

/**
 * Frame of everything an AI writes: the same warning and, when it needs one, the same session
 * rules. Its nebula colour and dashed edge keep it apart from the NASA data.
 */
export function AiPanel({
  title,
  loginLabel,
  loginHref,
  ready,
  onRetrySession,
  children,
}: AiPanelProps) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className="rounded-panel border-o-nebula/60 bg-o-surface/70 flex flex-col gap-4 border border-dashed p-5 sm:p-6"
    >
      <header className="flex flex-col gap-1">
        <h2 id={titleId} className="flex items-center gap-2 text-lg font-bold">
          <SparkleIcon className="text-o-nebula size-4" />
          {title}
        </h2>
        <p className="text-o-muted text-sm">{AI_DISCLAIMER}</p>
      </header>
      {loginHref ? (
        <LinkButton to={loginHref} variant="secondary" className="self-start">
          {loginLabel}
        </LinkButton>
      ) : onRetrySession ? (
        <ErrorState message="No pudimos comprobar tu sesión." onRetry={onRetrySession} />
      ) : ready ? (
        children
      ) : (
        <TextSkeleton />
      )}
    </section>
  );
}
