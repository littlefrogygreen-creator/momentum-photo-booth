// GET /api/config            — public: the looks (and later frame edits) the booth should use.
// PUT /api/config {looks}     — owner only ("Authorization: Bearer <STATS_KEY>"): save from the studio.
import { timingSafeEqual } from 'node:crypto';
import { pipe, statsReady } from '../lib/stats.js';

const RANGES = { exposure: [-100, 100], contrast: [-100, 100], saturation: [-100, 100], warmth: [-100, 100], tint: [-100, 100], fade: [0, 100], highlights: [-100, 100], shadows: [-100, 100], grain: [0, 100], vignette: [0, 100] };

function authorised(req) {
  const key = process.env.STATS_KEY || '';
  const got = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (key.length < 12 || got.length !== key.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(key));
}
const text = (v, n) => String(v ?? '').replace(/[<>]/g, '').slice(0, n).trim();

function cleanLooks(looks) {
  if (!looks || !Array.isArray(looks.presets)) return null;
  const seen = new Set(), presets = [];
  for (const x of looks.presets.slice(0, 40)) {
    const id = String(x?.id || '');
    if (!/^[A-Za-z0-9_-]{1,24}$/.test(id) || seen.has(id)) continue;
    seen.add(id);
    const name = Array.isArray(x.name) ? x.name : [x.name, x.name];
    const p = {};
    for (const [k, [lo, hi]] of Object.entries(RANGES)) {
      const v = Number(x.p?.[k]);
      if (Number.isFinite(v) && v !== 0) p[k] = Math.max(lo, Math.min(hi, Math.round(v)));
    }
    if (x.p?.fisheye === true) p.fisheye = true;
    presets.push({ id, name: [text(name[0], 24) || id, text(name[1], 24) || text(name[0], 24) || id], p, ...(x.hidden === true ? { hidden: true } : {}) });
  }
  return presets.length ? { presets, updated: Date.now() } : null;
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=300');
    if (!statsReady()) return res.json({});
    try {
      const [looks] = await pipe([['GET', 'config:looks']]);
      return res.json({ looks: looks ? JSON.parse(looks) : null });
    } catch { return res.json({}); }
  }
  if (req.method === 'PUT') {
    res.setHeader('Cache-Control', 'no-store');
    if (!authorised(req)) return res.status(401).json({ error: 'unauthorised' });
    if (!statsReady()) return res.status(503).json({ error: 'store_not_set' });
    let b = req.body;
    if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
    const looks = cleanLooks(b?.looks);
    if (!looks) return res.status(400).json({ error: 'bad_looks' });
    await pipe([['SET', 'config:looks', JSON.stringify(looks)]]);
    return res.json({ ok: true, looks });
  }
  res.status(405).end();
}
