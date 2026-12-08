import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { isImagePreloaded, markImageLoaded } from '../../utils/preloadImages';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  style?: React.CSSProperties;
}

export function EditorialImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  priority = false,
  style,
}: EditorialImageProps) {
  const prefersReducedMotion = useReducedMotion();
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState<boolean>(() => isImagePreloaded(src));

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    if (priority) {
      img.setAttribute('fetchpriority', 'high');
    } else {
      img.removeAttribute('fetchpriority');
    }

    if (isImagePreloaded(src)) {
      setLoaded(true);
      return;
    }

    let cancelled = false;
    setLoaded(false);

    const finalize = () => {
      if (cancelled) return;
      markImageLoaded(src);
      setLoaded(true);
    };

    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        img.decode().then(finalize, finalize);
      } else {
        finalize();
      }
    }

    return () => {
      cancelled = true;
    };
  }, [src]);

  const handleLoad = () => {
    const img = imgRef.current;
    const finalize = () => {
      markImageLoaded(src);
      setLoaded(true);
    };

    if (img && typeof img.decode === 'function') {
      img.decode().then(finalize, finalize);
    } else {
      finalize();
    }
  };

  return (
    <div className={`relative overflow-hidden bg-linen ${className}`}>
      {/* Soft Linen placeholder surface visible while image loads/decodes */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-linen transition-opacity ${
          prefersReducedMotion ? 'duration-0' : 'duration-500 ease-editorial'
        } ${loaded ? 'opacity-0' : 'opacity-100'}`}
      >
        <div className="h-full w-full bg-gradient-to-br from-alabaster/40 via-linen to-espresso/[0.04]" />
      </div>

      <img
        ref={imgRef}
        src={src}
        alt={alt}
        style={style}
        decoding="async"
        onLoad={handleLoad}
        onError={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity ${
          prefersReducedMotion ? 'duration-0' : 'duration-500 ease-editorial'
        } ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
      />
    </div>
  );
}
