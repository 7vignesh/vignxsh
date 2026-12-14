'use client';

import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useMemo, useState } from 'react';
import { advayaDirectCommits } from '@/data/openSource';
import { formatShortDate, getOpenPrsByRepo, getRepoShortName, groupPrsByRepo } from '@/lib/content';
import { ArrowUpRight } from '@/components/ui/icons';

const groups = groupPrsByRepo();
const openGroups = getOpenPrsByRepo();
const openTotal = openGroups.reduce((n, g) => n + g.pullRequests.length, 0);
const ALL = 'all';

/** Full merged-PR log with animated per-repo filtering. */
export function OssExplorer() {
  const [filter, setFilter] = useState<string>(ALL);

  const prs = useMemo(
    () =>
      groups
        .filter((g) => filter === ALL || g.repository === filter)
        .flatMap((g) => g.pullRequests)
        .sort((a, b) => (a.mergedAt === b.mergedAt ? b.number - a.number : a.mergedAt < b.mergedAt ? 1 : -1)),
    [filter],
  );

  const total = groups.reduce((n, g) => n + g.pullRequests.length, 0);
  const chips = [
    { value: ALL, label: 'all', count: total },
    ...groups.map((g) => ({ value: g.repository, label: g.displayName, count: g.pullRequests.length })),
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <section aria-labelledby="merged-title">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
            <h2 id="merged-title" className="font-mono text-sm text-muted">
              <span className="text-accent">##</span> merged
            </h2>
            <p className="font-mono text-xs text-subtle" aria-live="polite">
              showing {prs.length} of {total}
            </p>
          </div>

          <div role="group" aria-label="Filter by repository" className="mt-6 flex flex-wrap gap-2">
            {chips.map((chip) => {
              const active = filter === chip.value;
              return (
                <button
                  key={chip.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(chip.value)}
                  className={`relative rounded-full border px-4 py-2 font-mono text-xs transition-colors ${
                    active ? 'border-accent text-fg' : 'border-line text-muted hover:border-line-strong hover:text-fg'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="oss-chip"
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full bg-accent-soft"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  {chip.label} <span className="text-subtle">{chip.count}</span>
                </button>
              );
            })}
          </div>

          <motion.ul layout className="mt-8 divide-y divide-line border-y border-line">
            <AnimatePresence mode="popLayout" initial={false}>
              {prs.map((pr) => (
                <motion.li
                  key={pr.url}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  data-testid="oss-pr"
                  data-repo={pr.repository}
                >
                  <a
                    href={pr.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="open ↗"
                    className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 gap-y-1 px-2 py-4 font-mono text-sm transition-colors hover:bg-accent-soft md:grid-cols-[5rem_9rem_1fr_7rem_auto]"
                  >
                    <span className="text-accent">#{pr.number}</span>
                    <span className="truncate text-subtle">{getRepoShortName(pr.repository)}</span>
                    <span className="col-span-3 font-sans text-base text-fg md:col-span-1">{pr.title}</span>
                    <span className="hidden text-xs text-subtle md:block">{formatShortDate(pr.mergedAt)}</span>
                    <ArrowUpRight
                      size={14}
                      className="hidden text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg md:block"
                    />
                  </a>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </section>

        <div className="mt-24 grid gap-12 lg:grid-cols-2">
          <section aria-labelledby="review-title">
            <h2 id="review-title" className="border-b border-line pb-4 font-mono text-sm text-muted">
              <span className="text-accent">##</span> open {'\u00b7'} {openTotal} awaiting review
            </h2>
            {openGroups.length === 0 && <p className="mt-4 text-sm text-muted">No open pull requests right now.</p>}
            {openGroups.map((g) => (
              <div key={g.repository} className="mt-4">
                <h3 className="px-2 font-mono text-xs text-subtle">{g.displayName}</h3>
                <ul className="divide-y divide-line">
                  {g.pullRequests.map((pr) => (
                    <li key={pr.url}>
                      <a
                        href={pr.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-baseline gap-4 px-2 py-3 transition-colors hover:bg-accent-soft"
                      >
                        <span className="shrink-0 rounded-full bg-ok/15 px-2 py-0.5 font-mono text-xs text-ok">open</span>
                        <span className="flex-1">{pr.title}</span>
                        <span className="font-mono text-xs text-subtle">#{pr.number}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section aria-labelledby="commits-title">
            <h2 id="commits-title" className="border-b border-line pb-4 font-mono text-sm text-muted">
              <span className="text-accent">##</span> direct to main · ritik0506/ADVAYA
            </h2>
            <p className="mt-4 text-sm text-muted">
              Granted write access and shipped {advayaDirectCommits.length} commits straight to main.
            </p>
            <ul className="mt-2 divide-y divide-line">
              {advayaDirectCommits.map((c) => (
                <li key={c.sha}>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-baseline gap-4 px-2 py-3 font-mono text-sm transition-colors hover:bg-accent-soft"
                  >
                    <span className="text-accent">{c.sha}</span>
                    <span className="flex-1 font-sans text-fg">{c.title}</span>
                    <span className="text-xs text-subtle">{formatShortDate(c.committedAt)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </MotionConfig>
  );
}
