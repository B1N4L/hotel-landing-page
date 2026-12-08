import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { EditorialImage } from './EditorialImage';

interface TopStraddlingTitleProps {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  imageSrc: string;
  imageAlt: string;
  mediaLayer?: React.ReactNode;
  topActions?: React.ReactNode;
  bottomContent?: React.ReactNode;
  minHeightClassName?: string;
  titleSizeClassName?: string;
  centeredBottom?: boolean;
}

export function TopStraddlingTitle({
  title,
  eyebrow,
  subtitle,
  imageSrc,
  imageAlt,
  mediaLayer,
  topActions,
  bottomContent,
  minHeightClassName = 'min-h-[68vh] sm:min-h-[74vh]',
  titleSizeClassName = 'text-5xl sm:text-7xl lg:text-[5.75rem]',
  centeredBottom = false,
}: TopStraddlingTitleProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const titleMeasureRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [metrics, setMetrics] = useState({
    headerHeight: 132,
    sectionHeight: 880,
  });

  useEffect(() => {
    const updateMetrics = () => {
      const headerHeight = titleMeasureRef.current?.offsetHeight ?? 132;
      const sectionHeight = sectionRef.current?.offsetHeight ?? 880;
      setMetrics((prev) =>
        prev.headerHeight === headerHeight && prev.sectionHeight === sectionHeight
          ? prev
          : { headerHeight, sectionHeight }
      );
    };

    updateMetrics();

    const observer = new ResizeObserver(updateMetrics);
    if (titleMeasureRef.current) observer.observe(titleMeasureRef.current);
    if (sectionRef.current) observer.observe(sectionRef.current);

    window.addEventListener('resize', updateMetrics);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateMetrics);
    };
  }, [title, eyebrow]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Clean 48px-56px alabaster whitespace below title at rest, then 165px rise behind pinned title
  const gapPx = 52;
  const riseBehindTitlePx = 165;
  const pinTrackHeight = metrics.headerHeight + gapPx + riseBehindTitlePx;

  const safeSectionH = Math.max(metrics.sectionHeight, 560);
  const overlapStart = Math.min(0.14, (gapPx * 0.7) / safeSectionH);
  const overlapEnd = Math.min(0.32, (gapPx + Math.min(110, metrics.headerHeight * 0.85)) / safeSectionH);
  const zoomEnd = Math.min(0.45, (gapPx + riseBehindTitlePx) / safeSectionH);

  // Smooth Deep Espresso -> Warm Alabaster transition as the rising hero image crosses behind the pinned title
  const titleColor = useTransform(
    scrollYProgress,
    [overlapStart, overlapEnd],
    ['#1C1917', '#FAF8F5']
  );

  const eyebrowColor = useTransform(
    scrollYProgress,
    [overlapStart, overlapEnd],
    ['#B89146', '#E4C687']
  );

  // Subtle top dark gradient scrim strengthening as the title enters the image
  const topScrimOpacity = useTransform(
    scrollYProgress,
    [overlapStart * 0.5, overlapEnd],
    [0.35, 0.86]
  );

  // Smooth subtle zoom on the hero image while it rises under the pinned title
  const imageScale = useTransform(scrollYProgress, [0, zoomEnd], [1.0, 1.08]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-alabaster pt-24 sm:pt-28 lg:pt-32"
    >
      {/* Pin Stage wraps both the finite sticky title track and the rising hero image */}
      <div className="relative">
        {/* Sticky Pin Track: holds title stationary below navbar until hero finishes rising, then releases cleanly */}
        <div
          style={prefersReducedMotion ? undefined : { height: `${pinTrackHeight}px` }}
          className={
            prefersReducedMotion
              ? 'relative z-20 mx-auto max-w-6xl px-6 pb-12 sm:pb-14'
              : 'pointer-events-none absolute inset-x-0 top-0 z-20'
          }
        >
          <div
            ref={titleMeasureRef}
            className={
              prefersReducedMotion
                ? 'text-center'
                : 'sticky top-24 mx-auto max-w-6xl px-6 text-center sm:top-28 lg:top-32'
            }
          >
            {eyebrow && (
              <motion.p
                style={prefersReducedMotion ? undefined : { color: eyebrowColor }}
                className="mb-3.5 text-[11px] font-medium uppercase tracking-[0.28em] text-brass"
              >
                {eyebrow}
              </motion.p>
            )}
            <motion.h1
              style={prefersReducedMotion ? undefined : { color: titleColor }}
              className={`font-serif font-normal leading-[0.98] tracking-tight text-espresso ${titleSizeClassName}`}
            >
              {title}
            </motion.h1>
          </div>
        </div>

        {/* In-flow spacer preserving exact resting height + 52px (48–56px) clean alabaster whitespace */}
        {!prefersReducedMotion && (
          <div
            aria-hidden="true"
            style={{ height: `${metrics.headerHeight + gapPx}px` }}
            className="w-full"
          />
        )}

        {/* Hero Image Container: rises smoothly behind the pinned title with subtle zoom */}
        <div
          className={`relative z-10 w-full overflow-hidden bg-espresso ${minHeightClassName}`}
        >
          <motion.div
            style={prefersReducedMotion ? undefined : { scale: imageScale }}
            className="absolute inset-0 will-change-transform"
          >
            {mediaLayer ?? (
              <EditorialImage
                src={imageSrc}
                alt={imageAlt}
                priority
                className="h-full w-full"
              />
            )}
          </motion.div>

          {/* Subtle Top Dark Gradient Scrim ensuring crisp Warm Alabaster title contrast */}
          <motion.div
            style={prefersReducedMotion ? undefined : { opacity: topScrimOpacity }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[58%] bg-gradient-to-b from-espresso/90 via-espresso/50 to-transparent"
          />

          {/* Bottom Gradient Scrim for subtitle / action contrast */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-espresso/85 via-espresso/40 to-transparent" />

          {/* Foreground Hero Actions & Subtitle (spaced below pinned-title landing zone) */}
          <div
            className={`relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-end px-6 pb-12 pt-48 sm:pb-16 sm:pt-56 lg:px-10 ${minHeightClassName}`}
          >
            {topActions && (
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                {topActions}
              </div>
            )}

            <div className={centeredBottom ? 'mx-auto text-center' : ''}>
              {subtitle && (
                <p
                  className={`text-sm leading-relaxed text-alabaster/90 sm:text-base lg:text-lg ${
                    centeredBottom ? 'mx-auto max-w-2xl' : 'max-w-2xl'
                  }`}
                >
                  {subtitle}
                </p>
              )}
              {bottomContent && (
                <div
                  className={`mt-7 ${
                    centeredBottom ? 'flex flex-wrap justify-center gap-4' : ''
                  }`}
                >
                  {bottomContent}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
