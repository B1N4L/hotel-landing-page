import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { ArrowUpRight, BedDouble, Eye, Maximize2 } from 'lucide-react';
import { HOTEL_SUITES } from '../../data/hotelSuites';
import { getRouteHeroImages, preloadImage, preloadImages } from '../../utils/preloadImages';
import { EDITORIAL_EASE, EditorialImage, EditorialTextReveal, MagneticButton } from '../motion';

export function StaysPreviewSection() {
  const prefersReducedMotion = useReducedMotion();
  const scrollStageRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const lastBucketRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: scrollStageRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    if (prefersReducedMotion) return;
    const bucket = progress < 0.33 ? 0 : progress < 0.66 ? 1 : 2;
    if (bucket !== lastBucketRef.current) {
      lastBucketRef.current = bucket;
      setActiveIndex(bucket);
    }
  });

  const activeSuite = HOTEL_SUITES[activeIndex] ?? HOTEL_SUITES[0];

  return (
    <section
      id="stays-preview"
      className="border-t border-espresso/10 bg-alabaster"
    >
      {/* Generous Editorial Section Intro */}
      <div className="mx-auto max-w-7xl px-6 pb-12 pt-28 sm:pt-36 lg:px-10">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.28em] text-brass">
              Act III · Private Residences &amp; Stays
            </p>
            <EditorialTextReveal
              as="h2"
              className="font-serif text-4xl font-normal leading-[1.06] text-espresso sm:text-5xl lg:text-6xl"
              lines={[
                'Restful Pavilions Shaped',
                'Around Light & Terrace Views',
              ]}
            />
          </div>

          <div className="flex flex-col items-start gap-5 lg:items-end">
            <p className="max-w-md text-base leading-[1.75] text-stone lg:text-right">
              Reserve individual suites for intimate countryside retreats or full-estate buyouts for
              wedding guests and summit leadership.
            </p>
            <Link
              to="/stays"
              onMouseEnter={() => preloadImages(getRouteHeroImages('/stays'))}
              onFocus={() => preloadImages(getRouteHeroImages('/stays'))}
            >
              <MagneticButton variant="secondary" className="rounded-full">
                Explore All Stays &amp; Suites
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>
            </Link>
          </div>
        </div>
      </div>

      {/* Scroll-Transitioned Single-Column / Featured Architectural Showcase */}
      <div
        ref={scrollStageRef}
        className={prefersReducedMotion ? 'pb-28' : 'relative min-h-[210vh] pb-20'}
      >
        <div
          className={
            prefersReducedMotion
              ? 'mx-auto max-w-7xl px-6 lg:px-10'
              : 'sticky top-20 mx-auto max-w-7xl px-6 py-8 lg:px-10'
          }
        >
          {/* Tier Progress & Direct Selector Strip */}
          <div
            role="tablist"
            aria-label="Private Residence Tiers"
            className="mb-8 grid gap-3 sm:grid-cols-3"
          >
            {HOTEL_SUITES.map((suite, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={suite.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onMouseEnter={() => void preloadImage(suite.image)}
                  onFocus={() => void preloadImage(suite.image)}
                  onClick={() => setActiveIndex(idx)}
                  className={`relative flex items-center justify-between gap-3 rounded-xl border px-5 py-4 text-left transition-colors duration-300 ${
                    isActive
                      ? 'border-espresso text-alabaster'
                      : 'border-espresso/12 bg-linen/60 text-espresso hover:border-brass'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="stays-active-tier"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 300, damping: 30 }
                      }
                      className="absolute inset-0 rounded-xl bg-espresso"
                    />
                  )}
                  <div className="relative z-10 min-w-0">
                    <span
                      className={`block font-mono text-[10px] uppercase tracking-[0.2em] ${
                        isActive ? 'text-brass' : 'text-stone'
                      }`}
                    >
                      Tier {suite.tierNumber} · {suite.areaLabel}
                    </span>
                    <span className="mt-1 block truncate font-serif text-lg sm:text-xl">
                      {suite.name}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Spacious Featured Residence Card */}
          <div className="overflow-hidden rounded-3xl border border-espresso/12 bg-linen/70 shadow-[0_24px_70px_-30px_rgba(28,25,23,0.16)]">
            <AnimatePresence mode="wait">
              <motion.article
                key={activeSuite.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -14 }}
                transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
                className="grid items-stretch lg:grid-cols-12"
              >
                {/* Prominent Large Architectural Image Frame */}
                <div className="p-4 sm:p-6 lg:col-span-7 lg:p-8">
                  <Link
                    to="/stays"
                    onMouseEnter={() => preloadImages(getRouteHeroImages('/stays'))}
                    onFocus={() => preloadImages(getRouteHeroImages('/stays'))}
                    className="group relative block h-full min-h-[320px] overflow-hidden rounded-2xl bg-linen sm:min-h-[430px] lg:min-h-[500px]"
                  >
                    <motion.div
                      initial={prefersReducedMotion ? false : { scale: 1.04 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
                      className="absolute inset-0"
                    >
                      <EditorialImage
                        src={activeSuite.image}
                        alt={activeSuite.imageAlt}
                        className="h-full w-full"
                        imgClassName="transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
                      />
                    </motion.div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/50 via-transparent to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-alabaster">
                      <span className="inline-flex items-center gap-2 rounded-full bg-espresso/75 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] backdrop-blur-md">
                        <Eye className="h-3.5 w-3.5 text-brass" />
                        {activeSuite.viewSummary}
                      </span>
                    </div>
                  </Link>
                </div>

                {/* Spacious Editorial Details Column (All Original Copy & Micro-Labels Intact) */}
                <div className="flex flex-col justify-between p-6 pt-2 sm:p-10 lg:col-span-5 lg:border-l lg:border-espresso/10 lg:p-12">
                  <div>
                    <div className="flex items-center justify-between gap-4 border-b border-espresso/10 pb-4">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brass">
                        Tier {activeSuite.tierNumber}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-espresso">
                        <Maximize2 className="h-3.5 w-3.5 text-brass" />
                        {activeSuite.areaLabel}
                      </span>
                    </div>

                    <h3 className="mt-6 font-serif text-3xl font-normal leading-[1.1] text-espresso sm:text-4xl lg:text-[2.65rem]">
                      {activeSuite.name}
                    </h3>
                    <p className="mt-3 text-sm font-medium tracking-wide text-espresso/85 sm:text-base">
                      {activeSuite.tagline}
                    </p>

                    <p className="mt-6 text-sm leading-[1.8] text-stone sm:text-base">
                      {activeSuite.narrative}
                    </p>

                    <div className="mt-7 grid gap-4 rounded-2xl border border-espresso/10 bg-alabaster/80 p-5 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">
                          Occupancy
                        </span>
                        <span className="inline-flex items-center gap-2 font-medium text-espresso">
                          <BedDouble className="h-4 w-4 text-brass" />
                          {activeSuite.maxOccupancy}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t border-espresso/10 pt-3">
                        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone">
                          Bed Configuration
                        </span>
                        <span className="text-right text-xs font-medium text-espresso sm:text-sm">
                          {activeSuite.bedConfiguration}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-4">
                    <Link to="/stays">
                      <MagneticButton variant="primary" className="rounded-full">
                        Suite Details
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </MagneticButton>
                    </Link>
                    <span className="font-mono text-xs text-stone">
                      {String(activeIndex + 1).padStart(2, '0')} / 03
                    </span>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
