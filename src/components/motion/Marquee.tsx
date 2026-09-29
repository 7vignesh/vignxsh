import type { CSSProperties, ReactNode } from 'react';

/**
 * Infinite CSS marquee. The second copy is `inert` + aria-hidden so
 * assistive tech and keyboard users only meet the content once.
 * With reduced motion it stops and wraps so every item stays visible.
 */
export function Marquee({
  children,
  reverse = false,
  duration = 40,
  className = '',
  label,
}: {
  children: ReactNode;
  reverse?: boolean;
  /** Seconds per loop. */
  duration?: number;
  className?: string;
  label?: string;
}) {
  const track = reverse ? 'animate-marquee-reverse' : 'animate-marquee';
  return (
    <div
      role={label ? 'region' : undefined}
      aria-label={label}
      className={`group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] motion-reduce:[mask-image:none] ${className}`}
      style={{ '--marquee-duration': `${duration}s` } as CSSProperties}
    >
      <div
        className={`flex w-max shrink-0 ${track} group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none`}
      >
        <div className="flex shrink-0 items-center motion-reduce:w-full motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-3">
          {children}
        </div>
        <div aria-hidden="true" inert className="flex shrink-0 items-center motion-reduce:hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
