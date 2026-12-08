import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE } from './EditorialTextReveal';
import { useSmoothScroll } from './SmoothScrollProvider';

interface PageTransitionProps {
  children: (location: ReturnType<typeof useLocation>) => React.ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { lenis, reducedMotion } = useSmoothScroll();
  const prevPathnameRef = useRef(location.pathname);

  // Resize Lenis after new route mounts & handle same-page hash scrolling
  useEffect(() => {
    const pathnameChanged = prevPathnameRef.current !== location.pathname;
    prevPathnameRef.current = location.pathname;

    const rafId = requestAnimationFrame(() => {
      lenis?.resize();
      if (!pathnameChanged && location.hash) {
        const el = document.querySelector(location.hash);
        if (el) {
          if (lenis && !reducedMotion) {
            lenis.scrollTo(el as HTMLElement, { offset: -24 });
          } else {
            el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
          }
        }
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [location.pathname, location.hash, lenis, reducedMotion]);

  // Reset scroll cleanly ONLY AFTER outgoing route finishes its exit animation
  const handleExitComplete = () => {
    if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target) {
        if (lenis && !reducedMotion) {
          lenis.scrollTo(target as HTMLElement, { offset: -24, immediate: true });
          lenis.resize();
        } else {
          target.scrollIntoView({ behavior: 'auto' });
        }
        return;
      }
    }

    window.scrollTo(0, 0);
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
      requestAnimationFrame(() => {
        lenis.resize();
      });
    }
  };

  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={handleExitComplete}>
      <motion.div
        key={location.pathname}
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.36,
          ease: EDITORIAL_EASE,
        }}
        className="relative"
      >
        {/* Subtle Warm Alabaster/Linen editorial veil across route transition */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.72 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0.72 }}
            transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
            className="pointer-events-none fixed inset-0 z-40 bg-gradient-to-b from-alabaster via-linen/95 to-alabaster"
          />
        )}

        {children(location)}
      </motion.div>
    </AnimatePresence>
  );
}
