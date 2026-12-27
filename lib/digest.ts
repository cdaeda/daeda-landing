import { del, get, list, put } from '@vercel/blob';

/**
 * Weekly digest storage and email. api/visit.ts, api/trap.ts and api/contact.ts save
 * each event here instead of emailing it; api/digest.ts sends one summary on Sundays.
 * Same schedule and honeypot section as CourtTime and Sessions, but those keep rows in
 * Postgres and this site has no database, so each event is one small JSON file in a
 * private Vercel Blob store. Files older than a week are deleted after each send.
 */
const TO = process.env.HONEYPOT_TO || process.env.VISIT_TO || process.env.CONTACT_TO || '';
const FROM = process.env.VISIT_FROM || process.env.CONTACT_FROM || 'daeda.net website <noreply@updates.courttime.ai>';
const PREFIX = 'events/';
const WEEK = 7 * 24 * 3600_000;

type Client = { at: string; ip: string; where: string; ua: string };
export type Visit = Client & { kind: 'visit'; id: string; isNew: boolean; path: string; referrer: string };
export type Session = Client & {
  kind: 'session'; id: string; isNew: boolean; path: string; referrer: string;
  sessionId: string; seq: number; startedAt: string; activeSec: number; maxScroll: number;
  sections: Record<string, number>; events: { t: number; what: string }[];
};
export type Probe = Client & { kind: 'probe'; method: string; path: string; automated: boolean };
export type Ack = Client & { kind: 'ack'; probed: string };
export type Form = Client & { kind: 'form'; name: string; email: string; message: string };
export type SiteEvent = Visit | Session | Probe | Ack | Form;

/** Never throws: a failed save must not break the page or show a bot an error. */
export async function saveEvent(e: SiteEvent): Promise<void> {
  try {
    await put(`${PREFIX}${e.at}-${e.kind}-${crypto.randomUUID()}.json`, JSON.stringify(e), {
      access: 'private',
      contentType: 'application/json',
    });
  } catch (err) {
    console.error('digest save failed', err);
  }
}

export const dur = (sec: number) => {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  return m < 60 ? `${m}m ${sec % 60}s` : `${Math.floor(m / 60)}h ${m % 60}m`;
};

const SECTION_NAMES: Record<string, string> = { top: 'Hero', who: 'Who we are', clients: 'Clients', contact: 'Contact' };

const when = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '?' : d.toLocaleString('en-US', {
    timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  });
};

const clean = (s: string, max = 120) => s.replace(/\s+/g, ' ').trim().slice(0, max);

function top(values: string[], n = 10) {
  const m = new Map<string, number>();
  for (const v of values) if (v) m.set(v, (m.get(v) || 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([v, c]) => `  ${String(c).padStart(5)}  ${clean(v)}`);
}

const section = (title: string, lines: string[]) => (lines.length ? ['', title, ...lines] : []);

function capped(lines: string[], n: number) {
  return lines.length > n ? [...lines.slice(0, n), `  ...and ${lines.length - n} more`] : lines;
}

function source(referrer: string) {
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '');
    return host === 'daeda.net' ? '' : host;
  } catch {
    return '';
  }
}

function describe(s: Session) {
  const clicks = s.events
    .filter((e) => e.what.startsWith('clicked'))
    .reduce((n, e) => n + Number(e.what.match(/ ×(\d+)$/)?.[1] || 1), 0);
  const form = s.events.some((e) => e.what.startsWith('submitted'))
    ? 'SENT THE CONTACT FORM'
    : s.events.some((e) => e.what.startsWith('started')) && 'started the contact form';
  return [
    `${dur(s.activeSec)} on site`,
    `scrolled ${s.maxScroll}%`,
    `${clicks} click${clicks === 1 ? '' : 's'}`,
    form,
    source(s.referrer) && `from ${clean(source(s.referrer))}`,
    s.isNew ? 'first visit' : 'returning',
  ].filter(Boolean).join(', ');
}

/** The tracker re-sends a growing summary each time the tab is hidden; keep the last one. */
export function latestSessions(events: SiteEvent[]): Session[] {
  const m = new Map<string, Session>();
  for (const e of events) {
    if (e.kind === 'session' && e.seq >= (m.get(e.sessionId)?.seq ?? 0)) m.set(e.sessionId, e);
  }
  return [...m.values()].sort((a, b) => b.at.localeCompare(a.at));
}

/** Pure: subject and body of the weekly email. */
export function digest(events: SiteEvent[]): { subject: string; text: string } {
  const of = <K extends SiteEvent['kind']>(k: K) => events.filter((e): e is Extract<SiteEvent, { kind: K }> => e.kind === k);
  const visits = of('visit');
  const sessions = latestSessions(events);
  const probes = of('probe');
  const forms = of('form');
  const acks = of('ack');
  const caught = [...probes, ...forms, ...acks];

  const people = new Map<string, Visit | Session>();
  for (const e of [...visits, ...sessions]) if (!people.has(e.id)) people.set(e.id, e);
  const fresh = new Set([...visits, ...sessions].filter((e) => e.isNew).map((e) => e.id)).size;
  const active = sessions.map((s) => s.activeSec).sort((a, b) => a - b);
  const median = active.length ? active[Math.floor((active.length - 1) / 2)] : 0;

  const sectionSec = new Map<string, number>();
  for (const s of sessions) for (const [k, v] of Object.entries(s.sections)) sectionSec.set(k, (sectionSec.get(k) || 0) + v);
  const country = (e: Client) => e.where.split(', ').pop() || '';

  const text = [
    'daeda.net, last 7 days',
    '',
    'VISITORS',
    `Visitors: ${people.size} (${fresh} new)`,
    `Page loads: ${visits.length}`,
    `Sessions: ${sessions.length}${active.length ? `, typically ${dur(median)} on site, longest ${dur(active[active.length - 1])}` : ''}`,
    ...section('Each session, newest first (Eastern time)', capped(sessions.map((s) => `  ${when(s.startedAt || s.at)}  ${clean(s.where)}: ${describe(s)}`), 50)),
    ...section('Where visitors were', top([...people.values()].map((e) => e.where))),
    ...section('Came from', top([...people.values()].map((e) => source(e.referrer) || 'direct'))),
    ...section('Time per section, all sessions', [...sectionSec].sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${SECTION_NAMES[k] || clean(k)}: ${dur(v)}`)),
    '',
    '',
    'HONEYPOT',
    `Probes: ${probes.length} from ${new Set(probes.map((p) => p.ip)).size} IPs (${probes.filter((p) => p.automated).length} looked automated)`,
    `Form catches: ${forms.length}`,
    `AI agents that acknowledged the notice: ${acks.length}`,
    ...section('Top probed paths', top(probes.map((p) => `${p.method} ${p.path}`))),
    ...section('Top IPs', top(caught.map((e) => e.ip && `${e.ip}${country(e) ? ` (${country(e)})` : ''}`))),
    ...section('Countries', top(caught.map(country))),
    ...section('Form catches', capped(forms.map((f) => `  ${when(f.at)}  ${clean(f.name, 60)} <${clean(f.email, 80)}> (${f.ip}): ${clean(f.message)}`), 20)),
    ...section('Agent acks', capped(acks.map((a) => `  ${when(a.at)}  ${a.ip} after probing ${clean(a.probed) || '?'}`), 20)),
  ].join('\n');
  const n = people.size;
  return { subject: `daeda.net weekly: ${n} visitor${n === 1 ? '' : 's'}, ${caught.length} honeypot catch${caught.length === 1 ? '' : 'es'}`, text };
}

async function readEvent(pathname: string): Promise<SiteEvent> {
  const file = await get(pathname, { access: 'private' });
  if (file?.statusCode !== 200) throw new Error(`could not read ${pathname}`);
  return new Response(file.stream).json();
}

/** One email for the week, then delete files older than that. Throws if the email fails. */
export async function sendDigest(): Promise<number> {
  const key = process.env.RESEND_API_KEY;
  if (!key || !TO) throw new Error('RESEND_API_KEY and a recipient are required');

  const since = new Date(Date.now() - WEEK).toISOString();
  const recent: string[] = [];
  const old: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
    for (const b of page.blobs) (b.pathname.slice(PREFIX.length) >= since ? recent : old).push(b.pathname);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const events: SiteEvent[] = [];
  for (let i = 0; i < recent.length; i += 50) events.push(...(await Promise.all(recent.slice(i, i + 50).map(readEvent))));

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [TO], ...digest(events) }),
  });
  if (!res.ok) throw new Error(`Resend error ${res.status}: ${await res.text()}`);

  for (let i = 0; i < old.length; i += 500) await del(old.slice(i, i + 500));
  return events.length;
}
