import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Compass,
  Maximize2,
  Mic2,
  Moon,
  Ruler,
  Sliders,
  Sparkles,
  Sun,
  Trees,
  Users,
  Volume2,
  Wind,
  Zap,
} from 'lucide-react';
import {
  EDITORIAL_EASE,
  EditorialImage,
  MagneticButton,
  TopStraddlingTitle,
} from '../components/motion';
import { useEventConfig } from '../context/EventConfigContext';
import { EVENT_OCCASIONS } from '../data/eventOccasions';
import {
  buildSpaceDetailJsonLd,
  getRouteSeo,
  type SeoRouteKey,
} from '../data/seoConfig';
import { WEDDING_ROOMS } from '../data/weddingRooms';
import { usePageMeta } from '../hooks/usePageMeta';
import { NotFoundPage } from './NotFoundPage';

export function SpaceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const {
    lightingMode,
    setLightingMode,
    setSelectedRoomId,
    openInquiry,
  } = useEventConfig();

  const room = WEDDING_ROOMS.find((r) => r.slug === slug);
  const routeKey = room ? (`/spaces/${room.slug}` as SeoRouteKey) : null;
  const routeMeta = routeKey ? getRouteSeo(routeKey) : null;
  const jsonLd = useMemo(() => (room ? buildSpaceDetailJsonLd(room) : undefined), [room]);

  usePageMeta({
    title: routeMeta?.title ?? 'Serendib Grand Pavilion',
    description: routeMeta?.description ?? '',
    path: routeKey ?? '/',
    keywords: routeMeta?.keywords,
    ogImage: room ? (lightingMode === 'night' ? room.images.night : room.images.day) : undefined,
    ogImageAlt: room ? (lightingMode === 'night' ? room.images.nightAlt : room.images.dayAlt) : undefined,
    jsonLd,
    enabled: Boolean(room),
  });

  if (!room) {
    return <NotFoundPage variant="pavilion" />;
  }

  const isNight = lightingMode === 'night';
  const EnvironmentIcon = room.environmentBadge === 'Outdoor' ? Trees : Building2;
  const otherRooms = WEDDING_ROOMS.filter((r) => r.id !== room.id);

  const handleConfigureInStudio = () => {
    setSelectedRoomId(room.id);
    navigate('/studio');
  };

  const handleRequestSpace = () => {
    openInquiry({ roomId: room.id, lightingMode });
  };

  const technicalEntries = [
    { label: 'AV & Projection', value: room.technicalSpecs.avSystem, Icon: Mic2 },
    { label: 'Lighting Control', value: room.technicalSpecs.lightingControl, Icon: Sliders },
    { label: 'Rigging & Power', value: room.technicalSpecs.riggingAndPower, Icon: Zap },
    { label: 'Acoustics', value: room.technicalSpecs.acoustics, Icon: Volume2 },
    { label: 'Climate & Shelter', value: room.technicalSpecs.climateAndShelter, Icon: Wind },
  ];

  return (
    <div>
      {/* Full-Bleed Straddling & Scroll-Drifting Title Hero with Daylight / Candlelight Switcher */}
      <TopStraddlingTitle
        eyebrow={`Pavilion ${room.indexLabel} · ${room.subtitle}`}
        title={room.name}
        subtitle={isNight ? room.nightMoodNote : room.dayMoodNote}
        imageSrc={isNight ? room.images.night : room.images.day}
        imageAlt={isNight ? room.images.nightAlt : room.images.dayAlt}
        minHeightClassName="min-h-[72vh] sm:min-h-[80vh]"
        titleSizeClassName="text-4xl sm:text-6xl lg:text-[5.25rem]"
        mediaLayer={
          <AnimatePresence mode="sync" initial={false}>
            <motion.div
              key={`${room.id}-${lightingMode}`}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
              transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
              className="absolute inset-0"
            >
              <EditorialImage
                src={isNight ? room.images.night : room.images.day}
                alt={isNight ? room.images.nightAlt : room.images.dayAlt}
                priority
                className="h-full w-full"
              />
            </motion.div>
          </AnimatePresence>
        }
        topActions={
          <>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-alabaster/25 bg-espresso/45 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-alabaster backdrop-blur-md transition-colors hover:border-brass hover:text-brass"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Estate
            </Link>

            <div
              role="group"
              aria-label="Hero Lighting Mode"
              className="inline-flex rounded-full border border-alabaster/25 bg-espresso/65 p-1 backdrop-blur-md"
            >
              {(
                [
                  { mode: 'day' as const, label: 'Daylight Ceremony', Icon: Sun },
                  { mode: 'night' as const, label: 'Candlelit Gala', Icon: Moon },
                ] as const
              ).map(({ mode, label, Icon }) => {
                const active = lightingMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setLightingMode(mode)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                      active
                        ? 'bg-brass text-alabaster'
                        : 'text-alabaster/75 hover:text-alabaster'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>
          </>
        }
        bottomContent={
          <div className="flex flex-wrap gap-3">
            <MagneticButton
              variant="light"
              onClick={handleConfigureInStudio}
              className="rounded-full"
            >
              Configure in Floor Plan Studio
              <Compass className="h-3.5 w-3.5" />
            </MagneticButton>
            <MagneticButton
              variant="ghost-light"
              onClick={handleRequestSpace}
              className="rounded-full"
            >
              Request This Space
              <ArrowUpRight className="h-3.5 w-3.5" />
            </MagneticButton>
          </div>
        }
      />

      {/* Dimensions, Capacity Matrix & Architectural Narrative */}
      <section className="bg-alabaster px-6 py-24 sm:py-28 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-12">
          {/* Left Narrative & Occasions */}
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-brass">
              Architectural Character
            </p>
            <h2 className="mt-3 font-serif text-3xl font-normal text-espresso sm:text-4xl lg:text-5xl">
              Proportion, Sightlines &amp; Materiality
            </h2>
            <p className="mt-6 text-base leading-[1.8] text-stone sm:text-lg">
              {room.architecturalNarrative}
            </p>

            {/* Ideal Occasion Tags */}
            <div className="mt-10 border-t border-espresso/10 pt-8">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-stone">
                Ideal Occasions Supported
              </span>
              <div className="mt-3.5 flex flex-wrap gap-3">
                {room.supportedEventTypes.map((occId) => {
                  const occ = EVENT_OCCASIONS.find((o) => o.id === occId);
                  if (!occ) return null;
                  return (
                    <Link
                      key={occ.id}
                      to="/events"
                      className="inline-flex items-center gap-2 rounded-full border border-brass/40 bg-linen/80 px-4 py-2 text-xs font-medium text-espresso transition-colors hover:border-brass hover:bg-brass/15 sm:text-sm"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-brass" />
                      {occ.title}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Signature Materials */}
            <div className="mt-8">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-stone">
                Signature Materiality
              </span>
              <div className="mt-3.5 flex flex-wrap gap-2.5">
                {room.architecturalMaterials.map((mat) => (
                  <span
                    key={mat}
                    className="rounded-full border border-espresso/15 bg-alabaster px-4 py-1.5 text-xs text-stone sm:text-sm"
                  >
                    {mat}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Capacity & Dimensions Matrix */}
          <div className="rounded-2xl border border-espresso/15 bg-linen/75 p-7 sm:p-9 lg:col-span-5">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-brass">
              Architectural Dimensions &amp; Capacities
            </span>

            <div className="mt-6 grid grid-cols-2 gap-5 border-b border-espresso/10 pb-7">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-stone">
                  <Maximize2 className="h-3.5 w-3.5 text-brass" /> Floor Area
                </span>
                <p className="mt-1.5 font-serif text-3xl text-espresso">{room.areaLabel}</p>
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-stone">
                  <Ruler className="h-3.5 w-3.5 text-brass" /> Dimensions
                </span>
                <p className="mt-1.5 font-serif text-2xl text-espresso">{room.dimensionsLabel}</p>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-[0.18em] text-stone">
                  Ceiling Span
                </span>
                <p className="mt-1.5 text-sm font-medium text-espresso sm:text-base">
                  {room.ceilingHeight}
                </p>
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-stone">
                  <EnvironmentIcon className="h-3.5 w-3.5 text-brass" /> Setting
                </span>
                <p className="mt-1.5 text-sm font-medium text-espresso sm:text-base">
                  {room.environmentBadge}
                </p>
              </div>
            </div>

            <div className="mt-7">
              <span className="block text-[11px] uppercase tracking-[0.18em] text-stone">
                Maximum Guest Envelope
              </span>
              <div className="mt-3.5 grid grid-cols-3 gap-3">
                {[
                  { label: 'Banquet', value: room.capacities.banquet },
                  { label: 'Theatre', value: room.capacities.theatre },
                  { label: 'Cocktail', value: room.capacities.cocktail },
                ].map((cap) => (
                  <div
                    key={cap.label}
                    className="rounded-xl border border-espresso/12 bg-alabaster p-4"
                  >
                    <span className="flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-stone">
                      <Users className="h-3 w-3 text-brass" />
                      {cap.label}
                    </span>
                    <span className="mt-1.5 block font-sans text-xl font-semibold tabular-nums text-espresso">
                      Max {cap.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <MagneticButton
                variant="primary"
                onClick={handleConfigureInStudio}
                className="w-full rounded-full"
              >
                Configure in Floor Plan Studio
                <Compass className="h-3.5 w-3.5" />
              </MagneticButton>
              <MagneticButton
                variant="secondary"
                onClick={handleRequestSpace}
                className="w-full rounded-full"
              >
                Request This Space
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>

      {/* Acoustic, AV & Lighting Technical Specifications */}
      <section className="border-t border-espresso/10 bg-linen/65 px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-brass">
            Production &amp; Engineering
          </p>
          <h2 className="mt-2 font-serif text-3xl font-normal text-espresso sm:text-4xl lg:text-5xl">
            Acoustic, Lighting &amp; AV Specifications
          </h2>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {technicalEntries.map(({ label, value, Icon }) => (
              <div
                key={label}
                className="rounded-2xl border border-espresso/12 bg-alabaster p-6"
              >
                <Icon className="h-4 w-4 text-brass" />
                <h3 className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-espresso">
                  {label}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-stone">{value}</p>
              </div>
            ))}
          </div>

          {/* Explore Other Spaces */}
          <div className="mt-16 border-t border-espresso/10 pt-12">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-stone">
              Explore Other Estate Pavilions
            </span>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {otherRooms.map((other) => (
                <Link
                  key={other.id}
                  to={`/spaces/${other.slug}`}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-espresso/12 bg-alabaster p-6 transition-colors hover:border-brass"
                >
                  <div>
                    <span className="font-mono text-xs uppercase tracking-[0.18em] text-brass">
                      {other.indexLabel} · {other.areaLabel}
                    </span>
                    <h3 className="mt-1.5 font-serif text-2xl text-espresso group-hover:text-brass">
                      {other.name}
                    </h3>
                    <p className="mt-1 text-sm text-stone">{other.subtitle}</p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-stone transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brass" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
