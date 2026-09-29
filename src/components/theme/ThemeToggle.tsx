'use client';

import { useId } from 'react';
import { useMounted } from '@/hooks/useMediaQuery';
import { useThemeToggle } from './useThemeToggle';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const mounted = useMounted();
  const maskId = useId();
  const { theme, next, toggle } = useThemeToggle();

  return (
    <button
      type="button"
      onClick={(e) => {
        // Keyboard activation reports 0,0 — use the button centre instead.
        const r = e.currentTarget.getBoundingClientRect();
        const fromPointer = e.detail > 0;
        toggle({
          x: fromPointer ? e.clientX : r.left + r.width / 2,
          y: fromPointer ? e.clientY : r.top + r.height / 2,
        });
      }}
      aria-label={mounted ? `Switch to ${next} theme` : 'Toggle theme'}
      data-cursor="theme"
      className={`group relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-fg ${className}`}
    >
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="overflow-visible">
        {/* Sun rays fade out in dark mode; the mask carves a crescent. */}
        <mask id={maskId}>
          <rect x="-4" y="-4" width="32" height="32" fill="white" />
          <circle
            cx={mounted && theme === 'dark' ? 16 : 30}
            cy={mounted && theme === 'dark' ? 8 : 0}
            r="6"
            fill="black"
            className="transition-all duration-500"
          />
        </mask>
        <circle
          cx="12"
          cy="12"
          r={mounted && theme === 'dark' ? 8 : 5}
          fill="currentColor"
          mask={`url(#${maskId})`}
          className="transition-all duration-500"
        />
        <g
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className={`origin-center transition-all duration-500 ${
            mounted && theme === 'dark' ? 'scale-50 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line key={deg} x1="12" y1="1.5" x2="12" y2="3.5" transform={`rotate(${deg} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  );
}
