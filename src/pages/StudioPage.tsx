import { TopStraddlingTitle } from '../components/motion';
import { LayoutStudioSection } from '../components/sections';

export function StudioPage() {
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
