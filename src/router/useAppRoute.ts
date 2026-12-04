import { useCallback, useEffect, useState } from 'react';

export type AppRoute = 'display' | 'settings';

export function parseAppRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/settings') {
    return 'settings';
  }
  return 'display';
}

export function useAppRoute() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseAppRoute(window.location.pathname) : 'display',
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseAppRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((targetPath: '/display' | '/settings') => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    setRoute(parseAppRoute(targetPath));
  }, []);

  return { route, navigate };
}
