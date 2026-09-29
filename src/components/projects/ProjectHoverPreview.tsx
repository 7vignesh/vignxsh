'use client';

import { AnimatePresence, MotionConfig, motion, useSpring } from 'motion/react';
import { useEffect } from 'react';
import type { Project } from '@/types';
import { ProjectVisual } from './ProjectVisual';

/**
 * Floating card that follows the cursor over the project list.
 * Loaded lazily and only on mouse devices (see ProjectList).
 */
export default function ProjectHoverPreview({ project }: { project: Project | null }) {
  const x = useSpring(0, { stiffness: 300, damping: 30, mass: 0.6 });
  const y = useSpring(0, { stiffness: 300, damping: 30, mass: 0.6 });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      x.set(e.clientX + 28);
      y.set(e.clientY - 110);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [x, y]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        aria-hidden="true"
        style={{ x, y }}
        className="pointer-events-none fixed left-0 top-0 z-40 hidden w-[380px] lg:block"
      >
        <AnimatePresence mode="wait">
          {project && (
            <motion.div
              key={project.slug}
              initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.9, rotate: 3 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            >
              <ProjectVisual project={project} className="shadow-2xl" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </MotionConfig>
  );
}
