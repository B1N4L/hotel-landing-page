import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Check, Compass, Users } from 'lucide-react';
import {
  MagneticButton,
  ParallaxImageFrame,
  TopStraddlingTitle,
} from '../components/motion';
import { useEventConfig } from '../context/EventConfigContext';
import { EVENT_OCCASIONS } from '../data/eventOccasions';
import { SEATING_STYLES } from '../data/layoutCalculator';
import { buildEventsJsonLd, getRouteSeo } from '../data/seoConfig';
import { WEDDING_ROOMS } from '../data/weddingRooms';
import { usePageMeta } from '../hooks/usePageMeta';

export function EventsPage() {
  const navigate = useNavigate();
  const { setSelectedRoomId, setSeatingStyleId, openInquiry } = useEventConfig();
  const meta = getRouteSeo('/events');
  const jsonLd = useMemo(() => buildEventsJsonLd(), []);

  usePageMeta({
    title: meta.title,
    description: meta.description,
    path: '/events',
    keywords: meta.keywords,
    ogImage: meta.ogImage,
    ogImageAlt: meta.ogImageAlt,
    jsonLd,
  });

  const handleTestInStudio = (
    roomId: (typeof WEDDING_ROOMS)[number]['id'],
    styleId: (typeof SEATING_STYLES)[number]['id']
  ) => {
    setSelectedRoomId(roomId);
    setSeatingStyleId(styleId);
    navigate('/studio');
  };

  return (
    <div className="bg-alabaster">
      <TopStraddlingTitle
        eyebrow="Events & Celebrations · Three Hosting Pillars"
        title="Gatherings & Galas"
        subtitle="From multi-day destination weddings to candlelit milestone galas and 650-delegate corporate summits, discover how our three architectural spaces choreograph each occasion."
        imageSrc="/images/events-gala.jpg"
        imageAlt="Evening milestone celebration and cocktail gala under warm brass lanterns on the estate verandah"
        minHeightClassName="min-h-[68vh] sm:min-h-[76vh]"
        titleSizeClassName="text-5xl sm:text-7xl lg:text-[6.25rem]"
      />

      {/* 3 Occasion Pillars */}
      <section className="px-6 py-24 sm:py-32 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-28 sm:space-y-36">
          {EVENT_OCCASIONS.map((occasion, idx) => {
            const primaryRoomId = occasion.recommendedSpaceIds[0];
            const primaryStyleId = occasion.recommendedSeatingStyles[0];
            const reversed = idx % 2 === 1;

            return (
              <article
                key={occasion.id}
                className="grid gap-12 border-b border-espresso/10 pb-24 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:items-start lg:gap-16"
              >
                {/* Prominent Imagery */}
                <div className={`lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}>
                  <ParallaxImageFrame
                    src={occasion.image}
                    alt={occasion.imageAlt}
                    parallaxAmount={9}
                    className="aspect-[16/11] min-h-[320px] w-full rounded-2xl border border-espresso/12 sm:min-h-[420px]"
                  />
                </div>

                {/* Spacious Narrative & Space Adaptation */}
                <div className={`lg:col-span-6 ${reversed ? 'lg:order-1' : ''}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs uppercase tracking-[0.2em] text-brass">
                      Pillar {occasion.indexLabel} · {occasion.subtitle}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-espresso/15 bg-linen px-3.5 py-1 text-xs font-medium text-espresso">
                      <Users className="h-3.5 w-3.5 text-brass" />
                      {occasion.guestRange}
                    </span>
                  </div>

                  <h2 className="mt-4 font-serif text-3xl font-normal leading-tight text-espresso sm:text-4xl lg:text-[2.75rem]">
                    {occasion.title}
                  </h2>
                  <p className="mt-3 font-serif text-xl italic text-stone sm:text-2xl">
                    {occasion.headline}
                  </p>
                  <p className="mt-5 text-base leading-[1.8] text-stone">
                    {occasion.narrative}
                  </p>

                  {/* Recommended Pavilions */}
                  <div className="mt-8 rounded-2xl border border-espresso/12 bg-linen/75 p-6">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-stone">
                      How Our 3 Pavilions Adapt
                    </span>
                    <div className="mt-4 space-y-3">
                      {occasion.recommendedSpaceIds.map((spaceId, rank) => {
                        const room = WEDDING_ROOMS.find((r) => r.id === spaceId);
                        if (!room) return null;
                        return (
                          <div
                            key={room.id}
                            className="flex flex-wrap items-center justify-between gap-2 border-b border-espresso/10 pb-3 last:border-b-0 last:pb-0"
                          >
                            <div>
                              <Link
                                to={`/spaces/${room.slug}`}
                                className="font-serif text-xl text-espresso transition-colors hover:text-brass"
                              >
                                {room.name}
                              </Link>
                              <p className="mt-0.5 text-xs text-stone sm:text-sm">
                                {room.areaLabel} · Banquet {room.capacities.banquet} / Theatre{' '}
                                {room.capacities.theatre} / Cocktail {room.capacities.cocktail}
                              </p>
                            </div>
                            <span className="rounded-full bg-alabaster px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-brass">
                              {rank === 0 ? 'Primary Stage' : 'Companion'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Hospitality Services */}
                  <div className="mt-7">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
                      Dedicated Hospitality Services
                    </span>
                    <ul className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                      {occasion.hospitalityServices.map((service) => (
                        <li
                          key={service}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-stone"
                        >
                          <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-status-fit" />
                          <span>{service}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Direct CTAs */}
                  <div className="mt-9 flex flex-wrap gap-3">
                    <MagneticButton
                      variant="primary"
                      onClick={() => handleTestInStudio(primaryRoomId, primaryStyleId)}
                      className="rounded-full"
                    >
                      Test Layout in Studio
                      <Compass className="h-3.5 w-3.5" />
                    </MagneticButton>
                    <MagneticButton
                      variant="secondary"
                      onClick={() =>
                        openInquiry({
                          roomId: primaryRoomId,
                          occasionType: occasion.id,
                        })
                      }
                      className="rounded-full"
                    >
                      Request This Occasion
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </MagneticButton>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
