// GET /api/order?id=MB-... -> {status, plan, credits | passUntil}
// The page calls this after the provider redirects back to /?order=..., and only unlocks when status is "paid".
import { getOrder } from '../lib/store.js';
import { PLANS } from '../lib/plans.js';

export default async function handler(req, res) {
  const id = String(req.query.id || '');
  if (!/^(MB|EV|LV|HE)-[A-Z0-9]{4,24}$/.test(id)) return res.status(400).json({ error: 'bad_id' });
  const order = await getOrder(id);
  if (!order) return res.status(404).json({ error: 'not_found' });
  const plan = PLANS[order.plan];
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    id, status: order.status, plan: order.plan,
    ...(order.status === 'paid' ? (plan.addon ? { addon: order.plan } : plan.hours ? { passUntil: order.paidAt + plan.hours * 3600e3 } : { credits: plan.credits }) : {}),
  });
}
