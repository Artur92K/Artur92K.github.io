export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Arms an element for a one-time entrance: it gets `data-armed` (initial state) and,
 * once it scrolls into view, `data-inview` (final state). Elements already on screen
 * and users preferring reduced motion are left in their final state untouched.
 */
export function armOnScroll(el: HTMLElement, onEnter?: () => void): void {
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) return;
  if (el.getBoundingClientRect().top < window.innerHeight * 0.85) {
    onEnter?.();
    return;
  }
  el.setAttribute('data-armed', '');
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      el.setAttribute('data-inview', '');
      onEnter?.();
      io.disconnect();
    },
    { threshold: 0, rootMargin: '0px 0px -15% 0px' },
  );
  io.observe(el);
}
