// node scripts/build.mjs  →  public/index.html
// Wraps the booth page (as published in the claude.ai artifact) in a full document with
// the title, description, link-preview (Open Graph / WhatsApp / IG) tags and app icons.
import { readFile, writeFile } from 'node:fs/promises';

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
let page = body.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
for (const [a, b] of [["PAYMENT={mode:'demo'", "PAYMENT={mode:'live'"], ["const SITE_URL='https://momentumbooth.com'", 'const SITE_URL=location.origin']]) {
  if (!page.includes(a)) throw new Error('build: marker missing: ' + a);
  page = page.replace(a, b);
}
const html = head + page + '\n</body>\n</html>\n';
await writeFile(new URL('../public/index.html', import.meta.url), html);
console.log('public/index.html written', html.length, 'bytes');
