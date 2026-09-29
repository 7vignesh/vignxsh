'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useMediaQuery';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Vertical offset in px the content rises from. */
  y?: number;
  delay?: number;
  /** If set, animates `[data-reveal-item]` children in sequence instead of the wrapper. */
  stagger?: number;
  /** ScrollTrigger start. Use 'load' to play immediately (above-the-fold content). */
  start?: string;
  id?: string;
}

/**
 * Fades/rises content in when it scrolls into view. Content is hidden by CSS
 * only while JS runs with motion allowed (`html.js [data-reveal]`), so it is
 * always readable without JS or with reduced motion.
 */
export function Reveal({
  children,
  className,
  y = 28,
  delay = 0,
  stagger,
  start = 'top 85%',
  id,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || reduced || prefersReducedMotion()) return;
      const items = stagger !== undefined ? el.querySelectorAll('[data-reveal-item]') : null;
      if (items) gsap.set(el, { autoAlpha: 1 });
      gsap.fromTo(
        items ?? el,
        { autoAlpha: 0, y },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          delay,
          stagger: stagger ?? 0,
          ease: 'power3.out',
          scrollTrigger: start === 'load' ? undefined : { trigger: el, start, once: true },
        },
      );
    },
    { scope: ref, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div ref={ref} id={id} data-reveal="" className={className}>
      {children}
    </div>
  );
}
