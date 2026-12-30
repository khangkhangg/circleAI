import { useSyncExternalStore } from 'react';

const MIN_WIDTH = '(min-width: 768px)';

/** The Map is read only and needs room: from 768 px up. On a phone the toggle is gone. */
export function useMapAllowed(): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (typeof window.matchMedia !== 'function') return () => {};
      const media = window.matchMedia(MIN_WIDTH);
      media.addEventListener('change', notify);
      return () => media.removeEventListener('change', notify);
    },
    () => typeof window.matchMedia === 'function' && window.matchMedia(MIN_WIDTH).matches,
  );
}
