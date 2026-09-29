'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { OPEN_PALETTE_EVENT } from '@/components/command/events';

// Non-critical, interaction-only UI. Neither is SSR'd, and neither is even
// downloaded until the browser is idle or the visitor first interacts, so
// they add nothing to the initial load / main-thread work.
const CommandPalette = dynamic(
  () => import('@/components/command/CommandPalette').then((m) => m.CommandPalette),
  { ssr: false },
);
const Cursor = dynamic(() => import('@/components/cursor/Cursor').then((m) => m.Cursor), {
  ssr: false,
});

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

export function ClientChrome() {
  const [ready, setReady] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);
  const [openOnMount, setOpenOnMount] = useState(false);
  const onPaletteMount = useCallback(() => setPaletteMounted(true), []);

  // Start loading once the browser is idle or the visitor moves the mouse.
  useEffect(() => {
    if (ready) return;
    const w = window as IdleWindow;
    const activate = () => setReady(true);
    const idle = w.requestIdleCallback
      ? w.requestIdleCallback(activate, { timeout: 4000 })
      : window.setTimeout(activate, 2500);
    window.addEventListener('pointermove', activate, { once: true, passive: true });
    return () => {
      if (w.cancelIdleCallback) w.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      window.removeEventListener('pointermove', activate);
    };
  }, [ready]);

  // Until the palette has mounted (it owns these listeners afterwards), queue
  // open requests so a ⌘K pressed during download isn't lost.
  useEffect(() => {
    if (paletteMounted) return;
    const request = () => {
      setOpenOnMount(true);
      setReady(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        request();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, request);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, request);
    };
  }, [paletteMounted]);

  if (!ready) return null;
  return (
    <>
      <CommandPalette defaultOpen={openOnMount} onMount={onPaletteMount} />
      <Cursor />
    </>
  );
}
