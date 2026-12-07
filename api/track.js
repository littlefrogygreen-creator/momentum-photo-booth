// POST /api/track — anonymous usage counters for the owner's dashboard (no personal data, no photos).
import { pipe, inc, safeId, statsReady } from '../lib/stats.js';

const EVENTS = new Set(['visit', 'enter', 'first_photo', 'printed', 'paysheet', 'method', 'paid', 'leave_prompt', 'leave_unpaid', 'live_sheet', 'live_paid', 'again', 'share_site', 'lang_zh']);
const SCREENS = new Set(['door', 'frame', 'layout', 'cam', 'done']);
const MAXMS = 30 * 60e3;
const ms = v => Math.max(0, Math.min(MAXMS, Number(v) || 0));

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!statsReady()) return res.status(204).end();
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};
  const ev = String(b.ev || ''), cmds = [];
  if (EVENTS.has(ev)) {
    cmds.push(...inc('stats', ev));
    const th = safeId(b.theme), ly = safeId(b.layout), m = safeId(b.m);
    if (ev === 'printed') { if (th) cmds.push(...inc('ptheme', th)); if (ly) cmds.push(...inc('playout', ly)); }
    if (ev === 'method' && m) cmds.push(...inc('pmethod', m));
  } else if (ev === 'screen' && SCREENS.has(b.s)) {
    cmds.push(...inc('dwell', b.s + ':ms', ms(b.ms)), ...inc('dwell', b.s + ':n'));
  } else if (ev === 'exit' && SCREENS.has(b.s)) {
    cmds.push(...inc('exit', b.s), ...inc('session', 'ms', ms(b.total)), ...inc('session', 'n'));
  } else if (ev === 'perf') {
    const f = Math.max(0, Math.min(60e3, Number(b.fcp) || 0));
    if (f) {
      const bucket = f < 1000 ? 'lt1' : f < 2000 ? 'lt2' : f < 3000 ? 'lt3' : f < 5000 ? 'lt5' : 'gte5';
      cmds.push(...inc('perf', 'fcp_ms', f), ...inc('perf', 'n'), ...inc('perf', bucket));
    }
  }
  try { await pipe(cmds); } catch {}
  res.status(204).end();
}
