import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { getRouteHeroImages, preloadImages } from '../../utils/preloadImages';
import { preloadRouteModule } from '../../utils/routeLoaders';
import { EDITORIAL_EASE } from './EditorialTextReveal';
import { useSmoothScroll } from './SmoothScrollProvider';

interface PageTransitionProps {
  children: (location: ReturnType<typeof useLocation>) => React.ReactNode;
}

type TransitionPhase = 'idle' | 'exiting' | 'entering';

const EXIT_DURATION_MS = 240;
const ENTER_DURATION_MS = 360;

/**
 * Deterministic editorial route transition wrapper.
 * Decouples the Warm Alabaster/Linen veil & scroll reset from Framer Motion's
 * `AnimatePresence mode="wait"` descendant exit barrier so complex pages with
 * nested animations, `useScroll` rigs, or lazy `Suspense` chunks can never wedge
 * at `opacity: 0`.
 */
export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { lenis, reducedMotion } = useSmoothScroll();
  const isReduced = Boolean(prefersReducedMotion || reducedMotion);

  const [displayedLocation, setDisplayedLocation] = useState(location);
  const [phase, setPhase] = useState<TransitionPhase>('idle');

  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  const displayedPathnameRef = useRef(displayedLocation.pathname);
  displayedPathnameRef.current = displayedLocation.pathname;

  const resetScrollForRoute = (hash: string) => {
    if (hash) {
      requestAnimationFrame(() => {
        const target = document.querySelector(hash);
        if (target) {
          if (lenisRef.current && !isReduced) {
            lenisRef.current.scrollTo(target as HTMLElement, { offset: -24, immediate: true });
            lenisRef.current.resize();
          } else {
            target.scrollIntoView({ behavior: 'auto' });
          }
          return;
        }
        window.scrollTo(0, 0);
        lenisRef.current?.scrollTo(0, { immediate: true });
      });
      return;
    }

    window.scrollTo(0, 0);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true, force: true });
      requestAnimationFrame(() => {
        if (window.scrollY !== 0) {
          window.scrollTo(0, 0);
          lenisRef.current?.scrollTo(0, { immediate: true, force: true });
        }
        lenisRef.current?.resize();
      });
    }
  };

  // Coordinate exit veil -> route swap + scroll reset -> entering reveal
  useEffect(() => {
    const pathnameChanged = location.pathname !== displayedPathnameRef.current;

    if (!pathnameChanged) {
      setDisplayedLocation(location);
      setPhase((prev) => (prev === 'exiting' ? 'entering' : prev));

      const rafId = requestAnimationFrame(() => {
        lenisRef.current?.resize();
        if (location.hash) {
          const el = document.querySelector(location.hash);
          if (el) {
            if (lenisRef.current && !isReduced) {
              lenisRef.current.scrollTo(el as HTMLElement, { offset: -24 });
            } else {
              el.scrollIntoView({ behavior: isReduced ? 'auto' : 'smooth' });
            }
          }
        }
      });

      return () => cancelAnimationFrame(rafId);
    }

    // Warm target route chunk & hero image immediately while exit veil closes
    preloadRouteModule(location.pathname);
    preloadImages(getRouteHeroImages(location.pathname));

    if (isReduced) {
      setDisplayedLocation(location);
      setPhase('idle');
      resetScrollForRoute(location.hash);
      return;
    }

    setPhase('exiting');

    const exitTimer = window.setTimeout(() => {
      setDisplayedLocation(location);
      resetScrollForRoute(location.hash);
      setPhase('entering');
    }, EXIT_DURATION_MS);

    return () => {
      window.clearTimeout(exitTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search, location.hash, isReduced]);

  // Settle entering phase back to idle
  useEffect(() => {
    if (phase !== 'entering') return;

    const enterTimer = window.setTimeout(() => {
      setPhase('idle');
      lenisRef.current?.resize();
    }, ENTER_DURATION_MS);

    return () => {
      window.clearTimeout(enterTimer);
    };
  }, [phase]);

  const contentOpacity = isReduced ? 1 : phase === 'exiting' ? 0 : 1;
  const veilOpacity = isReduced ? 0 : phase === 'exiting' ? 0.96 : 0;
  const transitionDuration =
    phase === 'exiting' ? EXIT_DURATION_MS / 1000 : ENTER_DURATION_MS / 1000;

  return (
    <div className="relative">
      <motion.div
        initial={false}
        animate={{ opacity: contentOpacity }}
        transition={{
          duration: isReduced ? 0 : transitionDuration,
          ease: EDITORIAL_EASE,
        }}
      >
        {children(displayedLocation)}
      </motion.div>

      {/* Editorial Warm Alabaster/Linen veil masking scroll resets & route swaps */}
      {!isReduced && (
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ opacity: veilOpacity }}
          transition={{
            duration: transitionDuration,
            ease: EDITORIAL_EASE,
          }}
          className="pointer-events-none fixed inset-0 z-40 bg-gradient-to-b from-alabaster via-linen/95 to-alabaster"
        />
      )}
    </div>
  );
}
