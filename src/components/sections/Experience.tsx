import { experiences } from '@/data/portfolio';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { Reveal } from '@/components/motion/Reveal';
import { TerminalWindow } from '@/components/ui/TerminalWindow';

/** Home preview: all roles as compact rows + the latest role as a diff-style log. */
export function Experience() {
  const [latest] = experiences;

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28"
    >
      <SectionHeader
        index="02"
        kicker="experience"
        title="experience"
        id="experience-title"
        href="/experience"
        linkLabel="full timeline"
      />

      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal stagger={0.1} className="min-w-0 lg:col-span-5">
          <ol className="divide-y divide-line border-y border-line">
            {experiences.map((exp, i) => (
              <li key={exp.id} data-reveal-item className="flex flex-col gap-2 py-6 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                <div className="min-w-0">
                  <p className="flex items-start gap-2 text-xl font-medium tracking-tight">
                    {i === 0 && !exp.endDate && (
                      <span className="relative mt-[0.55em] flex h-2 w-2 shrink-0" aria-hidden="true">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60 motion-reduce:animate-none" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
                      </span>
                    )}
                    {exp.role}
                  </p>
                  <p className="mt-1 text-muted">{exp.company}</p>
                </div>
                <p className="shrink-0 font-mono text-xs text-subtle">{exp.duration}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="min-w-0 lg:col-span-7" delay={0.15}>
          <TerminalWindow title={`git show HEAD --stat  # ${latest.role.toLowerCase()}`}>
            <p className="text-subtle">
              <span className="text-accent">commit</span> {latest.startDate} → {latest.endDate ?? 'present'}
            </p>
            <p className="mt-3 text-base text-fg md:text-lg">{latest.description}</p>
            <ul className="mt-5 space-y-2.5">
              {latest.highlights.slice(0, 4).map((h) => (
                <li key={h} className="flex gap-3 leading-relaxed text-muted">
                  <span aria-hidden="true" className="text-ok">
                    +
                  </span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            {latest.techStack && (
              <p className="mt-6 border-t border-line pt-4 text-xs text-subtle">
                {latest.techStack.join(' · ')}
              </p>
            )}
          </TerminalWindow>
        </Reveal>
      </div>
    </section>
  );
}
