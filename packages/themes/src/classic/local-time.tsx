'use client';
import { useSyncExternalStore } from 'react';

// The zone's short name comes with the time, for example "14:05 UTC", in the page's language (a translation
// page has its own `<html lang>`). It runs in the browser only, so the document is there.
const formatTime = (timeZone: string) =>
  new Intl.DateTimeFormat(document.documentElement.lang || 'en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short'
  }).format(new Date());

const everyHalfMinute = (tick: () => void) => {
  const interval = window.setInterval(tick, 30_000);
  return () => window.clearInterval(interval);
};

/** The person's local time. Empty on the server and during hydration, then the clock. */
export function LocalTime({ timeZone, place }: { timeZone: string; place?: string }) {
  const time = useSyncExternalStore(
    everyHalfMinute,
    () => formatTime(timeZone),
    () => ''
  );
  return <span suppressHydrationWarning>{time ? [place, time].filter(Boolean).join(' · ') : ''}</span>;
}
