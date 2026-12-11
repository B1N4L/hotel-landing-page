import { useEffect } from 'react';
import { getRouteHeroImages, preloadImage } from '../utils/preloadImages';

const MIN_SETTLE_MS = 450;
const MAX_WAIT_MS = 1600;
const FADE_OUT_MS = 560;

/**
 * Coordinates Stage 2 of the two-stage Vercel preloader:
 * waits for initial React hydration, font readiness, and the active route's
 * hero imagery (bounded between ~450ms settle and a 1.6s safety cap), then
 * smoothly fades and removes `#initial-preloader` from the DOM.
 */
export function InitialPreloaderController() {
  useEffect(() => {
    const preloader = document.getElementById('initial-preloader');
    if (!preloader) return;

    let cancelled = false;
    let minTimer: number | undefined;
    let capTimer: number | undefined;
    let removeTimer: number | undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const heroImages = getRouteHeroImages(window.location.pathname);

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.then(() => undefined, () => undefined)
        : Promise.resolve();

    const heroImagesReady = Promise.all(heroImages.map((src) => preloadImage(src)));
    const assetsReady = Promise.all([fontsReady, heroImagesReady]).then(() => undefined);

    const minDelayPromise = new Promise<void>((resolve) => {
      minTimer = window.setTimeout(resolve, reducedMotion ? 0 : MIN_SETTLE_MS);
    });

    const maxCapPromise = new Promise<void>((resolve) => {
      capTimer = window.setTimeout(resolve, reducedMotion ? 200 : MAX_WAIT_MS);
    });

    Promise.all([minDelayPromise, Promise.race([assetsReady, maxCapPromise])]).then(() => {
      if (cancelled) return;

      preloader.setAttribute('aria-hidden', 'true');
      preloader.classList.add('is-loaded');

      removeTimer = window.setTimeout(() => {
        if (!cancelled) {
          preloader.remove();
        }
      }, reducedMotion ? 160 : FADE_OUT_MS);
    });

    return () => {
      cancelled = true;
      if (minTimer !== undefined) window.clearTimeout(minTimer);
      if (capTimer !== undefined) window.clearTimeout(capTimer);
      if (removeTimer !== undefined) window.clearTimeout(removeTimer);
    };
  }, []);

  return null;
}
