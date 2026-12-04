import {useCallback, useEffect, useRef, useState} from 'react';
import * as stylex from '@stylexjs/stylex';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {HStack} from '@astryxdesign/core/HStack';
import {VStack} from '@astryxdesign/core/VStack';
import {Text} from '@astryxdesign/core/Text';
import {Icon} from '@astryxdesign/core/Icon';
import {IconButton} from '@astryxdesign/core/IconButton';
import {VisuallyHidden} from '@astryxdesign/core/VisuallyHidden';
import type {UseCase} from '../content';

interface Props {
  items: UseCase[];
  onChange: (index: number) => void;
  /** Called when the visitor taps the centred item or presses Enter. */
  onPick?: (index: number) => void;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Portrait phones and narrow tablets get the vertical wheel. */
const VERTICAL_QUERY = '(orientation: portrait) and (max-width: 900px)';

function useMedia(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}

const AUTOPLAY_MS = 3200;
const IDLE_AFTER_INTERACTION_MS = 9000;

export default function UseCaseWheel({items, onChange, onPick}: Props) {
  const vertical = useMedia(VERTICAL_QUERY);
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)');
  const n = items.length;

  // Degrees between neighbours, cylinder radius, px dragged per item.
  const geo = vertical
    ? {step: 19, radius: 170, span: 56, reach: 5}
    : {step: 21, radius: 560, span: 190, reach: 5};

  const [pos, setPos] = useState(0);
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const lastInteraction = useRef(0);
  const visibleRef = useRef(true);
  const drag = useRef<{
    id: number; start: number; startPos: number; moved: boolean;
    k: number | null; lastT: number; lastP: number; v: number;
  } | null>(null);

  const animate = useCallback(() => {
    if (rafRef.current !== null) return;
    const tick = () => {
      if (!drag.current) {
        const diff = targetRef.current - posRef.current;
        if (Math.abs(diff) < 0.001) {
          posRef.current = targetRef.current;
          setPos(posRef.current);
          rafRef.current = null;
          return;
        }
        posRef.current += diff * (reducedMotion ? 1 : 0.13);
      }
      setPos(posRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [reducedMotion]);

  useEffect(() => () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
  }, []);

  const go = useCallback((delta: number, user = true) => {
    if (user) lastInteraction.current = performance.now();
    targetRef.current = Math.round(targetRef.current) + delta;
    animate();
  }, [animate]);

  const selected = mod(Math.round(pos), n);
  const reported = useRef(-1);
  useEffect(() => {
    if (selected !== reported.current) {
      reported.current = selected;
      onChange(selected);
    }
  }, [selected, onChange]);

  // Autoplay while visible and idle, unless the visitor prefers reduced motion.
  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      if (document.hidden || !visibleRef.current || drag.current) return;
      if (performance.now() - lastInteraction.current < IDLE_AFTER_INTERACTION_MS) return;
      go(1, false);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [go, reducedMotion]);

  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { visibleRef.current = e.isIntersecting; }, {threshold: 0.4});
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Sideways trackpad swipes spin the desktop wheel; vertical scrolling stays with the page.
  useEffect(() => {
    const el = surfaceRef.current;
    if (!el || vertical) return;
    let acc = 0;
    let settle: number | undefined;
    const onWheel = (e: WheelEvent) => {
      const dx = e.shiftKey ? e.deltaY : e.deltaX;
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? e.deltaX : e.deltaY)) return;
      e.preventDefault();
      lastInteraction.current = performance.now();
      acc += dx;
      posRef.current += dx / geo.span;
      targetRef.current = posRef.current;
      setPos(posRef.current);
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        targetRef.current = Math.round(posRef.current + Math.sign(acc) * 0.25);
        acc = 0;
        animate();
      }, 90);
    };
    el.addEventListener('wheel', onWheel, {passive: false});
    return () => { el.removeEventListener('wheel', onWheel); window.clearTimeout(settle); };
  }, [vertical, geo.span, animate]);

  const coord = (e: React.PointerEvent) => (vertical ? e.clientY : e.clientX);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const kAttr = (e.target as HTMLElement).closest('[data-k]')?.getAttribute('data-k');
    drag.current = {
      id: e.pointerId, start: coord(e), startPos: posRef.current, moved: false,
      k: kAttr == null ? null : Number(kAttr), lastT: performance.now(), lastP: posRef.current, v: 0,
    };
    lastInteraction.current = performance.now();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    animate();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const delta = coord(e) - d.start;
    if (Math.abs(delta) > 6) d.moved = true;
    if (!d.moved) return;
    const p = d.startPos - delta / geo.span;
    const now = performance.now();
    const dt = now - d.lastT;
    if (dt > 0) d.v = 0.7 * ((p - d.lastP) / dt) + 0.3 * d.v;
    d.lastT = now;
    d.lastP = p;
    posRef.current = p;
    targetRef.current = p;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    lastInteraction.current = performance.now();
    if (!d.moved) {
      if (d.k === 0) onPick?.(mod(Math.round(posRef.current), n));
      else if (d.k !== null) go(d.k);
      animate();
      return;
    }
    const fling = performance.now() - d.lastT > 80 ? 0 : d.v * 260;
    targetRef.current = Math.round(posRef.current + Math.max(-8, Math.min(8, fling)));
    animate();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(-1); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick?.(selected); }
  };

  const base = Math.round(pos);
  const cards = [];
  for (let k = -geo.reach; k <= geo.reach; k++) {
    const idx = mod(base + k, n);
    const d = base + k - pos;
    const angle = d * geo.step;
    const abs = Math.abs(d);
    if (Math.abs(angle) > 96) continue;
    const focus = Math.max(0, 1 - abs);
    const opacity = Math.max(0, 1 - abs / (geo.reach + 0.3)) ** 1.15;
    const transform = vertical
      ? `translate(-50%, -50%) translateZ(${-geo.radius}px) rotateX(${-angle}deg) translateZ(${geo.radius}px)`
      : `translate(-50%, -50%) translateZ(${-geo.radius}px) rotateY(${angle}deg) translateZ(${geo.radius}px)`;
    const item = items[idx];
    const isFocus = abs < 0.5;
    const icon = (
      <Icon icon={item.icon} size={vertical ? 'md' : 'lg'} color={isFocus ? 'accent' : 'secondary'} />
    );
    cards.push(
      <VStack
        key={base + k}
        data-k={k}
        aria-hidden
        xstyle={[styles.card, styles.place(transform, opacity, 100 - Math.round(abs * 10), focus)]}
      >
        {vertical ? (
          <HStack align="center" justify="between" gap={4} xstyle={[styles.face, styles.faceRow]}>
            <Text weight="medium" size="lg" color={isFocus ? 'primary' : 'secondary'} maxLines={1}>{item.label}</Text>
            <HStack align="center" justify="center" xstyle={[styles.iconTile, styles.iconTileSm]}>{icon}</HStack>
          </HStack>
        ) : (
          <VStack align="center" justify="center" gap={5} xstyle={[styles.face, styles.faceTall]}>
            <HStack align="center" justify="center" xstyle={[styles.iconTile, styles.iconTileLg]}>{icon}</HStack>
            <Text weight="medium" justify="center" color={isFocus ? 'primary' : 'secondary'}>{item.label}</Text>
          </VStack>
        )}
      </VStack>,
    );
  }

  return (
    <HStack align="center" justify="center" gap={2} width="100%" height={vertical ? '100%' : undefined}>
      {!vertical && (
        <IconButton label="Previous" variant="ghost" icon={<Icon icon={ChevronLeft} />} onClick={() => go(-1)} xstyle={styles.navBtn} />
      )}
      <VStack
        ref={surfaceRef}
        role="listbox"
        aria-label="What can AI do for your business? Use arrow keys to browse."
        aria-activedescendant={`usecase-${selected}`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        xstyle={[styles.surface, vertical && styles.surfaceV, !vertical && styles.surfaceH]}
      >
        <VisuallyHidden>
          <Text id={`usecase-${selected}`} role="option" aria-selected="true">{items[selected].label}</Text>
        </VisuallyHidden>
        {cards}
      </VStack>
      {!vertical && (
        <IconButton label="Next" variant="ghost" icon={<Icon icon={ChevronRight} />} onClick={() => go(1)} xstyle={styles.navBtn} />
      )}
    </HStack>
  );
}

const styles = stylex.create({
  surface: {
    position: 'relative',
    width: '100%',
    outline: 'none',
    userSelect: 'none',
    cursor: {default: 'grab', ':active': 'grabbing'},
  },
  surfaceH: {
    maxWidth: 1100,
    height: 250,
    touchAction: 'pan-y',
    perspective: 1500,
    maskImage: 'linear-gradient(90deg, transparent, black 14%, black 86%, transparent)',
  },
  surfaceV: {
    height: '100%',
    minHeight: 230,
    touchAction: 'none',
    perspective: 900,
    maskImage: 'linear-gradient(180deg, transparent, black 18%, black 82%, transparent)',
  },
  card: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    backfaceVisibility: 'hidden',
    willChange: 'transform, opacity',
    cursor: 'pointer',
  },
  place: (transform: string, opacity: number, zIndex: number, focus: number) => ({
    transform,
    opacity,
    zIndex,
    '--focus': focus,
  }),
  face: {
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'var(--color-border)',
    backgroundImage:
      'linear-gradient(180deg, color-mix(in srgb, var(--color-text-primary) calc(5% + 4% * var(--focus)), transparent), color-mix(in srgb, var(--color-text-primary) 1.5%, transparent))',
    boxShadow:
      'inset 0 0 0 1px color-mix(in srgb, var(--color-accent) calc(75% * var(--focus)), transparent), 0 20px 60px -20px color-mix(in srgb, var(--color-accent) calc(55% * var(--focus)), transparent), var(--shadow-med)',
    backdropFilter: 'blur(8px)',
  },
  faceTall: {
    width: 176,
    height: 208,
    paddingInline: 'var(--spacing-4)',
    borderRadius: 'var(--radius-container)',
  },
  faceRow: {
    width: 'min(84vw, 380px)',
    height: 52,
    paddingInlineStart: 'var(--spacing-5)',
    paddingInlineEnd: 'var(--spacing-2)',
    borderRadius: 'var(--radius-container)',
  },
  iconTile: {
    borderRadius: 'var(--radius-container)',
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'color-mix(in srgb, var(--color-accent) calc(10% + 30% * var(--focus)), transparent)',
    backgroundColor: 'color-mix(in srgb, var(--color-accent) calc(4% + 12% * var(--focus)), transparent)',
    flexShrink: 0,
  },
  iconTileLg: {width: 72, height: 72},
  iconTileSm: {width: 36, height: 36},
  navBtn: {flexShrink: 0, display: {default: 'none', '@media (min-width: 640px)': 'inline-flex'}},
});
