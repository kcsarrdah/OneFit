import { useEffect, useState, type RefObject } from 'react';

/**
 * Whether the element is in the viewport. Starts true and stays true where
 * IntersectionObserver is missing (tests), so callers never pause by mistake.
 */
export function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return visible;
}
