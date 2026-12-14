'use client';

import { useEffect, useRef, useState } from 'react';

/** Copies the email to the clipboard, falling back to a mailto: link. */
export function CopyEmail({ email, className = '' }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        data-cursor={copied ? 'copied' : 'copy'}
        className={`group inline-flex max-w-full items-center gap-3 rounded-full border border-line-strong px-5 py-3 font-mono text-sm transition-colors hover:border-accent hover:text-accent ${className}`}
      >
        <span className="min-w-0 break-all">{email}</span>
        <span
          aria-hidden="true"
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs transition-colors ${
            copied ? 'bg-ok/15 text-ok' : 'bg-accent-soft text-accent'
          }`}
        >
          {copied ? '✓ copied' : 'copy'}
        </span>
        <span className="sr-only">Copy email address</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? 'Email address copied to clipboard' : ''}
      </span>
    </>
  );
}
