import { personalInfo } from '@/data/portfolio';
import { getOssStats } from '@/lib/content';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { ScrubText } from '@/components/motion/ScrubText';
import { CountUp } from '@/components/motion/CountUp';
import { Reveal } from '@/components/motion/Reveal';

export function About() {
  const oss = getOssStats();
  const stats = [
    { value: oss.merged, label: 'merged pull requests to external projects' },
    { value: oss.repos, label: 'external repositories contributed to' },
    { value: oss.maintained, label: 'open-source projects I maintain' },
    { value: oss.projects, label: 'projects built' },
  ];
  const [lead, ...rest] = personalInfo.bio;

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28"
    >
      <SectionHeader index="01" kicker="about" title="about" id="about-title" />

      <ScrubText
        text={lead}
        className="max-w-5xl text-[clamp(1.3rem,2.5vw,2.3rem)] font-medium leading-[1.18] tracking-[-0.025em]"
      />
      <div className="mt-8 grid max-w-5xl gap-5 text-base leading-relaxed text-muted md:text-lg">
        {rest.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <Reveal stagger={0.08} className="mt-20">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} data-reveal-item className="flex flex-col-reverse justify-between gap-2 bg-bg p-6 md:p-8">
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
