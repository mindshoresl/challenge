import { useRef } from 'react';
import { useSpaceScene } from '../hooks/useSpaceScene';

/**
 * The sky behind the whole home. It spans every section and its canvas stays in view while they
 * scroll over it. Decoration only.
 */
export function SpaceBackdrop() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useSpaceScene(canvasRef, trackRef);

  return (
    <div ref={trackRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <canvas ref={canvasRef} className="bg-o-void sticky top-0 block h-svh w-full" />
    </div>
  );
}
