import {useEffect, useRef, useState, type ReactNode} from 'react';
import * as stylex from '@stylexjs/stylex';
import {VStack} from '@astryxdesign/core/VStack';

/** Fades its children up the first time they scroll into view. */
export function Reveal({children, delay = 0}: {children: ReactNode; delay?: number}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) { setShown(true); io.disconnect(); }
      },
      {rootMargin: '0px 0px -8% 0px', threshold: 0.12},
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <VStack ref={ref} xstyle={[styles.base, shown && styles.shown, styles.delay(delay)]}>
      {children}
    </VStack>
  );
}

const REDUCED = '@media (prefers-reduced-motion: reduce)';

const styles = stylex.create({
  base: {
    height: '100%',
    opacity: {default: 0, [REDUCED]: 1},
    transform: {default: 'translateY(18px)', [REDUCED]: 'none'},
    transitionProperty: 'opacity, transform',
    transitionDuration: '800ms',
    transitionTimingFunction: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  },
  shown: {opacity: 1, transform: 'none'},
  delay: (ms: number) => ({transitionDelay: `${ms}ms`}),
});
