'use client';

import Link from 'next/link';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useMemo, useState } from 'react';
import type { Project, ProjectCategory } from '@/types';
import { getDomainLabel, splitTitle } from '@/lib/content';
import { ArrowUpRight, GitHubIcon } from '@/components/ui/icons';
import { ProjectVisual } from './ProjectVisual';

type Filter = 'all' | ProjectCategory;
const FILTERS: Filter[] = ['all', 'ai', 'full-stack', 'tools'];

export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>('all');
  const visible = useMemo(
    () => projects.filter((p) => filter === 'all' || p.category === filter),
    [filter, projects],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
          <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const active = f === filter;
              const count = f === 'all' ? projects.length : projects.filter((p) => p.category === f).length;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f)}
                  className={`relative rounded-full border px-4 py-2 font-mono text-xs transition-colors ${
                    active ? 'border-accent text-fg' : 'border-line text-muted hover:border-line-strong hover:text-fg'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="project-chip"
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full bg-accent-soft"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  {f} <span className="text-subtle">{count}</span>
                </button>
              );
            })}
          </div>
          <p className="font-mono text-xs text-subtle" aria-live="polite">
            {visible.length} result{visible.length === 1 ? '' : 's'}
          </p>
        </div>

        <motion.ul layout className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((project) => {
              const { name, subtitle } = splitTitle(project.title);
              return (
                <motion.li
                  key={project.slug}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                  data-testid="project-card"
                >
                  <article className="group">
                    <Link href={`/projects/${project.slug}`} data-cursor="view" className="block">
                      <div className="overflow-hidden rounded-2xl transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5 motion-reduce:group-hover:translate-y-0">
                        <ProjectVisual project={project} morph />
                      </div>
                      <div className="mt-5 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h2 className="text-3xl font-semibold tracking-tight transition-colors group-hover:text-accent">
                            {name}
                          </h2>
                          {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
                        </div>
                        <span className="shrink-0 rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                          {project.category}
                        </span>
                      </div>
                    </Link>
                    <p className="mt-3 font-mono text-xs leading-relaxed text-subtle">
                      {project.techStack.slice(0, 6).join(' · ')}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-4 font-mono text-xs">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${name} source on GitHub`}
                          className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-fg"
                        >
                          <GitHubIcon size={14} /> source
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${name} live site (${getDomainLabel(project.liveUrl)})`}
                          className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-fg"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
                          {getDomainLabel(project.liveUrl)} <ArrowUpRight size={12} />
                        </a>
                      )}
                    </div>
                  </article>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      </div>
    </MotionConfig>
  );
}
