import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

type MagneticVariant = 'primary' | 'secondary' | 'ghost' | 'light' | 'ghost-light';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  variant?: MagneticVariant;
  strength?: number;
  href?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
}

const VARIANT_CLASSES: Record<MagneticVariant, string> = {
  primary:
    'bg-espresso text-alabaster hover:bg-brass hover:text-alabaster border border-espresso hover:border-brass',
  secondary:
    'bg-linen/90 text-espresso border border-espresso/20 hover:border-brass hover:bg-brass/10',
  ghost:
    'bg-transparent text-espresso border border-transparent hover:border-espresso/20 hover:bg-linen/60',
  light:
    'bg-alabaster text-espresso border border-alabaster hover:bg-brass hover:text-alabaster hover:border-brass',
  'ghost-light':
    'bg-espresso/30 text-alabaster border border-alabaster/45 backdrop-blur-sm hover:bg-alabaster/15 hover:border-alabaster',
};

export function MagneticButton({
  children,
  className = '',
  variant = 'primary',
  strength = 0.28,
  href,
  onClick,
  type = 'button',
  disabled = false,
  ariaLabel,
}: MagneticButtonProps) {
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => setIsCoarsePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  // Critically damped, non-bouncy luxury feel
  const springConfig = { stiffness: 240, damping: 26, mass: 0.55 };
  const x = useSpring(rawX, springConfig);
  const y = useSpring(rawY, springConfig);

  const innerX = useSpring(0, springConfig);
  const innerY = useSpring(0, springConfig);

  const isMagneticDisabled = Boolean(prefersReducedMotion || isCoarsePointer || disabled);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isMagneticDisabled || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = Math.max(-14, Math.min(14, (event.clientX - centerX) * strength));
    const deltaY = Math.max(-10, Math.min(10, (event.clientY - centerY) * strength));

    rawX.set(deltaX);
    rawY.set(deltaY);
    innerX.set(deltaX * 0.35);
    innerY.set(deltaY * 0.35);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
    innerX.set(0);
    innerY.set(0);
  };

  const baseClasses =
    'relative inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] transition-colors duration-300 ease-editorial focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-alabaster disabled:pointer-events-none disabled:opacity-45';

  const content = (
    <motion.span
      style={isMagneticDisabled ? undefined : { x: innerX, y: innerY }}
      className="relative z-10 inline-flex items-center gap-2.5"
    >
      {children}
    </motion.span>
  );

  return (
    <motion.div
      ref={buttonRef}
      style={isMagneticDisabled ? undefined : { x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="inline-block will-change-transform"
    >
      {href ? (
        <a
          href={href}
          onClick={onClick}
          aria-label={ariaLabel}
          className={`${baseClasses} ${VARIANT_CLASSES[variant]} ${className}`}
        >
          {content}
        </a>
      ) : (
        <button
          type={type}
          onClick={onClick}
          disabled={disabled}
          aria-label={ariaLabel}
          className={`${baseClasses} ${VARIANT_CLASSES[variant]} ${className}`}
        >
          {content}
        </button>
      )}
    </motion.div>
  );
}
