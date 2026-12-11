import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BedDouble, Check, Eye, Maximize2, Sparkles, Users } from 'lucide-react';
import {
  MagneticButton,
  ParallaxImageFrame,
  TopStraddlingTitle,
} from '../components/motion';
import { useEventConfig } from '../context/EventConfigContext';
import { HOTEL_SUITES } from '../data/hotelSuites';
import { buildStaysJsonLd, getRouteSeo } from '../data/seoConfig';
import { usePageMeta } from '../hooks/usePageMeta';

export function StaysPage() {
  const { openInquiry } = useEventConfig();
  const meta = getRouteSeo('/stays');
  const jsonLd = useMemo(() => buildStaysJsonLd(), []);

  usePageMeta({
    title: meta.title,
    description: meta.description,
    path: '/stays',
    keywords: meta.keywords,
    ogImage: meta.ogImage,
    ogImageAlt: meta.ogImageAlt,
    jsonLd,
  });

  return (
    <div className="bg-alabaster">
      <TopStraddlingTitle
        eyebrow="Stays & Private Residences · Informational Showcase"
        title="Stays & Suites"
        subtitle="Sanctuaries framed by teak, limestone, and paddy terraces. Our three residential tiers house wedding parties, family elders, and summit principals in unhurried tropical-modernist calm."
        imageSrc="/images/suite-villa.jpg"
        imageAlt="The Estate Owner's Pavilion Villa verandah terrace overlooking misty paddy valleys at dusk"
        minHeightClassName="min-h-[68vh] sm:min-h-[76vh]"
        titleSizeClassName="text-5xl sm:text-7xl lg:text-[6.25rem]"
      />

      {/* Spacious Editorial Residences Showcase */}
      <section className="px-6 py-24 sm:py-32 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-28 sm:space-y-36">
          {HOTEL_SUITES.map((suite, index) => {
            const reversed = index % 2 === 1;
            return (
              <article
                key={suite.id}
                className="grid gap-12 border-b border-espresso/10 pb-24 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:items-center lg:gap-16"
              >
                {/* Prominent Large Architectural Image */}
                <div className={`lg:col-span-7 ${reversed ? 'lg:order-2' : ''}`}>
                  <ParallaxImageFrame
                    src={suite.image}
                    alt={suite.imageAlt}
                    parallaxAmount={10}
                    className="aspect-[16/11] min-h-[320px] w-full rounded-2xl border border-espresso/12 sm:min-h-[440px]"
                  />
                </div>

                {/* Spacious Editorial Details & Specs */}
                <div className={`lg:col-span-5 ${reversed ? 'lg:order-1' : ''}`}>
                  <span className="font-mono text-xs uppercase tracking-[0.22em] text-brass">
                    Tier {suite.tierNumber} · Residence Showcase
                  </span>
                  <h2 className="mt-3 font-serif text-3xl font-normal leading-tight text-espresso sm:text-4xl lg:text-[2.75rem]">
                    {suite.name}
                  </h2>
                  <p className="mt-3 text-sm font-medium uppercase tracking-[0.14em] text-stone">
                    {suite.tagline}
                  </p>
                  <p className="mt-6 text-base leading-[1.8] text-stone">{suite.narrative}</p>

                  {/* Key Specs Strip */}
                  <div className="mt-8 grid grid-cols-2 gap-5 rounded-2xl border border-espresso/12 bg-linen/75 p-6 text-sm">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-stone">
                        <Maximize2 className="h-3.5 w-3.5 text-brass" /> Floor Area
                      </span>
                      <p className="mt-1.5 font-serif text-3xl text-espresso">{suite.areaLabel}</p>
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-stone">
                        <Users className="h-3.5 w-3.5 text-brass" /> Occupancy
                      </span>
                      <p className="mt-1.5 text-sm font-medium text-espresso sm:text-base">
                        {suite.maxOccupancy}
                      </p>
                    </div>
                    <div className="col-span-2 border-t border-espresso/10 pt-4">
                      <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-stone">
                        <BedDouble className="h-3.5 w-3.5 text-brass" /> Bed Configuration
                      </span>
                      <p className="mt-1.5 text-sm font-medium text-espresso">
                        {suite.bedConfiguration}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-stone">
                        <Eye className="h-3.5 w-3.5 text-brass" /> Aspect &amp; View
                      </span>
                      <p className="mt-1.5 text-sm leading-relaxed text-stone">{suite.viewSummary}</p>
                    </div>
                  </div>

                  {/* Architectural Highlights */}
                  <div className="mt-7">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
                      Architectural Highlights
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-stone">
                      {suite.architecturalHighlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-brass" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Curated Amenities */}
                  <div className="mt-7">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-espresso">
                      Curated In-Suite Amenities
                    </h3>
                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                      {suite.amenities.map((amenity) => (
                        <li key={amenity} className="flex items-start gap-2 text-sm text-stone">
                          <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-status-fit" />
                          <span>{amenity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Informational Estate Buyout Note (No Booking Engine) */}
      <section className="border-t border-espresso/10 bg-linen/75 px-6 py-20 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brass">
              Full-Estate Event Buyouts &amp; Suite Blocks
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-espresso sm:text-4xl">
              Planning a Multi-Day Wedding or Executive Retreat?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-stone">
              Our suites are allocated in tandem with pavilion celebrations and summits rather than
              automated nightly booking. Request an integrated estate dossier or test pavilion
              seating capacities in the Floor Plan Studio.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <MagneticButton
              variant="primary"
              onClick={() => openInquiry({ occasionType: 'general' })}
              className="rounded-full"
            >
              Inquire About Estate Buyout
              <ArrowUpRight className="h-3.5 w-3.5" />
            </MagneticButton>
            <Link to="/events">
              <MagneticButton variant="secondary" className="rounded-full">
                View Events &amp; Occasions
              </MagneticButton>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
