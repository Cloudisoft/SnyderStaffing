import { drawVoiceOrb } from '../fx/voice-orb.js';
import { initProcessLine } from './process.js';

const $ = (s, r = document) => r.querySelector(s);

export default function home({ gsap, ScrollTrigger, reduced }) {
  // 3D hero
  const heroCanvas = $('[data-hero-gear]');
  if (heroCanvas) import('../three/hero.js').then((m) => m.default(heroCanvas, { reduced }));

  // Floating glass cards: parallax with pointer and scroll
  const cards = [...document.querySelectorAll('.float-card')];
  if (cards.length && !reduced) {
    let mx = 0, my = 0;
    addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
    gsap.ticker.add(() => cards.forEach((c, i) => {
      const d = +c.dataset.depth || 1; const t = performance.now() / 1000;
      c.style.transform = `translate3d(${mx * 30 * d}px, ${my * 24 * d + Math.sin(t * 0.9 + i * 2) * 8 - scrollY * 0.12 * d}px, 0) rotateY(${mx * 8}deg) rotateX(${-my * 8}deg)`;
    }));
  }

  // Showreel: card grows to full-bleed as you scroll, then copy fades in
  const reel = $('[data-reel]');
  if (reel) {
    const frame = $('[data-reel-frame]', reel);
    if (reduced) { frame.style.cssText = '--inset-y:0%;--inset-x:0%;--r:0px;--co:1;--vs:1'; }
    else {
      ScrollTrigger.create({
        trigger: reel, start: 'top top', end: 'bottom bottom', scrub: true,
        onUpdate: (st) => {
          const p = st.progress; const g = Math.min(1, p / 0.45); const e = 1 - Math.pow(1 - g, 3);
          frame.style.setProperty('--inset-y', `${14 * (1 - e)}%`);
          frame.style.setProperty('--inset-x', `${12 * (1 - e)}%`);
          frame.style.setProperty('--r', `${28 * (1 - e)}px`);
          frame.style.setProperty('--vs', (1.15 - 0.15 * e).toFixed(3));
          frame.style.setProperty('--co', Math.min(1, Math.max(0, (p - 0.35) / 0.25)).toFixed(3));
        },
      });
    }
    const btn = $('[data-reel-toggle]', reel); const vid = $('video', reel);
    btn?.addEventListener('click', () => {
      if (vid.paused) { delete vid.dataset.userPaused; vid.play(); btn.setAttribute('aria-label', 'Pause video'); btn.innerHTML = btn.innerHTML.replace('lucide-play', 'lucide-pause'); }
      else { vid.dataset.userPaused = '1'; vid.pause(); btn.setAttribute('aria-label', 'Play video'); }
    });
  }

  // Horizontal video rail pinned while scrolling
  const hs = $('[data-hscroll]');
  if (hs && !reduced && innerWidth > 760) {
    const track = $('[data-hscroll-track]', hs);
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: hs, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
    });
  } else if (hs) { $('[data-hscroll-track]', hs).style.cssText = 'overflow-x:auto;width:auto;scroll-snap-type:x mandatory'; }

  // Ecosystem 3D
  const eco = $('[data-eco3d]');
  if (eco) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); import('../three/eco.js').then((m) => m.default(eco)); } }, { rootMargin: '400px' });
    io.observe(eco);
  }

  // Voice orb teaser
  const orb = $('[data-voice-orb]');
  if (orb) drawVoiceOrb(orb, { level: () => 0.35 + Math.sin(performance.now() / 300) * 0.15, reduced });

  // Terminal typing
  const term = $('[data-terminal]');
  if (term) runTerminal(term, reduced);

  const mon = $('[data-monitor]');
  if (mon) runMonitor(mon, reduced);

  initProcessLine({ ScrollTrigger });
}

// "Type the URL. Watch the site load." — keystrokes type the address, then the homepage capture scrolls end to end.
function runMonitor(mon, reduced) {
  const URL_TEXT = 'snyderstaffing.com';
  const urlEl = $('[data-mon-url]', mon), img = $('[data-mon-img]', mon), view = $('.mon-view', mon), load = $('[data-mon-load]', mon);
  let typed = 0, inView = false, phase = 'idle', autoT = 0, scrollAnim = null;
  const show = () => { urlEl.textContent = `https://${URL_TEXT.slice(0, typed)}`; };
  const ensureImg = () => { if (!img.src) img.src = img.dataset.src; };
  const finish = () => {
    phase = 'loading'; ensureImg(); mon.classList.add('playing');
    load.style.width = '35%';
    const go = () => {
      load.style.width = '100%'; setTimeout(() => { load.style.opacity = 0; }, 400);
      mon.classList.add('loaded'); phase = 'playing';
      const dist = () => Math.max(0, img.offsetHeight - view.offsetHeight);
      scrollAnim = img.animate([{ transform: 'translateY(0)' }, { transform: `translateY(-${dist()}px)` }], { duration: reduced ? 1 : Math.max(9000, dist() * 4), delay: 600, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
      scrollAnim.onfinish = () => { phase = 'done'; };
    };
    img.complete && img.naturalHeight ? setTimeout(go, 500) : img.addEventListener('load', () => setTimeout(go, 300), { once: true });
  };
  const step = () => {
    if (phase !== 'idle') return;
    typed = Math.min(URL_TEXT.length, typed + 1 + (Math.random() < 0.3 ? 1 : 0)); show();
    if (typed === URL_TEXT.length) finish();
  };
  const autoType = () => { clearInterval(autoT); autoT = setInterval(() => { if (!inView) return; step(); if (phase !== 'idle') clearInterval(autoT); }, 140); };
  const reset = () => {
    scrollAnim?.cancel(); clearInterval(autoT); typed = 0; phase = 'idle'; show();
    mon.classList.remove('loaded', 'playing'); load.style.opacity = 1; load.style.width = '0';
    setTimeout(() => { if (phase === 'idle' && typed === 0) autoType(); }, 4000);
  };
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (inView) { ensureImg(); if (phase === 'idle' && !autoT) setTimeout(() => { if (phase === 'idle' && typed === 0) autoType(); }, 4000); }
  }, { threshold: 0.35 }).observe(mon);
  addEventListener('keydown', (e) => {
    if (!inView || e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
    clearInterval(autoT); step();
  });
  view.addEventListener('click', () => { clearInterval(autoT); if (phase === 'idle') autoType(); });
  $('[data-mon-replay]')?.addEventListener('click', reset);
}

function runTerminal(term, reduced) {
  const out = $('[data-term-out]', term);
  const lines = JSON.parse(term.dataset.lines);
  const results = ['✓ 5 pre-vetted candidates shortlisted · interviews booked', '✓ voice agent deployed · calendar connected', '✓ staging live · analytics wired · 21-day plan locked', '✓ payroll cycle scheduled · compliance checks passed', '✓ pipeline synced · 12 automations active'];
  let started = false;
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const render = (done, cur) => { out.innerHTML = done + `<span class="p">➜ ~</span> ${esc(cur)}<span class="caret"></span>`; };
  const start = async () => {
    if (started) return; started = true;
    let done = '';
    const sleep = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
    for (let k = 0; ; k = (k + 1) % lines.length) {
      const line = lines[k];
      for (let i = 1; i <= line.length; i++) { render(done, line.slice(0, i)); await sleep(22 + Math.random() * 40); }
      await sleep(350);
      done += `<span class="p">➜ ~</span> ${esc(line)}\n<span class="dimt">  compiling request…</span>\n<span class="ok">  ${results[k]}</span>\n\n`;
      const keep = done.split('\n\n').slice(-3).join('\n\n');
      done = keep.endsWith('\n\n') ? keep : keep + '\n\n';
      render(done, ''); await sleep(1400);
    }
  };
  new IntersectionObserver(([e]) => e.isIntersecting && start(), { threshold: 0.3 }).observe(term);
}
