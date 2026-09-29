import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getAdjacentProjects,
  getAllProjectSlugs,
  getDomainLabel,
  getProjectBySlug,
  splitTitle,
} from '@/lib/content';
import { ProjectVisual } from '@/components/projects/ProjectVisual';
import { Reveal } from '@/components/motion/Reveal';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { Magnetic } from '@/components/motion/Magnetic';
import { ArrowLeft, ArrowRight, ArrowUpRight, GitHubIcon } from '@/components/ui/icons';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};
  const { name, subtitle } = splitTitle(project.title);
  const description = project.description[0];
  return {
    title: subtitle ? `${name} — ${subtitle}` : name,
    description,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { title: name, description, type: 'article' },
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const { name, subtitle } = splitTitle(project.title);
  const { prev, next } = getAdjacentProjects(slug);

  return (
    <article className="mx-auto max-w-7xl px-5 pt-32 md:px-10 md:pt-40">
      <Link
        href="/projects"
        className="group inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors hover:text-fg"
      >
        <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" /> cd ../projects
      </Link>

      <header className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="font-mono text-xs text-subtle">
            <span className="text-accent">{project.category}</span> {'//'} project
          </p>
          <SplitReveal
            as="h1"
            text={name}
            start="load"
            className="mt-3 text-[clamp(2.75rem,7vw,6rem)] font-semibold leading-[0.88] tracking-[-0.055em]"
          />
          {subtitle && <p className="mt-5 text-xl text-muted md:text-2xl">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
          {project.liveUrl && (
            <Magnetic>
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open ↗"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 font-mono text-sm text-accent-fg"
              >
                {getDomainLabel(project.liveUrl)} <ArrowUpRight size={14} />
              </a>
            </Magnetic>
          )}
          {project.githubUrl && (
            <Magnetic>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open ↗"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 font-mono text-sm transition-colors hover:border-fg"
              >
                <GitHubIcon size={14} /> source
              </a>
            </Magnetic>
          )}
        </div>
      </header>

      <div className="mt-14">
        <ProjectVisual project={project} variant="hero" morph priority />
      </div>

      <div className="mt-20 grid gap-14 lg:grid-cols-12">
        <section aria-labelledby="highlights-title" className="lg:col-span-8">
          <h2 id="highlights-title" className="font-mono text-sm text-muted">
            <span className="text-accent">##</span> what I built
          </h2>
          <Reveal stagger={0.1}>
            <ol className="mt-6 divide-y divide-line border-y border-line">
              {project.description.map((point, i) => (
                <li key={i} data-reveal-item className="grid grid-cols-[3rem_1fr] gap-4 py-6">
                  <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, '0')}</span>
                  <p className="text-lg leading-relaxed">{point}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>

        <aside aria-labelledby="stack-title" className="lg:col-span-4">
          <h2 id="stack-title" className="font-mono text-sm text-muted">
            <span className="text-accent">##</span> stack
          </h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {project.techStack.map((t) => (
              <li key={t} className="rounded-full border border-line px-3 py-1.5 font-mono text-xs text-muted">
                {t}
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {prev && next && (
        <nav aria-label="More projects" className="mt-28 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
          {[
            { p: prev, label: 'previous', Icon: ArrowLeft, align: '' },
            { p: next, label: 'next', Icon: ArrowRight, align: 'md:text-right' },
          ].map(({ p, label, Icon, align }) => (
            <Link
              key={label}
              href={`/projects/${p.slug}`}
              data-cursor="view"
              className={`group bg-bg p-8 transition-colors hover:bg-elev md:p-10 ${align}`}
            >
              <span className="inline-flex items-center gap-2 font-mono text-xs text-subtle">
                {label === 'previous' && <Icon size={12} />}
                {label}
                {label === 'next' && <Icon size={12} />}
              </span>
              <span className="mt-3 block text-3xl font-semibold tracking-tight transition-colors group-hover:text-accent md:text-4xl">
                {splitTitle(p.title).name}
              </span>
            </Link>
          ))}
        </nav>
      )}
    </article>
  );
}
