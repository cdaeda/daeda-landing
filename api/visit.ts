/**
 * Visit beacon (Vercel Function).
 * Every page load POSTs here. Each hit is written to the function log as one
 * JSON line (prefix "visit"), readable with `vercel logs`. A browser without the
 * dg_vid cookie is a new visitor: we set the cookie and email VISIT_TO (or
 * CONTACT_TO) via Resend. Needs RESEND_API_KEY; VISIT_FROM must be on a domain
 * verified in that Resend account.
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
