// Shared HTML building blocks for the static page generator.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { company, nav, services, partners, demos, videos, locations } from '../../src/data/site.mjs';
import { seoHead, webPage, breadcrumbs } from './seo.mjs';

const require = createRequire(import.meta.url);
const ICON_DIR = path.join(path.dirname(require.resolve('lucide-static/package.json')), 'icons');
const iconCache = new Map();

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Inline Lucide icon (ISC licence). */
const CUSTOM = {
  linkedin: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1v5.46h-4v-4.84c0-1.16-.02-2.64-1.6-2.64-1.62 0-1.86 1.26-1.86 2.56v4.92h-4v-11Z"/></svg>',
};

export function icon(name, cls = '') {
  if (CUSTOM[name]) return CUSTOM[name].replace('<svg', `<svg class="ico ${cls}" aria-hidden="true" focusable="false"`);
  if (!iconCache.has(name)) {
    const file = path.join(ICON_DIR, `${name}.svg`);
    if (!fs.existsSync(file)) throw new Error(`Missing icon: ${name}`);
    const raw = fs.readFileSync(file, 'utf8').replace(/<!--.*?-->/s, '').replace(/\s+/g, ' ').trim();
    iconCache.set(name, raw.replace(/class="[^"]*"/, '').replace(/ width="24" height="24"/, ''));
  }
  return iconCache.get(name).replace('<svg', `<svg class="ico ${cls}" aria-hidden="true" focusable="false"`);
}

const logoSvg = fs.readFileSync('public/brand/snyder-logo.svg', 'utf8');
// The white "STAFFING" wordmark follows the text colour so the logo works on light and dark.
export const logo = (cls = '') => logoSvg.replace('fill="#FFFFFF"', 'fill="currentColor"').replace('<svg ', `<svg class="${cls}" `).replace(/ width="\d+" height="200"/, '');

export function sectionHead({ kicker, title, lead, center = false, id }) {
  return `<header class="sec-head${center ? ' center' : ''}"${id ? ` id="${id}"` : ''}>
    ${kicker ? `<p class="kicker" data-reveal><span class="dot"></span>${kicker}</p>` : ''}
    <h2 class="h2" data-split>${title}</h2>
    ${lead ? `<p class="lead" data-reveal>${lead}</p>` : ''}
  </header>`;
}

export function videoEl(key, { cls = '', autoplay = true } = {}) {
  const v = videos[key];
  return `<video class="vid ${cls}" muted loop playsinline ${autoplay ? 'data-autoplay' : ''} preload="none" poster="${v.poster}" aria-label="${esc(v.title)}"><source src="${v.src}" type="video/mp4"></video>`;
}

export function btn(label, href, kind = 'primary', ico = 'arrow-right') {
  return `<a class="btn btn-${kind}" href="${href}" data-magnetic><span>${label}</span>${ico ? icon(ico) : ''}</a>`;
}

export function serviceCard(s, i = 0) {
  return `<a class="app-tile" href="/services/${s.slug}/" data-tilt data-reveal style="--d:${(i % 4) * 0.06}s">
    <span class="app-glow"></span>
    <span class="app-top"><span class="app-icon">${icon(s.icon)}</span><span class="app-verb">${s.verb}</span></span>
    <h3>${s.name}</h3>
    <p>${s.short}</p>
    <span class="tags">${s.tags.map((t) => `<span>${t}</span>`).join('')}</span>
    <span class="app-open">Open ${icon('arrow-up-right')}</span>
  </a>`;
}

export const appCta = () => `<a class="app-tile app-cta" href="/contact/" data-reveal data-group="all">
    <span class="app-glow"></span>
    <span class="kicker"><span class="dot"></span>Need something custom?</span>
    <h3>Mix any apps into one build. Tell us the outcome — we assemble the system.</h3>
    <span class="btn btn-primary btn-sm"><span>Let’s Build</span>${icon('arrow-right')}</span>
  </a>`;

export function partnerLogo(p, cls = '') {
  return `<img class="partner-logo ${cls}" src="${p.logo}" alt="${esc(p.name)} logo" width="200" height="56" loading="lazy">`;
}

export function ctaBand({ title = 'Let’s build something remarkable.', text = 'Tell us what you need — a team, a product, a system. We respond within one business day.' } = {}) {
  return `<section class="section cta-band" data-morph="gear" data-morph-side="center">
    <div class="wrap">
      <div class="cta-card" data-reveal>
        <div class="cta-orb" aria-hidden="true"></div>
        <p class="kicker"><span class="dot"></span>Contact</p>
        <h2 class="h2" data-split>${title}</h2>
        <p class="lead">${text}</p>
        <div class="btn-row">${btn('Let’s Build Together', '/contact/')}${btn('Try a live demo', '/demos/', 'ghost', 'play')}</div>
      </div>
    </div>
  </section>`;
}

export function pageHero({ kicker, title, lead, video, actions = '', extra = '' }) {
  return `<section class="page-hero" data-morph="off">
    <div class="page-hero-media" aria-hidden="true">${video ? videoEl(video, { cls: 'hero-vid' }) : ''}<div class="page-hero-shade"></div></div>
    <canvas class="page-hero-3d" data-hero3d aria-hidden="true"></canvas>
    <div class="wrap page-hero-inner">
      ${kicker ? `<p class="kicker" data-reveal><span class="dot"></span>${kicker}</p>` : ''}
      <h1 class="h1" data-split>${title}</h1>
      ${lead ? `<p class="lead lead-lg" data-reveal>${lead}</p>` : ''}
      ${actions ? `<div class="btn-row" data-reveal>${actions}</div>` : ''}
      ${extra}
    </div>
  </section>`;
}

function megaMenu(kind) {
  if (kind === 'services') {
    return `<div class="mega mega-services"><div class="mega-grid">${services.map((s) => `<a href="/services/${s.slug}/" class="mega-item"><span class="mi-ico">${icon(s.icon)}</span><span><b>${s.name}</b><small>${s.verb}</small></span></a>`).join('')}</div>
      <a class="mega-foot" href="/services/">All 13 services ${icon('arrow-right')}</a></div>`;
  }
  if (kind === 'demos') {
    return `<div class="mega mega-list">${demos.map((d) => `<a href="/demos/${d.slug}/" class="mega-item"><span class="mi-ico">${icon(d.icon)}</span><span><b>${d.name}</b><small>${d.product}</small></span></a>`).join('')}
      <a class="mega-foot" href="/demos/">All demos ${icon('arrow-right')}</a></div>`;
  }
  if (kind === 'partners') {
    return `<div class="mega mega-list">${partners.map((p) => `<a href="/partners/${p.slug}/" class="mega-item"><span class="mi-logo"><img src="${p.logo}" alt="" width="90" height="25"></span><span><b>${p.name} × Snyder</b><small>${p.kicker}</small></span></a>`).join('')}
      <a class="mega-foot" href="/partners/">All partnerships ${icon('arrow-right')}</a></div>`;
  }
  return '';
}

export function header(active) {
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header" data-header>
  <div class="wrap header-inner">
    <a class="brand" href="/" aria-label="Snyder Staffing home">${logo('brand-logo')}</a>
    <nav class="main-nav" aria-label="Primary">
      <ul>
        ${nav.map((n) => `<li class="${n.mega ? 'has-mega' : ''}${active === n.href ? ' active' : ''}">
          <a href="${n.href}">${n.label}${n.mega ? icon('chevron-down', 'chev') : ''}</a>${n.mega ? megaMenu(n.mega) : ''}</li>`).join('')}
      </ul>
    </nav>
    <div class="header-cta">
      <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to light mode" title="Light / dark mode">${icon('moon', 't-moon')}${icon('sun', 't-sun')}</button>
      <a class="btn btn-primary btn-sm" href="/contact/" data-magnetic><span>Let’s Build</span>${icon('arrow-right')}</a>
      <button class="menu-toggle" aria-label="Open menu" aria-expanded="false" data-menu-toggle><span></span><span></span></button>
    </div>
  </div>
  <div class="mobile-menu" data-mobile-menu>
    <ul>
      <li><a href="/">Home</a></li>
      ${nav.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}
      <li><a href="/contact/">Contact</a></li>
    </ul>
    <div class="mm-foot"><a href="mailto:${company.email}">${company.email}</a><a href="${company.phoneHref}">${company.phone}</a></div>
  </div>
</header>`;
}

export const flag = (l, cls = 'flag') => `<img class="${cls}" src="/flags/${l.code}.svg" alt="${l.country} flag" width="40" height="30" loading="lazy">`;

// "Where we work": one card per country with its flag and a live local clock (filled in by main.js).
export function locationsBlock({ head = true } = {}) {
  return `<section class="section loc-sec" id="locations" data-morph="globe" data-morph-side="center"><div class="wrap">
    ${head ? sectionHead({ kicker: 'Global presence', title: 'Seven countries. <em>One team, around the clock.</em>', lead: 'Snyder recruiters, engineers and account teams work across North America, Europe, the Middle East, South Asia and Asia Pacific, so your roles and releases keep moving while you sleep.', center: true }) : ''}
    <ul class="loc-grid" role="list">${locations.map((l, i) => `<li class="loc-card" data-reveal style="--d:${i * 0.05}s">
      ${flag(l)}<div><b>${l.country}</b><small>${l.region}</small></div><time class="loc-time" data-tz="${l.tz}" aria-label="Local time in ${l.country}"></time></li>`).join('')}</ul>
  </div></section>`;
}

export function jobsStrip() {
  const m = partners.find((p) => p.jobsUrl);
  return m ? `<div class="jobs-strip" data-reveal><span class="js-ic">${icon('briefcase-business')}</span><div><b>Looking for your next role?</b><small>Browse open opportunities through our ${m.name} partnership.</small></div><a class="btn btn-primary" href="${m.jobsUrl}" target="_blank" rel="noopener"><span>View open jobs</span>${icon('arrow-up-right')}</a></div>` : '';
}

export function footer() {
  const col = (title, links) => `<div class="f-col"><h4>${title}</h4><ul>${links.map(([l, h]) => `<li><a href="${h}"${h.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${l}</a></li>`).join('')}</ul></div>`;
  return `<footer class="site-footer">
  <div class="footer-glow" aria-hidden="true"></div>
  <div class="wrap">
    <div class="footer-top">
      <div class="f-brand">
        <a href="/" class="brand" aria-label="Snyder Staffing home">${logo('footer-logo')}</a>
        <p>${company.tagline}</p>
        <div class="f-contact">
          <a href="mailto:${company.email}">${icon('mail')}${company.email}</a>
          <a href="${company.phoneHref}">${icon('phone')}${company.phone}</a>
          <span>${icon('clock')}${company.hours}</span>
        </div>
        <ul class="f-flags" role="list" aria-label="Countries we work in">${locations.map((l) => `<li title="${l.country}">${flag(l, 'flag-sm')}</li>`).join('')}</ul>
      </div>
      ${col('Services', [['Staffing', '/services/staffing/'], ['AI Development', '/services/ai-development/'], ['AI Agents', '/services/ai-agents/'], ['MVP & SaaS', '/services/mvp-development/'], ['CRM & Websites', '/services/websites-crm/'], ['Payroll', '/services/payroll/'], ['Background Checks', '/services/background-checks/']])}
      ${col('Demos & Products', [['Voice Agent Demo', '/demos/voice/'], ['Scheduling Demo', '/demos/scheduling/'], ['CRM Demo', '/demos/crm/'], ['Dialer Demo', '/demos/dialer/'], ['Products', '/products/']])}
      ${col('Company', [['Pricing', '/pricing/'], ['About', '/about/'], ['Partners', '/partners/'], ['Process', '/process/'], ['Ecosystem', '/ecosystem/'], ['Work', '/work/'], ['Open jobs ↗', partners.find((p) => p.jobsUrl)?.jobsUrl], ['Contact', '/contact/']])}
      ${col('Legal', [['Privacy', '/privacy/'], ['Terms', '/terms/'], ['Security', '/security/'], ['DPA', '/dpa/']])}
    </div>
    <div class="footer-word" aria-hidden="true">SNYDER</div>
    <div class="footer-bottom">
      <span>© ${new Date().getFullYear()} Snyder Staffing. All rights reserved.</span>
      <span>${company.motto}</span>
      <a href="${company.linkedin}" target="_blank" rel="noopener">${icon('linkedin')} LinkedIn</a>
    </div>
  </div>
</footer>`;
}

/**
 * The full HTML document for one page.
 * SEO inputs: seoTitle (the <title>, defaults to "Title | Snyder Staffing"), description (aim for 120–160
 * characters), crumbs ([[name, path], …] for BreadcrumbList), graph (extra JSON-LD nodes), pageType
 * (schema.org WebPage subtype) and noindex.
 */
export function shell({ route, title, description, page, body, active, seoTitle, crumbs, graph = [], pageType, noindex = false, image, imageAlt }) {
  const fullTitle = seoTitle || (route === '/' ? `${company.name} | Staffing, AI Agents, CRM & Websites` : `${title} | ${company.name}`);
  const nodes = noindex ? [] : [webPage({ route, title: fullTitle, description, type: pageType }), ...(crumbs ? [breadcrumbs([['Home', '/'], ...crumbs])] : []), ...graph];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#07080b" data-theme-color>
<meta name="color-scheme" content="dark light">
<script>
  // Set the theme before first paint: saved choice, otherwise the visitor's system setting.
  (function () { try { var t = localStorage.getItem('snyder-theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'); document.documentElement.dataset.theme = t; if (t === 'light') document.querySelector('[data-theme-color]').content = '#f6f3ee'; } catch (e) { document.documentElement.dataset.theme = 'dark'; } })();
</script>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/brand/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/brand/icon-180.png">
<link rel="manifest" href="/site.webmanifest">
${seoHead({ route, fullTitle, description, image, imageAlt, noindex, graph: nodes })}
<script type="module" src="/src/js/main.js"></script>
</head>
<body data-page="${page}">
<div class="loader" data-loader aria-hidden="true"><div class="loader-mark"><img src="/brand/snyder-mark.svg" alt="" width="72" height="72"></div><div class="loader-bar"><span></span></div></div>
<canvas class="bg-field" data-bg-field aria-hidden="true"></canvas>
<div class="grain" aria-hidden="true"></div>
<div class="cursor-glow" aria-hidden="true"></div>
${header(active)}
<main id="main">
${body}
</main>
${footer()}
</body>
</html>
`;
}

export function write(route, html) {
  const out = route === '/' ? 'index.html' : path.join(route.replace(/^\//, ''), 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  return out;
}
