import type { Metadata } from 'next';
import { education, experiences } from '@/data/portfolio';
import { PageHeader } from '@/components/layout/PageHeader';
import { Timeline, type TimelineEntry } from '@/components/experience/Timeline';

export const metadata: Metadata = {
  title: 'Experience',
  description:
    'Work history and education of Vignesh Gopikrishnan, full-stack engineer working on AI infrastructure and developer tools.',
  alternates: { canonical: '/experience' },
};

const entries: TimelineEntry[] = [
  ...experiences.map((e) => ({
    id: `work-${e.id}`,
    kind: 'work' as const,
    title: e.role,
    org: e.company,
    period: e.duration,
    summary: e.description,
    highlights: e.highlights,
    tags: e.techStack,
    links: e.links,
  })),
  ...education.map((e) => ({
    id: `edu-${e.id}`,
    kind: 'education' as const,
    title: e.degree,
    org: e.institution,
    period: e.duration,
    summary: e.grade,
  })),
];

export default function ExperiencePage() {
  return (
    <>
      <PageHeader command="cat experience.log" title="experience">
        Where I&apos;ve worked, what I shipped there, and where I studied.
      </PageHeader>
      <Timeline entries={entries} />
    </>
  );
}
