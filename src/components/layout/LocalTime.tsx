'use client';

import { useSyncExternalStore } from 'react';

const fmt = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Kolkata',
});

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 15_000);
  return () => clearInterval(id);
};

/** Live Bangalore time. Empty on the server to avoid hydration mismatch. */
export function LocalTime() {
  const time = useSyncExternalStore(subscribe, () => fmt.format(new Date()), () => '');
  if (!time) return null;
  return (
    <span>
      {time} IST
    </span>
  );
}
