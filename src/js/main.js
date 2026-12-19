import '@fontsource-variable/inter';
import '@fontsource-variable/sora';
import '../styles/main.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initBackgroundField } from './fx/field.js';

gsap.registerPlugin(ScrollTrigger);
// Phones: the address bar showing/hiding resizes the viewport on every flick; without this every
// ScrollTrigger re-measures mid-scroll and the page stutters.
ScrollTrigger.config({ ignoreMobileResize: true });
document.documentElement.classList.add('js');

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------------- smooth scroll ---------------- */
let lenis = null;
if (!reduced) {
  // Wheel and trackpad get eased scrolling; touch keeps the device's own momentum scrolling, which is
  // already smooth and feels wrong when re-eased. Anchor jumps glide on every device via scrollTo.
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false, touchMultiplier: 1.2 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const target = $(a.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  lenis ? lenis.scrollTo(target, { offset: -70 }) : target.scrollIntoView({ behavior: 'smooth' });
});

/* ---------------- loader ---------------- */
const loader = $('[data-loader]');
const hideLoader = () => loader?.classList.add('done');
if (document.readyState === 'complete') setTimeout(hideLoader, 200);
else addEventListener('load', () => setTimeout(hideLoader, 250));
setTimeout(hideLoader, 3500);

/* ---------------- header ---------------- */
const header = $('[data-header]');
let lastY = 0;
const onScroll = () => {
  const y = scrollY;
  header.classList.toggle('scrolled', y > 20);
  header.classList.toggle('hide', y > 400 && y > lastY && !document.body.classList.contains('menu-open'));
  lastY = y;
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
const toggle = $('[data-menu-toggle]');
toggle?.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  toggle.setAttribute('aria-expanded', open);
  open ? lenis?.stop() : lenis?.start();
});
$$('[data-mobile-menu] a').forEach((a) => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); lenis?.start(); }));

/* ---------------- split headings ---------------- */
function splitWords(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.textContent = part;
          w.append(i); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
    });
  };
  walk(el);
  return $$('.w > span', el);
}
$$('[data-split]').forEach((el) => {
  const words = splitWords(el);
  if (reduced) return;
  gsap.set(words, { yPercent: 110, rotate: 5, transformOrigin: '0% 100%' });
  ScrollTrigger.create({
    trigger: el, start: 'top 90%', once: true,
    onEnter: () => gsap.to(words, { yPercent: 0, rotate: 0, duration: 1.2, ease: 'expo.out', stagger: 0.045, delay: el.closest('.hero, .page-hero') ? 0.35 : 0 }),
  });
});

/* ---------------- reveal ---------------- */
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px' });
$$('[data-reveal]').forEach((el) => io.observe(el));

/* ---------------- counters ---------------- */
const fmt = new Intl.NumberFormat('en-US');
const cio = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  const el = e.target; cio.unobserve(el);
  const end = +el.dataset.count; const suf = el.dataset.suffix || '';
  const o = { v: 0 };
  gsap.to(o, { v: end, duration: reduced ? 0 : 2.2, ease: 'power3.out', onUpdate: () => { el.textContent = fmt.format(Math.round(o.v)) + suf; } });
}), { threshold: 0.4 });
$$('[data-count]').forEach((el) => cio.observe(el));

/* ---------------- tilt + glow ---------------- */
if (finePointer && !reduced) {
  $$('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width; const py = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 8}deg) rotateY(${(px - 0.5) * 10}deg) translateZ(0)`;
      el.style.setProperty('--gx', `${px * 100}%`); el.style.setProperty('--gy', `${py * 100}%`);
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
  $$('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4, ease: 'power3.out' });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, .4)' }));
  });
  const glow = $('.cursor-glow');
  addEventListener('pointermove', (e) => { glow.style.setProperty('--mx', `${e.clientX}px`); glow.style.setProperty('--my', `${e.clientY}px`); }, { passive: true });
}

/* ---------------- videos: play only when visible ---------------- */
const vio = new IntersectionObserver((entries) => entries.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting) {
    if (v.preload === 'none') { v.preload = 'auto'; v.load(); }
    if (!reduced && !v.dataset.userPaused) v.play().catch(() => {});
  } else v.pause();
}), { rootMargin: '200px 0px' });
$$('video[data-autoplay]').forEach((v) => vio.observe(v));

/* ---------------- filter (services) ---------------- */
const filter = $('[data-filter]');
if (filter) {
  filter.addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    $$('[data-f]', filter).forEach((x) => { x.classList.toggle('active', x === b); x.setAttribute('aria-selected', x === b); });
    $$('[data-filter-grid] .app-tile').forEach((t) => t.classList.toggle('is-hidden', b.dataset.f !== 'all' && t.dataset.group !== b.dataset.f && t.dataset.group !== 'all'));
    ScrollTrigger.refresh();
  });
}

/* ---------------- contact form → info@ inbox (FormSubmit), email draft as fallback ---------------- */
$$('[data-contact-form]').forEach((form) => {
  const ta = $('textarea', form); const cc = $('[data-count-chars]', form); const note = $('[data-form-note]', form);
  ta.addEventListener('input', () => { cc.textContent = `${ta.value.length} / 1000`; });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const missing = ['name', 'email', 'details'].filter((k) => !String(d[k] || '').trim());
    if (missing.length || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) {
      note.textContent = 'Please add your name, a valid work email and a few project details.'; note.className = 'form-note err';
      (form.elements[missing[0] || 'email'])?.focus();
      return;
    }
    if (d._honey) return; // bots fill the hidden field
    const subject = `New project enquiry${d.service ? ` — ${d.service}` : ''} (${d.company || d.name})`;
    const btn = $('button[type=submit]', form); const label = $('span', btn);
    const fallback = () => {
      const body = `Name: ${d.name}\nEmail: ${d.email}\nCompany: ${d.company || '-'}\nService: ${d.service || '-'}\n\n${d.details}`;
      location.href = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      note.textContent = `We couldn't send that automatically, so we've opened an email to ${form.dataset.mailto} instead.`; note.className = 'form-note ok';
    };
    btn.disabled = true; label.textContent = 'Sending…'; note.textContent = ''; note.className = 'form-note';
    fetch(form.dataset.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: d.name, email: d.email, company: d.company || '-', service: d.service || '-', message: d.details,
        page: location.pathname, _subject: subject, _replyto: d.email, _template: 'table', _captcha: 'false',
      }),
    })
      .then((r) => r.json().catch(() => ({})).then((j) => { if (!r.ok || String(j.success) === 'false') throw new Error(j.message || r.status); }))
      .then(() => {
        form.reset(); cc.textContent = '0 / 1000';
        note.textContent = `Thanks, ${d.name.split(' ')[0]}! Your message is on its way to our team. We respond within one business day.`; note.className = 'form-note ok';
      })
      .catch(fallback)
      .finally(() => { btn.disabled = false; label.textContent = 'Send message'; });
  });
});

/* ---------------- light / dark theme ---------------- */
// The pre-paint script in <head> already applied the saved or system theme; this flips it with a
// circular reveal that grows from the toggle (View Transitions), or a colour cross-fade elsewhere.
const root = document.documentElement;
const syncToggle = () => {
  const light = root.dataset.theme === 'light';
  $$('[data-theme-toggle]').forEach((b) => b.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode'));
  const meta = $('[data-theme-color]'); if (meta) meta.content = light ? '#f6f3ee' : '#07080b';
};
syncToggle();
$$('[data-theme-toggle]').forEach((btn) => btn.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  const apply = () => { root.dataset.theme = next; try { localStorage.setItem('snyder-theme', next); } catch (e) { /* private mode */ } syncToggle(); dispatchEvent(new CustomEvent('themechange', { detail: next })); };
  const r = btn.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  if (document.startViewTransition && !reduced) {
    document.startViewTransition(apply).ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' });
    });
  } else {
    root.classList.add('theme-anim'); apply(); setTimeout(() => root.classList.remove('theme-anim'), 600);
  }
}));

/* live local time on the "Global presence" cards */
{
  const clocks = $$('[data-tz]');
  if (clocks.length) {
    const fmt = new Map(clocks.map((el) => [el.dataset.tz, new Intl.DateTimeFormat('en-US', { timeZone: el.dataset.tz, hour: 'numeric', minute: '2-digit', weekday: 'short' })]));
    const tick = () => clocks.forEach((el) => { try { el.textContent = fmt.get(el.dataset.tz).format(new Date()); } catch (e) { /* unknown zone */ } });
    tick(); setInterval(tick, 30000);
  }
}

/* ---------------- ambient background + per-page modules ---------------- */
initBackgroundField($('[data-bg-field]'), { reduced });

// Particle sculpture behind the content: every section of the page gets a shape. Sections that set
// data-morph keep theirs; the rest take the next one from a rotating set.
{
  const cycle = ['team', 'chip', 'resume', 'code', 'briefcase', 'bot', 'handshake', 'network', 'calendar', 'chart'];
  $$('main > section:not([data-morph])').forEach((sec, i) => { sec.dataset.morph = cycle[i % cycle.length]; sec.dataset.morphSide = i % 2 ? 'left' : 'right'; });
  const mc = document.createElement('canvas'); mc.className = 'morph-field'; mc.setAttribute('aria-hidden', 'true');
  document.body.prepend(mc);
  const start = () => import('./fx/morph-field.js').then((m) => m.initMorphField(mc, { gsap, ScrollTrigger, reduced }));
  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1500 }); else setTimeout(start, 600);
}

/* scroll rail: a column of ticks on the right edge that fills as the page is read */
if (innerWidth > 900) {
  const rail = document.createElement('div'); rail.className = 'scroll-rail'; rail.setAttribute('aria-hidden', 'true');
  rail.innerHTML = Array.from({ length: 36 }, (_, i) => `<i${i % 6 === 0 ? ' class="major"' : ''}></i>`).join('');
  document.body.append(rail);
  const ticks = [...rail.querySelectorAll('i')];
  const upd = () => {
    const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const on = Math.round(p * (ticks.length - 1));
    ticks.forEach((t, i) => { t.classList.toggle('on', i <= on); t.classList.toggle('now', i === on); });
  };
  upd(); addEventListener('scroll', upd, { passive: true });
}

const page = document.body.dataset.page;
const loaders = {
  home: () => import('./pages/home.js'),
  ecosystem: () => import('./pages/ecosystem.js'),
  process: () => import('./pages/process.js'),
  careers: () => import('./pages/careers.js'),
  services: () => import('./pages/process.js'),
  'demo-voice': () => import('./demos/voice.js'),
  'demo-scheduling': () => import('./demos/scheduling.js'),
  'demo-crm': () => import('./demos/crm.js'),
  'demo-dialer': () => import('./demos/dialer.js'),
};
(loaders[page]?.() ?? Promise.resolve()).then((m) => m?.default?.({ gsap, ScrollTrigger, lenis, reduced }));

if ($('[data-hero3d]') && !reduced && page !== 'legal') {
  import('./three/ambient.js').then((m) => m.default($('[data-hero3d]')));
}
addEventListener('load', () => ScrollTrigger.refresh());
