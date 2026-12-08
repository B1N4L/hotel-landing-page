import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles, Users } from 'lucide-react';
import { useEventConfig } from '../../context/EventConfigContext';
import { EVENT_OCCASIONS } from '../../data/eventOccasions';
import { WEDDING_ROOMS } from '../../data/weddingRooms';
import { getRouteHeroImages, preloadImages } from '../../utils/preloadImages';
import { EditorialImage, EditorialTextReveal, MagneticButton } from '../motion';

export function OccasionsStripSection() {
  const { openInquiry } = useEventConfig();

  return (
    <section
      id="occasions"
      className="border-t border-espresso/10 bg-linen/70 px-6 py-28 sm:py-36 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="mb-4 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.26em] text-brass">
              <Sparkles className="h-3.5 w-3.5" /> Act IV · Celebrations &amp; Summits
            </p>
            <EditorialTextReveal
              as="h2"
              className="font-serif text-4xl font-normal leading-[1.06] text-espresso sm:text-5xl lg:text-6xl"
              lines={[
                'Three Hosting Pillars,',
                'From Vows to Executive Forums',
              ]}
            />
          </div>

          <Link
            to="/events"
            onMouseEnter={() => preloadImages(getRouteHeroImages('/events'))}
            onFocus={() => preloadImages(getRouteHeroImages('/events'))}
          >
            <MagneticButton variant="primary" className="rounded-full">
              Explore Weddings, Galas &amp; Summits
              <ArrowUpRight className="h-3.5 w-3.5" />
            </MagneticButton>
          </Link>
        </div>

        {/* 3-Column Occasions Showcase */}
        <div className="grid gap-8 lg:grid-cols-3 lg:gap-10">
          {EVENT_OCCASIONS.map((occasion) => {
            const primaryRoom =
              WEDDING_ROOMS.find((r) => r.id === occasion.recommendedSpaceIds[0]) ??
              WEDDING_ROOMS[0];

            return (
              <article
                key={occasion.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-espresso/12 bg-alabaster shadow-[0_14px_40px_-24px_rgba(28,25,23,0.12)]"
              >
                <div>
                  <div className="relative aspect-[16/11] min-h-[240px] w-full overflow-hidden">
                    <EditorialImage
                      src={occasion.image}
                      alt={occasion.imageAlt}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-700 ease-editorial hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/75 via-espresso/15 to-transparent" />
                    <div className="absolute inset-x-5 bottom-4 flex items-center justify-between gap-2 text-alabaster">
                      <span className="font-mono text-[10px] tracking-[0.2em] text-brass">
                        PILLAR {occasion.indexLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-espresso/70 px-3 py-1 text-[10px] font-medium backdrop-blur-sm">
                        <Users className="h-3 w-3 text-brass" />
                        {occasion.guestRange}
                      </span>
                    </div>
                  </div>

                  <div className="p-7">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brass">
                      {occasion.subtitle}
                    </p>
                    <h3 className="mt-2.5 font-serif text-2xl font-normal leading-snug text-espresso sm:text-[1.7rem]">
                      {occasion.title}
                    </h3>
                    <p className="mt-3.5 text-sm leading-[1.75] text-stone">
                      {occasion.narrative}
                    </p>

                    <div className="mt-5 border-t border-espresso/10 pt-4">
                      <span className="block text-[10px] uppercase tracking-[0.16em] text-stone">
                        Recommended Pavilions
                      </span>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {occasion.recommendedSpaceIds.map((spaceId) => {
                          const room = WEDDING_ROOMS.find((r) => r.id === spaceId);
                          if (!room) return null;
                          return (
                            <Link
                              key={spaceId}
                              to={`/spaces/${room.slug}`}
                              className="rounded-full border border-espresso/12 bg-linen/70 px-2.5 py-1 text-[10px] font-medium text-espresso transition-colors hover:border-brass hover:text-brass"
                            >
                              {room.shortName}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-espresso/10 px-6 py-4">
                  <Link
                    to="/events"
                    className="text-[11px] font-medium uppercase tracking-[0.16em] text-stone transition-colors hover:text-espresso"
                  >
                    Read Brief
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      openInquiry({
                        roomId: primaryRoom.id,
                        occasionType: occasion.id,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-alabaster transition-colors hover:bg-brass"
                  >
                    Inquire
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
