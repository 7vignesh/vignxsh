'use client';

import dynamic from 'next/dynamic';

const placeholder = () => (
  <div aria-hidden="true" className="relative mt-6 h-56 rounded-3xl border border-line md:h-64" />
);

/** Decorative drag playground, client-only so Motion stays off the critical path. */
export const SkillPlaygroundLazy = dynamic(
  () => import('./SkillPlayground').then((m) => m.SkillPlayground),
  { ssr: false, loading: placeholder },
);
