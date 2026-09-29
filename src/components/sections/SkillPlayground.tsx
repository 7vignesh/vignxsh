'use client';

import { motion, MotionConfig } from 'motion/react';
import { useRef } from 'react';

/**
 * Decorative physics-ish playground: drag the tech badges around.
 * aria-hidden because the marquee above lists the same skills accessibly.
 */
export function SkillPlayground({ items }: { items: string[] }) {
  const bounds = useRef<HTMLDivElement>(null);

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={bounds}
        aria-hidden="true"
        data-testid="skill-playground"
        className="relative mt-6 h-56 overflow-hidden rounded-3xl border border-line md:h-64"
      >
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <p className="absolute left-5 top-4 font-mono text-xs text-subtle">
          <span className="text-accent">$</span> drag --stack
        </p>
        {items.map((name, i) => {
          // Deterministic scatter so SSR and client agree.
          const left = 6 + ((i * 37) % 80);
          const top = 20 + ((i * 53) % 62);
          const rotate = ((i * 29) % 24) - 12;
          return (
            <motion.span
              key={name}
              drag
              dragConstraints={bounds}
              dragElastic={0.25}
              dragTransition={{ bounceStiffness: 300, bounceDamping: 18 }}
              whileHover={{ scale: 1.08 }}
              whileDrag={{ scale: 1.15, rotate: 0, zIndex: 10 }}
              initial={{ rotate }}
              style={{ left: `${left}%`, top: `${top}%`, touchAction: 'none' }}
              data-cursor="drag"
              className={`absolute cursor-grab select-none rounded-full border px-4 py-2 font-mono text-sm shadow-lg active:cursor-grabbing ${
                i % 4 === 0 ? 'border-accent bg-accent text-accent-fg' : 'border-line-strong bg-elev text-fg'
              }`}
            >
              {name}
            </motion.span>
          );
        })}
      </div>
    </MotionConfig>
  );
}
