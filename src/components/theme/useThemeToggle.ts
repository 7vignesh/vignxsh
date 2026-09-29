'use client';

import { useTheme } from 'next-themes';
import { useCallback } from 'react';
import { REDUCED_MOTION_QUERY } from '@/hooks/useMediaQuery';

type Theme = 'dark' | 'light';
type Origin = { x: number; y: number };

type DocWithVT = Document & {
  startViewTransition?: (cb: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

/**
 * Theme toggle with a circular "wipe" from `origin` using the View
 * Transitions API. Falls back to an instant switch when the API is missing
 * or the user prefers reduced motion.
 */
export function useThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const current: Theme = resolvedTheme === 'light' ? 'light' : 'dark';
  const next: Theme = current === 'dark' ? 'light' : 'dark';

  const toggle = useCallback(
    (origin?: Origin) => {
      const root = document.documentElement;
      const apply = () => {
        // Apply the class synchronously so the view transition captures the
        // new state; next-themes then persists it.
        root.classList.remove('dark', 'light');
        root.classList.add(next);
        root.style.colorScheme = next;
        setTheme(next);
      };

      const doc = document as DocWithVT;
      const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
      if (!doc.startViewTransition || reduced) {
        apply();
        return;
      }

      const x = origin?.x ?? window.innerWidth - 40;
      const y = origin?.y ?? 32;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      root.classList.add('theme-vt');
      const transition = doc.startViewTransition(apply);
      transition.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${radius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 700,
              easing: 'cubic-bezier(0.7, 0, 0.3, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(() => {});
      transition.finished.finally(() => root.classList.remove('theme-vt'));
    },
    [next, setTheme],
  );

  return { theme: current, next, toggle };
}
