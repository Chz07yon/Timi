import { useEffect, useState } from 'react';

export const CURSOR_IDLE_DELAY_MS = 3000;

/**
 * Tracks user pointer/keyboard inactivity and marks cursor idle after `delayMs` (default 3 seconds).
 */
export function useIdleCursor(delayMs: number = CURSOR_IDLE_DELAY_MS): boolean {
  const [isIdle, setIsIdle] = useState(false);

  useEffect(() => {
    let timerId: number | null = null;

    const scheduleIdle = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      setIsIdle(false);
      timerId = window.setTimeout(() => {
        setIsIdle(true);
      }, delayMs);
    };

    scheduleIdle();

    window.addEventListener('mousemove', scheduleIdle, { passive: true });
    window.addEventListener('pointerdown', scheduleIdle, { passive: true });
    window.addEventListener('keydown', scheduleIdle);

    return () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      window.removeEventListener('mousemove', scheduleIdle);
      window.removeEventListener('pointerdown', scheduleIdle);
      window.removeEventListener('keydown', scheduleIdle);
    };
  }, [delayMs]);

  return isIdle;
}
