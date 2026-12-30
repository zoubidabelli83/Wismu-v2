import { useCallback, useEffect, useState } from 'react';
import type { RouteId } from '../types/navigation.ts';

export const VALID_ROUTES: readonly RouteId[] = [
  'landing',
  'overview',
  'projects',
  'concept',
  'needs-analysis',
  'objectives',
  'architect',
  'methodology',
  'content',
  'activity',
  'assessment',
  'resources',
  'quality',
  'feedback',
  'improvement',
  'presence',
  'library',
  'settings',
  'design-system',
  'contact',
  'privacy',
  'terms',
  'login',
  'register',
  'forgot-password',
  'reset-password',
  'verify-email',
  'auth-error',
] as const;

export const ROUTE_PATHS: Record<RouteId, string> = {
  landing: '/',
  overview: '/overview',
  projects: '/projects',
  concept: '/concept-studio',
  'needs-analysis': '/needs-analysis',
  objectives: '/learning-objectives',
  architect: '/learning-architect',
  methodology: '/methodology-studio',
  content: '/content-studio',
  activity: '/activity-studio',
  assessment: '/assessment-studio',
  resources: '/resource-studio',
  quality: '/quality-studio',
  feedback: '/feedback-reflection',
  improvement: '/learning-improvement',
  presence: '/wismu-presence',
  library: '/knowledge-library',
  settings: '/settings',
  'design-system': '/design-system',
  contact: '/contact',
  privacy: '/privacy',
  terms: '/terms',
  login: '/sign-in',
  register: '/create-account',
  'forgot-password': '/forgot-password',
  'reset-password': '/reset-password',
  'verify-email': '/verify-email',
  'auth-error': '/auth-error',
};

const PATH_TO_ROUTE: Record<string, RouteId> = Object.entries(ROUTE_PATHS).reduce(
  (acc, [route, path]) => {
    acc[path] = route as RouteId;
    return acc;
  },
  {} as Record<string, RouteId>,
);

function parseHashLocation(): { route: RouteId; params: URLSearchParams } {
  const rawHash = window.location.hash;
  if (!rawHash || rawHash === '#' || rawHash === '#/') {
    return { route: 'landing', params: new URLSearchParams() };
  }
  const withoutHash = rawHash.replace(/^#/, '');
  const [rawPath, rawQuery = ''] = withoutHash.split('?');
  const normalized = rawPath.replace(/\/+$/, '') || '/';
  return {
    route: PATH_TO_ROUTE[normalized] ?? 'landing',
    params: new URLSearchParams(rawQuery),
  };
}

export function useHashRouter() {
  const [locationState, setLocationState] = useState<{ route: RouteId; params: URLSearchParams }>(
    () => parseHashLocation(),
  );

  useEffect(() => {
    const handleHashChange = () => {
      setLocationState(parseHashLocation());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((target: RouteId, query?: Record<string, string>) => {
    const path = ROUTE_PATHS[target];
    const search = query ? new URLSearchParams(query).toString() : '';
    const nextHash = search ? `#${path}?${search}` : `#${path}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setLocationState({ route: target, params: new URLSearchParams(search) });
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  return {
    route: locationState.route,
    params: locationState.params,
    navigate,
    path: ROUTE_PATHS[locationState.route],
  };
}
