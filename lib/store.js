// Order storage. Uses Upstash Redis over REST (works on Vercel and Cloudflare without a driver).
// Env: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
const URL_ = process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

async function cmd(...args) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error(`store ${r.status}`);
  return (await r.json()).result;
}

export async function saveOrder(order) {
  await cmd('SET', `order:${order.id}`, JSON.stringify(order), 'EX', 60 * 60 * 24 * 400);
}
export async function getOrder(id) {
  const v = await cmd('GET', `order:${id}`);
  return v ? JSON.parse(v) : null;
}
export async function setEvent(code, ev) {
  await cmd('SET', `event:${code}`, JSON.stringify(ev), 'EX', 60 * 60 * 24 * 60);
}
// Idempotency: a webhook event is applied once even if the provider retries it.
export async function firstTime(eventId) {
  return (await cmd('SET', `evt:${eventId}`, '1', 'NX', 'EX', 60 * 60 * 24 * 30)) === 'OK';
}
