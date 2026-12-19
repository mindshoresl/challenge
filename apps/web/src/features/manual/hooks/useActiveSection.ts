import { useEffect, useState } from 'react';

/**
 * The section being read: the highest one inside a band near the top of the window. Without
 * `IntersectionObserver` (as in the tests) it stays on the first one.
 */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  // One string, so the effect does not run again for an equal list.
  const key = ids.join(' ');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const sections = key
      .split(' ')
      .map((id) => document.getElementById(id))
      .filter((section) => section !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (first) setActive(first.target.id);
      },
      { rootMargin: '-15% 0px -70% 0px' },
    );
    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [key]);

  return active;
}
