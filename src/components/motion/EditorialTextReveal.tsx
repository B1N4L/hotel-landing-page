import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type TextTag = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div' | 'span';

interface EditorialTextRevealProps {
  children?: React.ReactNode;
  lines?: React.ReactNode[];
  as?: TextTag;
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  trigger?: 'inView' | 'mount';
  once?: boolean;
  amount?: number | 'some' | 'all';
}

export function EditorialTextReveal({
  children,
  lines,
  as = 'div',
  className = '',
  lineClassName = '',
  delay = 0,
  stagger = 0.09,
  duration = 0.85,
  trigger = 'inView',
  once = true,
  amount = 'some',
}: EditorialTextRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isInView = useInView(containerRef, { once, amount });

  const resolvedLines: React.ReactNode[] = React.useMemo(() => {
    if (lines && lines.length > 0) return lines;
    if (typeof children === 'string') {
      return children.split('\n').filter((line) => line.length > 0);
    }
    if (Array.isArray(children)) {
      return children;
    }
    return children ? [children] : [];
  }, [children, lines]);

  const Component = as;
  const shouldReveal = trigger === 'mount' || isInView;

  if (prefersReducedMotion) {
    return (
      <Component className={className}>
        {resolvedLines.map((line, index) => (
          <span key={index} className={`block ${lineClassName}`}>
            {line}
          </span>
        ))}
      </Component>
    );
  }

  return (
    <div ref={containerRef}>
      <Component className={className}>
        {resolvedLines.map((line, index) => (
          <span key={index} className="block overflow-hidden">
            <motion.span
              className={`block will-change-transform ${lineClassName}`}
              initial={{ y: '105%', opacity: 0 }}
              animate={shouldReveal ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
              transition={{
                duration,
                delay: delay + index * stagger,
                ease: EDITORIAL_EASE,
              }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </Component>
    </div>
  );
}
