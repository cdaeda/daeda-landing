import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown } from 'lucide-react';
import type { UseCase } from '../content';

interface Props {
  items: UseCase[];
  onChange: (index: number) => void;
  /** Called when the visitor picks the centered item (tap / Enter). */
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

export default function UseCaseWheel({ items, onChange, onPick }: Props) {
  const vertical = useMedia(VERTICAL_QUERY);
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)');
  const n = items.length;

  // Geometry: degrees between neighbours, cylinder radius, px dragged per item.
  const geo = vertical
    ? { step: 19, radius: 170, span: 56, reach: 5 }
    : { step: 21, radius: 560, span: 190, reach: 5 };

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

  // Report the centred item.
  const selected = mod(Math.round(pos), n);
  const reported = useRef(-1);
  useEffect(() => {
    if (selected !== reported.current) {
      reported.current = selected;
      onChange(selected);
    }
  }, [selected, onChange]);

  // Autoplay while visible, idle and motion is allowed.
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
    const io = new IntersectionObserver(([e]) => { visibleRef.current = e.isIntersecting; }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Trackpad horizontal swipe (desktop) or any wheel on the vertical wheel's own axis
  // is NOT captured: vertical page scroll must keep working. Only sideways deltas spin it.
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
    el.addEventListener('wheel', onWheel, { passive: false });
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
    const back = vertical ? 'ArrowUp' : 'ArrowLeft';
    const fwd = vertical ? 'ArrowDown' : 'ArrowRight';
    if (e.key === back || e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(-1); }
    else if (e.key === fwd || e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick?.(selected); }
  };

  // Items around the centre.
  const base = Math.round(pos);
  const cards = [];
  for (let k = -geo.reach; k <= geo.reach; k++) {
    const idx = mod(base + k, n);
    const d = base + k - pos; // signed distance from centre, in items
    const angle = d * geo.step;
    const abs = Math.abs(d);
    if (Math.abs(angle) > 96) continue;
    const focus = Math.max(0, 1 - abs); // 1 when centred
    const opacity = Math.max(0, 1 - abs / (geo.reach + 0.3)) ** 1.15;
    const transform = vertical
      ? `translate(-50%, -50%) translateZ(${-geo.radius}px) rotateX(${-angle}deg) translateZ(${geo.radius}px)`
      : `translate(-50%, -50%) translateZ(${-geo.radius}px) rotateY(${angle}deg) translateZ(${geo.radius}px)`;
    const item = items[idx];
    const Icon = item.icon;
    cards.push(
      <div
        key={base + k}
        data-k={k}
        className="wheel-card absolute left-1/2 top-1/2 select-none cursor-pointer"
        style={{ transform, opacity, zIndex: 100 - Math.round(abs * 10), ['--focus' as string]: focus }}
        aria-hidden={k !== 0}
      >
        {vertical ? (
          <div className="wheel-card-inner flex items-center justify-between gap-4 w-[min(84vw,380px)] h-[52px] pl-5 pr-2.5 rounded-2xl">
            <span className="wheel-label text-[17px] font-medium leading-tight truncate">{item.label}</span>
            <span className="wheel-icon shrink-0 grid place-items-center w-9 h-9 rounded-xl">
              <Icon size={19} strokeWidth={1.6} />
            </span>
          </div>
        ) : (
          <div className="wheel-card-inner flex flex-col items-center justify-center gap-5 w-[176px] h-[208px] px-4 rounded-3xl text-center">
            <span className="wheel-icon grid place-items-center w-[72px] h-[72px] rounded-2xl">
              <Icon size={34} strokeWidth={1.4} />
            </span>
            <span className="wheel-label text-[16px] font-medium leading-snug">{item.label}</span>
          </div>
        )}
      </div>,
    );
  }

  const Prev = vertical ? ChevronUp : ChevronLeft;
  const Next = vertical ? ChevronDown : ChevronRight;

  return (
    <div className={`relative w-full ${vertical ? 'h-full flex flex-col items-center' : 'flex items-center justify-center gap-2'}`}>
      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Previous"
        className={`wheel-nav ${vertical ? 'hidden' : 'hidden sm:grid'}`}
      >
        <Prev size={20} />
      </button>

      <div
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
        className={`wheel-surface relative outline-none ${vertical ? 'w-full flex-1 min-h-[230px]' : 'w-full max-w-[1100px] h-[250px]'}`}
        style={{ perspective: vertical ? '900px' : '1500px', touchAction: vertical ? 'none' : 'pan-y' }}
      >
        <span id={`usecase-${selected}`} role="option" aria-selected="true" className="sr-only">
          {items[selected].label}
        </span>
        {cards}
      </div>

      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Next"
        className={`wheel-nav ${vertical ? 'hidden' : 'hidden sm:grid'}`}
      >
        <Next size={20} />
      </button>
    </div>
  );
}
