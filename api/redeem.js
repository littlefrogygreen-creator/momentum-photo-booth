// POST /api/redeem {code} -> {ok, orderId} | {ok:false, error}
// Host-paid event codes. Each event has a pool of strips the host bought; one redemption = one strip.
// Event records live in the store as  event:<CODE> = {"name":"Mia's 21st","pool":100,"used":0,"expires":<ms>}
// Per-guest limits are enforced in the page (one per device). For stricter limits add a per-IP or per-phone check here.
import { saveOrder } from '../lib/store.js';

const URL_ = process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
async function cmd(...args) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`store ${r.status}`);
  return (await r.json()).result;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const code = String(req.body?.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!code) return res.status(400).json({ ok: false, error: 'bad_code' });
  const raw = await cmd('GET', `event:${code}`);
  if (!raw) return res.json({ ok: false, error: 'unknown_event' });
  const ev = JSON.parse(raw);
  if (ev.expires && Date.now() > ev.expires) return res.json({ ok: false, error: 'expired' });
  // Atomic counter so two guests can't take the last strip at the same time.
  const used = await cmd('INCR', `event:${code}:used`);
  if (used > ev.pool) return res.json({ ok: false, error: 'pool_empty' });
  const orderId = 'EV-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
  await saveOrder({ id: orderId, plan: 'single', amount: 0, event: code, status: 'paid', paidAt: Date.now(), created: Date.now() });
  res.json({ ok: true, orderId });
}
