'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import { siteRoutes } from '@/lib/site';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { openCommandPalette } from '@/components/command/events';
import { Magnetic } from '@/components/motion/Magnetic';

const noop = () => () => {};
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** `~/vignesh/projects/stackforge` style breadcrumb for the current route. */
export function toPromptSegments(pathname: string): string[] {
  return pathname.split('/').filter(Boolean).map(decodeURIComponent);
}

export function SiteNav() {
  const pathname = usePathname() ?? '/';
  const segments = toPromptSegments(pathname);
  const mac = useSyncExternalStore(noop, isMac, () => true);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line/60 bg-bg/70 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-10"
      >
        <Link
          href="/"
          className="min-w-0 truncate font-mono text-sm text-muted transition-colors hover:text-fg"
          data-cursor="home"
        >
          <span className="sr-only">Home. Current path: </span>
          <span className="text-accent">~</span>/vignesh
          {segments.map((s, i) => (
            <span key={`${s}-${i}`} className={i === segments.length - 1 ? 'text-fg' : ''}>
              /{s}
            </span>
          ))}
          <span aria-hidden="true" className="ml-0.5 animate-blink text-accent">
            ▍
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <ul className="hidden items-center gap-1 md:flex">
            {siteRoutes.map((route) => {
              const active = pathname === route.href || pathname.startsWith(`${route.href}/`);
              return (
                <li key={route.href}>
                  <Magnetic strength={0.25}>
                    <Link
                      href={route.href}
                      aria-current={active ? 'page' : undefined}
                      className={`relative block rounded-full px-3 py-1.5 font-mono text-[13px] transition-colors ${
                        active ? 'text-fg' : 'text-muted hover:text-fg'
                      }`}
                    >
                      {active && (
                        <span aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-accent-soft" />
                      )}
                      {route.label}
                    </Link>
                  </Magnetic>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={openCommandPalette}
            aria-keyshortcuts={mac ? 'Meta+K' : 'Control+K'}
            aria-label="Open command menu"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-3 font-mono text-xs text-muted transition-colors hover:border-line-strong hover:text-fg"
          >
            <span className="md:hidden">menu</span>
            <kbd className="hidden font-mono md:inline">{mac ? '⌘' : 'Ctrl'} K</kbd>
          </button>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
