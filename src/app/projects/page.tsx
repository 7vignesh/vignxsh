import type { Metadata } from 'next';
import { getAllProjects } from '@/lib/content';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProjectGrid } from '@/components/projects/ProjectGrid';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'AI agent systems, MCP tooling and full-stack products built by Vignesh Gopikrishnan: StackForge, Fossel, Skannr, PgPulse and more.',
  alternates: { canonical: '/projects' },
};

export default function ProjectsPage() {
  const projects = getAllProjects();
  return (
    <>
      <PageHeader command="ls -la ~/projects" title="projects">
        {projects.length} things I&apos;ve designed, built and shipped — from multi-agent orchestration to
        Postgres analytics. Pick one for the full write-up.
      </PageHeader>
      <ProjectGrid projects={projects} />
    </>
  );
}
