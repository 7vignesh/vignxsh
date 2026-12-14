import {
  formatShortDate,
  getContributionRepos,
  getOssStats,
  getRecentPrs,
  getRepoShortName,
} from '@/lib/content';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { CountUp } from '@/components/motion/CountUp';
import { Marquee } from '@/components/motion/Marquee';
import { Reveal } from '@/components/motion/Reveal';
import { TerminalWindow } from '@/components/ui/TerminalWindow';

export function OpenSource() {
  const stats = getOssStats();
  const recent = getRecentPrs(6);
  // Repositories with merged work; open-only PRs are listed in full on /open-source.
  const repos = getContributionRepos().filter((r) => r.merged > 0);

  return (
    <section
      id="open-source"
      aria-labelledby="open-source-title"
      className="py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <SectionHeader
          index="03"
          kicker="open source"
          title="open source"
          id="open-source-title"
          href="/open-source"
          linkLabel="full log"
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-5">
            <p className="text-[clamp(4.5rem,11vw,9.5rem)] font-semibold leading-[0.8] tracking-[-0.07em] text-accent">
              <CountUp value={stats.merged} />
            </p>
            <p className="mt-4 font-mono text-sm text-fg">merged pull requests</p>
            <p className="mt-4 max-w-md leading-relaxed text-muted">
              Merged into {stats.repos} repositories I don&apos;t own: fixes, features, refactors and test
              coverage.
              {stats.open > 0 && ` ${stats.open} more ${stats.open === 1 ? 'is' : 'are'} open.`}
            </p>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.1}>
            <TerminalWindow title="git log --merged --oneline -6" bodyClassName="px-2 py-3 md:px-3">
              <Reveal stagger={0.07} start="top 80%" y={10}>
                <ul>
                  {recent.map((pr) => (
                    <li key={pr.url} data-reveal-item>
                      <a
                        href={pr.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="open ↗"
                        className="group grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg px-3 py-2.5 transition-colors hover:bg-accent-soft md:grid-cols-[4.5rem_7rem_1fr_auto]"
                      >
                        <span className="text-accent">#{pr.number}</span>
                        <span className="truncate text-subtle md:order-none">{getRepoShortName(pr.repository)}</span>
                        <span className="col-span-2 text-muted transition-colors group-hover:text-fg md:col-span-1 md:truncate">
                          {pr.title}
                        </span>
                        <span className="hidden text-xs text-subtle md:block">{formatShortDate(pr.mergedAt)}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </TerminalWindow>
          </Reveal>
        </div>
      </div>

      <Marquee label="Repositories contributed to" className="mt-16 border-y border-line py-5" duration={32}>
        {repos.map((r) => ({
          name: r.displayName,
          meta: [r.merged > 0 && `${r.merged} merged`, r.open > 0 && `${r.open} open`].filter(Boolean).join(' · '),
        })).map((r) => (
          <span key={r.name} className="mx-6 inline-flex items-baseline gap-3 whitespace-nowrap motion-reduce:whitespace-normal md:mx-8">
            <span className="text-xl font-semibold tracking-tight md:text-3xl">{r.name}</span>
            <span className="font-mono text-xs text-subtle">{r.meta}</span>
            <span aria-hidden="true" className="ml-6 text-accent motion-reduce:hidden md:ml-8">
              ✦
            </span>
          </span>
        ))}
      </Marquee>
    </section>
  );
}
