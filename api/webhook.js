// POST /api/webhook — the only place an order becomes "paid".
// Env: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
import Stripe from 'stripe';
import { getOrder, saveOrder, firstTime, setEvent } from '../lib/store.js';
import { recordOrder, recordRefund } from '../lib/stats.js';

export const config = { api: { bodyParser: false } }; // signature check needs the raw body
// Created on first use so the site still loads before the Stripe key is set in Vercel.
let _stripe;
const stripeClient = () => (_stripe ||= new Stripe(process.env.STRIPE_SECRET_KEY));

async function rawBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(typeof c === 'string' ? Buffer.from(c) : c);
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) return res.status(503).end();
  let event;
  try {
    event = stripeClient().webhooks.constructEvent(await rawBody(req), req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  } catch (e) {
    return res.status(400).send('bad signature');
  }
  if (!(await firstTime(event.id))) return res.json({ ok: true, duplicate: true });

  const obj = event.data.object;
  const orderId = obj.metadata?.orderId || obj.client_reference_id;
  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    if (obj.payment_status === 'paid' && orderId) {
      const order = await getOrder(orderId);
      if (order && order.status !== 'paid') {
        await saveOrder({ ...order, status: 'paid', paidAt: Date.now(), paymentIntent: obj.payment_intent });
        try { await recordOrder(order); } catch {}
      }
      // Host pack: create the event pool now that the money has arrived (valid for 30 days).
      if (order && obj.metadata?.kind === 'host') {
        const { HOST_PACKS } = await import('./host-checkout.js');
        const pack = HOST_PACKS[obj.metadata.pack];
        await setEvent(obj.metadata.code, { name: obj.metadata.eventName, pool: pack.strips, orderId, expires: Date.now() + 30 * 864e5 });
      }
    }
  }
  if (event.type === 'charge.refunded') {
    // Mark refunded orders so their credits / pass stop working.
    const pi = obj.payment_intent;
    if (obj.metadata?.orderId) {
      const order = await getOrder(obj.metadata.orderId);
      if (order && order.status !== 'refunded') {
        await saveOrder({ ...order, status: 'refunded', refundedAt: Date.now(), paymentIntent: pi });
        try { await recordRefund(order); } catch {}
      }
    }
  }
  res.json({ ok: true });
}
