// Run: npm test
import assert from 'node:assert/strict';
import test from 'node:test';
import { digest, type SiteEvent } from './digest.ts';

const c = { at: '2026-12-27T15:00:00.000Z', ip: '1.1.1.1', where: 'Durham, NC, US', ua: 'x' };
const page = { id: 'a', isNew: true, path: '/', referrer: 'https://www.google.com/' };
const session = { ...c, ...page, kind: 'session' as const, sessionId: 's', startedAt: c.at, maxScroll: 80, sections: { who: 40 } };

test('summarises visitors and honeypot, keeping only the last update of a session', () => {
  const events: SiteEvent[] = [
    { ...c, ...page, kind: 'visit' },
    { ...session, seq: 2, activeSec: 65, events: [{ t: 3, what: 'clicked Next ×4' }, { t: 9, what: 'submitted contact form' }] },
    { ...session, seq: 1, activeSec: 10, events: [] },
    { ...c, kind: 'probe', method: 'GET', path: '/.env', automated: true },
    { ...c, kind: 'probe', method: 'GET', path: '/.env', automated: false },
    { ...c, kind: 'form', name: 'Bot', email: 'b@x.test', message: 'hi\nthere' },
  ];
  const { subject, text } = digest(events);
  assert.equal(subject, 'daeda.net weekly: 1 visitor, 3 honeypot catches');
  for (const want of [
    'Visitors: 1 (1 new)', 'Sessions: 1, typically 1m 5s',
    'Sun, Dec 27, 10:00 AM  Durham, NC, US: 1m 5s on site, scrolled 80%, 4 clicks, SENT THE CONTACT FORM, from google.com, first visit',
    'Who we are: 40s', 'Probes: 2 from 1 IPs (1 looked automated)', '    2  GET /.env', '    3  1.1.1.1 (US)', 'Bot <b@x.test> (1.1.1.1): hi there',
  ]) assert.ok(text.includes(want), `missing: ${want}\n${text}`);
  assert.ok(!text.includes('Agent acks'));
});

test('a quiet week still produces an email', () => {
  assert.match(digest([]).text, /Visitors: 0 \(0 new\)/);
});
