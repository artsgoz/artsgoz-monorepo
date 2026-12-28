import { useEffect } from 'react';

/**
 * Locks page scroll on mobile/tablet (< 1024px) while a split-view detail
 * overlay sheet is open, and closes on Escape across viewports.
 */
export function useMobileDetailOverlay(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;

    const mq = window.matchMedia('(max-width: 1023px)');
    const prevOverflow = document.body.style.overflow;

    const syncScrollLock = () => {
      document.body.style.overflow = mq.matches ? 'hidden' : prevOverflow;
    };

    syncScrollLock();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    mq.addEventListener('change', syncScrollLock);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      mq.removeEventListener('change', syncScrollLock);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);
}
