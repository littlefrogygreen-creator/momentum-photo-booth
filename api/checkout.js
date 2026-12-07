// POST /api/checkout  {plan, method, promo} -> {checkoutUrl}
// Reference adapter: Stripe Checkout (cards incl. Apple Pay / Google Pay, Alipay, WeChat Pay).
// FPS, PayMe and Octopus need a provider that supports them; add an adapter with the same shape.
import Stripe from 'stripe';
import { priceFor } from '../lib/plans.js';
import { saveOrder } from '../lib/store.js';
import { safeId } from '../lib/stats.js';

// Created on first use so the site still loads before the Stripe key is set in Vercel.
let _stripe;
const stripeClient = () => (_stripe ||= new Stripe(process.env.STRIPE_SECRET_KEY));
const SITE = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''); // e.g. https://momentumbooth.com

const METHOD_TYPES = { alipayhk: ['alipay'], wechatpay: ['wechat_pay'] }; // everything else → card

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!process.env.STRIPE_SECRET_KEY || !process.env.UPSTASH_REDIS_REST_URL) return res.status(503).json({ error: 'payments_not_open' });
  const { plan: planId, method, promo, theme, layout } = req.body || {};
  const p = priceFor(planId, promo);
  if (!p) return res.status(400).json({ error: 'unknown_plan' });

  const orderId = 'MB-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
  const types = METHOD_TYPES[method] || ['card'];
  const session = await stripeClient().checkout.sessions.create({
    mode: 'payment',
    payment_method_types: types,
    ...(types.includes('wechat_pay') ? { payment_method_options: { wechat_pay: { client: 'web' } } } : {}),
    line_items: [{ quantity: 1, price_data: { currency: 'hkd', unit_amount: p.amount, product_data: { name: p.plan.label } } }],
    client_reference_id: orderId,
    metadata: { orderId, plan: planId, promo: p.promo || '' },
    success_url: `${SITE}/?order=${orderId}`,
    cancel_url: `${SITE}/?cancelled=1`,
  });

  await saveOrder({ id: orderId, plan: planId, amount: p.amount, promo: p.promo, status: 'pending', sessionId: session.id, created: Date.now(),
    method: safeId(method), theme: safeId(theme), layout: safeId(layout) });
  res.json({ checkoutUrl: session.url, orderId });
}
