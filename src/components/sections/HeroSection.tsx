import { ArrowDown } from 'lucide-react';
import { HERO_ESTATE } from '../../data/weddingRooms';
import {
  MagneticButton,
  TopStraddlingTitle,
  useSmoothScroll,
} from '../motion';

export function HeroSection() {
  const { scrollTo } = useSmoothScroll();

  return (
    <TopStraddlingTitle
      eyebrow="Paddy Valley Estate · Stays, Weddings & Gatherings"
      title="Serendib Grand Pavilion"
      subtitle="A tropical-modernist Sri Lankan countryside sanctuary overlooking emerald paddy terraces—crafted for serene stays, landmark weddings, candlelit private galas, and executive summits."
      imageSrc={HERO_ESTATE.src}
      imageAlt={HERO_ESTATE.alt}
      minHeightClassName="min-h-[64vh] sm:min-h-[70vh]"
      titleSizeClassName="text-5xl sm:text-7xl lg:text-[5.75rem]"
      centeredBottom
      bottomContent={
        <>
          <MagneticButton
            variant="light"
            onClick={() => scrollTo('#philosophy', { offset: -20 })}
            className="rounded-full"
          >
            Discover the Estate
            <ArrowDown className="h-3.5 w-3.5" />
          </MagneticButton>
          <MagneticButton
            variant="ghost-light"
            onClick={() => scrollTo('#spaces', { offset: -20 })}
            className="rounded-full"
          >
            Explore Pavilions
          </MagneticButton>
        </>
      }
    />
  );
}
