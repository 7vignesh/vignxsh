'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { personalInfo } from '@/data/portfolio';
import { formatShortDate, getLatestMerge, getOssStats, getRepoDisplayName } from '@/lib/content';
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { useFinePointer, useReducedMotion } from '@/hooks/useMediaQuery';
import { Magnetic } from '@/components/motion/Magnetic';
import { ArrowRight, ArrowUpRight } from '@/components/ui/icons';
import { siteConfig } from '@/lib/site';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/_#$';
const latestPr = getLatestMerge();
const oss = getOssStats();

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const fine = useFinePointer();

  useGSAP(
    () => {
      if (reduced || prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      tl.to('[data-hero-name]', {
        duration: 1.8,
        scrambleText: {
          text: personalInfo.name.toLowerCase(),
          chars: SCRAMBLE_CHARS,
          revealDelay: 0.35,
          speed: 0.45,
        },
      });

      const typed = SplitText.create('[data-hero-typed]', { type: 'chars', aria: 'none' });
      gsap.set('[data-hero-typed]', { autoAlpha: 1 });
      tl.from(typed.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.025, ease: 'none' }, 0.6);
      tl.fromTo(
        '[data-hero-fade]',
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, stagger: 0.1, duration: 1.1 },
        1.1,
      );

      // Name drifts up and fades as you scroll past the hero.
      gsap.to('[data-hero-name]', {
        yPercent: -18,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  // Spotlight follows the pointer via CSS variables (no React re-renders).
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!fine || reduced || !root.current) return;
    const r = root.current.getBoundingClientRect();
    root.current.style.setProperty('--mx', `${e.clientX - r.left}px`);
    root.current.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <section
      ref={root}
      id="home"
      aria-labelledby="hero-title"
      onPointerMove={onPointerMove}
      className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden px-5 pb-10 pt-28 md:px-10"
    >
      {/* Background: grid, drifting glows, pointer spotlight */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid absolute inset-0 opacity-60" />
        <div className="absolute -left-[10%] top-[5%] h-[55vmax] w-[55vmax] animate-drift rounded-full bg-[radial-gradient(circle,var(--glow-a),transparent_65%)] blur-2xl" />
        <div className="absolute -right-[15%] bottom-[-10%] h-[50vmax] w-[50vmax] animate-drift rounded-full bg-[radial-gradient(circle,var(--glow-b),transparent_65%)] blur-2xl [animation-delay:-9s]" />
        <div className="absolute inset-0 bg-[radial-gradient(420px_circle_at_var(--mx,50%)_var(--my,40%),var(--accent-soft),transparent_70%)]" />
      </div>

      <div className="mx-auto w-full max-w-7xl">
        {/* now.log (desktop only): what I am working on right now, built from the same data as the rest of the page */}
        <div
          data-hero-fade
          data-reveal=""
          className="absolute right-10 top-28 hidden w-[360px] rounded-2xl border border-line bg-elev/80 p-4 font-mono text-xs backdrop-blur xl:block"
        >
          <p className="mb-3 text-subtle">~/now.log</p>
          <ul className="space-y-2 text-muted">
            <li>
              <span className="text-accent">▸</span> maintaining{' '}
              <Link href="/projects/fossel" className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-accent">
                Fossel
              </Link>
              <span className="block pl-3 text-subtle">persistent memory and lifecycle integrations for AI coding agents</span>
            </li>
            {latestPr && (
              <li>
                <span className="text-accent">▸</span> latest external merge
                <span className="block pl-3">
                  <a
                    href={latestPr.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-accent"
                  >
                    {getRepoDisplayName(latestPr.repository)} #{latestPr.number}
                  </a>
                  <span className="text-subtle"> · {formatShortDate(latestPr.mergedAt)}</span>
                </span>
              </li>
            )}
            <li>
              <span className="text-accent">▸</span> <span className="text-fg">{oss.merged}</span> merged PRs across{' '}
              <span className="text-fg">{oss.repos}</span> external repos
              {oss.open > 0 && (
                <span className="block pl-3 text-subtle">{oss.open} more open</span>
              )}
            </li>
            <li>
              <span className="text-accent">▸</span> {personalInfo.availability.toLowerCase()}
            </li>
          </ul>
        </div>

        <p data-hero-fade data-reveal="" className="mb-4 font-mono text-xs text-subtle md:text-sm">
          <span className="text-accent">$</span> whoami
        </p>

        <h1 id="hero-title" className="relative">
          <span className="sr-only">
            {siteConfig.name}, {personalInfo.role}, {personalInfo.specialization}
          </span>
          <span
            aria-hidden="true"
            data-hero-name
            className="block -ml-[0.04em] pb-[0.12em] text-[clamp(3.5rem,14vw,12rem)] font-semibold leading-[0.9] tracking-[-0.065em]"
          >
            {personalInfo.name.toLowerCase()}
          </span>
        </h1>

        <p
          data-hero-typed
          aria-hidden="true"
          data-reveal=""
          className="mt-4 font-mono text-sm text-fg md:text-lg"
        >
          <span className="text-accent">&gt;</span> {personalInfo.role.toLowerCase()} ·{' '}
          {personalInfo.specialization.toLowerCase()}
          <span aria-hidden="true" className="ml-1 animate-blink text-accent">
            ▍
          </span>
        </p>

        <div className="mt-8 grid gap-8 md:grid-cols-12 md:items-end">
          <div data-hero-fade data-reveal="" className="md:col-span-6">
            <p className="max-w-xl text-base leading-relaxed text-muted md:text-lg">{personalInfo.tagline}</p>
            <p className="mt-5 flex items-center gap-2.5 font-mono text-xs text-muted md:text-sm">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
              </span>
              <span>
                {personalInfo.availability}
                {personalInfo.location && <span className="text-subtle"> · {personalInfo.location}</span>}
              </span>
            </p>
          </div>

          <div data-hero-fade data-reveal="" className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end">
            <Magnetic>
              <Link
                href="/projects"
                data-cursor="open"
                className="group inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 font-mono text-sm text-accent-fg transition-transform"
              >
                view projects
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Magnetic>
            <Magnetic>
              <Link
                href="/open-source"
                data-cursor="open"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 font-mono text-sm transition-colors hover:border-fg"
              >
                open source
              </Link>
            </Magnetic>
            {personalInfo.resumeUrl && (
              <Magnetic>
                <a
                  href={personalInfo.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 font-mono text-sm transition-colors hover:border-fg"
                >
                  resume <ArrowUpRight size={14} />
                </a>
              </Magnetic>
            )}
          </div>
        </div>

        <div
          data-hero-fade
          data-reveal=""
          className="mt-16 flex items-center justify-between border-t border-line pt-5 font-mono text-xs text-subtle"
        >
          <span className="inline-flex items-center gap-3">
            <span aria-hidden="true" className="relative block h-8 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-hint_1.6s_ease-in-out_infinite] bg-accent" />
            </span>
            scroll
          </span>
          <span className="hidden sm:inline">press ⌘K / Ctrl K to navigate</span>
        </div>
      </div>
    </section>
  );
}
