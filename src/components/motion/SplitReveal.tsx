'use client';

import { useRef } from 'react';
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useMediaQuery';

interface SplitRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  id?: string;
  /** 'load' plays on mount; otherwise it's a ScrollTrigger start. */
  start?: string;
  delay?: number;
}

/**
 * Headline whose words slide up from behind a line mask. SplitText keeps
 * an aria-label on the element so screen readers read the full sentence.
 */
export function SplitReveal({
  text,
  as = 'h2',
  className,
  id,
  start = 'top 88%',
  delay = 0,
}: SplitRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || reduced || prefersReducedMotion()) return;
      SplitText.create(el, {
        type: 'lines,words',
        mask: 'lines',
        autoSplit: true,
        onSplit(self) {
          gsap.set(el, { autoAlpha: 1 });
          return gsap.from(self.words, {
            yPercent: 110,
            duration: 1,
            delay,
            stagger: 0.06,
            ease: 'expo.out',
            scrollTrigger: start === 'load' ? undefined : { trigger: el, start, once: true },
          });
        },
      });
    },
    { scope: ref, dependencies: [reduced, text], revertOnUpdate: true },
  );

  const Tag = as;
  return (
    <Tag ref={ref as React.RefObject<never>} id={id} className={className} data-reveal="">
      {text}
    </Tag>
  );
}
