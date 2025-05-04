/**
 * Initialize scroll animations by setting up IntersectionObserver for elements with data-animate attribute
 */
export function initScrollAnimations() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    // Not in browser or IntersectionObserver not supported
    return;
  }

  // Skip animations if user prefers reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    document.querySelectorAll('[data-animate]').forEach((el) => {
      el.classList.add('in-view');
    });
    document.querySelectorAll('.stagger-children').forEach((el) => {
      el.classList.add('in-view');
    });
    return;
  }

  // Create observer for elements with data-animate attribute
  const animatedElementsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          
          // Unobserve if not set to repeat
          const shouldRepeat = entry.target.getAttribute('data-repeat') === 'true';
          if (!shouldRepeat) {
            animatedElementsObserver.unobserve(entry.target);
          }
        } else {
          // If set to repeat, remove class when out of view
          const shouldRepeat = entry.target.getAttribute('data-repeat') === 'true';
          if (shouldRepeat) {
            entry.target.classList.remove('in-view');
          }
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -100px 0px',
    }
  );

  // Create observer for staggered children containers
  const staggeredContainersObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          
          // Unobserve if not set to repeat
          const shouldRepeat = entry.target.getAttribute('data-repeat') === 'true';
          if (!shouldRepeat) {
            staggeredContainersObserver.unobserve(entry.target);
          }
        } else {
          // If set to repeat, remove class when out of view
          const shouldRepeat = entry.target.getAttribute('data-repeat') === 'true';
          if (shouldRepeat) {
            entry.target.classList.remove('in-view');
          }
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -100px 0px',
    }
  );

  // Observe all elements with data-animate attribute
  document.querySelectorAll('[data-animate]').forEach((element) => {
    animatedElementsObserver.observe(element);
  });

  // Observe all staggered containers
  document.querySelectorAll('.stagger-children').forEach((element) => {
    staggeredContainersObserver.observe(element);
  });
}

// Add a function to restart animations (useful after route changes)
export function restartScrollAnimations() {
  if (typeof window === 'undefined') return;

  // Remove 'in-view' class from all animated elements to restart their animations
  document.querySelectorAll('[data-animate].in-view:not([data-repeat="true"])').forEach((el) => {
    el.classList.remove('in-view');
    
    // Force a reflow to ensure the animation restarts
    void (el as HTMLElement).offsetWidth;
    
    // Re-add the class after a short delay to restart the animation
    setTimeout(() => {
      el.classList.add('in-view');
    }, 10);
  });

  // Do the same for staggered containers
  document.querySelectorAll('.stagger-children.in-view:not([data-repeat="true"])').forEach((el) => {
    el.classList.remove('in-view');
    
    // Force a reflow
    void (el as HTMLElement).offsetWidth;
    
    // Re-add the class after a short delay
    setTimeout(() => {
      el.classList.add('in-view');
    }, 10);
  });
} 