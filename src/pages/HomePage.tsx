import {
  HeroSection,
  LayoutStudioSection,
  NarrativeSection,
  OccasionsStripSection,
  RoomsShowcaseSection,
  StaysPreviewSection,
} from '../components/sections';

export function HomePage() {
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
