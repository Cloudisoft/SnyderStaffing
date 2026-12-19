import { defineConfig } from 'vite';
import fs from 'node:fs';
import { resolve } from 'node:path';

// Every generated page (see scripts/build-pages.mjs) becomes a Vite entry point.
const pages = JSON.parse(fs.readFileSync(resolve(__dirname, '.pages.json'), 'utf8'));
const input = Object.fromEntries(pages.map((p) => [p.replace(/\/?index\.html$|\.html$/, '') || 'home', resolve(__dirname, p)]));

export default defineConfig({
  appType: 'mpa',
  build: {
    rollupOptions: { input },
    chunkSizeWarningLimit: 900,
    assetsInlineLimit: 2048,
  },
  server: { host: true },
  preview: { host: true },
});
