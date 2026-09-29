'use client';

import { usePathname } from 'next/navigation';
import { useMounted } from '@/hooks/useMediaQuery';

/** The 404 page is prerendered once, so the real path is only known on the client. */
export function MissingPath() {
  const pathname = usePathname();
  const mounted = useMounted();
  return <span className="text-fg">{mounted ? pathname : ''}</span>;
}
