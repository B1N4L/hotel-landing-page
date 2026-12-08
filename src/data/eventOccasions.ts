import { SeatingStyleId } from './layoutCalculator';
import { RoomId, SupportedEventTypeId } from './weddingRooms';

export interface EventOccasion {
  id: SupportedEventTypeId;
  slug: SupportedEventTypeId;
  indexLabel: string;
  title: string;
  subtitle: string;
  headline: string;
  guestRange: string;
  narrative: string;
  recommendedSpaceIds: RoomId[];
  recommendedSeatingStyles: SeatingStyleId[];
  hospitalityServices: string[];
  image: string;
  imageAlt: string;
}

export const EVENT_OCCASIONS: EventOccasion[] = [
  {
    id: 'weddings',
    slug: 'weddings',
    indexLabel: '01',
    title: 'Destination Weddings & Ceremonies',
    subtitle: 'Poruwa Rituals, Vows & Candlelit Receptions',
    headline: 'Multi-day estate buyouts choreographed from morning blessings to midnight banquets.',
    guestRange: '80 – 450 Banquet Guests',
    narrative:
      'From morning Poruwa and floral ceremonies beneath the ancient banyan canopy to black-tie banquets inside The Grand Lotus Ballroom, every transition flows naturally across sunlit verandahs and reflecting pools.',
    recommendedSpaceIds: ['lotus-ballroom', 'banyan-courtyard', 'verandah-balcony'],
    recommendedSeatingStyles: ['round-banquet', 'theatre-rows', 'royal-harvest'],
    hospitalityServices: [
      'Dedicated wedding architect & full cultural ceremony coordination',
      'Custom Sri Lankan & contemporary tasting menus with sommelier pairing',
      'Seamless indoor Ballroom weather-contingency reserve for outdoor vows',
      'Private dressing suites and curated estate guest accommodation blocks',
    ],
    image: '/images/hero-estate.jpg',
    imageAlt: 'Serendib Grand Pavilion reflection pool and tropical modernist pavilion framed by paddy fields at golden hour',
  },
  {
    id: 'private-galas',
    slug: 'private-galas',
    indexLabel: '02',
    title: 'Milestone Private Parties & Cocktail Galas',
    subtitle: 'Anniversaries, Family Reunions & Black-Tie Soirées',
    headline: 'Candlelit long-table feasting and lantern-lit terrace cocktails overlooking dusk paddy fields.',
    guestRange: '40 – 380 Guests',
    narrative:
      'Whether hosting an intimate 40-guest harvest dinner on The Grand Verandah Balcony or a 380-guest lantern reception around the reflecting pool, our hospitality team tailors lighting, acoustic ensembles, and bespoke bar lounges.',
    recommendedSpaceIds: ['verandah-balcony', 'banyan-courtyard', 'lotus-ballroom'],
    recommendedSeatingStyles: ['cocktail', 'royal-harvest', 'round-banquet'],
    hospitalityServices: [
      'Custom Champagne & Ceylon botanical mixology bars',
      'Live jazz, classical string, or traditional percussion acoustic staging',
      'Artisanal floral tablescapes and hand-poured taper candlelight styling',
      'Private late-evening villa after-party & chauffeur transfers',
    ],
    image: '/images/events-gala.jpg',
    imageAlt: 'Evening milestone celebration and cocktail gala under warm brass lanterns on an estate verandah',
  },
  {
    id: 'corporate-summits',
    slug: 'corporate-summits',
    indexLabel: '03',
    title: 'Corporate Summits, Retreats & Conventions',
    subtitle: 'Leadership Forums, Product Launches & Diplomatic Plenaries',
    headline: 'Column-free 650-seat keynote acoustics paired with tranquil countryside breakout verandahs.',
    guestRange: '60 – 650 Delegates',
    narrative:
      'Escape urban convention noise for an estate engineered for focused discourse. Plenary sessions command 7.8 m coffered teak acoustics in The Grand Lotus Ballroom before breaking out onto breezy paddy-facing verandahs.',
    recommendedSpaceIds: ['lotus-ballroom', 'verandah-balcony', 'banyan-courtyard'],
    recommendedSeatingStyles: ['theatre-rows', 'round-banquet', 'cocktail'],
    hospitalityServices: [
      'Dual 4K laser projection, Dante audio matrix & broadcast-ready rigging',
      'High-density enterprise fiber Wi-Fi across indoor & garden pavilions',
      'Chef-curated farm-to-table luncheon breaks & espresso bars',
      'Executive suite buyouts with private boardroom villa terraces',
    ],
    image: '/images/ballroom-day.jpg',
    imageAlt: 'The Grand Lotus Ballroom configured in bright estate daylight for a luxury summit or gala',
  },
];
