'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { useFinePointer, useReducedMotion } from '@/hooks/useMediaQuery';

const INTERACTIVE = 'a, button, [role="button"], [data-cursor], summary, label, [cmdk-item]';

/**
 * Dot + trailing ring cursor. Grows over interactive elements and shows the
 * element's `data-cursor` label (e.g. "view", "open ↗").
 * Only for fine pointers with motion allowed; hides while using the keyboard.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  if (!fine || reduced) return null;
  return <CursorInner />;
}

type Mode = 'hidden' | 'idle' | 'hover';

function CursorInner() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('hidden');
  const [label, setLabel] = useState('');
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('has-cursor');
    if (!dot.current || !ring.current) return;

    gsap.set([dot.current, ring.current], { xPercent: -50, yPercent: -50 });
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08, ease: 'power3' });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08, ease: 'power3' });
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' });
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const target = (e.target as Element | null)?.closest<HTMLElement>(INTERACTIVE);
      setMode(target ? 'hover' : 'idle');
      setLabel(target?.dataset.cursor ?? '');
    };
    const onLeave = (e: PointerEvent) => {
      if (!e.relatedTarget) setMode('hidden');
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') setMode('hidden');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerout', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKey);
    return () => {
      root.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerout', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const hidden = mode === 'hidden';
  const hovering = mode === 'hover';
  const withLabel = hovering && label.length > 0;

  return (
    <div aria-hidden="true" data-testid="custom-cursor" className="pointer-events-none fixed left-0 top-0 z-[95] mix-blend-difference">
      <div
        ref={ring}
        className={`absolute left-0 top-0 flex items-center justify-center rounded-full border border-white font-mono text-[11px] font-medium text-black transition-[width,height,background-color,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          hidden ? 'opacity-0' : 'opacity-100'
        } ${
          withLabel
            ? 'h-16 w-16 bg-white'
            : hovering
              ? 'h-12 w-12 bg-white/100'
              : 'h-9 w-9 bg-transparent'
        } ${pressed ? 'scale-90' : ''}`}
      >
        {withLabel && <span className="whitespace-nowrap">{label}</span>}
      </div>
      <div
        ref={dot}
        className={`absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-white transition-opacity duration-200 ${
          hidden || hovering ? 'opacity-0' : 'opacity-100'
        }`}
      />
    </div>
  );
}
