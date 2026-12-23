import { useEffect, useState } from 'react';

// Becomes true the first time the element scrolls into view, and stays true.
// Pass the element from a state ref: const [node, setNode] = useState(null).
export default function useSeen(node: Element | null): boolean {
  // Without IntersectionObserver, show everything straight away.
  const [seen, setSeen] = useState(() => !('IntersectionObserver' in window));

  useEffect(() => {
    if (!node || seen) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setSeen(true);
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, seen]);

  return seen;
}
