import type { Metadata } from 'next';
import Link from 'next/link';
import { siteRoutes } from '@/lib/site';
import { TerminalWindow } from '@/components/ui/TerminalWindow';
import { MissingPath } from '@/components/layout/MissingPath';

export const metadata: Metadata = {
  title: 'Not found',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[80svh] max-w-3xl flex-col justify-center px-5 pt-28 md:px-10">
      <p className="font-mono text-xs text-subtle">exit code 404</p>
      <h1 className="mt-3 text-[clamp(3.5rem,12vw,7.5rem)] font-semibold leading-[0.85] tracking-[-0.06em]">404</h1>
      <TerminalWindow title="zsh" className="mt-10">
        <p>
          <span className="text-accent">$</span> cd <MissingPath />
        </p>
        <p className="mt-1 text-muted">
          zsh: no such file or directory: <MissingPath />
        </p>
        <p className="mt-4 text-subtle"># try one of these instead</p>
        <ul className="mt-2 space-y-1">
          <li>
            <Link href="/" className="text-fg underline decoration-line-strong underline-offset-4 hover:text-accent">
              cd ~
            </Link>
          </li>
          {siteRoutes.map((r) => (
            <li key={r.href}>
              <Link
                href={r.href}
                className="text-fg underline decoration-line-strong underline-offset-4 hover:text-accent"
              >
                cd {r.href}
              </Link>
            </li>
          ))}
        </ul>
      </TerminalWindow>
    </section>
  );
}
