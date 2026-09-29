'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState } from 'react';
import type { Project } from '@/types';
import { splitTitle } from '@/lib/content';
import { useFinePointer, useReducedMotion } from '@/hooks/useMediaQuery';
import { Reveal } from '@/components/motion/Reveal';
import { ArrowUpRight } from '@/components/ui/icons';

// Mouse-only enhancement: keep Motion out of the initial bundle.
const ProjectHoverPreview = dynamic(() => import('./ProjectHoverPreview'), { ssr: false });

/**
 * Large-type project index. On mouse devices a preview card follows the
 * cursor while a row is hovered; touch devices just get the list.
 */
export function ProjectList({ projects }: { projects: Project[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const preview = fine && !reduced;

  return (
    <div onPointerLeave={() => setHovered(null)}>
      <Reveal stagger={0.06}>
        <ol className="border-t border-line">
          {projects.map((project, i) => {
            const { name, subtitle } = splitTitle(project.title);
            return (
              <li key={project.slug} data-reveal-item className="border-b border-line">
                <Link
                  href={`/projects/${project.slug}`}
                  data-cursor="view"
                  onPointerEnter={() => setHovered(i)}
                  onFocus={() => setHovered(null)}
                  className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-6 md:grid-cols-[4rem_1fr_16rem_auto] md:py-8"
                >
                  <span className="font-mono text-xs text-subtle">{String(i + 1).padStart(2, '0')}</span>
                  <span className="min-w-0">
                    <span className="block text-[clamp(1.5rem,3.2vw,2.9rem)] font-semibold leading-none tracking-[-0.045em] transition-[transform,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3 group-hover:text-accent motion-reduce:group-hover:translate-x-0">
                      {name}
                    </span>
                    {subtitle && <span className="mt-2 block text-sm text-muted md:hidden">{subtitle}</span>}
                  </span>
                  <span className="hidden font-mono text-xs leading-relaxed text-muted md:block">
                    {subtitle ?? project.techStack.slice(0, 3).join(' · ')}
                    <span className="mt-1 block text-subtle">{project.category}</span>
                  </span>
                  <ArrowUpRight
                    size={22}
                    className="text-subtle transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-fg"
                  />
                </Link>
              </li>
            );
          })}
        </ol>
      </Reveal>

      {preview && <ProjectHoverPreview project={hovered !== null ? projects[hovered] : null} />}
    </div>
  );
}
