'use client';

import { Command } from 'cmdk';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { personalInfo, socialLinks } from '@/data/portfolio';
import { getAllProjects, splitTitle } from '@/lib/content';
import { homeSections, siteRoutes } from '@/lib/site';
import { useThemeToggle } from '@/components/theme/useThemeToggle';
import { scrollToTarget } from '@/components/providers/SmoothScroll';
import { OPEN_PALETTE_EVENT } from './events';

const projects = getAllProjects();

function Item({
  value,
  keywords,
  onSelect,
  children,
  hint,
}: {
  value: string;
  keywords?: string[];
  onSelect: () => void;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <Command.Item
      value={value}
      keywords={keywords}
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted"
    >
      <span aria-hidden="true" className="cmdk-caret font-mono text-accent opacity-0">
        ›
      </span>
      <span className="flex-1 truncate">{children}</span>
      {hint && <span className="truncate font-mono text-xs text-subtle">{hint}</span>}
    </Command.Item>
  );
}

const groupClass =
  '[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:text-subtle';

/** ⌘K / Ctrl+K command palette: navigation, projects, actions, links. */
export function CommandPalette({
  defaultOpen = false,
  onMount,
}: {
  /** Open immediately on mount (a request arrived while the chunk was loading). */
  defaultOpen?: boolean;
  /** Called once listeners are attached. */
  onMount?: () => void;
} = {}) {
  const [open, setOpen] = useState(defaultOpen);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Radix only restores focus to its own <Dialog.Trigger>; we open from a
  // shortcut/event, so remember and restore the previously focused element.
  const returnFocus = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  const router = useRouter();
  const pathname = usePathname();
  const { next, toggle } = useThemeToggle();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (document.querySelector('[cmdk-dialog]')) setOpen(false);
        else {
          returnFocus.current = document.activeElement as HTMLElement | null;
          setOpen(true);
        }
      }
    };
    const onOpen = () => {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen);
    onMount?.();
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [onMount]);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      return;
    }
    if (!wasOpen.current) return;
    wasOpen.current = false;
    const el = returnFocus.current;
    const id = setTimeout(() => {
      if (el?.isConnected) el.focus({ preventScroll: true });
    }, 0);
    return () => clearTimeout(id);
  }, [open]);

  const changeOpen = useCallback((value: boolean) => {
    if (value) returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(value);
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2200);
  };

  /** Close first so focus restoration and the dialog exit don't fight the action. */
  const run = useCallback((action: () => void) => {
    setOpen(false);
    requestAnimationFrame(action);
  }, []);

  const goToSection = (id: string) => {
    if (pathname === '/') scrollToTarget(`#${id}`);
    else router.push(`/#${id}`);
  };

  const openExternal = (url: string) => {
    if (url.startsWith('mailto:')) window.location.href = url;
    else window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <Command.Dialog
        open={open}
        onOpenChange={changeOpen}
        label="Command menu"
        loop
        className="overflow-hidden rounded-2xl border border-line-strong bg-elev text-fg shadow-[0_40px_120px_-30px_rgb(0_0_0/0.6)]"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <span aria-hidden="true" className="font-mono text-accent">
            $
          </span>
          <Command.Input
            placeholder="type a command or search…"
            className="h-14 flex-1 bg-transparent font-mono text-sm text-fg outline-none placeholder:text-subtle focus-visible:outline-none"
          />
          <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-subtle">esc</kbd>
        </div>

        <Command.List data-lenis-prevent className="max-h-[min(60vh,480px)] overflow-y-auto overscroll-contain p-2">
          <Command.Empty className="px-3 py-8 text-center font-mono text-sm text-muted">
            command not found
          </Command.Empty>

          <Command.Group heading="navigate" className={groupClass}>
            <Item value="home" hint="cd ~" onSelect={() => run(() => router.push('/'))}>
              home
            </Item>
            {siteRoutes.map((r) => (
              <Item key={r.href} value={r.label} hint={r.command} onSelect={() => run(() => router.push(r.href))}>
                {r.label}
              </Item>
            ))}
          </Command.Group>

          <Command.Group heading="jump to section" className={groupClass}>
            {homeSections.map((s) => (
              <Item
                key={s.id}
                value={`section ${s.label}`}
                hint={`#${s.id}`}
                onSelect={() => run(() => goToSection(s.id))}
              >
                {s.label}
              </Item>
            ))}
          </Command.Group>

          <Command.Group heading="projects" className={groupClass}>
            {projects.map((p) => {
              const { name, subtitle } = splitTitle(p.title);
              return (
                <Item
                  key={p.slug}
                  value={`project ${name}`}
                  keywords={[p.slug, p.category, ...p.techStack]}
                  hint={subtitle ?? p.category}
                  onSelect={() => run(() => router.push(`/projects/${p.slug}`))}
                >
                  {name}
                </Item>
              );
            })}
          </Command.Group>

          <Command.Group heading="actions" className={groupClass}>
            <Item value="toggle theme" keywords={['dark', 'light', 'mode']} hint={`→ ${next}`} onSelect={() => run(() => toggle())}>
              switch to {next} theme
            </Item>
            <Item
              value="copy email"
              keywords={['contact', 'mail']}
              hint={personalInfo.email}
              onSelect={() =>
                run(() => {
                  navigator.clipboard
                    ?.writeText(personalInfo.email)
                    .then(() => notify('email copied to clipboard'))
                    .catch(() => openExternal(`mailto:${personalInfo.email}`));
                })
              }
            >
              copy email
            </Item>
            {personalInfo.resumeUrl && (
              <Item value="open resume" keywords={['cv', 'pdf']} hint="resume.pdf" onSelect={() => run(() => openExternal(personalInfo.resumeUrl!))}>
                open resume
              </Item>
            )}
          </Command.Group>

          <Command.Group heading="links" className={groupClass}>
            {socialLinks.map((l) => (
              <Item key={l.name} value={`link ${l.name}`} hint="↗" onSelect={() => run(() => openExternal(l.url))}>
                {l.name.toLowerCase()}
              </Item>
            ))}
          </Command.Group>
        </Command.List>

        <div className="flex items-center justify-between border-t border-line px-4 py-2.5 font-mono text-[11px] text-subtle">
          <span>↑↓ navigate · ↵ run</span>
          <span>~/vignesh</span>
        </div>
      </Command.Dialog>

      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full border border-line bg-elev px-4 py-2 font-mono text-xs text-fg shadow-lg transition-all duration-300 ${
          toast ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        }`}
      >
        {toast && <span className="text-ok">✓ </span>}
        {toast}
      </div>
    </>
  );
}
