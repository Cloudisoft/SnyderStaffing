// Renders the five site videos from the Three.js scenes in tools/video/scenes.js.
// Usage: node scripts/render-videos.mjs [scene ...] [--w 1920 --h 1080 --fps 30 --test]
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const W = +opt('w', 1920), H = +opt('h', 1080), FPS = +opt('fps', 30), LOOP = 8, TEST = args.includes('--test');
const names = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
const ALL = ['hero-reel', 'talent-network', 'ai-voice', 'global-globe', 'data-city'];
const todo = names.length ? names : ALL;

const server = await createServer({ server: { port: 5199, strictPort: true, hmr: false, watch: null }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
fs.mkdirSync('public/videos', { recursive: true });
fs.mkdirSync('public/images', { recursive: true });

async function render(name) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', (e) => console.error(name, 'PAGEERROR', e.message));
  await page.goto('http://localhost:5199/tools/video/render.html');
  await page.waitForFunction(() => window.ready);
  await page.evaluate(([n, w, h]) => window.setupScene(n, w, h), [name, W, H]);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `frames-${name}-`));
  const total = TEST ? 1 : LOOP * FPS;
  // warm-up frames so any smoothing settles before frame 0
  for (let i = 0; i < 3; i++) await page.evaluate((t) => window.renderFrame(t), -0.1 + i * 0.03);
  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    const url = await page.evaluate((t) => window.renderFrame(t), f / FPS);
    fs.writeFileSync(path.join(dir, `f${String(f).padStart(4, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    if (f % 30 === 0) console.log(`${name}: frame ${f}/${total} (${((Date.now() - t0) / (f + 1)).toFixed(0)} ms/frame)`);
  }
  await page.close();
  // Poster (also used as a still image on the site)
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(dir, 'f0000.jpg'), '-vf', 'scale=1280:-2', '-q:v', '4', `public/videos/${name}.jpg`]);
  if (TEST) { fs.copyFileSync(path.join(dir, 'f0000.jpg'), `public/videos/${name}-test.jpg`); return; }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.jpg'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', `public/videos/${name}.mp4`]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`✓ ${name}.mp4`, (fs.statSync(`public/videos/${name}.mp4`).size / 1e6).toFixed(1), 'MB');
}

const CONC = +opt('jobs', 2);
const queue = [...todo];
await Promise.all(Array.from({ length: CONC }, async () => { while (queue.length) await render(queue.shift()); }));
await browser.close();
await server.close();
