'use client';

import { useRef } from 'react';
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useMediaQuery';

/**
 * Paragraph whose words brighten one by one as it scrolls through the
 * viewport (scrubbed). Plain, fully readable text with reduced motion.
 */
export function ScrubText({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || reduced || prefersReducedMotion()) return;
      const split = SplitText.create(el, { type: 'words', aria: 'none' });
      gsap.fromTo(
        split.words,
        { opacity: 0.18 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true },
        },
      );
    },
    { scope: ref, dependencies: [reduced, text], revertOnUpdate: true },
  );

  return (
    <p ref={ref} className={className}>
      {text}
    </p>
  );
}
