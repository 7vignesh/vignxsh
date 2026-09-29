import { personalInfo } from '@/data/portfolio';
import { getAllProjects, getOssStats } from '@/lib/content';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { ScrubText } from '@/components/motion/ScrubText';
import { CountUp } from '@/components/motion/CountUp';
import { Reveal } from '@/components/motion/Reveal';

export function About() {
  const oss = getOssStats();
  const stats = [
    { value: oss.merged, label: 'merged pull requests' },
    { value: oss.external, label: 'merged into projects I don’t own' },
    { value: oss.repos, label: 'repositories contributed to' },
    { value: getAllProjects().length, label: 'projects built & shipped' },
  ];

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28"
    >
      <SectionHeader index="01" kicker="about" title="about" id="about-title" />

      <ScrubText
        text={personalInfo.bio}
        className="max-w-5xl text-[clamp(1.3rem,2.5vw,2.3rem)] font-medium leading-[1.18] tracking-[-0.025em]"
      />

      <Reveal stagger={0.08} className="mt-20">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} data-reveal-item className="flex flex-col-reverse gap-2 bg-bg p-6 md:p-8">
              <dt className="font-mono text-xs text-muted">{s.label}</dt>
              <dd className="text-4xl font-semibold tracking-tighter md:text-5xl">
                <CountUp value={s.value} />
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}
