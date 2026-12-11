import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Compass, MapPin } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE, MagneticButton } from '../components/motion';
import { useEventConfig } from '../context/EventConfigContext';
import { WEDDING_ROOMS } from '../data/weddingRooms';
import { getRouteHeroImages, preloadImages } from '../utils/preloadImages';

interface NotFoundPageProps {
  variant?: 'route' | 'pavilion';
}

const QUICK_ROUTES = [
  {
    to: '/',
    label: 'Estate Overview',
    caption: 'Paddy valley sanctuary & residences',
  },
  {
    to: '/stays',
    label: 'Stays & Suites',
    caption: 'Three private architectural villas',
  },
  {
    to: '/events',
    label: 'Events & Galas',
    caption: 'Weddings, parties & summits',
  },
  {
    to: '/studio',
    label: 'Floor Plan Studio',
    caption: 'Interactive blueprint & table calculator',
  },
];

export function NotFoundPage({ variant = 'route' }: NotFoundPageProps) {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { lightingMode, openInquiry } = useEventConfig();

  const isPavilion = variant === 'pavilion';

  // Ensure mistyped client-side routes under SPA hosting carry noindex metadata while active
  useEffect(() => {
    const existingMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (existingMeta) {
      const prevContent = existingMeta.getAttribute('content');
      existingMeta.setAttribute('content', 'noindex, nofollow');
      return () => {
        if (prevContent !== null) {
          existingMeta.setAttribute('content', prevContent);
        } else {
          existingMeta.removeAttribute('content');
        }
      };
    }

    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      meta.remove();
    };
  }, []);

  const handlePrefetch = (path: string) => {
    preloadImages(getRouteHeroImages(path, lightingMode));
  };

  return (
    <section className="relative overflow-hidden bg-alabaster px-6 pb-24 pt-36 sm:px-10 lg:px-16">
      {/* Subtle architectural hairline accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto max-w-5xl border-t border-brass/25"
      />

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
        className="mx-auto max-w-4xl pt-12 text-center"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-brass">
          {isPavilion ? '404 · Pavilion Not Found' : '404 · Page Not Located'}
        </p>

        <h1 className="mt-4 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-espresso sm:text-6xl">
          {isPavilion
            ? 'This pavilion path could not be located.'
            : 'This pathway leads beyond the estate.'}
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-stone">
          {isPavilion
            ? 'The requested venue slug does not match one of our three Serendib Grand Pavilion event spaces. Explore a verified pavilion or return to the estate overview.'
            : 'The page you requested may have moved or the address may contain a typo. Return to the estate grounds or jump straight to one of our curated sections below.'}
        </p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-espresso/10 bg-linen/70 px-4 py-1.5 text-xs text-stone">
          <MapPin className="h-3.5 w-3.5 text-brass" />
          <span className="font-mono text-[11px] text-espresso/80">
            {location.pathname}
          </span>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link to="/" onMouseEnter={() => handlePrefetch('/')} onFocus={() => handlePrefetch('/')}>
            <MagneticButton variant="primary" className="rounded-full px-6 py-3">
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to Estate Home
            </MagneticButton>
          </Link>

          <MagneticButton
            variant="secondary"
            onClick={() => openInquiry()}
            className="rounded-full px-6 py-3"
          >
            Request Private Concierge
            <ArrowUpRight className="h-3.5 w-3.5" />
          </MagneticButton>
        </div>

        {/* Estate Quick Destinations */}
        <div className="mt-16 border-t border-espresso/10 pt-10 text-left">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-brass">
              Signature Estate Destinations
            </p>
            <Compass className="h-4 w-4 text-brass/70" />
          </div>

          <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_ROUTES.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onMouseEnter={() => handlePrefetch(item.to)}
                onFocus={() => handlePrefetch(item.to)}
                className="group rounded-2xl border border-espresso/10 bg-linen/55 p-4 transition-colors duration-300 hover:border-brass/45 hover:bg-linen"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-xl text-espresso transition-colors group-hover:text-brass">
                    {item.label}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-stone transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brass" />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-stone">{item.caption}</p>
              </Link>
            ))}
          </div>

          {/* Direct Pavilion Links */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
            <span className="mr-1 text-[11px] font-medium uppercase tracking-[0.18em] text-stone">
              Event Pavilions:
            </span>
            {WEDDING_ROOMS.map((room) => {
              const target = `/spaces/${room.slug}`;
              return (
                <Link
                  key={room.id}
                  to={target}
                  onMouseEnter={() => handlePrefetch(target)}
                  onFocus={() => handlePrefetch(target)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-espresso/15 bg-alabaster px-3.5 py-1.5 text-xs font-medium text-espresso transition-colors hover:border-brass hover:text-brass"
                >
                  <span>{room.name}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-70" />
                </Link>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
