import {useEffect} from 'react';

/**
 * Wheel, trackpad and keyboard scrolling move one section at a time and settle
 * exactly where that section's nav anchor lands (html scroll-padding-top). A fast
 * fling stops at the next section: the rest of that gesture, momentum included,
 * is swallowed. A section taller than the window scrolls freely until its end
 * reaches the bottom of the window, then the next move pages on.
 *
 * Touch scrolling is left to the CSS scroll snap in index.css.
 */
export function useSectionPaging() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const QUIET_MS = 180; // a pause this long ends a gesture
    let animating = false;
    let locked = false; // swallowing the rest of a gesture that already paged
    let lastEvent = 0;
    let lastMag = 0;
    let frame = 0;

    const maxY = () => root.scrollHeight - window.innerHeight;
    const stops = () => {
      const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      const max = maxY();
      const ys = [...document.querySelectorAll<HTMLElement>('main > section')].map((s) =>
        Math.min(max, Math.max(0, Math.round(s.getBoundingClientRect().top + window.scrollY - pad))),
      );
      ys.push(max);
      return [...new Set(ys)].sort((a, b) => a - b);
    };

    const glide = (to: number) => {
      cancelAnimationFrame(frame);
      const from = window.scrollY;
      const dist = to - from;
      const ms = reduced.matches ? 0 : Math.min(900, 420 + Math.abs(dist) * 0.35);
      if (!ms || Math.abs(dist) < 1) {
        window.scrollTo({top: to, behavior: 'instant'});
        animating = false;
        return;
      }
      animating = true;
      const t0 = performance.now();
      const ease = (t: number) => 1 - Math.pow(1 - t, 3);
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms);
        window.scrollTo({top: from + dist * ease(t), behavior: 'instant'});
        if (t < 1) frame = requestAnimationFrame(step);
        else animating = false;
      };
      frame = requestAnimationFrame(step);
    };

    /** Moves by dy toward the next stop; returns true if it handled the scroll. */
    const move = (dy: number): boolean => {
      const y = window.scrollY;
      const dir = Math.sign(dy);
      const list = stops();
      const next = dir > 0 ? list.find((p) => p > y + 1) : [...list].reverse().find((p) => p < y - 1);
      if (next === undefined) return false;
      const view = window.innerHeight;
      // Room left in an oversized section: scroll natively up to the point where the
      // next stop is one window away, then page.
      const room = Math.abs(next - y) - view;
      if (room > 1) {
        const free = Math.min(Math.abs(dy), room);
        if (free >= Math.abs(dy)) return false; // let the browser scroll it
        window.scrollTo({top: y + dir * free, behavior: 'instant'});
        return true;
      }
      locked = true;
      glide(next);
      return true;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const target = e.target as Element | null;
      if (target?.closest('textarea, select, [data-own-scroll]')) return;

      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const dy = e.deltaY * unit;
      const mag = Math.abs(dy);
      const now = performance.now();
      const quiet = now - lastEvent > QUIET_MS;
      // Momentum only decays; a sharp rise after the glide ends is a fresh swipe.
      const fresh = !animating && mag > 12 && mag > lastMag * 1.6;
      lastEvent = now;
      lastMag = mag;

      if (animating || (locked && !quiet && !fresh)) {
        e.preventDefault();
        return;
      }
      locked = false;
      if (move(dy)) e.preventDefault();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, button, [contenteditable]')) return;
      const page = window.innerHeight * 0.85;
      const dy =
        e.key === 'ArrowDown' ? 80 :
        e.key === 'ArrowUp' ? -80 :
        e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? page :
        e.key === 'PageUp' || (e.key === ' ' && e.shiftKey) ? -page :
        0;
      if (!dy) return;
      if (animating) { e.preventDefault(); return; }
      if (move(dy)) e.preventDefault();
    };

    // A user drag of the scrollbar or a touch takes over from a running glide.
    const stop = () => { cancelAnimationFrame(frame); animating = false; };

    window.addEventListener('wheel', onWheel, {passive: false});
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', stop, {passive: true});
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', stop);
    };
  }, []);
}
