import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getAdjacentProjects,
  getAllProjectSlugs,
  getDomainLabel,
  getProjectBySlug,
  getProjectSummary,
  splitTitle,
} from '@/lib/content';
import { ProjectVisual } from '@/components/projects/ProjectVisual';
import { ArchitectureDiagram } from '@/components/projects/ArchitectureDiagram';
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
  const description = getProjectSummary(project);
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
                {getDomainLabel(project.liveUrl)}
                {project.liveIsDemo && <span>(demo)</span>}
                <ArrowUpRight size={14} />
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

      {project.overview && (
        <section aria-labelledby="overview-title" className="mt-20 grid gap-8 lg:grid-cols-12">
          <h2 id="overview-title" className="font-mono text-sm text-muted lg:col-span-4">
            <span className="text-accent">##</span> overview
          </h2>
          <div className="space-y-5 text-lg leading-relaxed lg:col-span-8">
            <p>{project.overview}</p>
            {project.problem && (
              <div>
                <h3 className="font-mono text-xs text-subtle">
                  <span className="text-accent">#</span> problem
                </h3>
                <p className="mt-2 text-muted">{project.problem}</p>
              </div>
            )}
          </div>
        </section>
      )}

      <div className="mt-20 grid gap-14 lg:grid-cols-12">
        <section aria-labelledby="highlights-title" className="lg:col-span-8">
          <h2 id="highlights-title" className="font-mono text-sm text-muted">
            <span className="text-accent">##</span> {project.overview ? 'implementation highlights' : 'what I built'}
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

          {project.links && project.links.length > 0 && (
            <>
              <h2 id="links-title" className="mt-10 font-mono text-sm text-muted">
                <span className="text-accent">##</span> links
              </h2>
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {project.links.map((l) => (
                  <li key={l.url}>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="open ↗"
                      className="group flex items-center justify-between gap-3 py-3 text-sm text-muted transition-colors hover:text-fg"
                    >
                      {l.label}
                      <ArrowUpRight size={14} className="shrink-0 text-subtle group-hover:text-accent" />
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </div>

      {project.architecture && (
        <section aria-labelledby="architecture-title" className="mt-20">
          <h2 id="architecture-title" className="font-mono text-sm text-muted">
            <span className="text-accent">##</span> architecture
          </h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted">{project.architecture.summary}</p>
          {project.architecture.diagram && <ArchitectureDiagram diagram={project.architecture.diagram} />}
        </section>
      )}

      {project.decisions && project.decisions.length > 0 && (
        <section aria-labelledby="decisions-title" className="mt-20">
          <h2 id="decisions-title" className="font-mono text-sm text-muted">
            <span className="text-accent">##</span> key engineering decisions
          </h2>
          <ol className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
            {project.decisions.map((d, i, all) => (
              <li
                key={d.title}
                className={`bg-bg p-6 md:p-8 ${i === all.length - 1 && all.length % 2 === 1 ? 'md:col-span-2' : ''}`}
              >
                <p className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-3 text-xl font-semibold tracking-tight">{d.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{d.body}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {project.testing && (
        <section aria-labelledby="testing-title" className="mt-20">
          <h2 id="testing-title" className="font-mono text-sm text-muted">
            <span className="text-accent">##</span> testing and benchmarks
          </h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted">{project.testing.summary}</p>
          {project.testing.metrics && project.testing.metrics.length > 0 && (
            <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {project.testing.metrics.map((m, i, all) => (
                <div
                  key={m.label}
                  className={`flex flex-col-reverse justify-end gap-1 bg-bg p-6 ${fillLastRow(i, all.length)}`}
                >
                  <dt className="font-mono text-xs text-muted">{m.label}</dt>
                  <dd>
                    <span className="block text-3xl font-semibold tracking-tighter">{m.value}</span>
                    {m.note && <span className="mt-2 block text-sm text-subtle">{m.note}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {project.testing.caveat && (
            <p className="mt-6 max-w-3xl border-l-2 border-line-strong pl-4 text-sm leading-relaxed text-muted">
              <span className="font-mono text-xs text-subtle">read with care: </span>
              {project.testing.caveat}
            </p>
          )}
        </section>
      )}

      {project.status && (
        <section aria-labelledby="status-title" className="mt-20">
          <h2 id="status-title" className="font-mono text-sm text-muted">
            <span className="text-accent">##</span> current development status
          </h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted">{project.status.summary}</p>
          {(project.status.released?.length || project.status.unreleased?.length) && (
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              {project.status.released && project.status.released.length > 0 && (
                <StatusList title="released" tone="ok" items={project.status.released} />
              )}
              {project.status.unreleased && project.status.unreleased.length > 0 && (
                <StatusList title="merged to main, not yet released" tone="accent" items={project.status.unreleased} />
              )}
            </div>
          )}
        </section>
      )}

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

function StatusList({
  title,
  tone,
  items,
}: {
  title: string;
  tone: 'ok' | 'accent';
  items: { text: string; url?: string }[];
}) {
  return (
    <div>
      <h3 className="font-mono text-xs text-subtle">
        <span className={tone === 'ok' ? 'text-ok' : 'text-accent'}>●</span> {title}
      </h3>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item.text} className="py-3 text-sm leading-relaxed text-muted">
            {item.url ? (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-fg"
              >
                {item.text}
                <ArrowUpRight size={12} className="ml-1 inline text-subtle" />
              </a>
            ) : (
              item.text
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Lets the last cell of a 2-column (sm) / 3-column (lg) grid span the remaining columns, so
 * the gap-px grid never shows empty filler cells.
 */
function fillLastRow(index: number, count: number): string {
  if (index !== count - 1) return '';
  const sm = count % 2 === 1 ? 'sm:col-span-2' : '';
  const lg = count % 3 === 1 ? 'lg:col-span-3' : count % 3 === 2 ? 'lg:col-span-2' : 'lg:col-span-1';
  return `${sm} ${lg}`;
}
