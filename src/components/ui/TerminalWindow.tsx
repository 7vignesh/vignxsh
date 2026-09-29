import type { ReactNode } from 'react';

/** Faux terminal window chrome used across sections. */
export function TerminalWindow({
  title,
  children,
  className = '',
  bodyClassName = '',
}: {
  title: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-line bg-elev shadow-[0_30px_80px_-40px_rgb(0_0_0/0.5)] ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="truncate font-mono text-xs text-subtle">{title}</span>
      </div>
      <div className={`p-5 font-mono text-sm ${bodyClassName}`}>{children}</div>
    </div>
  );
}
