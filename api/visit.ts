import { saveEvent } from '../lib/digest.js';

/**
 * Visit beacon (Vercel Function).
 * Every page load POSTs here. Each hit is written to the function log as one
 * JSON line (prefix "visit"), readable with `vercel logs`, and saved for the
 * weekly digest (lib/digest.ts) unless it is a bot. A browser without the dg_vid
 * cookie is a new visitor and gets the cookie.
 *
 * Bodies with type "session" come from src/track.ts when the visitor hides or
 * closes the page: time on site, time per section, scroll depth and clicks.
 * Each is logged (prefix "session") and saved for the digest too.
 */
const COOKIE = 'dg_vid';
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios|node-fetch|go-http|facebookexternalhit|embedly|whatsapp|vercel/i;

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const header = (h: Headers, name: string) => {
  const v = h.get(name) || '';
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
};

const num = (v: unknown, max = 1e7) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(Math.round(v), max)) : 0);

async function session(body: Record<string, unknown>, base: { id: string; isNew: boolean; isBot: boolean; ip: string; where: string; ua: string }) {
  const sections = Object.entries((body.sections && typeof body.sections === 'object' ? body.sections : {}) as Record<string, unknown>)
    .slice(0, 20)
    .map(([k, v]) => [str(k, 40), num(v)] as const)
    .filter(([, v]) => v > 0);
  const events = (Array.isArray(body.events) ? body.events : [])
    .slice(0, 150)
    .map((e) => ({ t: num((e as Ev)?.t), what: str((e as Ev)?.what, 200) }))
    .filter((e) => e.what);
  const s = {
    at: new Date().toISOString(),
    ...base,
    sessionId: str(body.sessionId, 40),
    seq: num(body.seq, 1000),
    reason: str(body.reason, 20),
    path: str(body.path, 500),
    referrer: str(body.referrer, 1000),
    startedAt: str(body.startedAt, 40),
    totalSec: num(body.totalSec),
    activeSec: num(body.activeSec),
    maxScroll: num(body.maxScroll, 100),
    sections: Object.fromEntries(sections),
    events,
  };
  console.log('session', JSON.stringify(s));
  if (s.isBot || !s.sessionId) return;
  await saveEvent({ kind: 'session', ...s });
}

type Ev = { t?: unknown; what?: unknown };

export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    /* empty or bad body: log what the headers give */
  }

  const h = request.headers;
  const existing = (h.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([\\w-]+)`))?.[1];
  const id = existing || crypto.randomUUID();
  const ua = h.get('user-agent') || '';
  const isBot = BOT.test(ua);

  if (body.type === 'session') {
    const ip = (h.get('x-forwarded-for') || h.get('x-real-ip') || '').split(',')[0].trim();
    const where = [header(h, 'x-vercel-ip-city'), header(h, 'x-vercel-ip-country-region'), header(h, 'x-vercel-ip-country')].filter(Boolean).join(', ') || 'unknown location';
    // The page-load beacon has set the cookie by now, so the page says whether this was a first visit.
    const isNew = body.firstVisit === true || !existing;
    await session(body, { id, isNew, isBot, ip, where, ua: ua.slice(0, 500) });
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  }

  const visit = {
    at: new Date().toISOString(),
    id,
    isNew: !existing,
    isBot,
    ip: (h.get('x-forwarded-for') || h.get('x-real-ip') || '').split(',')[0].trim(),
    city: header(h, 'x-vercel-ip-city'),
    region: header(h, 'x-vercel-ip-country-region'),
    country: header(h, 'x-vercel-ip-country'),
    path: str(body.path, 500),
    referrer: str(body.referrer, 1000),
    lang: str(body.lang, 40),
    screen: str(body.screen, 20),
    tz: str(body.tz, 60),
    ua: ua.slice(0, 500),
  };
  console.log('visit', JSON.stringify(visit));

  if (!isBot) {
    const where = [visit.city, visit.region, visit.country].filter(Boolean).join(', ') || 'unknown location';
    await saveEvent({ kind: 'visit', at: visit.at, ip: visit.ip, where, ua: visit.ua, id, isNew: visit.isNew, path: visit.path, referrer: visit.referrer });
  }

  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (!existing) {
    headers.append('Set-Cookie', `${COOKIE}=${id}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`);
  }
  return new Response(null, { status: 204, headers });
}
