// POST /api/host-checkout {pack, method, name} -> {checkoutUrl}
// A host buys a pool of strips for their guests. The event record is created by the webhook after payment
// (metadata.kind = 'host'), so an unpaid checkout never produces a working code.
import Stripe from 'stripe';
import { saveOrder } from '../lib/store.js';

// Created on first use so the site still loads before the Stripe key is set in Vercel.
let _stripe;
const stripeClient = () => (_stripe ||= new Stripe(process.env.STRIPE_SECRET_KEY));
const SITE = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
export const HOST_PACKS = { h30: { strips: 30, amount: 24000 }, h50: { strips: 50, amount: 38000 }, h100: { strips: 100, amount: 70000 } };
const METHOD_TYPES = { alipayhk: ['alipay'], wechatpay: ['wechat_pay'] };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!process.env.STRIPE_SECRET_KEY || !process.env.UPSTASH_REDIS_REST_URL) return res.status(503).json({ error: 'payments_not_open' });
  const { pack, method, name } = req.body || {};
  const p = HOST_PACKS[pack];
  const eventName = String(name || '').trim().slice(0, 28);
  if (!p || !eventName) return res.status(400).json({ error: 'bad_request' });

  const base = (eventName.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'EVENT').slice(0, 8);
  const code = base + Math.floor(100 + Math.random() * 900);
  const orderId = 'HE-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
  const types = METHOD_TYPES[method] || ['card'];
  const session = await stripeClient().checkout.sessions.create({
    mode: 'payment',
    payment_method_types: types,
    ...(types.includes('wechat_pay') ? { payment_method_options: { wechat_pay: { client: 'web' } } } : {}),
    line_items: [{ quantity: 1, price_data: { currency: 'hkd', unit_amount: p.amount, product_data: { name: `Momentum Booth · ${p.strips} guest strips · ${eventName}` } } }],
    client_reference_id: orderId,
    metadata: { kind: 'host', orderId, pack, code, eventName },
    success_url: `${SITE}/?hostorder=${orderId}#host`,
    cancel_url: `${SITE}/#host`,
  });
  await saveOrder({ id: orderId, kind: 'host', pack, code, eventName, amount: p.amount, status: 'pending', sessionId: session.id, created: Date.now() });
  res.json({ checkoutUrl: session.url, orderId });
}
