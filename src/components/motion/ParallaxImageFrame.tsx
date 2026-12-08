import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { EditorialImage } from './EditorialImage';

interface ParallaxImageFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  parallaxAmount?: number;
  priority?: boolean;
  children?: React.ReactNode;
}

export function ParallaxImageFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  parallaxAmount = 10,
  priority = false,
  children,
}: ParallaxImageFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${parallaxAmount}%`, `${parallaxAmount}%`]
  );

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-linen ${className}`}
    >
      {prefersReducedMotion ? (
        <EditorialImage
          src={src}
          alt={alt}
          priority={priority}
          className="h-full w-full"
          imgClassName={imgClassName}
        />
      ) : (
        <motion.div
          style={{ y }}
          className="h-full w-full scale-[1.18] will-change-transform"
        >
          <EditorialImage
            src={src}
            alt={alt}
            priority={priority}
            className="h-full w-full"
            imgClassName={imgClassName}
          />
        </motion.div>
      )}
      {children}
    </div>
  );
}
