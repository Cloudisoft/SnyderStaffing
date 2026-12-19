// Renders the vector logo to HD raster files with headless Chromium.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';
const svg = fs.readFileSync('public/brand/snyder-logo.svg', 'utf8');
const mark = fs.readFileSync('public/brand/snyder-mark.svg', 'utf8');
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });

// 1) 1080p showcase on brand-dark background with glow
await p.setContent(`<html><body style="margin:0;width:1920px;height:1080px;display:grid;place-items:center;overflow:hidden;
 background:radial-gradient(1200px 700px at 50% 45%,#1d1410 0%,#0a0b0f 55%,#050608 100%)">
 <div style="position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:64px 64px;mask-image:radial-gradient(closest-side,#000,transparent)"></div>
 <div style="position:absolute;width:900px;height:900px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,106,0,.28),transparent);filter:blur(40px)"></div>
 <div style="position:relative;width:1280px;filter:drop-shadow(0 0 40px rgba(255,110,20,.35)) drop-shadow(0 30px 60px rgba(0,0,0,.6))">${svg.replace('<svg ', '<svg style="width:100%;height:auto" ')}</div>
</body></html>`);
await p.screenshot({ path: 'public/brand/snyder-logo-1080p.png' });

// 2) transparent 4K-wide logo
await p.setViewportSize({ width: 3840, height: 1013 });
await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', '<svg style="width:3840px;height:auto;display:block" ')}</body></html>`);
await p.screenshot({ path: 'public/brand/snyder-logo-4k-transparent.png', omitBackground: true });

// 3) icons
for (const s of [512, 192, 180, 32]) {
  await p.setViewportSize({ width: s, height: s });
  await p.setContent(`<html><body style="margin:0;background:transparent">${mark.replace('<svg ', `<svg style="width:${s}px;height:${s}px;display:block" `)}</body></html>`);
  await p.screenshot({ path: `public/brand/icon-${s}.png`, omitBackground: true });
}
await b.close();
console.log('done');
