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
import { partners } from './src/data/site.mjs';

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

/* Live jobs for /careers/: proxies micro1's public job portal (the same feed as micro1.ai/experts/opportunities),
   trims it to what the board shows, tags apply links with our source, and caches each query for 10 minutes. */
const JOBS_API = 'https://prod-api.micro1.ai/api/v1/job/portal';
// Snyder's micro1 referral code. Unfiltered lists come from the referral feed (its apply links already carry
// the code); a field filter needs the general feed, so the code is added to those apply links here.
const REFERRAL = process.env.MICRO1_REFERRAL_CODE || partners.find((p) => p.referralCode)?.referralCode || '';
const JOBS_TTL = 10 * 60 * 1000;
const jobsCache = new Map();
const tagApply = (u) => {
  try {
    const x = new URL(u);
    if (REFERRAL) { x.searchParams.set('referralCode', REFERRAL); x.searchParams.set('utm_source', 'referral'); x.searchParams.set('utm_medium', 'share'); x.searchParams.set('utm_campaign', 'job_referral'); }
    return x.href;
  } catch { return null; }
};
const trimJob = (j) => ({
  id: j.job_id, title: j.job_name, company: j.company_name, domain: j.domain_slug, posted: j.date_posted,
  hourly: j.ideal_hourly_rate || null, yearly: j.ideal_yearly_compensation || null,
  monthly: j.ideal_monthly_salary_min || j.ideal_monthly_salary_max ? { min: j.ideal_monthly_salary_min, max: j.ideal_monthly_salary_max } : null,
  skills: Array.isArray(j.skills) ? j.skills.slice(0, 5) : [], location: j.location_type || 'remote', apply: tagApply(j.apply_url),
});
async function jobs(req, res, url) {
  const page = Math.min(50, Math.max(1, parseInt(url.searchParams.get('page'), 10) || 1));
  const q = (url.searchParams.get('q') || '').slice(0, 80).trim();
  const domain = (url.searchParams.get('domain') || '').replace(/[^a-z-]/g, '').slice(0, 40);
  const key = `${page}|${q.toLowerCase()}|${domain}`;
  const hit = jobsCache.get(key);
  const reply = (status, body) => {
    res.writeHead(status, { ...SECURITY, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': status === 200 ? 'public, max-age=300' : 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : body);
  };
  if (hit && Date.now() - hit.at < JOBS_TTL) return reply(200, hit.body);
  try {
    const viaReferral = REFERRAL && !domain;
    const qs = new URLSearchParams({ page, limit: 18, ...(viaReferral ? (q ? { keyword: q } : {}) : { keyword: q }) });
    const r = viaReferral
      ? await fetch(`${JOBS_API}/referral/${encodeURIComponent(REFERRAL)}/jobs?${qs}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) })
      : await fetch(`${JOBS_API}?${qs}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'get_all_jobs', filters: { type: ['EXPERT'], ...(domain ? { domain } : {}) } }),
        signal: AbortSignal.timeout(8000),
      });
    if (!r.ok) throw new Error(`upstream ${r.status}`);
    const d = await r.json();
    if (!Array.isArray(d.data)) throw new Error('bad payload');
    const body = JSON.stringify({ total: Number(d.total) || 0, page, limit: 18, jobs: d.data.map(trimJob).filter((j) => j.apply) });
    if (jobsCache.size > 300) jobsCache.delete(jobsCache.keys().next().value);
    jobsCache.set(key, { at: Date.now(), body });
    reply(200, body);
  } catch (e) {
    if (hit) return reply(200, hit.body); // serve stale rather than nothing
    reply(502, JSON.stringify({ error: 'Jobs are temporarily unavailable.' }));
  }
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/jobs') return jobs(req, res, url);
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
