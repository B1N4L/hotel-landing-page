import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, Compass, Mail, MapPin, Moon, Phone, Sun } from 'lucide-react';
import { useEventConfig } from '../../context/EventConfigContext';
import { WEDDING_ROOMS } from '../../data/weddingRooms';
import { getRouteHeroImages, preloadImages } from '../../utils/preloadImages';
import { EditorialTextReveal, MagneticButton, useSmoothScroll } from '../motion';

export function FooterSection() {
  const { scrollTo } = useSmoothScroll();
  const {
    selectedRoom,
    lightingMode,
    calculation,
    setSelectedRoomId,
    openInquiry,
  } = useEventConfig();

  const isNight = lightingMode === 'night';

  return (
    <footer className="border-t border-espresso/15 bg-espresso text-alabaster">
      {/* Upper Synchronized Event Brief Banner */}
      <div className="border-b border-alabaster/10 px-6 py-20 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.26em] text-brass">
              <Compass className="h-3.5 w-3.5" /> Private Architectural Dossier
            </p>
            <EditorialTextReveal
              as="h2"
              className="font-serif text-3xl font-normal leading-[1.08] text-alabaster sm:text-5xl"
              lines={[
                'Begin Your Celebration',
                'at Serendib Estate.',
              ]}
            />
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-alabaster/70">
              Reserve a private architectural site walk or submit your synchronized floor plan
              brief directly to our countryside weddings, galas, and corporate summits concierge.
            </p>
          </div>

          {/* Synchronized Configuration Card */}
          <div className="rounded-2xl border border-brass/35 bg-alabaster/[0.04] p-6 backdrop-blur-sm sm:p-8 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-alabaster/10 pb-3.5">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brass">
                Synchronized Setup Brief
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-alabaster/75">
                {isNight ? (
                  <Moon className="h-3 w-3 text-brass" />
                ) : (
                  <Sun className="h-3 w-3 text-brass" />
                )}
                {isNight ? 'Candlelit Gala' : 'Daylight Ceremony'}
              </span>
            </div>

            <h3 className="mt-4 font-serif text-2xl font-normal text-alabaster">
              {selectedRoom.name}
            </h3>
            <p className="mt-1.5 text-xs text-alabaster/75">
              {calculation.guestCount} Guests · {calculation.seatingStyle.label}
            </p>
            <p className="mt-1 text-xs font-medium text-brass">
              {calculation.summaryText}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <MagneticButton
                variant="light"
                onClick={() => openInquiry()}
                className="rounded-full"
              >
                Request This Setup
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>
              <Link
                to="/studio"
                className="rounded-full border border-alabaster/20 px-4 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-alabaster/80 transition-colors hover:border-brass hover:text-alabaster"
              >
                Adjust in Studio
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Lower Editorial Directory */}
      <div className="px-6 py-16 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Estate Identity */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-brass" />
              <span className="font-serif text-2xl tracking-wide text-alabaster">
                Serendib Grand Pavilion
              </span>
            </div>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-alabaster/65">
              A Geoffrey Bawa-inspired countryside estate sanctuary uniting limestone colonnades,
              Burmese teak pavilions, emerald paddy terraces, and bespoke hospitality.
            </p>
            <div className="mt-5 space-y-2 text-xs text-alabaster/75">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-brass" />
                Paddy Valley Estate, Matale District 21000, Sri Lanka
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-brass" />
                events@serendibpavilion.lk
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-brass" />
                +94 66 227 8900
              </p>
            </div>
          </div>

          {/* The 3 Pavilions */}
          <div className="lg:col-span-4">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brass">
              Signature Pavilions
            </h3>
            <ul className="mt-4 space-y-3">
              {WEDDING_ROOMS.map((room) => (
                <li key={room.id}>
                  <Link
                    to={`/spaces/${room.slug}`}
                    onMouseEnter={() =>
                      preloadImages(getRouteHeroImages(`/spaces/${room.slug}`, lightingMode))
                    }
                    onFocus={() =>
                      preloadImages(getRouteHeroImages(`/spaces/${room.slug}`, lightingMode))
                    }
                    onClick={() => setSelectedRoomId(room.id)}
                    className="group flex w-full items-baseline justify-between border-b border-alabaster/10 pb-2 text-left transition-colors hover:border-brass/50"
                  >
                    <span className="font-serif text-base text-alabaster/90 group-hover:text-brass">
                      {room.name}
                    </span>
                    <span className="font-mono text-[11px] text-alabaster/55">
                      {room.areaLabel}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation & Top Return */}
          <div className="flex flex-col justify-between lg:col-span-4">
            <div>
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brass">
                Explore the Estate
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs uppercase tracking-[0.18em] text-alabaster/75">
                <li>
                  <Link
                    to="/"
                    onMouseEnter={() => preloadImages(getRouteHeroImages('/'))}
                    onFocus={() => preloadImages(getRouteHeroImages('/'))}
                    className="transition-colors hover:text-brass"
                  >
                    Estate Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/stays"
                    onMouseEnter={() => preloadImages(getRouteHeroImages('/stays'))}
                    onFocus={() => preloadImages(getRouteHeroImages('/stays'))}
                    className="transition-colors hover:text-brass"
                  >
                    Stays &amp; Suites
                  </Link>
                </li>
                <li>
                  <Link
                    to="/events"
                    onMouseEnter={() => preloadImages(getRouteHeroImages('/events'))}
                    onFocus={() => preloadImages(getRouteHeroImages('/events'))}
                    className="transition-colors hover:text-brass"
                  >
                    Weddings, Galas &amp; Summits
                  </Link>
                </li>
                <li>
                  <Link
                    to="/studio"
                    onMouseEnter={() => preloadImages(getRouteHeroImages('/studio'))}
                    onFocus={() => preloadImages(getRouteHeroImages('/studio'))}
                    className="transition-colors hover:text-brass"
                  >
                    Floor Plan &amp; Guest Studio
                  </Link>
                </li>
              </ul>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => scrollTo(0)}
                className="inline-flex items-center gap-2 rounded-full border border-alabaster/20 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-alabaster/75 transition-colors hover:border-brass hover:text-alabaster"
              >
                <ArrowUp className="h-3 w-3 text-brass" />
                Return to Top
              </button>
            </div>
          </div>
        </div>

        {/* Colophon */}
        <div className="mx-auto mt-14 flex max-w-7xl flex-col items-start justify-between gap-3 border-t border-alabaster/10 pt-6 text-[11px] text-alabaster/50 sm:flex-row sm:items-center">
          <p>© 2026 Serendib Grand Pavilion · Paddy Valley Estate, Sri Lanka</p>
          <p>Tropical Modernism · Stays, Weddings, Galas &amp; Executive Summits</p>
        </div>
      </div>
    </footer>
  );
}
