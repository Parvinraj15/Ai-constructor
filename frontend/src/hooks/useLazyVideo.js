import { useEffect, useRef, useState } from 'react';

/**
 * Manages below-the-fold video lazy loading with native loading="lazy"
 * plus an IntersectionObserver fallback for browsers without HTMLMediaElement.loading,
 * while strictly honoring prefers-reduced-motion.
 */
export function useLazyVideo(src, poster) {
  const videoRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(() =>
    typeof HTMLMediaElement !== 'undefined' &&
    Object.hasOwn(HTMLMediaElement.prototype, 'loading')
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || shouldLoad) return undefined;

    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            obs.unobserve(entry.target);
            break;
          }
        }
      },
      { rootMargin: '240px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (prefersReducedMotion) {
      el.removeAttribute('autoplay');
      el.pause();
    } else if (shouldLoad) {
      el.play().catch(() => {
        // Ignore autoplay promise rejection if browser power-saver blocks playback
      });
    }
  }, [prefersReducedMotion, shouldLoad]);

  return {
    videoRef,
    activeSrc: shouldLoad ? src : undefined,
    activePoster: shouldLoad ? poster : undefined,
    prefersReducedMotion,
  };
}
