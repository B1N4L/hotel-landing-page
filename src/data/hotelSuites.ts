export type SuiteId =
  | 'paddy-view-verandah-room'
  | 'lotus-courtyard-suite'
  | 'estate-owners-pavilion-villa';

export interface HotelSuite {
  id: SuiteId;
  slug: SuiteId;
  tierNumber: string;
  name: string;
  tagline: string;
  areaSqm: number;
  areaLabel: string;
  bedConfiguration: string;
  maxOccupancy: string;
  viewSummary: string;
  narrative: string;
  architecturalHighlights: string[];
  amenities: string[];
  image: string;
  imageAlt: string;
}

export const HOTEL_SUITES: HotelSuite[] = [
  {
    id: 'paddy-view-verandah-room',
    slug: 'paddy-view-verandah-room',
    tierNumber: '01',
    name: 'The Paddy View Verandah Room',
    tagline: 'King Bed · Private Timber Balcony overlooking rice terraces',
    areaSqm: 58,
    areaLabel: '58 m²',
    bedConfiguration: '1 Custom Burmese Teak King Bed',
    maxOccupancy: '2 Adults + 1 Child',
    viewSummary: 'Elevated panoramic aspect over emerald paddy terraces and estate gardens',
    narrative:
      'Crafted as a serene sanctuary for wedding guests and summit delegates, folding timber shutter doors open onto a covered private verandah suspended above terraced rice fields bathed in morning valley mist.',
    architecturalHighlights: [
      '58 m² indoor-outdoor tropical modernist footprint',
      'Wide private timber balcony with hand-carved teak balustrade',
      'Honed Jaffna-style limestone flooring and woven cane accents',
    ],
    amenities: [
      'Handcrafted linen bedding & pillow menu',
      'Walk-in rain shower with terrazzo soaking bench',
      'Artisanal Ceylon tea bar & espresso press',
      'Complimentary garment steaming for gala attire',
    ],
    image: '/images/suite-paddy.jpg',
    imageAlt: 'The Paddy View Verandah Room with teak bed and open timber doors overlooking emerald paddy fields',
  },
  {
    id: 'lotus-courtyard-suite',
    slug: 'lotus-courtyard-suite',
    tierNumber: '02',
    name: 'The Lotus Courtyard Suite',
    tagline: 'King Bed + Lounge · Private Plunge Pool & Garden Verandah',
    areaSqm: 92,
    areaLabel: '92 m²',
    bedConfiguration: '1 King Bedroom + Separate Drawing Lounge',
    maxOccupancy: '3 Adults (or 2 Adults + 2 Children)',
    viewSummary: 'Private walled limestone courtyard with black-slate plunge pool & frangipani trees',
    narrative:
      'Designed around a secluded walled courtyard inspired by Geoffrey Bawa’s town-and-country residences, the suite pairs an airy daytime lounge with a private plunge pool shaded by flowering frangipani.',
    architecturalHighlights: [
      '92 m² suite with distinct living pavilion and dressing alcove',
      'Private temperature-tempered black-slate courtyard plunge pool',
      'Deep shaded garden verandah with built-in daybed',
    ],
    amenities: [
      'Private dressing vanity ideal for bridal morning preparations',
      'Outdoor limestone garden shower beside the plunge pool',
      'Curated Sri Lankan botanical bath apothecary',
      'Dedicated evening turndown with brass lantern lighting',
    ],
    image: '/images/suite-courtyard.jpg',
    imageAlt: 'The Lotus Courtyard Suite opening onto a walled limestone garden courtyard and tranquil plunge pool',
  },
  {
    id: 'estate-owners-pavilion-villa',
    slug: 'estate-owners-pavilion-villa',
    tierNumber: '03',
    name: "The Estate Owner's Pavilion Villa",
    tagline: '2 Bedrooms · Panoramic Paddy Valley Terrace & Butler Pantry',
    areaSqm: 165,
    areaLabel: '165 m²',
    bedConfiguration: '2 En-Suite King Bedrooms + Central Living Pavilion',
    maxOccupancy: '4 Adults + 2 Children',
    viewSummary: 'Uninterrupted 180-degree view across misty paddy valleys and distant rolling hills',
    narrative:
      'Our flagship residential pavilion reserved for wedding couples, VIP principals, and keynote leadership—featuring soaring timber rafters, a private butler pantry for intimate terrace dining, and sweeping dusk vistas.',
    architecturalHighlights: [
      '165 m² dual-wing residence anchored by a high-ceiling living hall',
      'Wraparound panoramic verandah terrace overlooking the paddy valley',
      'Handcrafted burnished brass hardware & custom teak dining table for six',
    ],
    amenities: [
      '24-hour dedicated estate butler & private pantry service',
      'Private bridal/VIP dressing salon with natural daylight mirrors',
      'In-villa spa & morning wellness ritual setup on request',
      'Direct private buggy transfer to all 3 event pavilions',
    ],
    image: '/images/suite-villa.jpg',
    imageAlt: "The Estate Owner's Pavilion Villa living pavilion and panoramic terrace facing misty paddy valleys at dusk",
  },
];
