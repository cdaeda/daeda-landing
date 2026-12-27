import { sendDigest } from '../lib/digest.js';

/** GET /api/digest: Sundays 14:00 UTC, from Vercel cron (vercel.json), which sends CRON_SECRET. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return Response.json({ ok: true, events: await sendDigest() });
}
