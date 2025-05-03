import { useEffect, useRef, useState } from 'react';

type AnimationType = 'fade-in' | 'slide-up' | 'slide-left' | 'slide-right' | 'zoom-in' | 'bounce';

interface ScrollAnimationOptions {
  /**
   * Type of animation to apply
   */
  type?: AnimationType;
  /**
   * Threshold for when the animation should trigger (0-1)
   * 0 = as soon as any part of the element is visible
   * 1 = when the entire element is visible
   */
  threshold?: number;
  /**
   * Root margin for the intersection observer
   */
  rootMargin?: string;
  /**
   * Delay in ms before animation starts after element is in view
   */
  delay?: number;
  /**
   * Duration of the animation in ms
   */
  duration?: number;
  /**
   * Whether the element should only animate once
   */
  once?: boolean;
}

const defaultOptions: ScrollAnimationOptions = {
  type: 'fade-in',
  threshold: 0.1,
  rootMargin: '0px',
  delay: 0,
  duration: 800,
  once: true,
};

/**
 * Hook that animates an element when it scrolls into view
 */
export function useScrollAnimation<T extends HTMLElement = HTMLDivElement>(
  options: ScrollAnimationOptions = {}
) {
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const mergedOptions = { ...defaultOptions, ...options };

  useEffect(() => {
    const { threshold, rootMargin, once } = mergedOptions;
    const element = ref.current;
    
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) {
            setHasAnimated(true);
            observer.unobserve(element);
          }
        } else if (!once) {
          setIsVisible(false);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(element);

    return () => {
      if (element) {
        observer.unobserve(element);
      }
    };
  }, [mergedOptions]);

  const style = {
    opacity: 0,
    transition: `transform ${mergedOptions.duration}ms ease-out, opacity ${mergedOptions.duration}ms ease-out`,
    transitionDelay: `${mergedOptions.delay}ms`,
    ...(isVisible || hasAnimated ? {
      opacity: 1,
      transform: 'translate3d(0, 0, 0) scale(1)',
      visibility: 'visible',
    } : getInitialStyles(mergedOptions.type))
  };

  return { ref, style, isVisible };
}

function getInitialStyles(type?: AnimationType) {
  switch (type) {
    case 'slide-up':
      return { transform: 'translate3d(0, 50px, 0)', visibility: 'hidden' };
    case 'slide-left':
      return { transform: 'translate3d(-50px, 0, 0)', visibility: 'hidden' };
    case 'slide-right':
      return { transform: 'translate3d(50px, 0, 0)', visibility: 'hidden' };
    case 'zoom-in':
      return { transform: 'scale(0.8)', visibility: 'hidden' };
    case 'bounce':
      return { transform: 'scale(0.9)', visibility: 'hidden' };
    case 'fade-in':
    default:
      return { transform: 'translate3d(0, 0, 0)', visibility: 'hidden' };
  }
} 