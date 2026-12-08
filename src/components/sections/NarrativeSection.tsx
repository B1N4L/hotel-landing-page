import { useRef } from 'react';
import { MotionValue, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { EditorialTextReveal, ParallaxImageFrame } from '../motion';

const MANIFESTO_WORDS =
  'Inspired by Sri Lanka’s tropical modernist lineage, Serendib Grand Pavilion unites monumental hospitality with private sanctuary—allowing valley air, hand-dressed limestone, farm-to-table culinary craft, and mirror-still water to host restful stays, landmark weddings, and focused executive retreats.'
    .split(' ');

interface ScrubbedWordProps {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}

function ScrubbedWord({ word, progress, range }: ScrubbedWordProps) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block will-change-[opacity]">
      {word}
    </motion.span>
  );
}

const PHILOSOPHY_CARDS = [
  {
    index: '01',
    title: 'Porous Thresholds',
    caption: 'Shaded limestone colonnades open directly onto manicured estate lawns and still reflecting water.',
    src: '/images/courtyard-day.jpg',
    alt: 'Open-air banyan courtyard verandah and reflecting pool bordered by estate gardens',
    offsetClass: 'md:mt-0',
    parallaxAmount: 8,
  },
  {
    index: '02',
    title: 'Column-Free Poise',
    caption: 'Coffered Burmese teak spans 1,200 m² without a single interrupting pillar for unobstructed sightlines.',
    src: '/images/ballroom-day.jpg',
    alt: 'Pillarless Grand Lotus Ballroom in soft morning daylight',
    offsetClass: 'md:mt-16',
    parallaxAmount: 12,
  },
  {
    index: '03',
    title: 'Paddy Valley Panorama',
    caption: 'Elevated timber-and-stone verandahs open onto terraced emerald rice fields and distant rolling hills.',
    src: '/images/balcony-day.jpg',
    alt: 'The Grand Verandah Balcony overlooking terraced emerald paddy fields and estate lawns',
    offsetClass: 'md:mt-6',
    parallaxAmount: 10,
  },
] as const;

export function NarrativeSection() {
  const manifestoRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: manifestoRef,
    offset: ['start 0.82', 'end 0.48'],
  });

  return (
    <section
      id="philosophy"
      className="relative border-t border-espresso/10 bg-alabaster px-6 py-28 sm:py-36 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Top Editorial Header + Scroll-Scrubbed Manifesto */}
        <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.28em] text-brass">
              Act I · Architectural Philosophy
            </p>
            <EditorialTextReveal
              as="h2"
              className="font-serif text-4xl font-normal leading-[1.06] text-espresso sm:text-5xl lg:text-[3.25rem]"
              lines={[
                'Tropical Modernism',
                'Composed in Stone,',
                'Teak & Still Water.',
              ]}
            />
            <div className="mt-10 grid grid-cols-3 gap-5 border-t border-espresso/10 pt-7 text-sm">
              <div>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-stone">
                  Estate Setting
                </span>
                <span className="mt-1.5 block font-medium text-espresso">Paddy Valley Estate</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-stone">
                  Total Venues
                </span>
                <span className="mt-1.5 block font-medium text-espresso">2,500 m² Combined</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.18em] text-stone">
                  Lineage
                </span>
                <span className="mt-1.5 block font-medium text-espresso">Tropical Modern</span>
              </div>
            </div>
          </div>

          <div ref={manifestoRef} className="lg:col-span-7 lg:pl-10">
            <p className="font-serif text-2xl font-normal leading-[1.45] text-espresso sm:text-3xl lg:text-[2.25rem]">
              {prefersReducedMotion
                ? MANIFESTO_WORDS.join(' ')
                : MANIFESTO_WORDS.map((word, index) => {
                    const start = index / MANIFESTO_WORDS.length;
                    const end = Math.min(1, start + 3 / MANIFESTO_WORDS.length);
                    return (
                      <span key={`${word}-${index}`}>
                        <ScrubbedWord word={word} progress={scrollYProgress} range={[start, end]} />
                        {index < MANIFESTO_WORDS.length - 1 ? ' ' : ''}
                      </span>
                    );
                  })}
            </p>

            <div className="mt-12 grid gap-8 border-t border-espresso/10 pt-9 sm:grid-cols-3">
              {[
                {
                  label: 'Tropical Modernism',
                  detail: 'Hand-dressed limestone colonnades, Burmese teak eaves, and porous shaded verandahs.',
                },
                {
                  label: 'Culinary Craft',
                  detail: 'Heirloom spice banquets, estate paddy-harvest tasting menus, and artisan cellar bars.',
                },
                {
                  label: 'Private Sanctuary',
                  detail: 'Secluded courtyard suites and panoramic villas reserved for unhurried estate stays.',
                },
              ].map((pillar) => (
                <div key={pillar.label}>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass">
                    {pillar.label}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.75] text-stone">{pillar.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Staggered ParallaxImageFrame Trio */}
        <div className="mt-24 grid gap-10 md:grid-cols-3 lg:gap-12">
          {PHILOSOPHY_CARDS.map((card) => (
            <figure key={card.index} className={`group ${card.offsetClass}`}>
              <ParallaxImageFrame
                src={card.src}
                alt={card.alt}
                parallaxAmount={card.parallaxAmount}
                className="aspect-[4/5] min-h-[380px] w-full rounded-xl border border-espresso/10 sm:min-h-[440px]"
              />
              <figcaption className="mt-5 flex items-start justify-between gap-4 border-t border-espresso/10 pt-4">
                <div>
                  <h3 className="font-serif text-2xl font-normal text-espresso">{card.title}</h3>
                  <p className="mt-1.5 text-sm leading-[1.7] text-stone">{card.caption}</p>
                </div>
                <span className="shrink-0 font-mono text-xs tracking-widest text-brass">
                  {card.index}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
