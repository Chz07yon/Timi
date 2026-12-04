import { useEffect } from 'react';
import { DisplayScene } from '../components/DisplayScene';
import { useIdleCursor } from '../hooks/useIdleCursor';
import { useWakeLock } from '../hooks/useWakeLock';
import { getSyncCoordinator } from '../sync/syncManager';

export function DisplayPage() {
  useWakeLock(true);
  const isCursorIdle = useIdleCursor(3000);

  useEffect(() => {
    document.documentElement.classList.add('is-display-route');
    const sync = getSyncCoordinator();
    sync.requestSnapshot();

    return () => {
      document.documentElement.classList.remove('is-display-route');
    };
  }, []);

  return (
    <main className={`display-viewport ${isCursorIdle ? 'is-cursor-idle' : ''}`}>
      <DisplayScene />
    </main>
  );
}
