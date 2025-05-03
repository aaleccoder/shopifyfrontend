import { ReactNode, useEffect, useRef, useState } from 'react';

type AnimationType = 'fade-in' | 'slide-up' | 'slide-left' | 'slide-right' | 'zoom-in' | 'bounce';

interface ScrollAnimatorProps {
  children: ReactNode;
  type?: AnimationType;
  delay?: number;
  duration?: 'fast' | 'normal' | 'slow' | 'very-slow';
  threshold?: number;
  rootMargin?: string;
  className?: string;
  once?: boolean;
}

/**
 * ScrollAnimator component to apply scroll-based animations to child elements
 */
export function ScrollAnimator({
  children,
  type = 'fade-in',
  delay = 0,
  duration = 'normal',
  threshold = 0.1,
  rootMargin = '0px',
  className = '',
  once = true,
}: ScrollAnimatorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Skip animation if user prefers reduced motion
    const prefersReducedMotion = 
      typeof window !== 'undefined' && 
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          if (once) {
            observer.unobserve(element);
          }
        } else if (!once) {
          setIsInView(false);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [once, rootMargin, threshold]);

  return (
    <div
      ref={ref}
      className={`animate-on-scroll ${className}`}
      data-animate={type}
      data-delay={delay}
      data-duration={duration}
      aria-hidden="true"
      {...(isInView && { className: `animate-on-scroll in-view ${className}` })}
    >
      {children}
    </div>
  );
}

/**
 * StaggeredContainer component to animate children with a staggered delay
 */
export function StaggeredContainer({
  children,
  className = '',
  delay = 0,
  threshold = 0.1,
  rootMargin = '0px',
  once = true,
}: Omit<ScrollAnimatorProps, 'type' | 'duration'>) {
  const ref = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Skip animation if user prefers reduced motion
    const prefersReducedMotion = 
      typeof window !== 'undefined' && 
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          if (once) {
            observer.unobserve(element);
          }
        } else if (!once) {
          setIsInView(false);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [once, rootMargin, threshold]);

  return (
    <div
      ref={ref}
      className={`stagger-children ${isInView ? 'in-view' : ''} ${className}`}
      data-delay={delay}
      aria-hidden="true"
    >
      {children}
    </div>
  );
} 