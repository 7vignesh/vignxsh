import { skillGroups } from '@/data/portfolio';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { Reveal } from '@/components/motion/Reveal';
import { SkillPlaygroundLazy } from './SkillPlaygroundLazy';

export function Skills() {
  // A curated handful for the playground, not the whole list.
  const playground = ['TypeScript', 'Node.js', 'ReactJS', 'PostgreSQL', 'MCP', 'Docker', 'Redis', 'AWS', 'Python', 'Git'];

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28"
    >
      <SectionHeader index="06" kicker="tools of the trade" title="stack" id="skills-title" />

      <Reveal stagger={0.07}>
        <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group, i) => (
            <li key={group.label} data-reveal-item className="flex flex-col gap-4 bg-bg p-6 md:p-7">
              <h3 className="flex items-center justify-between font-mono text-xs text-muted">
                <span>
                  <span className="text-accent">{String(i + 1).padStart(2, '0')}</span> {group.label}
                </span>
                <span className="text-subtle">{group.items.length}</span>
              </h3>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((name) => (
                  <li
                    key={name}
                    className="rounded-full border border-line px-3 py-1.5 text-sm text-fg transition-colors hover:border-accent hover:text-accent"
                  >
                    {name}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Reveal>

      <SkillPlaygroundLazy items={playground} />
    </section>
  );
}
