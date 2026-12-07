// POST /api/track {ev, kiosk} — anonymous funnel counters per day. No personal data, no photos.
// GET  /api/track?key=<STATS_KEY>&days=14 — read the counters (owner only).
const URL_ = process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const EVENTS = new Set(['visit', 'enter', 'quick', 'first_photo', 'printed', 'paysheet', 'paid', 'unlocked_credit', 'event_redeem', 'leave_prompt', 'leave_unpaid', 'host_pack']);
async function cmd(...args) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`store ${r.status}`);
  return (await r.json()).result;
}
const day = (t = Date.now()) => new Date(t + 8 * 3600e3).toISOString().slice(0, 10); // Hong Kong date

export default async function handler(req, res) {
  if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
    const ev = String(body?.ev || '');
    if (EVENTS.has(ev) && URL_ && TOKEN) { try { await cmd('HINCRBY', `stats:${day()}`, ev, 1); } catch {} }
    return res.status(204).end();
  }
  if (!process.env.STATS_KEY || req.query.key !== process.env.STATS_KEY) return res.status(403).end();
  const n = Math.min(60, Number(req.query.days) || 14), out = {};
  for (let i = 0; i < n; i++) { const d = day(Date.now() - i * 864e5); out[d] = (await cmd('HGETALL', `stats:${d}`)) || []; }
  res.setHeader('Cache-Control', 'no-store');
  res.json(out);
}
