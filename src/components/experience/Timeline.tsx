'use client';

import { useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { ArrowUpRight } from '@/components/ui/icons';

export interface TimelineEntry {
  id: string;
  kind: 'work' | 'education';
  title: string;
  org: string;
  period: string;
  summary?: string;
  highlights?: string[];
  tags?: string[];
  links?: { label: string; url: string }[];
}

/**
 * Scroll-driven timeline: a progress line draws down as you scroll, nodes
 * light up as they're reached, and a sticky side panel shows the active entry.
 */
export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>('[data-tl-item]');

      // Active-entry tracking is informational, so it runs even with reduced motion.
      items.forEach((item, i) => {
        ScrollTrigger.create({
          trigger: item,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && setActive(i),
        });
      });

      if (reduced || prefersReducedMotion()) return;

      gsap.fromTo(
        '[data-tl-progress]',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-tl-list]', start: 'top 55%', end: 'bottom 55%', scrub: 0.4 },
        },
      );

      items.forEach((item) => {
        gsap.fromTo(
          item,
          { autoAlpha: 0, x: 40 },
          {
            autoAlpha: 1,
            x: 0,
            duration: 1,
            ease: 'expo.out',
            scrollTrigger: { trigger: item, start: 'top 80%', once: true },
          },
        );
      });
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  const current = entries[active];

  return (
    <div ref={root} className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-12 md:px-10">
      <aside className="self-start md:sticky md:top-28 md:col-span-4" aria-hidden="true">
        <p className="font-mono text-xs text-subtle">
          <span className="text-accent">{String(active + 1).padStart(2, '0')}</span> /{' '}
          {String(entries.length).padStart(2, '0')} · {current.kind}
        </p>
        <p className="mt-4 text-3xl font-semibold leading-none tracking-tighter md:text-4xl">{current.period}</p>
        <p className="mt-3 text-muted">{current.org}</p>
      </aside>

      <ol data-tl-list className="relative space-y-6 pl-10 md:col-span-8 md:pl-14">
        <span aria-hidden="true" className="absolute bottom-0 left-3 top-0 w-px bg-line md:left-5" />
        <span
          aria-hidden="true"
          data-tl-progress
          className="absolute bottom-0 left-3 top-0 w-px origin-top bg-accent md:left-5"
        />

        {entries.map((entry, i) => {
          const startsGroup = i === 0 || entries[i - 1].kind !== entry.kind;
          return (
          <li
            key={entry.id}
            data-tl-item
            data-reveal=""
            id={startsGroup ? entry.kind : undefined}
            className="relative scroll-mt-28"
          >
            {startsGroup && (
              <h2 className={`mb-6 font-mono text-xs text-subtle ${i === 0 ? '' : 'pt-10'}`}>
                <span className="text-accent">##</span> {entry.kind}
              </h2>
            )}
            <span
              aria-hidden="true"
              className={`absolute -left-[33px] top-8 h-3 w-3 rounded-full border-2 transition-colors duration-500 md:-left-[43px] ${
                startsGroup ? (i === 0 ? 'top-[3.25rem]' : 'top-[5.75rem]') : ''
              } ${i <= active ? 'border-accent bg-accent' : 'border-line-strong bg-bg'}`}
            />
            <article
              className={`rounded-2xl border p-6 transition-colors duration-500 md:p-8 ${
                i === active ? 'border-line-strong bg-elev' : 'border-line'
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="text-2xl font-semibold tracking-tight">{entry.title}</h3>
                <p className="font-mono text-xs text-subtle">{entry.period}</p>
              </div>
              <p className="mt-1 text-muted">{entry.org}</p>
              {entry.summary && <p className="mt-4 leading-relaxed">{entry.summary}</p>}
              {entry.highlights && entry.highlights.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {entry.highlights.map((h) => (
                    <li key={h} className="flex gap-3 leading-relaxed text-muted">
                      <span aria-hidden="true" className="font-mono text-accent">
                        →
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
              {entry.links && entry.links.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-mono text-xs text-subtle">
                    <span className="text-accent">##</span> merged work
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {entry.links.map((l) => (
                      <li key={l.url}>
                        <a
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="open ↗"
                          className="group inline-flex items-baseline gap-2 text-sm text-muted transition-colors hover:text-fg"
                        >
                          <span>{l.label}</span>
                          <ArrowUpRight size={12} className="shrink-0 self-center text-subtle group-hover:text-accent" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {entry.tags && entry.tags.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
                  {entry.tags.map((t) => (
                    <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </li>
          );
        })}
      </ol>
    </div>
  );
}
