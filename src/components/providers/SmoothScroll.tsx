'use client';

import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { REDUCED_MOTION_QUERY, useReducedMotion } from '@/hooks/useMediaQuery';

let activeLenis: Lenis | null = null;

/** Header height offset so anchored sections aren't hidden under the nav. */
const SCROLL_OFFSET = -80;

/**
 * Scroll to a selector/element/position, using Lenis when it's running and
 * native scrolling otherwise. Moves focus to the target for keyboard users.
 */
export function scrollToTarget(target: string | HTMLElement | number) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (el === null) return;

  if (activeLenis) {
    activeLenis.scrollTo(el, { offset: SCROLL_OFFSET, duration: 1.2 });
  } else if (typeof el === 'number') {
    window.scrollTo({ top: el });
  } else {
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    const top = el.getBoundingClientRect().top + window.scrollY + SCROLL_OFFSET;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  }

  if (typeof el !== 'number') {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
}

/**
 * Lenis smooth scrolling driven by GSAP's ticker so ScrollTrigger stays in
 * sync. Disabled entirely for reduced-motion users.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: { offset: SCROLL_OFFSET } });
    activeLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      if (activeLenis === lenis) activeLenis = null;
    };
  }, [reduced]);

  // New route: jump to top (or to the hash) and recompute trigger positions.
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.length > 1) {
      requestAnimationFrame(() => scrollToTarget(hash));
    } else {
      activeLenis?.scrollTo(0, { immediate: true, force: true });
    }
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return <>{children}</>;
}
