/**
 * Session tracker: how long a visitor stays and what they do.
 * Records time on page (total and while the tab is visible), time spent on each
 * section, deepest scroll, clicks on links and buttons, and contact-form progress
 * (never what was typed). Each time the page is hidden or closed it sends the
 * running summary to /api/visit, which logs it and saves it for the weekly digest (api/visit.ts).
 */

type Ev = {t: number; what: string};

const start = Date.now();
const sessionId = crypto.randomUUID();
const firstVisit = (() => {
  try {
    const seen = localStorage.getItem('dg_seen');
    localStorage.setItem('dg_seen', '1');
    return !seen;
  } catch {
    return false;
  }
})();
const secs = (ms: number) => Math.round(ms / 1000);

let seq = 0;
let lastSent = '';
let activeMs = 0;
let visibleSince: number | null = document.visibilityState === 'visible' ? start : null;
let maxScroll = 0;
const events: Ev[] = [];
const sectionMs: Record<string, number> = {};
const sectionInView = new Map<string, number>(); // id -> visible since (ms)

const MAX_EVENTS = 150;
function log(what: string) {
  const prev = events[events.length - 1];
  // Collapse repeats, e.g. clicking the wheel's Next arrow five times.
  const m = prev?.what.match(/^(.*?)(?: ×(\d+))?$/);
  if (m && m[1] === what) {
    prev.what = `${what} ×${Number(m[2] || 1) + 1}`;
    return;
  }
  if (events.length < MAX_EVENTS) events.push({t: secs(Date.now() - start), what});
}

function now() {
  const t = Date.now();
  const active = activeMs + (visibleSince ? t - visibleSince : 0);
  const sections: Record<string, number> = {...sectionMs};
  if (visibleSince) for (const [id, since] of sectionInView) sections[id] = (sections[id] || 0) + t - since;
  return {t, active, sections};
}

function send(reason: string) {
  const {t, active, sections} = now();
  const payload = {
    type: 'session',
    sessionId,
    firstVisit,
    path: location.pathname + location.search,
    referrer: document.referrer,
    startedAt: new Date(start).toISOString(),
    totalSec: secs(t - start),
    activeSec: secs(active),
    maxScroll,
    sections: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, secs(v)])),
    events,
    reason,
  };
  // Skip if nothing changed since the last send.
  const key = JSON.stringify({...payload, totalSec: 0, reason: ''});
  if (key === lastSent) return;
  lastSent = key;
  seq += 1;
  const body = JSON.stringify({...payload, seq});
  const blob = new Blob([body], {type: 'application/json'});
  if (!navigator.sendBeacon?.('/api/visit', blob)) {
    fetch('/api/visit', {method: 'POST', body, keepalive: true, headers: {'Content-Type': 'application/json'}}).catch(() => {});
  }
}

function pause() {
  const t = Date.now();
  if (visibleSince) activeMs += t - visibleSince;
  for (const [id, since] of sectionInView) {
    sectionMs[id] = (sectionMs[id] || 0) + t - since;
    sectionInView.set(id, t);
  }
  visibleSince = null;
}

function resume() {
  const t = Date.now();
  visibleSince = t;
  for (const id of sectionInView.keys()) sectionInView.set(id, t);
}

function label(el: Element) {
  const text = el.getAttribute('aria-label') || (el as HTMLElement).innerText || el.getAttribute('title') || '';
  return text.replace(/\s+/g, ' ').trim().slice(0, 60);
}

function watchSections() {
  const seen = new Set<string>();
  const io = new IntersectionObserver(
    (entries) => {
      const t = Date.now();
      for (const e of entries) {
        const id = (e.target as HTMLElement).id;
        if (e.isIntersecting) {
          if (!sectionInView.has(id)) sectionInView.set(id, t);
          if (!seen.has(id)) {
            seen.add(id);
            log(`saw #${id}`);
          }
        } else if (sectionInView.has(id)) {
          if (visibleSince) sectionMs[id] = (sectionMs[id] || 0) + t - sectionInView.get(id)!;
          sectionInView.delete(id);
        }
      }
    },
    {threshold: 0.35},
  );
  let tries = 0;
  const attach = () => {
    const els = document.querySelectorAll('section[id]');
    if (els.length === 0 && tries++ < 50) return void setTimeout(attach, 100);
    els.forEach((el) => io.observe(el));
  };
  attach();
}

export function startTracking() {
  watchSections();

  addEventListener(
    'scroll',
    () => {
      const doc = document.documentElement;
      const pct = Math.round(((scrollY + innerHeight) / doc.scrollHeight) * 100);
      if (pct > maxScroll) maxScroll = Math.min(pct, 100);
    },
    {passive: true},
  );

  document.addEventListener(
    'click',
    (e) => {
      const el = (e.target as Element | null)?.closest('a, button, [role="button"], [role="option"], [role="tab"]');
      if (!el) return;
      const href = el.getAttribute('href');
      const name = label(el) || href || el.tagName.toLowerCase();
      log(href && !href.startsWith('#') ? `clicked "${name}" → ${href}` : `clicked "${name}"`);
    },
    {capture: true},
  );

  let formStarted = false;
  document.addEventListener('focusin', (e) => {
    const t = e.target as Element | null;
    if (!formStarted && t?.closest('form') && t.matches('input, textarea, select')) {
      formStarted = true;
      log('started the contact form');
    }
  });
  document.addEventListener('submit', () => log('submitted the contact form'), {capture: true});
  document.addEventListener('copy', () => log('copied text'));

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      pause();
      log('left the tab');
      send('hidden');
    } else {
      resume();
      log('came back');
    }
  });
  addEventListener('pagehide', () => {
    pause();
    send('pagehide');
  });
}
