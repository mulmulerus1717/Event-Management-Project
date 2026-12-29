import { useEffect, useRef } from 'react';

// Starts a little before the element is on screen, so most readers never wait.
const MARGIN = '400px';

/**
 * Calls back when the element with the returned ref comes near the screen. Switching
 * "enabled" off and on checks again, which matters when the element never left the screen.
 */
export function useOnVisible(callback, enabled) {
  const ref = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callback();
      },
      { rootMargin: MARGIN },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [callback, enabled]);

  return ref;
}
