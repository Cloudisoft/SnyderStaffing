// Production web server for the built site (dist/). No dependencies: Node's http, fs and zlib.
// - one canonical address: https://snyderstaffing.com (www and *.up.railway.app 301 there)
// - folder URLs end in a slash (/about → /about/), which also catches the old site's links
// - real 404s with the branded 404 page, so search engines never index soft errors
// - long-lived caching for hashed assets, revalidation for HTML, gzip/brotli for text
// - byte ranges for video and audio (needed for seeking and Safari playback)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist');
const PORT = Number(process.env.PORT) || 8080;
const CANONICAL_HOST = process.env.CANONICAL_HOST || 'snyderstaffing.com';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.ics': 'text/calendar',
};
const COMPRESSIBLE = /^(text\/|application\/(json|xml|manifest)|image\/svg)/;

const SECURITY = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
};

function cacheFor(rel) {
  if (rel.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (/\.(mp4|mp3|jpg|jpeg|png|webp|svg|woff2|ico)$/.test(rel)) return 'public, max-age=604800, stale-while-revalidate=86400';
  return 'public, max-age=0, must-revalidate';
}

/** Resolves a URL path to a file inside dist/, or null. Never escapes the root. */
function resolve(urlPath) {
  const clean = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
  const file = path.join(ROOT, clean);
  if (!file.startsWith(ROOT)) return null;
  try { const st = fs.statSync(file); return { file, st }; } catch { return null; }
}

function send(req, res, status, file, st, extra = {}) {
  const ext = path.extname(file).toLowerCase();
  const type = TYPES[ext] || 'application/octet-stream';
  const rel = '/' + path.relative(ROOT, file).split(path.sep).join('/');
  const etag = `W/"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
  const headers = { ...SECURITY, 'Content-Type': type, 'Cache-Control': status === 200 ? cacheFor(rel) : 'no-store', ETag: etag, 'Last-Modified': st.mtime.toUTCString(), Vary: 'Accept-Encoding', ...extra };
  if (status === 200 && req.headers['if-none-match'] === etag) { res.writeHead(304, headers); return res.end(); }

  // Byte ranges for media
  if (/^(video|audio)\//.test(type)) {
    headers['Accept-Ranges'] = 'bytes';
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (m && status === 200) {
      let start = m[1] ? Number(m[1]) : st.size - Number(m[2]);
      let end = m[1] && m[2] ? Number(m[2]) : st.size - 1;
      if (isNaN(start) || start < 0 || start >= st.size || end < start) { res.writeHead(416, { ...headers, 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      end = Math.min(end, st.size - 1);
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
  }

  const enc = req.headers['accept-encoding'] || '';
  if (COMPRESSIBLE.test(type) && st.size > 1024) {
    const br = /\bbr\b/.test(enc), gz = /\bgzip\b/.test(enc);
    if (br || gz) {
      res.writeHead(status, { ...headers, 'Content-Encoding': br ? 'br' : 'gzip' });
      if (req.method === 'HEAD') return res.end();
      const z = br ? zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }) : zlib.createGzip({ level: 6 });
      return fs.createReadStream(file).pipe(z).pipe(res);
    }
  }
  res.writeHead(status, { ...headers, 'Content-Length': st.size });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).pipe(res);
}

function notFound(req, res) {
  const nf = resolve('/404.html');
  if (nf) return send(req, res, 404, nf.file, nf.st);
  res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found');
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }); return res.end('ok'); }

  // One canonical host (keeps search engines from indexing duplicates)
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').split(':')[0].toLowerCase();
  if (CANONICAL_HOST && host && host !== CANONICAL_HOST && (host === `www.${CANONICAL_HOST}` || host.endsWith('.up.railway.app'))) {
    res.writeHead(301, { Location: `https://${CANONICAL_HOST}${url.pathname}${url.search}`, 'Cache-Control': 'public, max-age=3600' });
    return res.end();
  }

  let p = url.pathname;
  if (p !== '/' && p.endsWith('/index.html')) { res.writeHead(301, { Location: p.slice(0, -10) + url.search }); return res.end(); }
  if (p === '/404.html') return notFound(req, res);
  const hit = resolve(p);
  if (hit && hit.st.isDirectory()) {
    if (!p.endsWith('/')) { res.writeHead(301, { Location: `${p}/${url.search}`, 'Cache-Control': 'public, max-age=86400' }); return res.end(); }
    const idx = resolve(path.posix.join(p, 'index.html'));
    return idx ? send(req, res, 200, idx.file, idx.st) : notFound(req, res);
  }
  if (hit) return send(req, res, 200, hit.file, hit.st);
  // /about/ written as /about.html or with a trailing slash mismatch
  const dirIdx = !p.endsWith('/') && resolve(path.posix.join(p, 'index.html'));
  if (dirIdx) { res.writeHead(301, { Location: `${p}/${url.search}` }); return res.end(); }
  return notFound(req, res);
});

server.listen(PORT, '0.0.0.0', () => console.log(`Serving ${ROOT} on :${PORT} (canonical host ${CANONICAL_HOST})`));
