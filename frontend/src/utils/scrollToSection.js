/**
 * Scroll helpers for smooth in-page navigation that never stall under mobile body scroll locks.
 */

export function unlockBodyScroll() {
  if (typeof document === 'undefined') return;
  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';
}

export function scrollToSectionById(sectionId, { delayMs = 0, focusTarget = true } = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !sectionId) {
    return false;
  }

  // Always release any mobile drawer scroll lock before measuring or scrolling.
  unlockBodyScroll();

  const performScroll = () => {
    unlockBodyScroll();
    const target = document.getElementById(sectionId);
    if (!target) return false;

    const topBar = document.querySelector('header > div');
    const headerOffset = topBar ? Math.ceil(topBar.getBoundingClientRect().height) + 12 : 84;
    const targetTop = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY - headerOffset
    );

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    window.scrollTo({
      top: targetTop,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });

    const nextHash = `#${sectionId}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
    }

    if (focusTarget) {
      target.focus({ preventScroll: true });
    }
    return true;
  };

  if (delayMs > 0) {
    window.setTimeout(() => {
      window.requestAnimationFrame(performScroll);
    }, delayMs);
    return true;
  }

  window.requestAnimationFrame(performScroll);
  return true;
}
