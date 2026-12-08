import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Building2,
  Maximize2,
  Moon,
  Ruler,
  Sun,
  Trees,
  Users,
} from 'lucide-react';
import { useEventConfig } from '../../context/EventConfigContext';
import { WEDDING_ROOMS } from '../../data/weddingRooms';
import { preloadImages } from '../../utils/preloadImages';
import { EDITORIAL_EASE, EditorialImage, EditorialTextReveal, MagneticButton } from '../motion';

export function RoomsShowcaseSection() {
  const prefersReducedMotion = useReducedMotion();
  const {
    selectedRoomId,
    setSelectedRoomId: onSelectRoom,
    lightingMode,
    setLightingMode: onChangeLighting,
    openInquiry,
  } = useEventConfig();
  const activeRoom =
    WEDDING_ROOMS.find((room) => room.id === selectedRoomId) ?? WEDDING_ROOMS[0];
  const isNight = lightingMode === 'night';

  const EnvironmentIcon = activeRoom.environmentBadge === 'Outdoor' ? Trees : Building2;

  return (
    <section
      id="spaces"
      className="border-t border-espresso/10 bg-linen/55 px-6 py-28 sm:py-36 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Intro */}
        <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.26em] text-brass">
              Act II · Three Architectural Pavilions
            </p>
            <EditorialTextReveal
              as="h2"
              className="font-serif text-3xl font-normal leading-[1.08] text-espresso sm:text-5xl"
              lines={[
                'Spaces Shaped by Light,',
                'Gardens & Ceremony Scale',
              ]}
            />
          </div>

          {/* Signature Daylight Ceremony / Candlelit Gala Toggle Pill */}
          <div
            role="group"
            aria-label="Ambient Lighting Mode"
            className={`relative inline-flex self-start rounded-full border p-1 transition-colors duration-700 ease-editorial lg:self-auto ${
              isNight
                ? 'border-brass/40 bg-espresso text-alabaster'
                : 'border-espresso/15 bg-alabaster text-espresso'
            }`}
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
                  onClick={() => onChangeLighting(mode)}
                  aria-pressed={active}
                  className={`relative z-10 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-300 ${
                    active
                      ? isNight
                        ? 'text-espresso'
                        : 'text-alabaster'
                      : isNight
                        ? 'text-alabaster/70 hover:text-alabaster'
                        : 'text-stone hover:text-espresso'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lighting-mode-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 320, damping: 32 }
                      }
                      className={`absolute inset-0 -z-10 rounded-full ${
                        isNight ? 'bg-brass' : 'bg-espresso'
                      }`}
                    />
                  )}
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Shared-Element Tab Switcher */}
        <div
          role="tablist"
          aria-label="Wedding and Convention Spaces"
          className="mb-8 grid gap-2 border-b border-espresso/15 pb-4 sm:grid-cols-3"
        >
          {WEDDING_ROOMS.map((room) => {
            const isActive = room.id === activeRoom.id;
            return (
                <button
                key={room.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onMouseEnter={() => preloadImages([room.images.day, room.images.night])}
                onFocus={() => preloadImages([room.images.day, room.images.night])}
                onClick={() => onSelectRoom(room.id)}
                className={`relative flex items-center justify-between gap-3 rounded-xl px-5 py-4 text-left transition-colors duration-300 ${
                  isActive
                    ? 'text-alabaster'
                    : 'bg-alabaster/70 text-espresso hover:bg-alabaster'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-room-tab"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 300, damping: 30 }
                    }
                    className="absolute inset-0 -z-0 rounded-xl bg-espresso shadow-md"
                  />
                )}
                <div className="relative z-10">
                  <span
                    className={`block font-mono text-[10px] tracking-[0.2em] ${
                      isActive ? 'text-brass' : 'text-stone'
                    }`}
                  >
                    {room.indexLabel} · {room.areaLabel}
                  </span>
                  <span className="mt-1 block font-serif text-xl font-normal">
                    {room.shortName}
                  </span>
                </div>
                <span
                  className={`relative z-10 rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] ${
                    isActive
                      ? 'border-alabaster/25 text-alabaster/90'
                      : 'border-espresso/15 text-stone'
                  }`}
                >
                  Max {room.capacities.theatre}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sticky Split-Screen Showcase Card with Ambient Lighting Tone Shift */}
        <div
          className={`relative overflow-hidden rounded-2xl border transition-colors duration-700 ease-editorial ${
            isNight
              ? 'border-brass/35 bg-espresso text-alabaster shadow-[0_24px_70px_-25px_rgba(28,25,23,0.65)]'
              : 'border-espresso/12 bg-alabaster text-espresso shadow-[0_20px_60px_-28px_rgba(28,25,23,0.16)]'
          }`}
        >
          {/* Subtle Ambient Glow Layer */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full blur-3xl transition-opacity duration-700 ${
              isNight ? 'bg-brass/20 opacity-100' : 'bg-brass/10 opacity-60'
            }`}
          />

          <div className="relative grid lg:grid-cols-12">
            {/* Left Column: Sticky Crossfading Architectural Stage */}
            <div className="p-4 sm:p-6 lg:sticky lg:top-24 lg:col-span-7 lg:self-start lg:p-8">
              <div className="relative aspect-[16/11] min-h-[320px] w-full overflow-hidden rounded-xl bg-espresso/10 sm:min-h-[420px] lg:min-h-[500px]">
                <AnimatePresence mode="sync" initial={false}>
                  <motion.div
                    key={`${activeRoom.id}-${lightingMode}`}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                    transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
                    className="absolute inset-0"
                  >
                    <EditorialImage
                      src={isNight ? activeRoom.images.night : activeRoom.images.day}
                      alt={isNight ? activeRoom.images.nightAlt : activeRoom.images.dayAlt}
                      className="h-full w-full"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Subtle Gradient Scrim & Live Lighting Caption */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/15 to-transparent" />

                <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 sm:inset-x-6 sm:bottom-5">
                  <div className="max-w-md">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-espresso/75 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-alabaster backdrop-blur-md">
                      {isNight ? (
                        <Moon className="h-3 w-3 text-brass" />
                      ) : (
                        <Sun className="h-3 w-3 text-brass" />
                      )}
                      {isNight ? 'Candlelit Gala Lighting' : 'Estate Daylight Ceremony'}
                    </span>
                    <p className="mt-2.5 text-xs leading-relaxed text-alabaster/90 sm:text-sm">
                      {isNight ? activeRoom.nightMoodNote : activeRoom.dayMoodNote}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Animated Specs, Architectural Details & CTA */}
            <div className="flex flex-col justify-between p-6 pt-3 sm:p-9 lg:col-span-5 lg:border-l lg:border-current/10 lg:p-11">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeRoom.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                >
                  {/* Indoor / Outdoor Badge + Index */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] ${
                        isNight
                          ? 'border-brass/45 bg-brass/15 text-brass'
                          : 'border-espresso/15 bg-linen text-espresso'
                      }`}
                    >
                      <EnvironmentIcon className="h-3 w-3 text-brass" />
                      {activeRoom.environmentBadge}
                    </span>
                    <span className="font-mono text-xs tracking-widest text-brass">
                      SPACE {activeRoom.indexLabel} / 03
                    </span>
                  </div>

                  {/* Title & Narrative */}
                  <h3 className="mt-5 font-serif text-3xl font-normal leading-tight sm:text-4xl lg:text-[2.5rem]">
                    {activeRoom.name}
                  </h3>
                  <p
                    className={`mt-2 text-xs uppercase tracking-[0.18em] ${
                      isNight ? 'text-alabaster/65' : 'text-stone'
                    }`}
                  >
                    {activeRoom.subtitle}
                  </p>

                  <p
                    className={`mt-5 text-sm leading-[1.8] sm:text-base ${
                      isNight ? 'text-alabaster/85' : 'text-stone'
                    }`}
                  >
                    {activeRoom.narrative}
                  </p>

                  {/* Animated Key Specs Grid */}
                  <div
                    className={`mt-8 grid grid-cols-2 gap-4 border-y py-6 ${
                      isNight ? 'border-alabaster/15' : 'border-espresso/10'
                    }`}
                  >
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] ${
                          isNight ? 'text-alabaster/60' : 'text-stone'
                        }`}
                      >
                        <Maximize2 className="h-3 w-3 text-brass" /> Floor Area
                      </span>
                      <p className="mt-1 font-serif text-2xl font-normal">
                        {activeRoom.areaLabel}
                      </p>
                    </div>

                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] ${
                          isNight ? 'text-alabaster/60' : 'text-stone'
                        }`}
                      >
                        <Ruler className="h-3 w-3 text-brass" /> Ceiling Span
                      </span>
                      <p className="mt-1 font-serif text-xl font-normal leading-snug">
                        {activeRoom.ceilingHeight}
                      </p>
                    </div>

                    <div className="col-span-2 grid grid-cols-3 gap-3 pt-2">
                      {[
                        { label: 'Banquet', value: activeRoom.capacities.banquet },
                        { label: 'Theatre', value: activeRoom.capacities.theatre },
                        { label: 'Cocktail', value: activeRoom.capacities.cocktail },
                      ].map((cap) => (
                        <div
                          key={cap.label}
                          className={`rounded-xl border p-3 transition-colors duration-500 ${
                            isNight
                              ? 'border-alabaster/10 bg-alabaster/5'
                              : 'border-espresso/10 bg-linen/70'
                          }`}
                        >
                          <span
                            className={`flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] ${
                              isNight ? 'text-alabaster/60' : 'text-stone'
                            }`}
                          >
                            <Users className="h-2.5 w-2.5 text-brass" />
                            {cap.label}
                          </span>
                          <span className="mt-1 block font-sans text-lg font-semibold tabular-nums">
                            Max {cap.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Materiality Tags */}
                  <div className="mt-6">
                    <span
                      className={`block text-[10px] uppercase tracking-[0.18em] ${
                        isNight ? 'text-alabaster/60' : 'text-stone'
                      }`}
                    >
                      Signature Materiality
                    </span>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {activeRoom.architecturalMaterials.map((material) => (
                        <span
                          key={material}
                          className={`rounded-full border px-3 py-1 text-[11px] ${
                            isNight
                              ? 'border-alabaster/15 text-alabaster/80'
                              : 'border-espresso/12 text-stone'
                          }`}
                        >
                          {material}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* CTA */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 pt-4">
                <div className="flex flex-wrap items-center gap-3">
                  <MagneticButton
                    variant={isNight ? 'light' : 'primary'}
                    onClick={() => openInquiry({ roomId: activeRoom.id, lightingMode })}
                    className="rounded-full"
                  >
                    Request This Setup
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </MagneticButton>
                  <Link
                    to={`/spaces/${activeRoom.slug}`}
                    onMouseEnter={() =>
                      preloadImages([activeRoom.images.day, activeRoom.images.night])
                    }
                    onFocus={() =>
                      preloadImages([activeRoom.images.day, activeRoom.images.night])
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-3 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                      isNight
                        ? 'border-alabaster/30 text-alabaster hover:border-brass hover:text-brass'
                        : 'border-espresso/20 text-espresso hover:border-brass hover:text-brass'
                    }`}
                  >
                    Explore Space Details
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <span
                  className={`text-[11px] ${
                    isNight ? 'text-alabaster/60' : 'text-stone'
                  }`}
                >
                  {activeRoom.shortName} · {isNight ? 'Evening' : 'Daylight'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
