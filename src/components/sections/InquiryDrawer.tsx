import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Moon,
  Pencil,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import {
  INQUIRY_OCCASION_LABELS,
  InquiryOccasionType,
  useEventConfig,
} from '../../context/EventConfigContext';
import { ZONE_DEFINITIONS } from '../../data/layoutCalculator';
import { EDITORIAL_EASE, EditorialImage } from '../motion';

const OCCASION_OPTIONS: { id: InquiryOccasionType; label: string }[] = [
  { id: 'weddings', label: 'Wedding' },
  { id: 'private-galas', label: 'Private Party / Gala' },
  { id: 'corporate-summits', label: 'Corporate Summit' },
  { id: 'general', label: 'General Event Inquiry' },
];

export function InquiryDrawer() {
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const {
    selectedRoom,
    lightingMode,
    calculation,
    zones,
    occasionType,
    setOccasionType,
    inquiryOpen,
    closeInquiry,
  } = useEventConfig();

  const [coupleNames, setCoupleNames] = useState('');
  const [email, setEmail] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [eventNotes, setEventNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (inquiryOpen) {
      setCopied(false);
    }
  }, [inquiryOpen]);

  useEffect(() => {
    if (!inquiryOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeInquiry();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inquiryOpen, closeInquiry]);

  const activeZoneLabels = useMemo(
    () => ZONE_DEFINITIONS.filter((z) => zones[z.id]).map((z) => z.label),
    [zones]
  );

  const isNight = lightingMode === 'night';
  const occasionLabel = INQUIRY_OCCASION_LABELS[occasionType];

  const dossierReference = useMemo(() => {
    const code = selectedRoom.id.slice(0, 3).toUpperCase();
    return `SGP-${code}-${calculation.guestCount}`;
  }, [selectedRoom.id, calculation.guestCount]);

  const summarySnippet = useMemo(() => {
    const lines = [
      'SERENDIB GRAND PAVILION — EVENT SETUP BRIEF',
      `Reference: ${dossierReference}`,
      `Occasion Type: ${occasionLabel}`,
      `Host / Couple: ${coupleNames.trim() || 'Provisional Guest Inquiry'}`,
      `Contact Email: ${email.trim() || 'Not specified'}`,
      `Preferred Date: ${weddingDate || 'Flexible / To be confirmed'}`,
      '--------------------------------------------------',
      `Pavilion: ${selectedRoom.name} (${selectedRoom.areaLabel}, ${selectedRoom.environmentBadge})`,
      `Lighting Ambience: ${isNight ? 'Candlelit Gala' : 'Daylight Ceremony'}`,
      `Guest Count: ${calculation.guestCount} Guests`,
      `Seating Layout: ${calculation.seatingStyle.label}`,
      `Calculated Setup: ${calculation.summaryText}`,
      `Production Zones: ${activeZoneLabels.length > 0 ? activeZoneLabels.join(', ') : 'Open Floor Only'}`,
      `Usable Floor Area: ${calculation.usableAreaSqm.toLocaleString()} / ${selectedRoom.areaSqm.toLocaleString()} m² (${calculation.utilizationPercent}% utilization — ${calculation.fitLabel})`,
    ];
    if (eventNotes.trim()) {
      lines.push(`Event Notes: ${eventNotes.trim()}`);
    }
    return lines.join('\n');
  }, [
    dossierReference,
    occasionLabel,
    coupleNames,
    email,
    weddingDate,
    selectedRoom,
    isNight,
    calculation,
    activeZoneLabels,
    eventNotes,
  ]);

  const handleEditLayout = () => {
    closeInquiry();
    navigate('/studio');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summarySnippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = summarySnippet;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadSummary = () => {
    const blob = new Blob([summarySnippet], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${dossierReference.toLowerCase()}-setup-brief.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
  };

  const fitBadgeClasses = {
    fit: 'border-status-fit/30 bg-status-fit/10 text-status-fit',
    tight: 'border-status-tight/30 bg-status-tight/10 text-status-tight',
    over: 'border-status-over/35 bg-status-over/10 text-status-over',
  }[calculation.fitStatus];

  return (
    <AnimatePresence>
      {inquiryOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
          className="fixed inset-0 z-50 flex justify-end bg-espresso/45 backdrop-blur-sm"
          onClick={closeInquiry}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="inquiry-drawer-title"
            initial={prefersReducedMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? undefined : { x: '100%' }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            onClick={(event) => event.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l border-espresso/15 bg-alabaster/95 p-6 shadow-2xl backdrop-blur-xl sm:p-8"
          >
            <div>
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-4 border-b border-espresso/10 pb-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-brass">
                    Bespoke Event Dossier · {dossierReference}
                  </p>
                  <h2
                    id="inquiry-drawer-title"
                    className="mt-1 font-serif text-2xl font-normal text-espresso sm:text-3xl"
                  >
                    Request This Setup
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeInquiry}
                  aria-label="Close inquiry drawer"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-espresso/15 bg-linen/70 text-espresso transition-colors hover:border-brass"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Visual Configuration Summary Card */}
              <div className="mt-6 overflow-hidden rounded-2xl border border-espresso/12 bg-linen/80">
                <div className="relative h-32 w-full overflow-hidden">
                  <EditorialImage
                    src={isNight ? selectedRoom.images.night : selectedRoom.images.day}
                    alt={isNight ? selectedRoom.images.nightAlt : selectedRoom.images.dayAlt}
                    className="h-full w-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/30 to-transparent" />
                  <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-brass">
                        {isNight ? (
                          <Moon className="h-3 w-3" />
                        ) : (
                          <Sun className="h-3 w-3" />
                        )}
                        {isNight ? 'Candlelit Gala' : 'Daylight Ceremony'}
                      </span>
                      <h3 className="font-serif text-xl font-normal text-alabaster">
                        {selectedRoom.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={handleEditLayout}
                      className="inline-flex items-center gap-1.5 rounded-full border border-alabaster/30 bg-espresso/60 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-alabaster backdrop-blur-md transition-colors hover:border-brass hover:text-brass"
                    >
                      <Pencil className="h-2.5 w-2.5" />
                      Edit Layout
                    </button>
                  </div>
                </div>

                <div className="space-y-3 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-espresso">
                      <Users className="h-3.5 w-3.5 text-brass" />
                      {calculation.guestCount} Guests · {calculation.seatingStyle.label}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] ${fitBadgeClasses}`}
                    >
                      {calculation.fitLabel}
                    </span>
                  </div>

                  <div className="rounded-lg border border-espresso/10 bg-alabaster/80 px-3 py-2 text-espresso">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-[0.16em] text-stone">
                        Calculated Tables / Rows
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-brass">
                        <Sparkles className="h-2.5 w-2.5" />
                        {occasionLabel}
                      </span>
                    </div>
                    <span className="mt-0.5 block font-medium">
                      {calculation.summaryText}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[10px] uppercase tracking-[0.16em] text-stone">
                      Zones:
                    </span>
                    {activeZoneLabels.length > 0 ? (
                      activeZoneLabels.map((label) => (
                        <span
                          key={label}
                          className="rounded-full border border-espresso/12 bg-alabaster px-2.5 py-0.5 text-[10px] font-medium text-espresso"
                        >
                          {label}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-stone">Open Floor Only</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Form or Confirmation State */}
              {submitted ? (
                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl border border-status-fit/30 bg-status-fit/10 p-4 text-espresso">
                    <div className="flex items-center gap-2 text-sm font-semibold text-status-fit">
                      <CheckCircle2 className="h-4 w-4" />
                      Setup Brief Prepared for Concierge
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone">
                      Thank you, <strong className="text-espresso">{coupleNames}</strong>. Your{' '}
                      <strong className="text-espresso">{occasionLabel}</strong> brief for{' '}
                      <strong className="text-espresso">{selectedRoom.name}</strong> is ready
                      below—copy or download it for your event planner.
                    </p>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone">
                        Shareable Setup Summary
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleCopySummary}
                          className="inline-flex items-center gap-1.5 rounded-full border border-espresso/15 bg-linen px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-espresso transition-colors hover:border-brass"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3 w-3 text-status-fit" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3 text-brass" />
                              Copy Summary
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleDownloadSummary}
                          className="inline-flex items-center gap-1.5 rounded-full border border-espresso/15 bg-espresso px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-alabaster transition-colors hover:border-brass hover:bg-brass"
                        >
                          <Download className="h-3 w-3" />
                          Download .txt
                        </button>
                      </div>
                    </div>

                    <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-xl border border-espresso/12 bg-linen/70 p-3.5 font-mono text-[11px] leading-relaxed text-espresso">
                      {summarySnippet}
                    </pre>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="text-xs font-medium uppercase tracking-[0.16em] text-stone underline-offset-4 hover:text-espresso hover:underline"
                    >
                      Edit Inquiry Details
                    </button>
                    <button
                      type="button"
                      onClick={closeInquiry}
                      className="rounded-full border border-espresso/20 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-espresso transition-colors hover:border-brass"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                  {/* Occasion Type Pill Selector */}
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-stone">
                      Occasion Type
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Occasion Type"
                      className="mt-1.5 grid grid-cols-2 gap-2"
                    >
                      {OCCASION_OPTIONS.map((opt) => {
                        const active = occasionType === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setOccasionType(opt.id)}
                            className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                              active
                                ? 'border-espresso bg-espresso text-alabaster'
                                : 'border-espresso/15 bg-linen/50 text-espresso hover:border-brass'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-couple-names"
                      className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-stone"
                    >
                      Couple / Host Names
                    </label>
                    <input
                      id="inquiry-couple-names"
                      type="text"
                      required
                      value={coupleNames}
                      onChange={(e) => setCoupleNames(e.target.value)}
                      placeholder="e.g., Ananya & Devendra Perera"
                      className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-linen/50 px-3.5 py-2.5 text-sm text-espresso placeholder:text-stone/60 focus:border-brass focus:bg-alabaster focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inquiry-email"
                        className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-stone"
                      >
                        Email Address
                      </label>
                      <input
                        id="inquiry-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ananya@example.com"
                        className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-linen/50 px-3.5 py-2.5 text-sm text-espresso placeholder:text-stone/60 focus:border-brass focus:bg-alabaster focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-date"
                        className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone"
                      >
                        <Calendar className="h-3 w-3 text-brass" />
                        Preferred Event Date
                      </label>
                      <input
                        id="inquiry-date"
                        type="date"
                        value={weddingDate}
                        onChange={(e) => setWeddingDate(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-linen/50 px-3.5 py-2.5 text-sm text-espresso focus:border-brass focus:bg-alabaster focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-notes"
                      className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-stone"
                    >
                      Event Notes
                    </label>
                    <textarea
                      id="inquiry-notes"
                      rows={3}
                      value={eventNotes}
                      onChange={(e) => setEventNotes(e.target.value)}
                      placeholder="Poruwa timing, gala cocktail preferences, executive AV needs, or estate suite requests..."
                      className="mt-1.5 w-full resize-none rounded-xl border border-espresso/15 bg-linen/50 px-3.5 py-2.5 text-sm text-espresso placeholder:text-stone/60 focus:border-brass focus:bg-alabaster focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-alabaster transition-colors hover:bg-brass"
                  >
                    Generate Event Dossier
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>

            <p className="mt-8 border-t border-espresso/10 pt-4 text-[11px] text-stone">
              Serendib Grand Pavilion · Paddy Valley Estate, Sri Lanka
            </p>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
