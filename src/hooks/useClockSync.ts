import { useEffect } from 'react';
import { useClockStore } from '../store/useClockStore';
import { getMsUntilNextSecond } from '../utils/clockMath';

/**
 * Aligns every clock tick to the exact next second boundary using new Date(),
 * and immediately re-syncs when tab visibility, focus, or page show events fire.
 */
export function useClockSync(): void {
  const syncNow = useClockStore((state) => state.syncNow);

  useEffect(() => {
    let timerId: number | null = null;
    let cancelled = false;

    const scheduleNextTick = () => {
      if (cancelled) return;
      const now = new Date();
      syncNow();
      const delay = getMsUntilNextSecond(now);
      timerId = window.setTimeout(scheduleNextTick, delay);
    };

    const resyncImmediately = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      scheduleNextTick();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        resyncImmediately();
      }
    };

    scheduleNextTick();

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', resyncImmediately);
    window.addEventListener('pageshow', resyncImmediately);

    return () => {
      cancelled = true;
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', resyncImmediately);
      window.removeEventListener('pageshow', resyncImmediately);
    };
  }, [syncNow]);
}
