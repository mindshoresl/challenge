import type { gsap as GsapCore } from 'gsap';
import type { ScrollTrigger as ScrollTriggerPlugin } from 'gsap/ScrollTrigger';
import type LenisScroll from 'lenis';
import { type RefObject, useEffect } from 'react';

interface SceneTools {
  gsap: typeof GsapCore;
  ScrollTrigger: typeof ScrollTriggerPlugin;
  Lenis: typeof LenisScroll;
}

/**
 * The scroll of the home: smooth, with the first screen drifting up and the second one arriving
 * line by line. None of it changes the opacity of a text. Whoever asks for less movement gets
 * the native scroll and the page still. Returns what undoes all of it.
 */
function playScenes(root: HTMLElement, { gsap, ScrollTrigger, Lenis }: SceneTools) {
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const hero = root.querySelector('[data-hero]');
    const content = root.querySelector('[data-hero-content]');
    if (hero && content) {
      gsap.to(content, {
        yPercent: -12,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
      });
    }

    const steps = root.querySelector('[data-steps]');
    if (steps) {
      // Each line of the title rises inside its own mask.
      gsap.from(steps.querySelectorAll('[data-rise]'), {
        yPercent: 105,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.08,
        scrollTrigger: { trigger: steps, start: 'top 70%', once: true },
      });
      gsap.from(steps.querySelectorAll('[data-row]'), {
        y: 40,
        duration: 0.9,
        ease: 'expo.out',
        stagger: 0.07,
        scrollTrigger: { trigger: steps, start: 'top 60%', once: true },
      });
    }

    // The display font changes the height of the text: measure again once it is in.
    void document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  });

  return () => media.revert();
}

/**
 * Loads GSAP, ScrollTrigger and Lenis only for the home, after it is on screen. Nothing else in
 * the application scrolls this way. If the libraries cannot load, or the environment has no
 * `matchMedia` (as in the tests), the page stays complete and still.
 */
export function useLandingScenes(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window.matchMedia !== 'function') return;

    let stop: (() => void) | undefined;
    let left = false;

    Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')])
      .then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
        if (!left) stop = playScenes(root, { gsap, ScrollTrigger, Lenis });
      })
      .catch(() => {
        // Without movement the page still says and does everything.
      });

    return () => {
      left = true;
      stop?.();
    };
  }, [rootRef]);
}
