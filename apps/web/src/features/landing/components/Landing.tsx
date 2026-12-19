import { type ReactNode, useRef } from 'react';
import { useLandingScenes } from '../hooks/useLandingScenes';
import { Hero } from './Hero';
import { SpaceBackdrop } from './SpaceBackdrop';
import { Steps } from './Steps';

interface LandingProps {
  /** The calls to action of the first screen, which depend on the session. */
  actions: ReactNode;
  /** The calls to action that close the second screen, if the session calls for any. */
  closing?: ReactNode;
}

/** The home: two screens over one sky. */
export function Landing({ actions, closing }: LandingProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  useLandingScenes(rootRef);

  return (
    // Clips the sky sideways, so the page never gets wider than the window.
    <div ref={rootRef} className="relative isolate overflow-x-clip">
      <SpaceBackdrop />
      <Hero actions={actions} />
      <Steps closing={closing} />
    </div>
  );
}
