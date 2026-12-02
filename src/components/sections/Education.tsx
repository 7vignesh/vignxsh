import { education } from '@/data/portfolio';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { Reveal } from '@/components/motion/Reveal';
import { TerminalWindow } from '@/components/ui/TerminalWindow';

export function Education() {
  return (
    <section
      id="education"
      aria-labelledby="education-title"
      className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-32"
    >
      <SectionHeader
        index="07"
        kicker="education"
        title="education"
        id="education-title"
        href="/experience#education"
        linkLabel="on the timeline"
      />
      <Reveal>
        <TerminalWindow title="cat education.txt" bodyClassName="p-0">
          <ul className="divide-y divide-line">
            {education.map((edu) => (
              <li key={edu.id} className="grid gap-2 p-6 md:grid-cols-[1fr_auto] md:items-baseline md:gap-8 md:p-8">
                <div>
                  <h3 className="font-sans text-xl font-semibold tracking-tight md:text-2xl">{edu.degree}</h3>
                  <p className="mt-1 font-sans text-muted">{edu.institution}</p>
                </div>
                <p className="text-xs text-subtle md:text-right">
                  {edu.duration}
                  <span className="mt-1 block text-accent">{edu.grade}</span>
                </p>
              </li>
            ))}
          </ul>
        </TerminalWindow>
      </Reveal>
    </section>
  );
}
