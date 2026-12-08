import React, { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

interface ArchPortalHeroProps {
  imageSrc: string;
  imageAlt: string;
  children?: React.ReactNode;
  className?: string;
  scrollHeightClassName?: string;
}

export function ArchPortalHero({
  imageSrc,
  imageAlt,
  children,
  className = '',
  scrollHeightClassName = 'h-[190vh]',
}: ArchPortalHeroProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Expand from a framed tropical modernist arch into a full-bleed viewport canvas
  const insetTop = useTransform(scrollYProgress, [0, 0.85], [10, 0]);
  const insetSide = useTransform(scrollYProgress, [0, 0.85], [16, 0]);
  const insetBottom = useTransform(scrollYProgress, [0, 0.85], [6, 0]);
  const archRadius = useTransform(scrollYProgress, [0, 0.85], [480, 0]);

  const imageScale = useTransform(scrollYProgress, [0, 1], [1.12, 1.0]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.55, 1], [0.68, 0.72, 0.75]);
  const archFrameOpacity = useTransform(scrollYProgress, [0, 0.45], [0.85, 0]);

  const clipPath = useMotionTemplate`inset(${insetTop}% ${insetSide}% ${insetBottom}% ${insetSide}% round ${archRadius}px ${archRadius}px 0px 0px)`;

  if (prefersReducedMotion) {
    return (
      <section className={`relative min-h-[90vh] w-full overflow-hidden bg-alabaster ${className}`}>
        <img
          src={imageSrc}
          alt={imageAlt}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/35 to-espresso/15" />
        <div className="relative z-10 flex min-h-[90vh] w-full items-end">{children}</div>
      </section>
    );
  }

  return (
    <section ref={containerRef} className={`relative w-full bg-alabaster ${scrollHeightClassName} ${className}`}>
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
        {/* Masked image expanding from architectural arch to full-bleed */}
        <motion.div
          style={{ clipPath }}
          className="relative h-full w-full overflow-hidden will-change-[clip-path]"
        >
          <motion.img
            src={imageSrc}
            alt={imageAlt}
            style={{ scale: imageScale }}
            className="h-full w-full object-cover will-change-transform"
          />
          <motion.div
            style={{ opacity: overlayOpacity }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso via-espresso/45 to-transparent"
          />
        </motion.div>

        {/* Subtle architectural brass hairline outlining the initial arch */}
        <motion.div
          style={{ opacity: archFrameOpacity }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[16%] top-[10%] bottom-[6%] rounded-t-[480px] border border-brass/50"
        />

        {/* Foreground content layer */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center">
          <div className="pointer-events-auto w-full">{children}</div>
        </div>
      </div>
    </section>
  );
}
