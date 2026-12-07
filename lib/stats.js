// Anonymous counters for the owner's dashboard. No personal data, no photos, no IP addresses.
// Env: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
const URL_ = process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
export const statsReady = () => !!(URL_ && TOKEN);
export const day = (t = Date.now()) => new Date(t + 8 * 3600e3).toISOString().slice(0, 10); // Hong Kong date
const KEEP = 60 * 60 * 24 * 400; // counters kept ~13 months

// Several Redis commands in one request.
export async function pipe(cmds) {
  if (!statsReady() || !cmds.length) return [];
  const r = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error(`stats ${r.status}`);
  return (await r.json()).map(x => x.result);
}
// HINCRBY on a per-day hash, with expiry.
export function inc(hash, field, by = 1, d = day()) {
  const k = `${hash}:${d}`;
  return [['HINCRBY', k, field, String(Math.round(by))], ['EXPIRE', k, String(KEEP)]];
}
export const safeId = v => (typeof v === 'string' && /^[A-Za-z0-9_-]{1,32}$/.test(v) ? v : '');

// Called by the payment webhook once money has really arrived.
export async function recordOrder(o) {
  const theme = safeId(o.theme) || 'unknown', layout = safeId(o.layout) || 'unknown', method = safeId(o.method) || 'unknown';
  const row = JSON.stringify({ id: o.id, t: Date.now(), amount: o.amount, plan: o.plan, method, theme, layout });
  await pipe([
    ...inc('orders', 'n'), ...inc('orders', 'cents', o.amount || 0), ...inc('orders', 'plan:' + (safeId(o.plan) || 'unknown')),
    ...inc('otheme', theme), ...inc('olayout', layout), ...inc('omethod', method),
    ['LPUSH', 'orders:recent', row], ['LTRIM', 'orders:recent', '0', '199'],
  ]);
}
export async function recordRefund(o) {
  await pipe([...inc('orders', 'refunds'), ...inc('orders', 'refundCents', o.amount || 0)]);
}
