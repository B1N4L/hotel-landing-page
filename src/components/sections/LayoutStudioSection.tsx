import { Link } from 'react-router-dom';
import { type RefObject, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Compass,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEventConfig } from '../../context/EventConfigContext';
import { ErrorBoundary } from '../ErrorBoundary';
import {
  SEATING_STYLES,
  ZONE_DEFINITIONS,
  ZoneId,
} from '../../data/layoutCalculator';
import { WEDDING_ROOMS } from '../../data/weddingRooms';
import { EDITORIAL_EASE, EditorialTextReveal, MagneticButton, useSmoothScroll } from '../motion';
import { AnimatedCounter } from './AnimatedCounter';
import {
  ClusterId,
  ClusterOffsets,
  DEFAULT_CLUSTER_OFFSETS,
  FloorPlanSvg,
  Point,
  ZonePositions,
  getDefaultZonePositions,
} from './FloorPlanSvg';

type StudioStepKey = 'pavilion' | 'guests' | 'seating' | 'zones';

interface LayoutStudioSectionProps {
  standalone?: boolean;
}

export function LayoutStudioSection({ standalone = false }: LayoutStudioSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const {
    selectedRoomId,
    setSelectedRoomId: onSelectRoom,
    guestCount,
    setGuestCount: onChangeGuestCount,
    seatingStyleId,
    setSeatingStyleId: onChangeSeatingStyle,
    zones,
    toggleZone: onToggleZone,
    calculation,
    openInquiry,
  } = useEventConfig();

  const [activeStep, setActiveStep] = useState<StudioStepKey>('pavilion');
  const pavilionRef = useRef<HTMLDivElement | null>(null);
  const guestsRef = useRef<HTMLDivElement | null>(null);
  const seatingRef = useRef<HTMLDivElement | null>(null);
  const zonesRef = useRef<HTMLDivElement | null>(null);
  const guestInputRef = useRef<HTMLInputElement | null>(null);

  const [zonePositions, setZonePositions] = useState<ZonePositions>(() =>
    getDefaultZonePositions(selectedRoomId)
  );
  const [clusterOffsets, setClusterOffsets] = useState<ClusterOffsets>(
    DEFAULT_CLUSTER_OFFSETS
  );
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [hasCustomPositions, setHasCustomPositions] = useState(false);

  // Reset blueprint drag positions cleanly when switching rooms
  useEffect(() => {
    setZonePositions(getDefaultZonePositions(selectedRoomId));
    setClusterOffsets(DEFAULT_CLUSTER_OFFSETS);
    setSelectedTableId(null);
    setHasCustomPositions(false);
  }, [selectedRoomId]);

  const handleZonePositionChange = (zoneId: ZoneId, pos: Point) => {
    setHasCustomPositions(true);
    setZonePositions((prev) => ({ ...prev, [zoneId]: pos }));
  };

  const handleClusterOffsetChange = (clusterId: ClusterId, offset: Point) => {
    setHasCustomPositions(true);
    setClusterOffsets((prev) => ({ ...prev, [clusterId]: offset }));
  };

  const handleResetLayout = () => {
    setZonePositions(getDefaultZonePositions(selectedRoomId));
    setClusterOffsets(DEFAULT_CLUSTER_OFFSETS);
    setSelectedTableId(null);
    setHasCustomPositions(false);
  };

  const handleNumberInputChange = (raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed)) return;
    onChangeGuestCount(Math.max(30, Math.min(650, parsed)));
  };

  const activeZoneCount = ZONE_DEFINITIONS.filter((z) => zones[z.id]).length;

  const jumpToStep = (step: StudioStepKey) => {
    setActiveStep(step);
    const refMap: Record<StudioStepKey, RefObject<HTMLDivElement | null>> = {
      pavilion: pavilionRef,
      guests: guestsRef,
      seating: seatingRef,
      zones: zonesRef,
    };
    const targetEl = refMap[step].current;
    if (!targetEl) return;

    scrollTo(targetEl, { offset: -96 });

    if (step === 'guests') {
      guestInputRef.current?.focus({ preventScroll: true });
    } else {
      const focusable = targetEl.querySelector<HTMLElement>(
        'button, input, [tabindex]:not([tabindex="-1"])'
      );
      focusable?.focus({ preventScroll: true });
    }
  };

  const jumpSteps: {
    key: StudioStepKey;
    index: string;
    label: string;
    value: string;
    configured: boolean;
  }[] = [
    {
      key: 'pavilion',
      index: '01',
      label: 'Pavilion',
      value: calculation.room.shortName,
      configured: true,
    },
    {
      key: 'guests',
      index: '02',
      label: 'Guests',
      value: `${guestCount} guests`,
      configured: true,
    },
    {
      key: 'seating',
      index: '03',
      label: 'Seating',
      value: calculation.seatingStyle.shortLabel,
      configured: true,
    },
    {
      key: 'zones',
      index: '04',
      label: 'Zones',
      value: `${activeZoneCount}/3 active`,
      configured: activeZoneCount > 0,
    },
  ];

  const statusStyles = {
    fit: {
      badge: 'border-status-fit/30 bg-status-fit/10 text-status-fit',
      bar: 'bg-status-fit',
      Icon: CheckCircle2,
    },
    tight: {
      badge: 'border-status-tight/30 bg-status-tight/10 text-status-tight',
      bar: 'bg-status-tight',
      Icon: Sparkles,
    },
    over: {
      badge: 'border-status-over/35 bg-status-over/10 text-status-over',
      bar: 'bg-status-over',
      Icon: AlertTriangle,
    },
  }[calculation.fitStatus];

  const StatusIcon = statusStyles.Icon;

  return (
    <section
      id="floor-plan-studio"
      className={`border-t border-espresso/10 bg-alabaster px-6 lg:px-10 ${
        standalone ? 'pb-28 pt-16 sm:pt-20' : 'py-28 sm:py-36'
      }`}
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-14 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.26em] text-brass">
              <Compass className="h-3.5 w-3.5" />
              {standalone ? 'Interactive Seating & Blueprint Studio' : 'Act V · Floor Plan & Guest Studio'}
            </p>
            <EditorialTextReveal
              as="h2"
              trigger="inView"
              className="font-serif text-3xl font-normal leading-[1.08] text-espresso sm:text-5xl"
              lines={[
                'Choreograph Your Seating,',
                'Sightlines & Floor Scale',
              ]}
            />
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <p className="max-w-md text-sm leading-[1.75] text-stone sm:text-base lg:text-right">
              Dial in your guest count, test ceremony or banquet layouts, toggle production zones,
              and reposition elements directly on the architectural blueprint.
            </p>
            {standalone ? (
              <div className="flex flex-wrap items-center gap-2">
                {WEDDING_ROOMS.map((room) => (
                  <Link
                    key={room.id}
                    to={`/spaces/${room.slug}`}
                    className="inline-flex items-center gap-1 rounded-full border border-espresso/15 bg-linen/70 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-espresso transition-colors hover:border-brass hover:text-brass"
                  >
                    {room.shortName} Specs
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                ))}
              </div>
            ) : (
              <Link
                to="/studio"
                className="inline-flex items-center gap-1.5 rounded-full border border-espresso/15 bg-linen/80 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-espresso transition-colors hover:border-brass hover:text-brass"
              >
                Open Full-Screen Studio
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Two-Column Architectural Studio */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* LEFT PANEL — Live Guest & Layout Calculator */}
          <div className="rounded-2xl border border-espresso/15 bg-linen/80 p-5 shadow-[0_18px_50px_-26px_rgba(28,25,23,0.16)] sm:p-6 lg:col-span-5">
            {/* Compact Non-Blocking 4-Step Progress / Jump Strip */}
            <nav
              aria-label="Studio Control Quick Jump"
              className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl border border-espresso/10 bg-alabaster/75 p-1.5 sm:grid-cols-4"
            >
              {jumpSteps.map((step) => {
                const isActive = activeStep === step.key;
                return (
                  <button
                    key={step.key}
                    type="button"
                    onClick={() => jumpToStep(step.key)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`group rounded-lg border px-2.5 py-2 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass ${
                      isActive
                        ? 'border-espresso bg-espresso text-alabaster shadow-sm'
                        : step.configured
                          ? 'border-brass/35 bg-alabaster text-espresso hover:border-brass'
                          : 'border-espresso/10 bg-linen/50 text-stone hover:border-brass/50 hover:text-espresso'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`font-mono text-[9px] uppercase tracking-[0.16em] ${
                          isActive
                            ? 'text-brass'
                            : step.configured
                              ? 'text-brass'
                              : 'text-stone'
                        }`}
                      >
                        {step.index} · {step.label}
                      </span>
                      {step.configured && (
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${
                            isActive ? 'bg-brass' : 'bg-brass/75'
                          }`}
                        />
                      )}
                    </div>
                    <span
                      className={`mt-1 block truncate text-[11px] font-medium ${
                        isActive ? 'text-alabaster' : 'text-espresso'
                      }`}
                    >
                      {step.value}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* 1. Room Selector */}
            <div
              ref={pavilionRef}
              onClick={() => setActiveStep('pavilion')}
              onFocus={() => setActiveStep('pavilion')}
              className={`scroll-mt-24 rounded-xl transition-all duration-300 ${
                activeStep === 'pavilion' ? 'ring-1 ring-brass/25 ring-offset-4 ring-offset-linen/80' : ''
              }`}
            >
              <label className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-stone">
                1 · Select Pavilion
              </label>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {WEDDING_ROOMS.map((room) => {
                  const active = room.id === selectedRoomId;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => {
                        setActiveStep('pavilion');
                        onSelectRoom(room.id);
                      }}
                      aria-pressed={active}
                      className={`rounded-xl border px-3 py-2 text-left transition-colors duration-200 ${
                        active
                          ? 'border-espresso bg-espresso text-alabaster'
                          : 'border-espresso/12 bg-alabaster/80 text-espresso hover:border-brass'
                      }`}
                    >
                      <span
                        className={`block font-mono text-[10px] ${
                          active ? 'text-brass' : 'text-stone'
                        }`}
                      >
                        {room.areaLabel}
                      </span>
                      <span className="mt-0.5 block font-serif text-base leading-tight">
                        {room.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Guest Count Slider + Number Input */}
            <div
              ref={guestsRef}
              onClick={() => setActiveStep('guests')}
              onFocus={() => setActiveStep('guests')}
              className={`mt-5 scroll-mt-24 border-t border-espresso/10 pt-5 transition-all duration-300 ${
                activeStep === 'guests' ? 'rounded-b-xl' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="guest-count-input"
                  className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-stone"
                >
                  <Users className="h-3.5 w-3.5 text-brass" />
                  2 · Guest Count
                </label>
                <div className="flex items-center gap-2">
                  <input
                    ref={guestInputRef}
                    id="guest-count-input"
                    type="number"
                    min={30}
                    max={650}
                    value={guestCount}
                    onChange={(e) => {
                      setActiveStep('guests');
                      handleNumberInputChange(e.target.value);
                    }}
                    className="w-20 rounded-lg border border-espresso/20 bg-alabaster px-2.5 py-1 text-right font-sans text-sm font-semibold tabular-nums text-espresso focus:border-brass focus:outline-none"
                  />
                  <span className="text-xs text-stone">guests</span>
                </div>
              </div>

              <div className="mt-2.5">
                <input
                  type="range"
                  min={30}
                  max={650}
                  step={5}
                  value={guestCount}
                  onChange={(e) => {
                    setActiveStep('guests');
                    onChangeGuestCount(Number(e.target.value));
                  }}
                  aria-label="Guest Count Slider"
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-espresso/15 accent-brass"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-stone">
                  <span>30</span>
                  <span>220</span>
                  <span>450</span>
                  <span>650</span>
                </div>
              </div>
            </div>

            {/* 3. Seating Style Selector (layoutId animated pill) */}
            <div
              ref={seatingRef}
              onClick={() => setActiveStep('seating')}
              onFocus={() => setActiveStep('seating')}
              className="mt-5 scroll-mt-24 border-t border-espresso/10 pt-5"
            >
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-stone">
                3 · Seating Style
              </span>
              <div
                role="radiogroup"
                aria-label="Seating Style"
                className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2"
              >
                {SEATING_STYLES.map((style) => {
                  const active = style.id === seatingStyleId;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setActiveStep('seating');
                        onChangeSeatingStyle(style.id);
                      }}
                      className={`relative rounded-xl border px-3 py-2 text-left transition-colors duration-200 ${
                        active
                          ? 'border-espresso text-alabaster'
                          : 'border-espresso/12 bg-alabaster/75 text-espresso hover:border-brass'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="studio-seating-pill"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 320, damping: 32 }
                          }
                          className="absolute inset-0 rounded-xl bg-espresso"
                        />
                      )}
                      <span className="relative z-10 block text-xs font-medium leading-snug">
                        {style.label}
                      </span>
                      <span
                        className={`relative z-10 mt-0.5 block text-[10px] ${
                          active ? 'text-brass' : 'text-stone'
                        }`}
                      >
                        {style.detail}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Zone Toggles */}
            <div
              ref={zonesRef}
              onClick={() => setActiveStep('zones')}
              onFocus={() => setActiveStep('zones')}
              className="mt-5 scroll-mt-24 border-t border-espresso/10 pt-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stone">
                  4 · Production Zones
                </span>
                <span className="font-mono text-[10px] text-stone">
                  Usable: {calculation.usableAreaSqm.toLocaleString()} /{' '}
                  {calculation.room.areaSqm.toLocaleString()} m²
                </span>
              </div>

              <div className="mt-2.5 space-y-1.5">
                {ZONE_DEFINITIONS.map((zone) => {
                  const checked = zones[zone.id];
                  return (
                    <label
                      key={zone.id}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2 transition-colors ${
                        checked
                          ? 'border-brass/50 bg-alabaster'
                          : 'border-espresso/10 bg-alabaster/50 hover:border-espresso/25'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            setActiveStep('zones');
                            onToggleZone(zone.id);
                          }}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                            checked
                              ? 'border-espresso bg-espresso text-alabaster'
                              : 'border-espresso/30 bg-transparent'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        <div>
                          <span className="block text-xs font-medium text-espresso">
                            {zone.label}
                          </span>
                          <span className="block text-[10px] text-stone">
                            {zone.description}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-stone">
                        −{zone.footprintSqm} m²
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 5. Live Animated Outputs */}
            <div className="mt-5 rounded-xl border border-espresso/12 bg-alabaster p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stone">
                  Required Seating Footprint
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${statusStyles.badge}`}
                >
                  <StatusIcon className="h-3 w-3" />
                  {calculation.fitLabel}
                </span>
              </div>

              {/* Rolling Counters */}
              <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <AnimatedCounter
                  value={calculation.unitCount}
                  className="font-serif text-4xl font-normal text-espresso"
                />
                <span className="font-serif text-xl text-espresso">
                  {calculation.unitCount === 1
                    ? calculation.seatingStyle.unitSingular
                    : calculation.seatingStyle.unitPlural}
                </span>
                {calculation.bridalTableCount > 0 && (
                  <span className="text-xs font-medium text-brass">
                    + 1 Bridal Head Table
                  </span>
                )}
              </div>

              <p className="mt-1 text-xs text-stone">{calculation.summaryText}</p>

              {/* Floor Utilization Percentage Bar */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[11px] uppercase tracking-[0.14em] text-stone">
                    Floor Utilization
                  </span>
                  <span className="font-semibold text-espresso">
                    <AnimatedCounter value={calculation.utilizationPercent} suffix="%" />{' '}
                    <span className="font-normal text-stone">
                      (Max {calculation.adjustedMaxCapacity} w/ zones)
                    </span>
                  </span>
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-linen">
                  <motion.div
                    initial={false}
                    animate={{
                      width: `${Math.min(100, calculation.utilizationPercent)}%`,
                    }}
                    transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                    className={`h-full rounded-full transition-colors duration-300 ${statusStyles.bar}`}
                  />
                </div>
              </div>

              {/* One-Click Recommendation when Over Capacity */}
              {calculation.fitStatus === 'over' && (
                <div className="mt-4 rounded-xl border border-status-over/25 bg-status-over/5 p-3.5">
                  <p className="text-xs leading-relaxed text-status-over">
                    {guestCount} guests exceeds {calculation.room.shortName}’s adjusted{' '}
                    {calculation.adjustedMaxCapacity}-guest comfort limit with active zones.
                  </p>
                  {calculation.recommendedRoom && (
                    <button
                      type="button"
                      onClick={() => onSelectRoom(calculation.recommendedRoom!.id)}
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-status-over px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-alabaster transition-opacity hover:opacity-90"
                    >
                      Switch to Recommended Room ({calculation.recommendedRoom.shortName})
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                  {!calculation.recommendedRoom && calculation.recommendedStyle && (
                    <button
                      type="button"
                      onClick={() =>
                        onChangeSeatingStyle(calculation.recommendedStyle!.id)
                      }
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-status-over px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-alabaster transition-opacity hover:opacity-90"
                    >
                      Switch to {calculation.recommendedStyle.shortLabel}
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Prominent Bottom CTA */}
            <div className="mt-4">
              <MagneticButton
                variant="primary"
                onClick={() => openInquiry()}
                className="w-full rounded-full py-3.5"
              >
                Request This Setup
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>
            </div>
          </div>

          {/* RIGHT PANEL — Interactive Architectural SVG Floor Plan */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <ErrorBoundary
              scope="studio"
              resetKey={selectedRoomId}
              onReset={handleResetLayout}
            >
              <FloorPlanSvg
                calculation={calculation}
                zones={zones}
                zonePositions={zonePositions}
                onZonePositionChange={handleZonePositionChange}
                clusterOffsets={clusterOffsets}
                onClusterOffsetChange={handleClusterOffsetChange}
                selectedTableId={selectedTableId}
                onSelectTable={setSelectedTableId}
                onResetLayout={handleResetLayout}
                hasCustomPositions={hasCustomPositions}
              />
            </ErrorBoundary>
          </div>
        </div>
      </div>
    </section>
  );
}
