import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { useEventConfig } from '../../context/EventConfigContext';
import { WEDDING_ROOMS } from '../../data/weddingRooms';
import { getRouteHeroImages, preloadImages } from '../../utils/preloadImages';
import { preloadRouteModule } from '../../utils/routeLoaders';
import { EDITORIAL_EASE, MagneticButton } from '../motion';

export function Navbar() {
  const { openInquiry, setSelectedRoomId, lightingMode } = useEventConfig();
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const location = useLocation();

  const [hidden, setHidden] = useState(false);
  const [elevated, setElevated] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [spacesOpen, setSpacesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHidden(false);
    setMobileMenuOpen(false);
    setSpacesOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSpacesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    const delta = latest - previous;

    setElevated(latest > 32);

    if (prefersReducedMotion) {
      setHidden(false);
      return;
    }

    if (latest <= 100) {
      setHidden(false);
    } else if (delta > 5) {
      setHidden(true);
      setMobileMenuOpen(false);
      setSpacesOpen(false);
    } else if (delta < -5) {
      setHidden(false);
    }
  });

  const isRouteActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const handlePrefetch = (path: string) => {
    preloadRouteModule(path);
    preloadImages(getRouteHeroImages(path, lightingMode));
  };

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? '-120%' : '0%' }}
      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
      className="pointer-events-none fixed inset-x-0 top-4 z-50 px-4 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-6xl">
        <nav
          aria-label="Primary Navigation"
          className={`pointer-events-auto flex items-center justify-between gap-4 rounded-full border px-4 py-2.5 transition-all duration-500 ease-editorial sm:px-6 ${
            elevated
              ? 'border-espresso/15 bg-alabaster/90 shadow-[0_14px_40px_-16px_rgba(28,25,23,0.18)] backdrop-blur-xl'
              : 'border-espresso/10 bg-alabaster/80 shadow-[0_8px_28px_-14px_rgba(28,25,23,0.1)] backdrop-blur-md'
          }`}
        >
          {/* Minimal Brand Wordmark */}
          <Link
            to="/"
            className="group inline-flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-alabaster"
          >
            <span className="h-2 w-2 rounded-full bg-brass transition-transform duration-300 group-hover:scale-125" />
            <span className="font-serif text-lg font-medium tracking-wide text-espresso sm:text-xl">
              Serendib Grand Pavilion
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden items-center gap-6 lg:flex">
            <Link
              to="/"
              onMouseEnter={() => handlePrefetch('/')}
              onFocus={() => handlePrefetch('/')}
              className={`relative py-1 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 ${
                isRouteActive('/')
                  ? 'text-espresso after:w-full'
                  : 'text-stone hover:text-espresso after:w-0 hover:after:w-full'
              } after:absolute after:bottom-0 after:left-0 after:h-px after:bg-brass after:transition-all after:duration-300`}
            >
              Home
            </Link>

            {/* Spaces Dropdown */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => {
                setSpacesOpen(true);
                WEDDING_ROOMS.forEach((room) => handlePrefetch(`/spaces/${room.slug}`));
              }}
              onMouseLeave={() => setSpacesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setSpacesOpen((prev) => !prev)}
                onFocus={() =>
                  WEDDING_ROOMS.forEach((room) => handlePrefetch(`/spaces/${room.slug}`))
                }
                aria-expanded={spacesOpen}
                aria-haspopup="menu"
                className={`relative inline-flex items-center gap-1 py-1 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 ${
                  isRouteActive('/spaces')
                    ? 'text-espresso after:w-full'
                    : 'text-stone hover:text-espresso after:w-0 hover:after:w-full'
                } after:absolute after:bottom-0 after:left-0 after:h-px after:bg-brass after:transition-all after:duration-300`}
              >
                Spaces
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    spacesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {spacesOpen && (
                  <motion.div
                    role="menu"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: 4 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    className="absolute left-0 top-full mt-3 w-72 rounded-2xl border border-espresso/15 bg-alabaster/95 p-2 shadow-xl backdrop-blur-xl"
                  >
                    {WEDDING_ROOMS.map((room) => (
                      <Link
                        key={room.id}
                        role="menuitem"
                        to={`/spaces/${room.slug}`}
                        onMouseEnter={() => handlePrefetch(`/spaces/${room.slug}`)}
                        onFocus={() => handlePrefetch(`/spaces/${room.slug}`)}
                        onClick={() => {
                          setSelectedRoomId(room.id);
                          setSpacesOpen(false);
                        }}
                        className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 transition-colors ${
                          location.pathname === `/spaces/${room.slug}`
                            ? 'bg-espresso text-alabaster'
                            : 'text-espresso hover:bg-linen'
                        }`}
                      >
                        <div>
                          <span className="block font-serif text-base leading-tight">
                            {room.name}
                          </span>
                          <span
                            className={`mt-0.5 block text-[10px] ${
                              location.pathname === `/spaces/${room.slug}`
                                ? 'text-brass'
                                : 'text-stone'
                            }`}
                          >
                            {room.areaLabel} · Max {room.capacities.theatre} Theatre
                          </span>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-brass" />
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {[
              { label: 'Stays', to: '/stays' },
              { label: 'Events', to: '/events' },
              { label: 'Floor Plan Studio', to: '/studio' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onMouseEnter={() => handlePrefetch(item.to)}
                onFocus={() => handlePrefetch(item.to)}
                className={`relative py-1 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 ${
                  isRouteActive(item.to)
                    ? 'text-espresso after:w-full'
                    : 'text-stone hover:text-espresso after:w-0 hover:after:w-full'
                } after:absolute after:bottom-0 after:left-0 after:h-px after:bg-brass after:transition-all after:duration-300`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* CTA & Mobile Menu Toggle */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <MagneticButton
                variant="primary"
                strength={0.22}
                onClick={() => openInquiry()}
                className="rounded-full px-5 py-2.5 text-[11px]"
              >
                Request This Setup
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-espresso/15 bg-linen/70 text-espresso transition-colors hover:border-brass lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {/* Mobile Glass Dropdown */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            className="pointer-events-auto mt-2 rounded-2xl border border-espresso/15 bg-alabaster/95 p-5 shadow-xl backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-2.5">
              <Link
                to="/"
                className="border-b border-espresso/10 pb-2 text-xs font-medium uppercase tracking-[0.2em] text-espresso"
              >
                Home
              </Link>

              <div className="border-b border-espresso/10 pb-2.5">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-brass">
                  Event Spaces
                </span>
                <div className="mt-2 flex flex-col gap-1.5 pl-2">
                  {WEDDING_ROOMS.map((room) => (
                    <Link
                      key={room.id}
                      to={`/spaces/${room.slug}`}
                      onClick={() => setSelectedRoomId(room.id)}
                      className="flex items-center justify-between text-xs text-espresso hover:text-brass"
                    >
                      <span>{room.name}</span>
                      <span className="font-mono text-[10px] text-stone">{room.areaLabel}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                to="/stays"
                className="border-b border-espresso/10 pb-2 text-xs font-medium uppercase tracking-[0.2em] text-espresso"
              >
                Stays &amp; Suites
              </Link>
              <Link
                to="/events"
                className="border-b border-espresso/10 pb-2 text-xs font-medium uppercase tracking-[0.2em] text-espresso"
              >
                Events &amp; Celebrations
              </Link>
              <Link
                to="/studio"
                className="border-b border-espresso/10 pb-2 text-xs font-medium uppercase tracking-[0.2em] text-espresso"
              >
                Floor Plan Studio
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openInquiry();
                }}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-espresso px-5 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-alabaster transition-colors hover:bg-brass"
              >
                Request This Setup
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.header>
  );
}
