export const loadSpaceDetailPage = () =>
  import('../pages/SpaceDetailPage').then((m) => ({ default: m.SpaceDetailPage }));

export const loadStaysPage = () =>
  import('../pages/StaysPage').then((m) => ({ default: m.StaysPage }));

export const loadEventsPage = () =>
  import('../pages/EventsPage').then((m) => ({ default: m.EventsPage }));

export const loadStudioPage = () =>
  import('../pages/StudioPage').then((m) => ({ default: m.StudioPage }));

export const loadNotFoundPage = () =>
  import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }));

export function preloadRouteModule(routePath: string): void {
  if (routePath === '/' || !routePath) return;
  if (routePath.startsWith('/stays')) {
    void loadStaysPage();
  } else if (routePath.startsWith('/events')) {
    void loadEventsPage();
  } else if (routePath.startsWith('/studio')) {
    void loadStudioPage();
  } else if (routePath.startsWith('/spaces/')) {
    void loadSpaceDetailPage();
  }
}
