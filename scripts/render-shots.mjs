// Captures the live demos in representative states and composes them into product/demo images (public/images).
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { port: 5198, strictPort: true, hmr: false, watch: null }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 2 });
page.on('pageerror', (e) => console.error('PAGEERROR', e.message));
await page.addInitScript(() => { try { localStorage.clear(); } catch {} });
fs.mkdirSync('public/images', { recursive: true });
const RAW = 'node_modules/.shots'; fs.mkdirSync(RAW, { recursive: true });

const go = async (p) => { await page.goto(`http://localhost:5198${p}`, { waitUntil: 'networkidle' }); await page.waitForTimeout(1200); };
const grab = async (sel, name) => {
  await page.evaluate(() => { document.querySelector('[data-header]').style.display = 'none'; });
  const el = await page.$(sel); await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(600);
  await el.screenshot({ path: `${RAW}/${name}.png` });
};

await go('/demos/voice/');
await page.uncheck('[data-vd-voice]'); await page.click('[data-vd-play]'); await page.waitForTimeout(30000);
await grab('[data-voice-demo]', 'demo-voice');
await page.waitForTimeout(26000);
await grab('[data-voice-demo]', 'product-auto-appointment');

await go('/demos/scheduling/');
await grab('[data-sched-demo]', 'demo-scheduling');

await go('/demos/crm/');
await grab('[data-crm-demo]', 'product-crm');
await page.click('[data-crm-view="reports"]'); await page.waitForTimeout(400);
await grab('[data-crm-demo]', 'demo-crm');

await go('/demos/dialer/');
await page.click('[data-dl-start]'); await page.waitForTimeout(4200);
await page.fill('[data-dl-notes]', 'Available to start Monday, prefers day shift.');
await page.waitForTimeout(2500); await page.click('[data-dl-hang]'); await page.click('[data-dispo="Interested"]');
await page.waitForTimeout(9000);
await grab('[data-dialer-demo]', 'demo-dialer');
await page.waitForTimeout(3000);
await grab('[data-dialer-demo]', 'product-dialer');

await browser.close(); await server.close();
// Compose each capture onto a branded 1600×1000 stage.
execFileSync('python3', ['scripts/compose-shots.py', RAW, 'public/images'], { stdio: 'inherit' });
