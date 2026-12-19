// Renders a 1200×630 share card (Open Graph / Twitter) for every page into public/og/<slug>.jpg.
// Reads the page list that scripts/build-pages.mjs writes to .og.json. Run: npm run og
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const cards = JSON.parse(fs.readFileSync('.og.json', 'utf8'));
const only = process.argv.slice(2);

const font = (pkg, file) => `data:font/woff2;base64,${fs.readFileSync(path.join('node_modules/@fontsource-variable', pkg, 'files', file)).toString('base64')}`;
const img = (p, type) => `data:${type};base64,${fs.readFileSync(p).toString('base64')}`;
const logo = fs.readFileSync('public/brand/snyder-logo.svg', 'utf8');
const gear = img('public/brand/snyder-logo-4k-transparent.png', 'image/png');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const html = (c) => `<!doctype html><html><head><style>
@font-face { font-family: Sora; src: url(${font('sora', 'sora-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
@font-face { font-family: Inter; src: url(${font('inter', 'inter-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; background: #07080b; color: #f4f6fb; font-family: Inter, sans-serif; position: relative; }
.glow { position: absolute; right: -180px; top: -120px; width: 820px; height: 820px; border-radius: 50%; background: radial-gradient(circle, rgba(255,106,0,.34), rgba(255,85,0,.08) 45%, transparent 70%); }
.grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px); background-size: 48px 48px; mask-image: linear-gradient(90deg, transparent 30%, #000 80%); }
.mark { position: absolute; right: 46px; top: 50%; width: 400px; height: 400px; transform: translateY(-50%); background: url(${gear}) left center / auto 100% no-repeat; filter: drop-shadow(0 30px 60px rgba(0,0,0,.6)); }
.logo { position: absolute; left: 72px; top: 60px; height: 64px; } .logo svg { height: 64px; width: auto; }
.copy { position: absolute; left: 72px; top: 178px; width: 650px; }
.kicker { font-size: 21px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: #ff8a3a; display: flex; align-items: center; gap: 12px; }
.kicker:before { content: ''; width: 10px; height: 10px; border-radius: 50%; background: #ff7a1a; box-shadow: 0 0 16px #ff7a1a; }
h1 { margin-top: 22px; font-family: Sora, sans-serif; font-weight: 700; font-size: ${c.title.length > 34 ? 56 : 68}px; line-height: 1.04; letter-spacing: -.035em; }
p { margin-top: 22px; font-size: 23px; line-height: 1.45; color: #a6aec0; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.foot { position: absolute; left: 72px; right: 72px; bottom: 44px; display: flex; justify-content: space-between; font-size: 20px; color: #8a93a6; border-top: 1px solid rgba(255,255,255,.1); padding-top: 22px; }
.foot b { color: #ffb35c; font-weight: 600; }
</style></head><body>
<div class="glow"></div><div class="grid"></div><div class="mark"></div>
<div class="logo">${logo}</div>
<div class="copy"><div class="kicker">${esc(c.kicker)}</div><h1>${esc(c.title)}</h1><p>${esc(c.description)}</p></div>
<div class="foot"><span>snyderstaffing.com${c.route === '/' ? '' : esc(c.route.replace(/\/$/, ''))}</span><b>info@snyderstaffing.com</b></div>
</body></html>`;

fs.mkdirSync('public/og', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const c of cards) {
  if (only.length && !only.includes(c.slug)) continue;
  await page.setContent(html(c), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${c.slug}.jpg`, type: 'jpeg', quality: 86 });
}
await browser.close();
console.log(`Rendered ${only.length || cards.length} share cards`);
