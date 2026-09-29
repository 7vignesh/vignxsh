import { getAllProjects, getFeaturedProjects } from '@/lib/content';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { ProjectList } from '@/components/projects/ProjectList';

const PREVIEW_COUNT = 6;

export function Projects() {
  const featured = getFeaturedProjects(PREVIEW_COUNT);
  const total = getAllProjects().length;

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28"
    >
      <SectionHeader
        index="04"
        kicker="selected work"
        title="projects"
        id="projects-title"
        href="/projects"
        linkLabel={`all ${total} projects`}
      />
      <ProjectList projects={featured} />
    </section>
  );
}
