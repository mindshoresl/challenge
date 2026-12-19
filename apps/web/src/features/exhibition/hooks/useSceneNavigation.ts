import { type KeyboardEvent, useRef, useState } from 'react';

const STEPS: Partial<Record<string, number>> = {
  ArrowDown: 1,
  ArrowRight: 1,
  PageDown: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
  PageUp: -1,
  Home: -Infinity,
  End: Infinity,
};

/** Moves between the scenes of a scrolling container, each one a child of it. */
export function useSceneNavigation(total: number) {
  const scroller = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  function scenes(): HTMLElement[] {
    return [...(scroller.current?.children ?? [])] as HTMLElement[];
  }

  function goTo(index: number) {
    const target = Math.min(Math.max(index, 0), total - 1);
    setCurrent(target);
    scroller.current?.scrollTo?.({ top: scenes()[target]?.offsetTop ?? 0 });
  }

  return {
    scroller,
    current,
    goTo,
    /** The scene at the middle of the screen is the current one. */
    onScroll() {
      const { scrollTop = 0, clientHeight = 0 } = scroller.current ?? {};
      const middle = scrollTop + clientHeight / 2;
      setCurrent(Math.max(0, scenes().filter((scene) => scene.offsetTop <= middle).length - 1));
    },
    onKeyDown(event: KeyboardEvent) {
      const step = STEPS[event.key];
      if (step === undefined) return;

      event.preventDefault();
      goTo(current + step);
    },
  };
}
