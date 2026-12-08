export type RoomId = 'lotus-ballroom' | 'verandah-balcony' | 'banyan-courtyard';

export type LightingMode = 'day' | 'night';

export type EnvironmentType = 'Indoor' | 'Elevated Covered Balcony' | 'Outdoor';

export type SupportedEventTypeId = 'weddings' | 'private-galas' | 'corporate-summits';

export interface TechnicalSpecs {
  avSystem: string;
  lightingControl: string;
  riggingAndPower: string;
  acoustics: string;
  climateAndShelter: string;
}

export interface WeddingRoom {
  id: RoomId;
  slug: RoomId;
  indexLabel: string;
  name: string;
  shortName: string;
  subtitle: string;
  environmentBadge: EnvironmentType;
  areaSqm: number;
  areaLabel: string;
  dimensionsLabel: string;
  ceilingHeight: string;
  capacities: {
    banquet: number;
    theatre: number;
    cocktail: number;
  };
  narrative: string;
  architecturalNarrative: string;
  architecturalMaterials: string[];
  technicalSpecs: TechnicalSpecs;
  supportedEventTypes: SupportedEventTypeId[];
  dayMoodNote: string;
  nightMoodNote: string;
  images: {
    day: string;
    night: string;
    dayAlt: string;
    nightAlt: string;
  };
}

export const HERO_ESTATE = {
  src: '/images/hero-estate.jpg',
  alt: 'Serendib Grand Pavilion sunset reflection pool, manicured estate lawns, and emerald paddy fields in Sri Lanka',
} as const;

export const WEDDING_ROOMS: WeddingRoom[] = [
  {
    id: 'lotus-ballroom',
    slug: 'lotus-ballroom',
    indexLabel: '01',
    name: 'The Grand Lotus Ballroom',
    shortName: 'Lotus Ballroom',
    subtitle: 'Indoor Pillarless Convention Hall',
    environmentBadge: 'Indoor',
    areaSqm: 1200,
    areaLabel: '1,200 m²',
    dimensionsLabel: '40.0 m × 30.0 m',
    ceilingHeight: '7.8 m Coffered Teak',
    capacities: {
      banquet: 450,
      theatre: 650,
      cocktail: 550,
    },
    narrative:
      'Engineered without a single interrupting column, our flagship hall frames manicured estate gardens and distant paddy terraces through towering Burmese teak clerestory windows while cradling up to 650 guests in acoustic serenity.',
    architecturalNarrative:
      'Spanning 40.0 m × 30.0 m without a single structural column, The Grand Lotus Ballroom draws inspiration from Sri Lankan ceremonial audience halls. Hand-dressed limestone pilasters support deep coffered Burmese teak ceiling bays, while tall clerestory timber-framed glazing invites soft daylight off the manicured lotus lawns and isolates acoustic transfer for diplomatic plenaries, orchestral galas, and multi-day wedding banquets.',
    architecturalMaterials: ['Hand-dressed limestone', 'Coffered Burmese teak', 'Burnished brass luminaires'],
    technicalSpecs: {
      avSystem: 'Dual 4K laser projection bays, recessed motorized 6 m screens, and Dante networked digital audio matrix',
      lightingControl: '64-channel DALI architectural dimming with warm 2200K–3000K gala presets and DMX stage rail',
      riggingAndPower: 'Concealed 1,200 kg ceiling truss rigging points and dedicated 3-phase silent generator backup',
      acoustics: 'Teak slatted acoustic absorption coffers rated RT60 ≤ 0.85 s for speech and ensemble clarity',
      climateAndShelter: 'Whisper-quiet displacement HVAC zoned into 4 independent thermal quadrants',
    },
    supportedEventTypes: ['weddings', 'private-galas', 'corporate-summits'],
    dayMoodNote:
      'Filtered estate daylight pours across polished terrazzo floors for morning Poruwa ceremonies and sunlit plenaries.',
    nightMoodNote:
      'Dimmed lotus brass chandeliers and hundreds of taper candles turn the limestone colonnades into an amber gala sanctuary.',
    images: {
      day: '/images/ballroom-day.jpg',
      night: '/images/ballroom-night.jpg',
      dayAlt: 'The Grand Lotus Ballroom bathed in soft morning daylight through tall teak windows',
      nightAlt: 'The Grand Lotus Ballroom illuminated by warm candlelit gala lighting and brass chandeliers',
    },
  },
  {
    id: 'verandah-balcony',
    slug: 'verandah-balcony',
    indexLabel: '02',
    name: 'The Grand Verandah Balcony',
    shortName: 'Grand Balcony',
    subtitle: 'Elevated Covered Balcony · Paddy Valley Panorama',
    environmentBadge: 'Elevated Covered Balcony',
    areaSqm: 450,
    areaLabel: '450 m²',
    dimensionsLabel: '30.0 m × 15.0 m',
    ceilingHeight: '4.8 m Overhanging Teak Roof',
    capacities: {
      banquet: 160,
      theatre: 220,
      cocktail: 240,
    },
    narrative:
      'Elevated above our manicured estate lawns, deep overhanging timber eaves and limestone colonnades frame uninterrupted panoramas across terraced emerald paddy fields and soft rolling hills.',
    architecturalNarrative:
      'Composed as a sweeping 30.0 m × 15.0 m elevated gallery, The Grand Verandah Balcony captures the quintessential tropical-modernist threshold between shelter and countryside. A rhythmic colonnade of square Burmese teak pillars and carved timber balustrades borders the open northern paddy-valley overlook, while recessed limestone archways along the south interior wall connect seamlessly to the main pavilion.',
    architecturalMaterials: ['Honed estate stone flooring', 'Carved Burmese teak balustrades', 'Deep timber eaves'],
    technicalSpecs: {
      avSystem: 'Weather-sealed column line-array speakers and wireless presenter/mic coverage across the 30 m span',
      lightingControl: 'Warm suspended brass pendant lanterns, soffit uplights, and candle-dimmable perimeter circuits',
      riggingAndPower: 'Concealed teak-beam floral & lantern suspension hooks plus discreet floor-box power taps',
      acoustics: 'Pitched timber soffit geometry tuned for acoustic ensembles, string quartets, and intimate toasts',
      climateAndShelter: 'Full 4.8 m deep overhanging roof shelter with natural cross-ventilation and silent misting fans',
    },
    supportedEventTypes: ['weddings', 'private-galas', 'corporate-summits'],
    dayMoodNote:
      'Warm valley daylight illuminates alabaster linen tables overlooking serene emerald rice terraces and estate gardens.',
    nightMoodNote:
      'Overhead brass lanterns and candlelit tables glow beneath timber soffits above dusk-lit paddy fields.',
    images: {
      day: '/images/balcony-day.jpg',
      night: '/images/balcony-night.jpg',
      dayAlt: 'The Grand Verandah Balcony overlooking emerald paddy fields and manicured estate gardens in daylight',
      nightAlt: 'The Grand Verandah Balcony glowing with brass lanterns and candles above dusk-lit paddy fields',
    },
  },
  {
    id: 'banyan-courtyard',
    slug: 'banyan-courtyard',
    indexLabel: '03',
    name: 'The Banyan Courtyard & Reflecting Pool',
    shortName: 'Banyan Courtyard',
    subtitle: 'Open-Air Sunset Lawn & Verandah',
    environmentBadge: 'Outdoor',
    areaSqm: 850,
    areaLabel: '850 m²',
    dimensionsLabel: '34.0 m × 25.0 m',
    ceilingHeight: 'Open Sky · Banyan Canopy',
    capacities: {
      banquet: 320,
      theatre: 400,
      cocktail: 380,
    },
    narrative:
      'Anchored by a century-old banyan tree and a mirror-still black-slate reflecting pool, this open-air courtyard embodies Geoffrey Bawa’s interplay of shaded colonnades, manicured lawn, and tranquil valley air.',
    architecturalNarrative:
      'Framed across 34.0 m × 25.0 m of manicured Zoysia estate lawn, a mirror-still black-slate reflecting pool, and covered limestone colonnade verandahs, The Banyan Courtyard transforms beneath an ancient spreading banyan tree. Designed for sunset ceremonies, lantern-lit banquets, and starlit gala receptions, it offers direct indoor rain-contingency passage into the adjacent Grand Lotus Ballroom.',
    architecturalMaterials: ['Black-slate reflecting pool', 'Hand-dressed limestone verandah', 'Woven rattan & aged teak'],
    technicalSpecs: {
      avSystem: 'IP65 architectural landscape speakers, sub-surface cable troughs, and discrete DJ/band stage feeds',
      lightingControl: 'Warm 2200K canopy uplighting, suspended woven-silk banyan lanterns, and submerged pool grazing lights',
      riggingAndPower: 'Arborist-approved banyan canopy lantern anchors and concealed 63A garden power distribution',
      acoustics: 'Directional garden sound dispersion engineered to preserve ambient valley stillness',
      climateAndShelter: 'Shaded colonnade verandah perimeter with adjacent indoor ballroom backup always held on standby',
    },
    supportedEventTypes: ['weddings', 'private-galas', 'corporate-summits'],
    dayMoodNote:
      'Dappled sunlight filters through the banyan canopy onto crisp linen tables and shaded garden colonnades.',
    nightMoodNote:
      'Woven-silk and brass lanterns hang from ancient banyan branches, doubling their glow across the still reflecting water.',
    images: {
      day: '/images/courtyard-day.jpg',
      night: '/images/courtyard-night.jpg',
      dayAlt: 'The Banyan Courtyard and reflecting pool wedding setup beneath the banyan canopy overlooking paddy fields',
      nightAlt: 'The Banyan Courtyard and reflecting pool lit by suspended brass and silk lanterns at night',
    },
  },
];
