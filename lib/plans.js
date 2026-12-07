// Server-side source of truth for prices. The browser never sends an amount, only a plan id.
// Amounts are in HKD cents.
export const PLANS = {
  single: { amount: 1000, credits: 1, label: 'Momentum Booth · 1 strip' },
  live:   { amount: 500,  addon: true, label: 'Momentum Booth · Live strip video' },
};

// Promo codes live here (or in your database), never in the front end.
export const PROMOS = {
  MOMENTUM20: { off: 0.2 },
  LAUNCH50:   { off: 0.5, firstOnly: true },
};

export function priceFor(planId, promoCode) {
  const plan = PLANS[planId];
  if (!plan) return null;
  const promo = promoCode ? PROMOS[String(promoCode).toUpperCase()] : null;
  const amount = promo ? Math.round(plan.amount * (1 - promo.off)) : plan.amount;
  return { plan, amount, promo: promo ? String(promoCode).toUpperCase() : null };
}
