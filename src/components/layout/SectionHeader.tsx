import Link from 'next/link';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { ArrowRight } from '@/components/ui/icons';

/** Home-page section heading: `02 // kicker`, big title, optional "view all" link. */
export function SectionHeader({
  index,
  kicker,
  title,
  id,
  href,
  linkLabel = 'view all',
}: {
  index: string;
  kicker: string;
  title: string;
  /** id for the <h2>, for aria-labelledby on the section. */
  id: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-line pb-5">
      <div>
        <p className="font-mono text-xs text-subtle">
          <span className="text-accent">{index}</span> {'//'} {kicker}
        </p>
        <SplitReveal
          as="h2"
          id={id}
          text={title}
          className="mt-3 text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[0.9] tracking-[-0.05em]"
        />
      </div>
      {href && (
        <Link
          href={href}
          data-cursor="open"
          className="group inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 font-mono text-sm text-muted transition-colors hover:border-accent hover:text-fg"
        >
          {linkLabel}
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
