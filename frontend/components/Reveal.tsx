'use client';

import { useEffect, useRef } from 'react';

/**
 * Scroll-triggered fade-up, matching the IntersectionObserver behaviour of the
 * source build. Content is visible by default and only hidden once the observer
 * is attached, so it never stays blank if JavaScript fails.
 */
export function Reveal({
  children,
  style,
  as: Tag = 'div',
  delayIndex = 0,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
  as?: 'div' | 'section' | 'article' | 'ul' | 'li';
  delayIndex?: number;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      node.classList.add('bg-reveal-in');
      return;
    }

    node.style.transitionDelay = `${Math.min(delayIndex, 3) * 60}ms`;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('bg-reveal-in');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
    );

    observer.observe(node);

    // Safety net: never leave content hidden if the observer misses it.
    const timer = window.setTimeout(() => node.classList.add('bg-reveal-in'), 2500);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [delayIndex]);

  return (
    <Tag ref={ref as never} className="bg-reveal" style={style}>
      {children}
    </Tag>
  );
}
