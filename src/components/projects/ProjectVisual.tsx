import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { Project } from '@/types';
import { getDomainLabel, splitTitle } from '@/lib/content';
import { ViewTransition } from '@/components/motion/ViewTransition';

/** Stable hue per project so every generated visual has its own colour. */
export function hueFromSlug(slug: string): number {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

/**
 * Project artwork: a real screenshot when one exists, otherwise a generated
 * terminal "session" built from the project's own data.
 * `morph` gives it a view-transition name so it morphs into the detail page.
 */
export function ProjectVisual({
  project,
  morph = false,
  priority = false,
  className = '',
  variant = 'card',
}: {
  project: Project;
  /** 'hero' is a wider, shorter crop for the detail page. */
  variant?: 'card' | 'hero';
  morph?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const aspect = variant === 'hero' ? 'aspect-[16/10] md:aspect-[21/9]' : 'aspect-[16/10]';
  const content = project.screenshot ? (
    <div className={`relative ${aspect} overflow-hidden rounded-2xl border border-line bg-elev ${className}`}>
      <Image
        src={project.screenshot}
        alt={`Screenshot of ${splitTitle(project.title).name}`}
        fill
        priority={priority}
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover object-top"
      />
    </div>
  ) : (
    <GeneratedVisual project={project} className={`${aspect} ${className}`} />
  );

  return morph ? (
    <ViewTransition name={`project-${project.slug}`} share="morph">
      {content}
    </ViewTransition>
  ) : (
    content
  );
}

function GeneratedVisual({ project, className }: { project: Project; className: string }) {
  const hue = hueFromSlug(project.slug);
  const stack = project.techStack.slice(0, 5);

  return (
    <div
      aria-hidden="true"
      data-testid="generated-visual"
      style={{ '--h': hue } as CSSProperties}
      className={`relative overflow-hidden rounded-2xl border border-line bg-elev ${className}`}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(110% 80% at 100% 0%, hsl(var(--h) 90% 60% / 0.28), transparent 60%), radial-gradient(90% 70% at 0% 100%, hsl(calc(var(--h) + 50) 90% 55% / 0.18), transparent 60%)',
        }}
      />
      <div className="relative flex h-full flex-col">
        <div className="flex items-center gap-2 border-b border-line/70 px-4 py-2.5">
          <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
          <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
          <span className="h-2 w-2 rounded-full bg-[#28c840]" />
          <span className="ml-2 truncate font-mono text-[11px] text-subtle">~/projects/{project.slug}</span>
        </div>
        <div className="flex-1 space-y-1.5 p-4 font-mono text-[11px] leading-relaxed text-muted md:p-5 md:text-xs">
          <p>
            <span className="text-accent">$</span> cat stack.json
          </p>
          <p className="text-fg">
            [
            {stack.map((t, i) => (
              <span key={t}>
                <span style={{ color: `hsl(${(hue + i * 28) % 360} 80% 62%)` }}>&quot;{t}&quot;</span>
                {i < stack.length - 1 ? ', ' : ''}
              </span>
            ))}
            {project.techStack.length > stack.length ? ', …' : ''}]
          </p>
          <p>
            <span className="text-accent">$</span> ./ship --{project.category}
          </p>
          <p className="text-ok">
            ✓ {project.liveUrl ? `live → ${getDomainLabel(project.liveUrl)}` : 'build passed'}
            <span className="ml-1 animate-blink text-accent">▍</span>
          </p>
        </div>
        <p className="pointer-events-none absolute -bottom-[0.18em] right-4 select-none whitespace-nowrap text-[clamp(2rem,5vw,4.5rem)] font-semibold leading-none tracking-[-0.06em] text-fg/10">
          {project.slug.split('-')[0]}
        </p>
      </div>
    </div>
  );
}
