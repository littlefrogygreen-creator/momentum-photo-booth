// node scripts/build.mjs  →  public/index.html
// Wraps the booth page (as published in the claude.ai artifact) in a full document with
// the title, description, link-preview (Open Graph / WhatsApp / IG) tags and app icons.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const SITE = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://momentum-photo-booth.vercel.app');
const body = await readFile(new URL('../public/booth-body.html', import.meta.url), 'utf8');
const title = 'Momentum Booth · Online photo booth';
const desc = 'Snap a 4-cut photo strip right in your browser. Try every frame free, remove the watermark for HK$10.';

const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="${desc}">
<meta name="theme-color" content="#F6F6F2">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="Momentum">
<link rel="canonical" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Momentum Booth">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}/">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect x='18' y='4' width='28' height='56' rx='3' fill='%23F6F6F2' stroke='%231D1D1B' stroke-width='4'/%3E%3Crect x='23' y='10' width='18' height='11' fill='%231D1D1B'/%3E%3Crect x='23' y='26' width='18' height='11' fill='%231D1D1B'/%3E%3Crect x='23' y='42' width='18' height='11' fill='%231D1D1B'/%3E%3C/svg%3E">
<style>:root{padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
</head>
<body>
`;
// The artifact sets <title> inside the body; the head one above wins for search and link previews.
// On the real site payments go through /api/checkout (the artifact keeps the simulated demo payment).
// The booth and the owner's filter studio (/admin) must draw looks the same way.
const engine = (await readFile(new URL('../public/looks.js', import.meta.url), 'utf8')).trim();
if (!body.includes(engine)) throw new Error('build: looks engine in booth-body.html differs from public/looks.js');
let page = body.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
for (const [a, b] of [["PAYMENT={mode:'demo'", "PAYMENT={mode:'live'"], ["const SITE_URL='https://momentumbooth.com'", 'const SITE_URL=location.origin']]) {
  if (!page.includes(a)) throw new Error('build: marker missing: ' + a);
  page = page.replace(a, b);
}
// Speed: big inline images become separate cached files, so the first paint needs only the small page.
const ASSET_DIR = new URL('../public/a/', import.meta.url);
await rm(ASSET_DIR, { recursive: true, force: true });
await mkdir(ASSET_DIR, { recursive: true });
async function asset(buf, ext) {
  const name = createHash('sha256').update(buf).digest('hex').slice(0, 12) + '.' + ext;
  await writeFile(new URL(name, ASSET_DIR), buf);
  return '/a/' + name;
}
{ // sample photos
  const m = page.match(/const DEMO_JPG=\[([^\]]*)\];/);
  if (!m) throw new Error('build: DEMO_JPG missing');
  const parts = m[1].split(',').map(x => x.trim().replace(/^'|'$/g, ''));
  const urls = [];
  for (const b64 of parts) urls.push(await asset(Buffer.from(b64, 'base64'), 'jpg'));
  page = page.replace(m[0], 'const DEMO_JPG=' + JSON.stringify(urls) + ';');
  await writeFile(new URL('samples.json', ASSET_DIR), JSON.stringify(urls)); // previews in the filter studio
  globalThis.PRELOAD = urls.map(u => `<link rel="preload" as="image" href="${u}">`).join('\n');
}
{ // payment logos
  const m = page.match(/const PAY_LOGOS=(\{.*?\});/);
  if (!m) throw new Error('build: PAY_LOGOS missing');
  const logos = JSON.parse(m[1]);
  for (const [k, uri] of Object.entries(logos)) {
    const mm = uri.match(/^data:image\/(svg\+xml|png);base64,(.*)$/);
    if (mm) logos[k] = await asset(Buffer.from(mm[2], 'base64'), mm[1] === 'png' ? 'png' : 'svg');
  }
  page = page.replace(m[0], 'const PAY_LOGOS=' + JSON.stringify(logos) + ';');
}
// fonts load without holding up the first paint; the QR library is only needed later
page = page.replace(/<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com\/css2[^"]*)">/, (_, u) =>
  `<link rel="preload" as="style" href="${u}"><link rel="stylesheet" href="${u}" media="print" onload="this.media='all'">`);
page = page.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>',
  '<script defer src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>');
// Smaller download: minify the inline script and styles (top-level names are kept, so behaviour is unchanged).
{
  const { transform } = await import('esbuild');
  let out = '', last = 0;
  for (const m of page.matchAll(/<(script|style)>([\s\S]*?)<\/\1>/g)) {
    const [whole, tag, code] = m;
    const r = await transform(code, tag === 'style' ? { loader: 'css', minify: true } : { loader: 'js', minify: true, target: 'es2020' });
    out += page.slice(last, m.index) + `<${tag}>${r.code.trim()}</${tag}>`;
    last = m.index + whole.length;
  }
  page = out + page.slice(last);
}
const html = head.replace('</head>', (globalThis.PRELOAD || '') + '\n</head>') + page + '\n</body>\n</html>\n';
await writeFile(new URL('../public/index.html', import.meta.url), html);
console.log('public/index.html written', html.length, 'bytes');
