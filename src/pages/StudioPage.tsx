import { useMemo } from 'react';
import { TopStraddlingTitle } from '../components/motion';
import { LayoutStudioSection } from '../components/sections';
import { buildStudioJsonLd, getRouteSeo } from '../data/seoConfig';
import { usePageMeta } from '../hooks/usePageMeta';

export function StudioPage() {
  const meta = getRouteSeo('/studio');
  const jsonLd = useMemo(() => buildStudioJsonLd(), []);

  usePageMeta({
    title: meta.title,
    description: meta.description,
    path: '/studio',
    keywords: meta.keywords,
    ogImage: meta.ogImage,
    ogImageAlt: meta.ogImageAlt,
    jsonLd,
  });

  return (
    <div className="bg-alabaster">
      <TopStraddlingTitle
        eyebrow="Dedicated Architectural Planning Studio"
        title="Floor Plan Studio"
        subtitle="Dial in guest counts, test seating configurations, toggle production zones, and reposition layouts across all three Serendib Grand Pavilion blueprints."
        imageSrc="/images/balcony-day.jpg"
        imageAlt="The Grand Verandah Balcony architectural timber colonnade overlooking emerald paddy fields"
        minHeightClassName="min-h-[46vh] sm:min-h-[54vh]"
        titleSizeClassName="text-5xl sm:text-7xl lg:text-[6rem]"
      />
      <LayoutStudioSection standalone />
    </div>
  );
}
