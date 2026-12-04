import { useEffect } from 'react';
import { useClockSync } from './hooks/useClockSync';
import { DisplayPage } from './pages/DisplayPage';
import { SettingsPage } from './pages/SettingsPage';
import { useAppRoute } from './router/useAppRoute';
import { useThemeStore } from './store/useThemeStore';
import { getSyncCoordinator } from './sync/syncManager';

export default function App() {
  useClockSync();
  const { route, navigate } = useAppRoute();
  const initTheme = useThemeStore((s) => s.initTheme);

  useEffect(() => {
    void initTheme();
    getSyncCoordinator();
  }, [initTheme]);

  if (route === 'settings') {
    return <SettingsPage onOpenDisplay={() => navigate('/display')} />;
  }

  return <DisplayPage />;
}
