// GET /api/stats?days=7 — the owner's dashboard data. Needs "Authorization: Bearer <STATS_KEY>".
import { timingSafeEqual } from 'node:crypto';
import { pipe, day, statsReady } from '../lib/stats.js';

const HASHES = ['stats', 'dwell', 'exit', 'session', 'perf', 'ptheme', 'playout', 'pmethod', 'orders', 'otheme', 'olayout', 'omethod'];
function authorised(req) {
  const key = process.env.STATS_KEY || '';
  const got = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (key.length < 12 || got.length !== key.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(key));
}
const toObj = arr => { const o = {}; for (let i = 0; i + 1 < (arr || []).length; i += 2) o[arr[i]] = Number(arr[i + 1]) || 0; return o; };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (!authorised(req)) return res.status(401).json({ error: 'unauthorised' });
  if (!statsReady()) return res.status(503).json({ error: 'store_not_set' });
  const n = Math.min(90, Math.max(1, Number(req.query.days) || 7));
  const days = Array.from({ length: n }, (_, i) => day(Date.now() - i * 864e5));
  const cmds = [];
  for (const d of days) for (const h of HASHES) cmds.push(['HGETALL', `${h}:${d}`]);
  cmds.push(['LRANGE', 'orders:recent', '0', '49']);
  const out = await pipe(cmds);
  const perDay = {};
  let i = 0;
  for (const d of days) { perDay[d] = {}; for (const h of HASHES) perDay[d][h] = toObj(out[i++]); }
  const recent = (out[i] || []).map(s => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
  res.json({ days, perDay, recent, now: Date.now() });
}
