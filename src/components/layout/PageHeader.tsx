import type { ReactNode } from 'react';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { Reveal } from '@/components/motion/Reveal';

/** Top of a dedicated page: terminal command, giant h1, supporting copy. */
export function PageHeader({
  command,
  title,
  children,
}: {
  command: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="mx-auto max-w-7xl px-5 pb-10 pt-32 md:px-10 md:pt-36">
      <p className="font-mono text-xs text-subtle">
        <span className="text-accent">$</span> {command}
      </p>
      <SplitReveal
        as="h1"
        text={title}
        start="load"
        className="mt-4 text-[clamp(2.75rem,8vw,6.5rem)] font-semibold leading-[0.88] tracking-[-0.055em]"
      />
      {children && (
        <Reveal start="load" delay={0.35} className="mt-6 max-w-2xl text-base text-muted md:text-lg">
          {children}
        </Reveal>
      )}
    </header>
  );
}
