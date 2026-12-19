/**
 * Visit beacon (Vercel Function).
 * Every page load POSTs here. Each hit is written to the function log as one
 * JSON line (prefix "visit"), readable with `vercel logs`. A browser without the
 * dg_vid cookie is a new visitor: we set the cookie and email VISIT_TO (or
 * CONTACT_TO) via Resend. Needs RESEND_API_KEY; VISIT_FROM must be on a domain
 * verified in that Resend account.
 *
 * Bodies with type "session" come from src/track.ts when the visitor hides or
 * closes the page: time on site, time per section, scroll depth and clicks.
 * Each is logged (prefix "session") and emailed as a visit summary.
 */
const TO = process.env.VISIT_TO || process.env.CONTACT_TO || '';
const FROM = process.env.VISIT_FROM || process.env.CONTACT_FROM || 'daeda.net website <noreply@updates.courttime.ai>';
const COOKIE = 'dg_vid';
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios|node-fetch|go-http|facebookexternalhit|embedly|whatsapp|vercel/i;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const header = (h: Headers, name: string) => {
  const v = h.get(name) || '';
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
};

const dur = (sec: number) => {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  return m < 60 ? `${m}m ${sec % 60}s` : `${Math.floor(m / 60)}h ${m % 60}m`;
};

const num = (v: unknown, max = 1e7) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(Math.round(v), max)) : 0);

const SECTION_NAMES: Record<string, string> = { top: 'Hero', who: 'Who we are', clients: 'Clients', contact: 'Contact' };

async function email(subject: string, rows: [string, string][], extraHtml = '', extraText = '') {
  const key = process.env.RESEND_API_KEY;
  if (!key || !TO) return;
  const shown = rows.filter(([, v]) => v);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM,
      to: [TO],
      subject,
      html: `<h2 style="font-family:sans-serif">${esc(subject)}</h2>
        <table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">
          ${shown.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666;vertical-align:top">${k}</td><td style="padding:4px 0">${esc(v)}</td></tr>`).join('')}
        </table>${extraHtml}`,
      text: shown.map(([k, v]) => `${k}: ${v}`).join('\n') + extraText,
    }),
  });
  if (!res.ok) console.error('Resend error', res.status, await res.text());
}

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

  const did = [
    events.some((e) => e.what.startsWith('submitted')) && 'sent the contact form',
    !events.some((e) => e.what.startsWith('submitted')) && events.some((e) => e.what.startsWith('started')) && 'started the contact form',
    `${events.filter((e) => e.what.startsWith('clicked')).reduce((n, e) => n + Number(e.what.match(/ ×(\d+)$/)?.[1] || 1), 0)} clicks`,
  ].filter(Boolean).join(', ');
  const subject = `daeda.net visit${s.seq > 1 ? ' (update)' : ''}: ${dur(s.activeSec)} on site, ${s.where}`;
  const sectionText = sections
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `${SECTION_NAMES[k] || k} ${dur(v)}`)
    .join(' · ');
  const timeline = events.map((e) => `+${dur(e.t)}  ${e.what}`);
  await email(
    subject,
    [
      ['Visitor', `${s.isNew ? 'first visit' : 'returning'} · ${s.id}`],
      ['Where', s.where],
      ['Arrived', s.startedAt],
      ['Time on site', `${dur(s.activeSec)} looking at it, ${dur(s.totalSec)} with the tab open`],
      ['Sections', sectionText || '(none)'],
      ['Scrolled', `${s.maxScroll}% of the page`],
      ['Did', did],
      ['Referrer', s.referrer || '(direct)'],
      ['Page', s.path],
      ['Browser', s.ua],
    ],
    timeline.length
      ? `<h3 style="font-family:sans-serif;margin-top:20px">Timeline</h3><pre style="font-size:13px">${esc(timeline.join('\n'))}</pre>`
      : '',
    timeline.length ? `\n\nTimeline\n${timeline.join('\n')}` : '',
  );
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

  const key = process.env.RESEND_API_KEY;
  if (visit.isNew && !isBot && key && TO) {
    const where = [visit.city, visit.region, visit.country].filter(Boolean).join(', ') || 'unknown location';
    const rows: [string, string][] = [
      ['When', visit.at],
      ['Where', where],
      ['IP', visit.ip],
      ['Page', visit.path],
      ['Referrer', visit.referrer || '(direct)'],
      ['Language', visit.lang],
      ['Time zone', visit.tz],
      ['Screen', visit.screen],
      ['Browser', visit.ua],
      ['Visitor id', id],
    ];
    const shown = rows.filter(([, v]) => v);
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        subject: `New daeda.net visitor: ${where}`,
        html: `<h2 style="font-family:sans-serif">New visitor on daeda.net</h2>
          <table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">
            ${shown.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666;vertical-align:top">${k}</td><td style="padding:4px 0">${esc(v)}</td></tr>`).join('')}
          </table>`,
        text: shown.map(([k, v]) => `${k}: ${v}`).join('\n'),
      }),
    });
    if (!res.ok) console.error('Resend error', res.status, await res.text());
  }

  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (!existing) {
    headers.append('Set-Cookie', `${COOKIE}=${id}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`);
  }
  return new Response(null, { status: 204, headers });
}
