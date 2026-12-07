# Momentum Booth

Online photo booth. The whole booth runs in the browser; the server exists only to take payments.

## Layout

| Path | What it is |
|---|---|
| `public/booth-body.html` | The booth page as published in the claude.ai artifact. Before hosting it, wrap it in `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>…</body></html>` and save as `public/index.html`. |
| `lib/plans.js` | Prices and promo codes (server is the source of truth). |
| `api/checkout.js` | Creates an order and a hosted checkout page, returns its URL. |
| `api/webhook.js` | Provider calls this when money arrives; the only place an order becomes `paid`. |
| `api/order.js` | The page asks this whether an order is paid before unlocking. |
| `api/redeem.js` | Host-paid event codes: takes one strip from the event pool. |
| `api/host-checkout.js` | A host buys a pack of guest strips (30 / 50 / 100); the webhook creates the event code after payment. |
| `api/track.js` | Anonymous per-day funnel counters (POST from the page; GET with `STATS_KEY` for the owner). |
| `lib/store.js` | Order storage (Upstash Redis over REST). |

## Going live — checklist

1. **Merchant account** with a provider that covers the methods you want (cards, Apple Pay, AlipayHK, WeChat Pay, FPS, PayMe, Octopus). The included adapter is Stripe Checkout; FPS / PayMe / Octopus need a provider that supports them — add an adapter with the same request/response shape as `api/checkout.js`.
2. **Hosting**: push this folder to GitHub and import it into Vercel. HTTPS comes with it, which the live camera needs.
3. **Environment variables** (set in the host's dashboard, never in code):
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
   - `SITE_URL` (e.g. `https://momentumbooth.com`)
4. **Webhook**: in the provider dashboard, point events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded` at `https://<site>/api/webhook`.
5. **Page**: in the booth page set `PAYMENT.mode = 'live'`. The page already saves the strip before redirecting to the checkout page, and on return reads `?order=` / `?cancelled=1`, restores the strip and asks `/api/order` before unlocking.
8. **Events**: create `event:<CODE>` records (`name`, `pool`, `expires`) in the store; the host poster (footer → For hosts) links guests to `#event-<code>`.
6. **Policies**: fill every `[bracketed]` placeholder in the Terms, Privacy, Refund and Contact texts (business name, BR number, support email, Instagram handle, date). Have them reviewed before launch.
7. **Refunds**: issue refunds from the provider dashboard; the webhook marks the order `refunded`.

## Prices (edit in `lib/plans.js` and in the page's `PLANS`)

- Pay per strip: HK$10 when the guest keeps it · Live strip video add-on HK$5
- No credits, passes or stored balances: the server keeps only order records (id, amount, status) to confirm payments
- Promo codes: `MOMENTUM20` (20% off), `LAUNCH50` (50% off, first purchase only)
