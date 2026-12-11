import rawSeoConfig from '../../seo.config.json';
import { EVENT_OCCASIONS } from './eventOccasions';
import { HOTEL_SUITES } from './hotelSuites';
import { WEDDING_ROOMS, type WeddingRoom } from './weddingRooms';

export type SeoRouteKey =
  | '/'
  | '/stays'
  | '/events'
  | '/studio'
  | '/spaces/lotus-ballroom'
  | '/spaces/verandah-balcony'
  | '/spaces/banyan-courtyard';

export interface RouteSeoEntry {
  title: string;
  description: string;
  keywords: string[];
  ogImage: string;
  ogImageAlt: string;
  breadcrumbLabel: string;
  sitemap: {
    changefreq: string;
    priority: number;
  };
}

export const SEO_CONFIG = rawSeoConfig;

/**
 * Resolves the canonical base URL without trailing slash.
 * Supports overriding `seo.config.json` via Vercel env `VITE_SITE_URL`.
 */
export function getSiteUrl(): string {
  const envUrl = import.meta.env.VITE_SITE_URL as string | undefined;
  const base = (envUrl && envUrl.trim()) || SEO_CONFIG.siteUrl;
  return base.replace(/\/+$/, '');
}

export function toAbsoluteSeoUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const siteUrl = getSiteUrl();
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${siteUrl}${normalized}`;
}

export function getRouteSeo(routeKey: SeoRouteKey): RouteSeoEntry {
  return SEO_CONFIG.routes[routeKey];
}

function buildPostalAddress() {
  const { contact } = SEO_CONFIG;
  return {
    '@type': 'PostalAddress',
    streetAddress: contact.streetAddress,
    addressLocality: contact.addressLocality,
    addressRegion: contact.addressRegion,
    postalCode: contact.postalCode,
    addressCountry: contact.addressCountry,
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path === '/' ? `${siteUrl}/` : `${siteUrl}${item.path}`,
    })),
  };
}

export function buildHomeJsonLd(): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const { brandName, defaultDescription, defaultOgImage, contact, social } = SEO_CONFIG;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Resort', 'EventVenue'],
        '@id': `${siteUrl}/#estate`,
        name: brandName,
        url: `${siteUrl}/`,
        description: defaultDescription,
        image: [
          toAbsoluteSeoUrl(defaultOgImage),
          toAbsoluteSeoUrl('/images/ballroom-day.jpg'),
          toAbsoluteSeoUrl('/images/balcony-day.jpg'),
          toAbsoluteSeoUrl('/images/courtyard-day.jpg'),
        ],
        telephone: contact.telephone,
        email: contact.email,
        priceRange: contact.priceRange,
        address: buildPostalAddress(),
        geo: {
          '@type': 'GeoCoordinates',
          latitude: contact.geo.latitude,
          longitude: contact.geo.longitude,
        },
        sameAs: social.sameAs,
        maximumAttendeeCapacity: 650,
        amenityFeature: [
          { '@type': 'LocationFeatureSpecification', name: 'Pillarless 1,200 m² Ballroom', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Elevated Paddy-View Verandah', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Banyan Courtyard & Reflecting Pool', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Private Estate Suites & Villas', value: true },
        ],
        containsPlace: WEDDING_ROOMS.map((room) => ({
          '@type': 'EventVenue',
          name: room.name,
          url: `${siteUrl}/spaces/${room.slug}`,
          maximumAttendeeCapacity: Math.max(
            room.capacities.banquet,
            room.capacities.theatre,
            room.capacities.cocktail
          ),
        })),
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        name: brandName,
        url: `${siteUrl}/`,
      },
    ],
  };
}

export function buildStaysJsonLd(): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbJsonLd([
        { name: 'Estate Home', path: '/' },
        { name: 'Stays & Suites', path: '/stays' },
      ]),
      {
        '@type': 'Hotel',
        name: `${SEO_CONFIG.brandName} — Stays & Private Residences`,
        url: `${siteUrl}/stays`,
        description: getRouteSeo('/stays').description,
        address: buildPostalAddress(),
        containsPlace: HOTEL_SUITES.map((suite) => ({
          '@type': 'Suite',
          name: suite.name,
          description: suite.narrative,
          image: toAbsoluteSeoUrl(suite.image),
          floorSize: {
            '@type': 'QuantitativeValue',
            value: suite.areaSqm,
            unitCode: 'MTK',
          },
          bed: {
            '@type': 'BedDetails',
            typeOfBed: suite.bedConfiguration,
          },
          occupancy: {
            '@type': 'QuantitativeValue',
            name: suite.maxOccupancy,
          },
        })),
      },
    ],
  };
}

export function buildEventsJsonLd(): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbJsonLd([
        { name: 'Estate Home', path: '/' },
        { name: 'Weddings, Galas & Summits', path: '/events' },
      ]),
      {
        '@type': 'EventVenue',
        name: `${SEO_CONFIG.brandName} — Events & Celebrations`,
        url: `${siteUrl}/events`,
        description: getRouteSeo('/events').description,
        maximumAttendeeCapacity: 650,
        address: buildPostalAddress(),
        makesOffer: EVENT_OCCASIONS.map((occasion) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: occasion.title,
            description: occasion.narrative,
          },
        })),
      },
    ],
  };
}

export function buildStudioJsonLd(): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbJsonLd([
        { name: 'Estate Home', path: '/' },
        { name: 'Floor Plan Studio', path: '/studio' },
      ]),
      {
        '@type': 'WebApplication',
        name: `${SEO_CONFIG.brandName} Interactive Floor Plan Studio`,
        url: `${siteUrl}/studio`,
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Web',
        description: getRouteSeo('/studio').description,
      },
    ],
  };
}

export function buildSpaceDetailJsonLd(room: WeddingRoom): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const maxCapacity = Math.max(
    room.capacities.banquet,
    room.capacities.theatre,
    room.capacities.cocktail
  );

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbJsonLd([
        { name: 'Estate Home', path: '/' },
        { name: 'Events & Venues', path: '/events' },
        { name: room.name, path: `/spaces/${room.slug}` },
      ]),
      {
        '@type': 'EventVenue',
        name: `${room.name} — ${SEO_CONFIG.brandName}`,
        url: `${siteUrl}/spaces/${room.slug}`,
        description: room.architecturalNarrative,
        image: [
          toAbsoluteSeoUrl(room.images.day),
          toAbsoluteSeoUrl(room.images.night),
        ],
        maximumAttendeeCapacity: maxCapacity,
        floorSize: {
          '@type': 'QuantitativeValue',
          value: room.areaSqm,
          unitCode: 'MTK',
        },
        address: buildPostalAddress(),
        amenityFeature: [
          { '@type': 'LocationFeatureSpecification', name: 'AV & Projection', value: room.technicalSpecs.avSystem },
          { '@type': 'LocationFeatureSpecification', name: 'Lighting Control', value: room.technicalSpecs.lightingControl },
          { '@type': 'LocationFeatureSpecification', name: 'Acoustics', value: room.technicalSpecs.acoustics },
        ],
      },
    ],
  };
}
