import { useEffect } from 'react';
import { getSiteUrl, SEO_CONFIG, toAbsoluteSeoUrl } from '../data/seoConfig';

export interface PageMetaOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogImage?: string;
  ogImageAlt?: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  enabled?: boolean;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string): void {
  document.head.querySelector(`meta[${attr}="${key}"]`)?.remove();
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = href;
}

function removeCanonical(): void {
  document.head.querySelector('link[rel="canonical"]')?.remove();
}

const JSON_LD_SCRIPT_ID = 'route-jsonld';

/**
 * Synchronizes document title, meta description/keywords, robots directive,
 * canonical URL, Open Graph / Twitter cards, and Schema.org JSON-LD per route.
 */
export function usePageMeta({
  title,
  description,
  path,
  keywords,
  ogImage,
  ogImageAlt,
  ogType = 'website',
  noindex = false,
  jsonLd,
  enabled = true,
}: PageMetaOptions): void {
  const serializedKeywords = keywords?.join(', ') ?? SEO_CONFIG.defaultKeywords.join(', ');
  const serializedJsonLd = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    if (!enabled) return;
    const siteUrl = getSiteUrl();
    const normalizedPath = path === '/' ? '/' : path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = `${siteUrl}${normalizedPath}`;
    const resolvedImage = toAbsoluteSeoUrl(ogImage || SEO_CONFIG.defaultOgImage);
    const resolvedImageAlt = ogImageAlt || SEO_CONFIG.defaultOgImageAlt;
    const shouldNoIndex = noindex || SEO_CONFIG.allowIndexing === false;

    document.title = title;

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'keywords', serializedKeywords);
    upsertMeta(
      'name',
      'robots',
      shouldNoIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
    );

    if (shouldNoIndex) {
      removeCanonical();
    } else {
      upsertCanonical(canonicalUrl);
    }

    // Open Graph
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:site_name', SEO_CONFIG.brandName);
    upsertMeta('property', 'og:locale', SEO_CONFIG.locale || 'en_US');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', resolvedImage);
    upsertMeta('property', 'og:image:alt', resolvedImageAlt);

    // Twitter Cards
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    if (SEO_CONFIG.social?.twitterHandle) {
      upsertMeta('name', 'twitter:site', SEO_CONFIG.social.twitterHandle);
    } else {
      removeMeta('name', 'twitter:site');
    }
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', resolvedImage);
    upsertMeta('name', 'twitter:image:alt', resolvedImageAlt);

    // Schema.org JSON-LD
    const existingScript = document.getElementById(JSON_LD_SCRIPT_ID);
    if (serializedJsonLd) {
      const script = existingScript ?? document.createElement('script');
      script.id = JSON_LD_SCRIPT_ID;
      script.setAttribute('type', 'application/ld+json');
      script.textContent = serializedJsonLd;
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [
    title,
    description,
    path,
    serializedKeywords,
    ogImage,
    ogImageAlt,
    ogType,
    noindex,
    serializedJsonLd,
    enabled,
  ]);
}
