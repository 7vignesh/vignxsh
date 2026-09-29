'use client';

import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useMediaQuery';

/**
 * Number that counts up from 0 when scrolled into view. The final value is
 * server-rendered and exposed to screen readers via a visually hidden copy.
 */
export function CountUp({
  value,
  suffix = '',
  className = '',
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || reduced || prefersReducedMotion()) return;
      const counter = { v: 0 };
      el.textContent = `0${suffix}`;
      gsap.to(counter, {
        v: value,
        duration: 1.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: () => {
          el.textContent = `${Math.round(counter.v)}${suffix}`;
        },
      });
      return () => {
        el.textContent = `${value}${suffix}`;
      };
    },
    { dependencies: [reduced, value, suffix], revertOnUpdate: true },
  );

  return (
    <span className={`tabular-nums ${className}`}>
      <span ref={ref} aria-hidden="true">
        {value}
        {suffix}
      </span>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
    </span>
  );
}
