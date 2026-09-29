'use client';

import { useCallback, useSyncExternalStore } from 'react';

/**
 * Subscribe to a CSS media query. `serverValue` is used during SSR and
 * hydration so markup matches, then the real value takes over.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

/** True when the OS asks for reduced motion. */
export const useReducedMotion = () => useMediaQuery(REDUCED_MOTION_QUERY);

/** True for mouse/trackpad devices (hover-capable, precise pointer). */
export const useFinePointer = () => useMediaQuery(FINE_POINTER_QUERY);

const noopSubscribe = () => () => {};

/** False during SSR/hydration, true afterwards. Avoids setState-in-effect. */
export const useMounted = () =>
  useSyncExternalStore(noopSubscribe, () => true, () => false);
