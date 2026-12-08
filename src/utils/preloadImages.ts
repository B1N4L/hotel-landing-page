import type { LightingMode, RoomId } from '../data/weddingRooms';

const preloadedUrls = new Set<string>();
const inFlightUrls = new Map<string, Promise<void>>();

export function isImagePreloaded(src: string): boolean {
  return preloadedUrls.has(src);
}

export function markImageLoaded(src: string): void {
  preloadedUrls.add(src);
}

export function preloadImage(src: string): Promise<void> {
  if (!src || typeof window === 'undefined') return Promise.resolve();
  if (preloadedUrls.has(src)) return Promise.resolve();

  const existing = inFlightUrls.get(src);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    const finish = () => {
      preloadedUrls.add(src);
      inFlightUrls.delete(src);
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish, finish);
      } else {
        finish();
      }
    };
    img.onerror = () => {
      inFlightUrls.delete(src);
      resolve();
    };

    img.src = src;
  });

  inFlightUrls.set(src, promise);
  return promise;
}

export function preloadImages(srcs: string[]): void {
  srcs.forEach((src) => {
    void preloadImage(src);
  });
}

export function getRouteHeroImages(
  routePath: string,
  lightingMode: LightingMode = 'day'
): string[] {
  if (routePath === '/') {
    return ['/images/hero-estate.jpg'];
  }
  if (routePath.startsWith('/stays')) {
    return [
      '/images/suite-villa.jpg',
      '/images/suite-paddy.jpg',
      '/images/suite-courtyard.jpg',
    ];
  }
  if (routePath.startsWith('/events')) {
    return ['/images/events-gala.jpg', '/images/hero-estate.jpg', '/images/ballroom-day.jpg'];
  }
  if (routePath.startsWith('/studio')) {
    return ['/images/balcony-day.jpg'];
  }
  if (routePath.startsWith('/spaces/')) {
    const slug = routePath.replace('/spaces/', '') as RoomId;
    const isNight = lightingMode === 'night';
    switch (slug) {
      case 'lotus-ballroom':
        return [isNight ? '/images/ballroom-night.jpg' : '/images/ballroom-day.jpg'];
      case 'verandah-balcony':
        return [isNight ? '/images/balcony-night.jpg' : '/images/balcony-day.jpg'];
      case 'banyan-courtyard':
        return [isNight ? '/images/courtyard-night.jpg' : '/images/courtyard-day.jpg'];
    }
  }
  return [];
}
