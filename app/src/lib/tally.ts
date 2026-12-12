import { useEffect, useRef } from 'react';
import { useApp } from './store';

/**
 * Counts each tap under the dua being said. Taps are gathered and saved together (every few
 * taps, after a short pause, and when the screen closes) so fast tapping stays smooth.
 */
export function useTally() {
  const pending = useRef<Record<string, number>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flush = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const adds = pending.current;
    pending.current = {};
    if (Object.keys(adds).length) useApp.getState().tally(adds);
  };
  useEffect(() => flush, []);
  return (id: string) => {
    pending.current[id] = (pending.current[id] ?? 0) + 1;
    const total = Object.values(pending.current).reduce((a, b) => a + b, 0);
    if (total >= 10) return flush();
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 1500);
  };
}
