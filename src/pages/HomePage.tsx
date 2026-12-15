import { useMemo } from 'react';
import {
  HeroSection,
  LayoutStudioSection,
  NarrativeSection,
  OccasionsStripSection,
  RoomsShowcaseSection,
  StaysPreviewSection,
} from '../components/sections';
import { buildHomeJsonLd, getRouteSeo } from '../data/seoConfig';
import { usePageMeta } from '../hooks/usePageMeta';

export function HomePage() {
  const meta = getRouteSeo('/');
  const jsonLd = useMemo(() => buildHomeJsonLd(), []);

  usePageMeta({
    title: meta.title,
    description: meta.description,
    path: '/',
    keywords: meta.keywords,
    ogImage: meta.ogImage,
    ogImageAlt: meta.ogImageAlt,
    jsonLd,
  });

  return (
    <>
      <HeroSection />
      <NarrativeSection />
      <RoomsShowcaseSection />
      <StaysPreviewSection />
      <OccasionsStripSection />
      <LayoutStudioSection />
    </>
  );
}
