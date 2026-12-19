// Generates every static HTML page of the site from src/data/site.mjs.
// Run: node scripts/build-pages.mjs  (also runs automatically before `npm run dev` / `npm run build`).
import fs from 'node:fs';
import {
  company, jobDomains, stats, heroStats, services, partners, products, demos, process as steps, tech, clients,
  testimonials, faq, work, videos, pricing, pricingMailto,
} from '../src/data/site.mjs';
import { icon, esc, sectionHead, videoEl, btn, serviceCard, appCta, partnerLogo, ctaBand, pageHero, shell, write, locationsBlock, jobsStrip, waLink, addressLine } from './pages/lib.mjs';
import { faqPage, serviceSchema, pricingSchema, productSchemas, videoSchemas, ogSlug, BUILD_DATE } from './pages/seo.mjs';
import { writeSeoFiles } from './pages/seo-files.mjs';

const written = [];
const pagesMeta = [];
/** Meta descriptions: keep within ~160 characters, adding a call to action when there is room. */
const metaDesc = (text, cta = ' Email info@snyderstaffing.com — we reply within one business day.') => {
  let d = text.trim();
  if (d.length < 120) { if ((d + cta).length <= 160) d += cta; else if ((d + ' Email info@snyderstaffing.com.').length <= 160) d += ' Email info@snyderstaffing.com.'; }
  if (d.length > 160) { d = d.slice(0, 157); d = d.slice(0, d.lastIndexOf(' ')).replace(/[,;:—–-]$/, '') + '…'; }
  return d;
};
const page = (opts) => {
  const summary = opts.description;
  opts.description = metaDesc(opts.description);
  written.push(write(opts.route, shell(opts)));
  pagesMeta.push({ route: opts.route, title: opts.ogHeading || opts.title, kicker: opts.ogKicker || opts.crumbs?.[0]?.[0] || 'Snyder Staffing', description: summary, priority: opts.priority, noindex: opts.noindex });
};
const faqSection = (items, title = 'Questions, answered.') => `<section class="section faq-sec" data-morph="search" data-morph-side="left"><div class="wrap faq-wrap">
  ${sectionHead({ kicker: 'FAQ', title })}
  <div class="faq-list">${items.map((f, i) => `<details class="faq-item" data-reveal ${i === 0 ? 'open' : ''}><summary><h3 class="faq-q">${f.q}</h3><span class="faq-ico">${icon('plus')}</span></summary><div class="faq-a"><p>${f.a}</p></div></details>`).join('')}</div>
</div></section>`;
const softLower = (t) => t.split(' ').map((w) => (/^[A-Z][a-z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w)).join(' ');
const listJoin = (a) => (a.length > 1 ? `${a.slice(0, -1).map(softLower).join(', ')} and ${softLower(a[a.length - 1])}` : softLower(a[0]));
const planPrice = (p) => (p.prefix === 'From' ? `from ${p.price}` : `${p.price} ${p.period}`);
/** Answer-first FAQs for each service page (visible on the page and marked up as FAQPage). */
const serviceFaq = (s, plan) => [
  { q: `What does Snyder Staffing’s ${s.name} service include?`, a: `${s.short} It covers ${listJoin(s.deliverables)}.` },
  { q: `What results can I expect from ${s.name}?`, a: `${s.outcomes.join('. ')}.` },
  { q: `How much does ${s.name} cost?`, a: plan ? `${s.name} is ${planPrice(plan)}. Email ${company.email} with what you need and we confirm scope and price within one business day.` : `${s.name} is priced per engagement after a short consultation. Email ${company.email} and we reply with a scoped quote within one business day.` },
  { q: `How do I get started with ${s.name}?`, a: `Email ${company.email}, call or WhatsApp ${company.phones.map((p) => `${p.display} (${p.region})`).join(' or ')}, or use the contact form at snyderstaffing.com/contact. We respond within one business day and can combine ${s.name} with any other Snyder service.` },
];
const svc = Object.fromEntries(services.map((s) => [s.slug, s]));
const counter = (s) => `<span class="num" data-count="${s.value}" data-suffix="${s.suffix}">0${s.suffix}</span>`;

/* ------------------------------------------------------------------ shared sections */
const marqueeClients = `<section class="logos-band" aria-label="Trusted by" data-morph="off">
  <p class="band-label">Trusted by teams building the future</p>
  <div class="marquee"><div class="marquee-track">${[...clients, ...clients].map((c) => `<span class="logo-word">${c}</span>`).join('')}</div></div>
</section>`;

const statsBlock = `<section class="section stats-sec" data-morph="team" data-morph-side="center"><div class="wrap"><div class="stats-grid">
  ${stats.map((s, i) => `<div class="stat" data-reveal style="--d:${i * 0.08}s">${counter(s)}<span class="lbl">${s.label}</span></div>`).join('')}
</div></div></section>`;

const processBlock = (full = false) => `<section class="section process-sec" id="process" data-morph="network">
  <div class="wrap">
    ${sectionHead({ kicker: 'Process', title: 'One flow. Seven checkpoints. <em>Zero handoff friction.</em>' })}
    <ol class="process-track${full ? ' full' : ''}" data-process>
      <li class="process-line" aria-hidden="true"><span></span></li>
      ${steps.map((s, i) => `<li class="step" data-reveal style="--d:${i * 0.07}s">
        <span class="step-n">${s.n}</span><span class="step-ico">${icon(s.icon)}</span>
        <h3>${s.title}</h3><p>${s.text}</p></li>`).join('')}
    </ol>
  </div>
</section>`;

const techBlock = `<section class="section tech-sec" data-morph="chip" data-morph-side="center"><div class="wrap">
  ${sectionHead({ kicker: 'Technology', title: 'The stack we build on.', center: true })}
  <div class="tech-cloud">${tech.map((t, i) => `<span class="tech-chip" data-reveal style="--d:${(i % 8) * 0.04}s">${t}</span>`).join('')}</div>
</div></section>`;

const testimonialsBlock = `<section class="section voices-sec" data-morph="team">
  <div class="wrap">${sectionHead({ kicker: 'Voices', title: 'The teams we’ve built for say it best.', center: true })}</div>
  ${[0, 1].map((row) => `<div class="marquee voices ${row ? 'reverse' : ''}"><div class="marquee-track">
    ${[...testimonials, ...testimonials].slice(row * 3, row * 3 + 12).concat([...testimonials, ...testimonials].slice(0, row * 3)).map((t) => `<figure class="quote-card"><span class="q-mark">“</span><blockquote>${t.quote}</blockquote><figcaption><span class="avatar">${t.who.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span><span><b>${t.who}</b><small>${t.org}</small></span></figcaption></figure>`).join('')}
  </div></div>`).join('')}
</section>`;

const faqBlock = `<section class="section faq-sec" data-morph="search" data-morph-side="left"><div class="wrap faq-wrap">
  ${sectionHead({ kicker: 'FAQ', title: 'Answers, before you ask.' })}
  <div class="faq-list">${faq.map((f, i) => `<details class="faq-item" data-reveal ${i === 0 ? 'open' : ''}><summary><h3 class="faq-q">${f.q}</h3><span class="faq-ico">${icon('plus')}</span></summary><div class="faq-a"><p>${f.a}</p></div></details>`).join('')}</div>
</div></section>`;

const partnersBlock = `<section class="section partners-sec" id="partners" data-morph="handshake" data-morph-side="center">
  <div class="wrap">
    ${sectionHead({ kicker: 'Strategic partnerships', title: 'Staffing × <em>the platforms changing hiring.</em>', lead: 'We collaborate with micro1, Reflik and HireArc so every client gets AI speed, deeper signal and a bigger bench — with Snyder recruiters guiding every step.' })}
    <div class="partner-grid">
      ${partners.map((p, i) => `<a class="partner-card" href="/partners/${p.slug}/" data-tilt data-reveal style="--d:${i * 0.08}s">
        <div class="pc-logos"><img src="/brand/snyder-mark.svg" alt="Snyder" width="44" height="44"><span class="x">×</span>${partnerLogo(p)}</div>
        <p class="pc-kicker">${p.kicker}</p>
        <h3>${p.headline}</h3>
        <ul>${p.points.map((pt) => `<li>${icon(pt.icon)}<span>${pt.title}</span></li>`).join('')}</ul>
        <span class="link-arrow">Explore the collaboration ${icon('arrow-right')}</span>
      </a>`).join('')}
    </div>
    ${jobsStrip()}
  </div>
</section>`;

const productsBlock = `<section class="section products-sec" id="products" data-morph="bot">
  <div class="wrap">
    ${sectionHead({ kicker: 'Our products', title: 'Tools built by Snyder.', lead: 'The software our own recruiters run on — now available to your team.' })}
    <div class="product-grid">
      ${products.map((p, i) => `<article class="product-card" data-reveal style="--d:${i * 0.08}s">
        <a class="pc-shot" href="${p.demo}" aria-label="Try the ${esc(p.name)} demo"><img src="${p.image}" alt="${esc(p.name)} interface" loading="lazy" width="1600" height="1000"><span class="pc-play">${icon('play')} Live demo</span></a>
        <div class="pc-body">
          <p class="pc-name">${icon(p.icon)}${p.name}</p>
          <h3>${p.headline}</h3>
          <p>${p.text}</p>
          <ul class="checks">${p.features.map((f) => `<li>${icon('check')}${f}</li>`).join('')}</ul>
          <div class="btn-row">${btn('Try the demo', p.demo, 'primary', 'play')}<a class="link-arrow" href="${p.url}" target="_blank" rel="noopener">Visit ${new URL(p.url).host} ${icon('arrow-up-right')}</a></div>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>`;

const demosGrid = `<div class="demo-grid">${demos.map((d, i) => `<a class="demo-card" href="/demos/${d.slug}/" data-tilt data-reveal style="--d:${i * 0.07}s">
  <span class="dc-shot"><img src="${d.image}" alt="${esc(d.name)} preview" loading="lazy" width="1600" height="1000"></span>
  <span class="dc-body"><span class="dc-ico">${icon(d.icon)}</span><span><b>${d.name}</b><small>${d.product}</small></span>${icon('arrow-up-right', 'dc-go')}</span>
  <span class="dc-text">${d.text}</span>
</a>`).join('')}</div>`;

const priceCard = (p, i = 0) => `<article class="price-card${p.featured ? ' featured' : ''}" data-reveal data-tilt style="--d:${i * 0.08}s">
  ${p.featured ? '<span class="price-flag">Most popular</span>' : ''}
  <div class="price-top"><span class="app-icon">${icon(p.icon)}</span><h3>${p.name}</h3></div>
  <p class="price-amt">${p.prefix ? `<small>${p.prefix}</small>` : ''}<b>${p.price}</b><span>${p.period}</span></p>
  <p class="price-blurb">${p.blurb}</p>
  <ul class="checks">${p.features.map((f) => `<li>${icon('check')}${f}</li>`).join('')}</ul>
  <a class="btn ${p.featured ? 'btn-primary' : 'btn-ghost'} btn-block" href="${pricingMailto(p)}" data-magnetic><span>Email us to get started</span>${icon('mail')}</a>
  <a class="link-arrow price-more" href="/services/${p.service}/">What’s included ${icon('arrow-right')}</a>
</article>`;

const pricingBlock = (head = true) => `<section class="section pricing-sec" id="pricing" data-morph="chart" data-morph-side="center"><div class="wrap">
  ${head ? sectionHead({ kicker: 'Pricing', title: 'Simple pricing. <em>Serious systems.</em>', lead: 'Transparent starting prices for our most-requested builds. Every engagement starts with a quick email — tell us what you need and we’ll reply within one business day.', center: true }) : ''}
  <div class="price-grid">${pricing.map(priceCard).join('')}</div>
  <p class="price-note">${icon('mail')} All plans are arranged by email: <a href="mailto:${company.email}">${company.email}</a>. Need staffing, payroll or something custom? <a href="/contact/">Ask for a quote</a>.</p>
</div></section>`;

const contactForm = (compact = false) => `<form class="contact-form${compact ? ' compact' : ''}" data-contact-form data-endpoint="${company.formEndpoint}" data-mailto="${company.email}" action="${company.formEndpoint.replace('/ajax/', '/')}" method="POST" novalidate>
  <input type="text" name="_honey" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
  <div class="field-row">
    <label class="field"><span>Full Name</span><input name="name" autocomplete="name" required placeholder="Jordan Lee"></label>
    <label class="field"><span>Work Email</span><input name="email" type="email" autocomplete="email" required placeholder="jordan@company.com"></label>
  </div>
  <div class="field-row">
    <label class="field"><span>Company</span><input name="company" autocomplete="organization" placeholder="Company Inc."></label>
    <label class="field"><span>Service</span><select name="service"><option value="">Choose a service</option>${services.map((s) => `<option>${s.name}</option>`).join('')}<option>Something else</option></select></label>
  </div>
  <label class="field"><span>Project details <em data-count-chars>0 / 1000</em></span><textarea name="details" rows="5" maxlength="1000" required placeholder="Tell us about the team, product or system you need…"></textarea></label>
  <button class="btn btn-primary btn-block" type="submit" data-magnetic><span>Send message</span>${icon('send')}</button>
  <p class="form-note" data-form-note role="status">We respond within one business day.</p>
</form>`;

const contactInfo = `<div class="contact-info">
  <a class="ci" href="mailto:${company.email}">${icon('mail')}<span><small>Email</small>${company.email}</span></a>
  ${company.phones.map((p) => `<div class="ci ci-phone">${icon('phone')}<span><small>${p.region} · call or WhatsApp</small><a href="tel:${p.tel}">${p.display}</a></span><a class="wa-btn" href="${waLink(p)}" target="_blank" rel="noopener" aria-label="WhatsApp ${p.region} ${p.display}">${icon('whatsapp')}<span>WhatsApp</span></a></div>`).join('')}
  <div class="ci">${icon('map-pin')}<span><small>US office</small>${addressLine()}</span></div>
  <div class="ci">${icon('clock')}<span><small>Hours</small>${company.hours}</span></div>
  <a class="ci" href="${company.linkedin}" target="_blank" rel="noopener">${icon('linkedin')}<span><small>LinkedIn</small>Snyder Staffing</span></a>
</div>`;

/* ------------------------------------------------------------------ HOME */
const terminalLines = [
  'snyder hire --role "Senior React Engineer" --count 5 --start 2w',
  'snyder build agent --type voice --task "book interviews"',
  'snyder ship mvp --from figma --deadline 21d',
  'snyder run payroll --cycle biweekly --countries US,CA,IN',
  'snyder connect crm --pipeline sales --automations on',
];

page({
  route: '/', page: 'home', active: '/', priority: '1.0',
  title: 'Home', ogHeading: 'From Talent to Technology', ogKicker: 'Staffing · AI · CRM · Websites',
  description: 'Snyder Staffing pairs elite talent with technology: staffing, payroll and background checks plus AI agents, CRM, SaaS, MVPs and websites from $69.',
  graph: [faqPage(faq), ...videoSchemas()],
  body: `
<section class="hero" id="top" data-morph="off">
  <canvas class="hero-3d" data-hero-gear aria-hidden="true"></canvas>
  <div class="hero-vignette" aria-hidden="true"></div>
  <div class="wrap hero-inner">
    <div class="hero-copy">
      <p class="kicker" data-reveal><span class="dot"></span>People × Technology</p>
      <h1 class="hero-title"><span class="ht-line" data-split>From <em>Talent</em></span><span class="ht-line" data-split>to <em>Technology</em></span></h1>
      <p class="hero-sub" data-reveal><span>We Build.</span> <span>Scale.</span> <span>Staff.</span> <strong>The Future.</strong></p>
      <p class="hero-lead" data-reveal>Elite talent, AI tools, SaaS platforms, MVPs, CRM systems, enterprise automation — engineered together under one roof. Modular. Scalable. Built for the future.</p>
      <div class="btn-row" data-reveal>${btn('Let’s Build Together', '/contact/')}${btn('Explore Services', '/services/', 'ghost', 'grid-2x2')}</div>
      <div class="hero-stats" data-reveal>${heroStats.map((s) => `<div>${counter(s)}<span class="lbl">${s.label}</span></div>`).join('')}</div>
    </div>
    <div class="hero-float" aria-hidden="true">
      <div class="float-card fc-pipeline" data-depth="0.6"><p class="fc-label">${icon('users')} Candidate Pipeline</p>
        <div class="fc-rows"><span><i style="--w:86%"></i>Sourced</span><span><i style="--w:64%"></i>Screened</span><span><i style="--w:41%"></i>Interview</span><span><i style="--w:22%"></i>Placed</span></div></div>
      <div class="float-card fc-ai" data-depth="1"><p class="fc-label">${icon('sparkles')} AI Assistant</p><p class="fc-msg">Booked 14 interviews for tomorrow. 3 candidates flagged for priority review.</p><div class="wave">${'<i></i>'.repeat(18)}</div></div>
      <div class="float-card fc-payroll" data-depth="0.8"><p class="fc-label">${icon('wallet')} Payroll</p><p class="fc-big">$482,190</p><p class="fc-up">${icon('trending-up')} +12.4% MoM</p>
        <svg class="spark" viewBox="0 0 120 36" preserveAspectRatio="none"><path d="M0 30 L15 26 L30 28 L45 18 L60 21 L75 12 L90 14 L105 6 L120 8" /></svg></div>
    </div>
  </div>
  <div class="hero-orbit-labels" aria-hidden="true" data-orbit-labels>${['MVP', 'Staffing', 'Background', 'CRM', 'Websites', 'Interview', 'SaaS', 'Resume', 'Modules', 'Payroll', 'Co-Recruit', 'AI Agents', 'AI Dev'].map((l) => `<span>${l}</span>`).join('')}</div>
  <a class="scroll-cue" href="#reel" aria-label="Scroll to explore"><span></span></a>
</section>

${marqueeClients}

<section class="reel-sec" id="reel" data-reel data-morph="off">
  <div class="reel-sticky">
    <div class="reel-frame" data-reel-frame>${videoEl('hero-reel', { cls: 'reel-vid' })}<div class="reel-shade"></div>
      <div class="reel-copy">
        <p class="kicker"><span class="dot"></span>The Snyder philosophy</p>
        <h2 class="h2">People + Technology — <em>braided into one operating system.</em></h2>
        <div class="braid">
          <ul><li>Staffing</li><li>Training</li><li>Resume Building</li><li>Interview Support</li><li>Background Checks</li><li>After-Job Support</li></ul>
          <span class="braid-knot">${icon('infinity')}<small>Payroll<br>Co-Recruitment</small></span>
          <ul><li>AI Development</li><li>CRM</li><li>SaaS</li><li>Automation</li><li>Custom Modules</li><li>MVP &amp; Websites</li></ul>
        </div>
      </div>
      <button class="reel-sound" type="button" data-reel-toggle aria-label="Pause video">${icon('pause')}</button>
    </div>
  </div>
</section>

<section class="section launcher-sec" id="services" data-morph="briefcase">
  <div class="wrap">
    ${sectionHead({ kicker: 'The launcher', title: 'Every service, <em>one operating system.</em>', lead: 'Click any app. Each one is a real, modular capability inside Snyder Staffing — assembled like software, delivered as an outcome.' })}
    <div class="app-grid">${services.map(serviceCard).join('')}${appCta()}</div>
  </div>
</section>

<section class="section eco-sec" id="ecosystem" data-morph="off">
  <div class="wrap eco-wrap">
    <div class="eco-copy">
      ${sectionHead({ kicker: 'The ecosystem', title: 'Everything works together. <em>Nothing is siloed.</em>', lead: 'Every capability at Snyder plugs into the same live circuit — talent feeds the CRM, the CRM feeds payroll, the AI agents watch it all, and the dashboards report the truth in real time.' })}
      <div class="eco-dash">
        <div class="mini-card" data-reveal><p class="fc-label">${icon('activity')} Live pipeline</p><p class="fc-big"><span data-count="323" data-suffix="">0</span><small class="up">+18 today</small></p></div>
        <div class="mini-card" data-reveal style="--d:.08s"><p class="fc-label">${icon('bot')} Agents online</p><p class="fc-big">7 <small class="ok">● healthy</small></p>
          <div class="bars">${[['Voice', 92], ['Chat', 78], ['Ops', 64]].map(([l, v]) => `<span><em>${l}</em><i style="--w:${v}%"></i><b>${v}</b></span>`).join('')}</div></div>
        <div class="mini-card" data-reveal style="--d:.16s"><p class="fc-label">${icon('wallet')} Payroll · this cycle</p><p class="fc-big">$1.20M <small class="ok">on-time · 100%</small></p></div>
      </div>
      ${btn('Explore the ecosystem', '/ecosystem/', 'ghost')}
    </div>
    <div class="eco-stage"><canvas class="eco-3d" data-eco3d aria-label="3D diagram of the Snyder ecosystem"></canvas><div class="eco-labels" data-eco-labels></div></div>
  </div>
</section>

${partnersBlock}

<section class="section reels-sec" data-hscroll data-morph="off">
  <div class="hscroll-pin">
    <div class="wrap">${sectionHead({ kicker: 'Inside the system', title: 'Five engines. <em>One motion.</em>' })}</div>
    <div class="hscroll-track" data-hscroll-track>
      ${[
        ['talent-network', 'Talent network', 'Pre-vetted pipelines that light up the moment you open a role.', '/services/staffing/'],
        ['ai-voice', 'AI voice agents', 'Agents that call, qualify and book — around the clock.', '/demos/voice/'],
        ['global-globe', 'Global reach', 'Verification and talent across 200+ countries.', '/services/background-checks/'],
        ['data-city', 'Live data', 'CRM, payroll and pipeline in one real-time view.', '/demos/crm/'],
        ['hero-reel', 'Build & ship', 'MVPs, SaaS and modules engineered for scale.', '/services/mvp-development/'],
      ].map(([v, t, d, h], i) => `<a class="reel-card" href="${h}"><span class="rc-media">${videoEl(v)}</span><span class="rc-n">0${i + 1}</span><span class="rc-copy"><b>${t}</b><small>${d}</small></span></a>`).join('')}
    </div>
  </div>
</section>

${pricingBlock()}

${productsBlock}

<section class="section demo-sec" id="demos" data-morph="headset">
  <div class="wrap">
    ${sectionHead({ kicker: 'Live demos', title: 'Don’t take our word for it. <em>Press play.</em>', lead: 'Hear the voice agent book an interview, schedule a meeting, run a pipeline and power-dial a call list — right in your browser.' })}
    <div class="voice-teaser" data-reveal>
      <div class="vt-orb"><canvas data-voice-orb width="400" height="400" aria-hidden="true"></canvas></div>
      <div class="vt-copy">
        <p class="kicker"><span class="dot"></span>Live demo · Auto Appointment</p>
        <h3 class="h3">Hear an interview get booked.</h3>
        <p>Ava, our AI agent, calls a new applicant, confirms interest and books the interview on the recruiter’s calendar — every calendar check and invite shown live.</p>
        <div class="btn-row">${btn('Play the call', '/demos/voice/', 'primary', 'play')}${btn('Book a slot yourself', '/demos/scheduling/', 'ghost', 'calendar-clock')}</div>
      </div>
    </div>
    ${demosGrid}
  </div>
</section>

<section class="section terminal-sec" data-morph="code" data-morph-side="left">
  <div class="wrap term-wrap">
    <div>${sectionHead({ kicker: 'One command away', title: 'Tell us what you need. <em>We ship the system.</em>', lead: 'Type it. We compile it — into hires, dashboards, agents, or products. Every prompt in the terminal is the kind of request Snyder Staffing delivers.' })}
      <div class="btn-row" data-reveal>${btn('Type your project', '/contact/')}${btn('See launches', '/work/', 'ghost')}</div></div>
    <div class="terminal" data-terminal data-lines='${esc(JSON.stringify(terminalLines))}' data-reveal>
      <div class="term-bar"><i></i><i></i><i></i><span>snyder — zsh</span></div>
      <div class="term-body"><pre data-term-out></pre></div>
    </div>
  </div>
</section>

<section class="section monitor-sec" data-morph="off">
  <div class="wrap mon-wrap">
    <div>${sectionHead({ kicker: 'Live preview · interactive', title: 'Type the URL. <em>Watch the site load.</em>', lead: 'Press any key while this section is on screen — every keystroke types snyderstaffing.com into the browser bar, then the homepage streams into the monitor and scrolls end-to-end.' })}
      <ul class="checks" data-reveal><li>${icon('keyboard')}Interactive — press any key (or tap the screen) to start.</li><li>${icon('monitor-play')}Lazy-loaded preview with smooth, throttled playback.</li><li>${icon('sparkles')}Starts by itself after a few seconds if you just watch.</li></ul>
      <div class="btn-row" data-reveal>${btn('Type your project', '/contact/')}<button class="btn btn-ghost" type="button" data-mon-replay><span>Replay monitor</span>${icon('rotate-ccw')}</button></div></div>
    <div class="monitor" data-monitor data-reveal>
      <div class="mon-body"><div class="mon-screen">
        <div class="mon-bar"><i></i><i></i><i></i><div class="mon-url">${icon('lock')}<span data-mon-url>https://</span><span class="caret"></span></div></div>
        <div class="mon-load"><span data-mon-load></span></div>
        <div class="mon-view" tabindex="0" aria-label="Website preview — press any key to type the address"><img data-mon-img data-src="/images/site-fullpage.jpg" alt="Snyder Staffing homepage preview" width="900" height="11000"><p class="mon-hint" data-mon-hint>${icon('keyboard')} Press any key to load snyderstaffing.com…</p></div>
      </div></div>
      <div class="mon-neck"></div><div class="mon-foot"></div>
    </div>
  </div>
</section>

${statsBlock}
${locationsBlock()}
${processBlock()}
${techBlock}
${testimonialsBlock}
${faqBlock}

<section class="section contact-sec" id="contact" data-morph="globe" data-morph-side="left">
  <div class="wrap contact-wrap">
    <div>${sectionHead({ kicker: 'Contact', title: 'Let’s build <em>something remarkable.</em>', lead: 'Tell us what you need — a team, a product, a system. We respond within one business day.' })}${contactInfo}</div>
    <div class="form-card" data-reveal>${contactForm()}</div>
  </div>
</section>`,
});

/* ------------------------------------------------------------------ SERVICES */
const groups = [
  ['People', ['staffing', 'co-recruitment', 'resume-building', 'interview-support', 'background-checks']],
  ['Technology', ['ai-development', 'ai-agents', 'mvp-development', 'saas-platforms', 'plug-and-play-modules', 'websites-crm']],
  ['Operations', ['payroll', 'crm']],
];
page({
  route: '/services/', page: 'services', active: '/services/', title: 'Services', priority: '0.9',
  seoTitle: 'Staffing & Technology Services | Snyder Staffing', crumbs: [['Services', '/services/']], pageType: 'CollectionPage',
  graph: [{ '@type': 'ItemList', name: 'Snyder Staffing services', itemListElement: services.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, url: `${company.url}/services/${x.slug}/` })) }],
  description: '13 modular services — staffing, payroll, background checks, AI development, AI agents, CRM, MVPs, SaaS and websites — delivered by one team.',
  body: `${pageHero({ kicker: 'Services', title: 'Thirteen services. <em>One operating system.</em>', lead: 'Talent and technology, assembled like software and delivered as outcomes. Pick one, or plug several together.', video: 'hero-reel', actions: btn('Start a project', '/contact/') + btn('See live demos', '/demos/', 'ghost', 'play') })}
  <section class="section"><div class="wrap">
    <div class="filter-bar" data-filter role="tablist" aria-label="Filter services">
      <button class="chip active" data-f="all" role="tab" aria-selected="true">All 13</button>
      ${groups.map(([g]) => `<button class="chip" data-f="${g}" role="tab" aria-selected="false">${g}</button>`).join('')}
    </div>
    <div class="app-grid" data-filter-grid>${services.map((s, i) => serviceCard(s, i).replace('<a class="app-tile"', `<a class="app-tile" data-group="${groups.find(([, l]) => l.includes(s.slug))[0]}"`)).join('')}${appCta()}</div>
  </div></section>
  ${processBlock()}
  ${ctaBand()}`,
});

services.forEach((s) => {
  const demo = s.demo ? demos.find((d) => d.slug === s.demo) : null;
  const plan = pricing.find((p) => p.service === s.slug);
  page({
    route: `/services/${s.slug}/`, page: 'service', active: '/services/', title: s.name, description: s.short, priority: '0.8',
    seoTitle: `${s.slug === 'ai-agents' ? 'AI Agent' : s.name}${/Platforms|Modules|Checks/.test(s.name) ? '' : ' Services'} | Snyder Staffing`,
    crumbs: [['Services', '/services/'], [s.name, `/services/${s.slug}/`]], graph: [serviceSchema(s, plan), faqPage(serviceFaq(s, plan))],
    body: `${pageHero({ kicker: `${s.verb} · ${s.name}`, title: s.headline, lead: s.short, video: s.video,
      actions: btn(`Talk to us about ${s.name}`, '/contact/') + (demo ? btn(`Try the ${demo.name}`, `/demos/${demo.slug}/`, 'ghost', 'play') : btn('All services', '/services/', 'ghost', 'grid-2x2')),
      extra: `<div class="tags hero-tags" data-reveal>${s.tags.map((t) => `<span>${t}</span>`).join('')}</div>${plan ? `<a class="price-badge" href="${pricingMailto(plan)}" data-reveal>${plan.prefix ? `${plan.prefix} ` : ''}<b>${plan.price}</b> ${plan.period}<span>Email us ${icon('arrow-right')}</span></a>` : ''}` })}
    <section class="section"><div class="wrap split">
      <div>${sectionHead({ kicker: 'What you get', title: `${s.name}, <em>end to end.</em>` })}
        <ul class="deliverables">${s.deliverables.map((d, i) => `<li data-reveal style="--d:${i * 0.05}s">${icon('check')}<span>${d}</span></li>`).join('')}</ul></div>
      <div class="svc-visual" data-reveal><div class="svc-media">${videoEl(s.video)}</div><div class="svc-badge"><span class="app-icon">${icon(s.icon)}</span><b>${s.name}</b><small>${s.tags.join(' · ')}</small></div></div>
    </div></section>
    <section class="section outcomes-sec"><div class="wrap">
      ${sectionHead({ kicker: 'Outcomes', title: 'What changes for your team.', center: true })}
      <div class="outcome-grid">${s.outcomes.map((o, i) => `<div class="outcome" data-reveal style="--d:${i * 0.08}s"><span class="o-n">0${i + 1}</span><p>${o}</p></div>`).join('')}</div>
    </div></section>
    ${plan ? `<section class="section"><div class="wrap narrow-price">${priceCard(plan)}</div></section>` : ''}
    ${demo ? `<section class="section"><div class="wrap"><a class="demo-banner" href="/demos/${demo.slug}/" data-reveal><img src="${demo.image}" alt="" loading="lazy" width="1600" height="1000"><span class="db-copy"><span class="kicker"><span class="dot"></span>Live demo</span><b>${demo.name}</b><small>${demo.text}</small><span class="btn btn-primary"><span>Launch demo</span>${icon('play')}</span></span></a></div></section>` : ''}
    <section class="section"><div class="wrap">
      ${sectionHead({ kicker: 'Pairs well with', title: 'Plug it into the <em>rest of the system.</em>' })}
      <div class="app-grid three">${s.pairs.map((p, i) => serviceCard(svc[p], i)).join('')}</div>
    </div></section>
    ${faqSection(serviceFaq(s, plan), `${s.name}, <em>answered.</em>`)}
    ${ctaBand({ title: `Ready to start with ${s.name}?` })}`,
  });
});

/* ------------------------------------------------------------------ DEMOS */
page({
  route: '/demos/', page: 'demos', active: '/demos/', title: 'Live Demos', seoTitle: 'Live Product Demos: AI Voice Agent, CRM & Dialer | Snyder', crumbs: [['Demos', '/demos/']], pageType: 'CollectionPage',
  description: 'Try Snyder’s products live: the AI voice agent, scheduling, SnyderCRM and the Snyder Dialer — right in your browser.',
  body: `${pageHero({ kicker: 'Live demos', title: 'See it work. <em>Right now.</em>', lead: 'Four interactive demos of the tools our recruiters and clients run on every day. No sign-up, nothing to install.', video: 'ai-voice' })}
  <section class="section"><div class="wrap">${demosGrid}</div></section>
  ${ctaBand({ title: 'Want this running on your team?' })}`,
});

const demoShell = (d, inner, about) => `${pageHero({ kicker: `Live demo · ${d.product}`, title: d.name, lead: d.text, video: d.slug === 'voice' ? 'ai-voice' : 'data-city' })}
  <section class="section demo-stage-sec"><div class="wrap">${inner}
    <p class="demo-note">${icon('info')} Demo data only — fictional people and companies${d.slug === 'voice' ? ' with synthesized voices' : ''}. Nothing is sent or stored outside your browser.</p>
  </div></section>
  <section class="section"><div class="wrap split">
    <div>${sectionHead({ kicker: 'Under the hood', title: about.title })}<ul class="deliverables">${about.points.map((p) => `<li>${icon('check')}<span>${p}</span></li>`).join('')}</ul></div>
    <div class="other-demos">${demos.filter((o) => o.slug !== d.slug).map((o) => `<a class="mini-link" href="/demos/${o.slug}/">${icon(o.icon)}<span><b>${o.name}</b><small>${o.product}</small></span>${icon('arrow-right')}</a>`).join('')}</div>
  </div></section>
  ${ctaBand({ title: 'Put this to work for your team.' })}`;

const D = Object.fromEntries(demos.map((d) => [d.slug, d]));

page({
  route: '/demos/voice/', page: 'demo-voice', active: '/demos/', title: 'Voice Agent Demo', crumbs: [['Demos', '/demos/'], ['Voice Agent Demo', '/demos/voice/']], description: D.voice.text,
  body: demoShell(D.voice, `<div class="voice-demo" data-voice-demo data-audio="/audio/snyder-interview-call.mp3">
    <div class="vd-left">
      <div class="vd-callcard">
        <div class="vd-orb"><canvas data-voice-orb width="520" height="520" aria-hidden="true"></canvas></div>
        <div class="vd-who"><span class="avatar ava">A</span><span><b>Ava</b><small>AI agent · Snyder Auto Appointment</small></span><span class="vd-dir">${icon('phone-outgoing')}</span><span><b>Jordan Rivera</b><small>Applicant · Warehouse Supervisor</small></span></div>
        <div class="vd-controls">
          <button class="btn btn-primary" data-vd-play type="button"><span>Play call</span>${icon('play')}</button>
          <span class="vd-time" data-vd-time>0:00 / 0:51</span>
          <span class="vd-toggle">${icon('headphones')} Sound on · 51-second sample call</span>
        </div>
        <div class="vd-progress" title="Click to seek"><span data-vd-progress></span></div>
      </div>
      <div class="vd-transcript" data-vd-transcript aria-live="polite"><p class="muted">Press play to hear Ava (AI agent) talk with Jordan.</p></div>
    </div>
    <aside class="vd-right">
      <h3>${icon('activity')} Behind the scenes</h3>
      <p class="muted small">Calendar checks, bookings and invites appear here live.</p>
      <ol class="vd-events" data-vd-events></ol>
      <div class="vd-outcome" data-vd-outcome><b>Outcome:</b> Waiting for the call to finish…</div>
    </aside>
  </div>`, { title: 'How the voice agent works.', points: ['Calls every new lead within minutes of applying', 'Checks recruiter calendars in real time while it talks', 'Books Google Meet or Zoom interviews and sends branded invites', 'Records, transcribes and summarizes every call', 'Live monitoring with warm transfer to a human recruiter', 'SMS reminders and automatic rescheduling'] }),
});

page({
  route: '/demos/scheduling/', page: 'demo-scheduling', active: '/demos/', title: 'Scheduling Demo', crumbs: [['Demos', '/demos/'], ['Scheduling Demo', '/demos/scheduling/']], description: D.scheduling.text,
  body: demoShell(D.scheduling, `<div class="sched-demo" data-sched-demo>
    <div class="sd-side">
      <div class="sd-host"><img src="/brand/snyder-mark.svg" alt="" width="48" height="48"><span><small>Snyder Staffing</small><b>Intro call with a Snyder recruiter</b></span></div>
      <ul class="sd-meta"><li>${icon('clock')} 30 minutes</li><li>${icon('video')} <select data-sd-platform aria-label="Meeting platform"><option>Google Meet</option><option>Zoom</option></select></li><li>${icon('globe')} <span data-sd-tz></span></li></ul>
      <p class="muted small">This is the same booking flow our AI voice agent runs mid-call. Pick a day, pick a time, and you’ll get a real calendar file.</p>
    </div>
    <div class="sd-cal">
      <div class="sd-cal-head"><button type="button" class="icon-btn" data-sd-prev aria-label="Previous month">${icon('chevron-left')}</button><b data-sd-month></b><button type="button" class="icon-btn" data-sd-next aria-label="Next month">${icon('chevron-right')}</button></div>
      <div class="sd-dow">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<span>${d}</span>`).join('')}</div>
      <div class="sd-days" data-sd-days></div>
    </div>
    <div class="sd-slots"><p class="sd-date" data-sd-date>Select a day</p><div class="sd-slot-list" data-sd-slots></div></div>
    <div class="sd-form" data-sd-form hidden>
      <button type="button" class="link-arrow back" data-sd-back>${icon('arrow-left')} Back</button>
      <h3 data-sd-summary></h3>
      <label class="field"><span>Your name</span><input data-sd-name placeholder="Jordan Rivera" autocomplete="name"></label>
      <label class="field"><span>Email</span><input data-sd-email type="email" placeholder="jordan@example.com" autocomplete="email"></label>
      <button type="button" class="btn btn-primary btn-block" data-sd-book><span>Confirm booking</span>${icon('calendar-check')}</button>
    </div>
    <div class="sd-done" data-sd-done hidden></div>
  </div>`, { title: 'Scheduling, fully automated.', points: ['Real-time availability across recruiter calendars', 'Google Meet and Zoom links generated automatically', 'Branded confirmation emails and SMS reminders', 'One-click rescheduling and cancellation', 'Time-zone aware for global candidates', 'Every booking synced to SnyderCRM'] }),
});

page({
  route: '/demos/crm/', page: 'demo-crm', active: '/demos/', title: 'CRM Demo', crumbs: [['Demos', '/demos/'], ['CRM Demo', '/demos/crm/']], description: D.crm.text,
  body: demoShell(D.crm, `<div class="crm-demo" data-crm-demo>
    <aside class="crm-nav"><div class="crm-brand"><img src="/brand/snyder-mark.svg" alt="" width="28" height="28"><b>SnyderCRM</b></div>
      ${[['layout-dashboard', 'Pipeline', 'pipeline'], ['users', 'Contacts', 'contacts'], ['chart-column', 'Reports', 'reports']].map(([i, l, v], n) => `<button type="button" class="crm-tab${n === 0 ? ' active' : ''}" data-crm-view="${v}">${icon(i)}<span>${l}</span></button>`).join('')}
      <div class="crm-nav-foot"><button type="button" class="crm-tab" data-crm-reset>${icon('rotate-ccw')}<span>Reset demo</span></button></div></aside>
    <div class="crm-main">
      <div class="crm-top"><label class="crm-search">${icon('search')}<input data-crm-search placeholder="Search deals and contacts…" aria-label="Search"></label><button type="button" class="btn btn-primary btn-sm" data-crm-add><span>New deal</span>${icon('plus')}</button></div>
      <div class="crm-kpis" data-crm-kpis></div>
      <div class="crm-view" data-crm-pane="pipeline"><div class="kanban" data-crm-board></div><p class="muted small">Tip: drag a deal card between stages.</p></div>
      <div class="crm-view" data-crm-pane="contacts" hidden><div class="table-wrap"><table class="crm-table"><thead><tr><th>Name</th><th>Company</th><th>Stage</th><th>Value</th><th>Owner</th></tr></thead><tbody data-crm-rows></tbody></table></div></div>
      <div class="crm-view" data-crm-pane="reports" hidden><div class="crm-charts"><div class="chart-card"><h4>Revenue by month</h4><svg data-crm-chart viewBox="0 0 600 240" role="img" aria-label="Revenue by month chart"></svg></div><div class="chart-card"><h4>Pipeline by stage</h4><div data-crm-funnel class="funnel"></div></div></div></div>
    </div>
  </div>`, { title: 'One platform, every team.', points: ['Unified CRM and sales pipeline with drag-and-drop stages', 'Built-in project tracking and HR tools', 'Native invoicing and quotes', 'Automations for follow-ups, routing and alerts', 'Replaces HubSpot, Salesforce, Monday.com and Jira', 'Flat $999/year — visit snydercrm.snyderstaffing.com'] }),
});

page({
  route: '/demos/dialer/', page: 'demo-dialer', active: '/demos/', title: 'Dialer Demo', crumbs: [['Demos', '/demos/'], ['Dialer Demo', '/demos/dialer/']], description: D.dialer.text,
  body: demoShell(D.dialer, `<div class="dialer-demo" data-dialer-demo>
    <div class="dl-list"><div class="dl-head"><b>${icon('list')} Call list · Warehouse Leads</b><span class="muted small" data-dl-progress></span></div><ul data-dl-list></ul></div>
    <div class="dl-phone">
      <div class="dl-status" data-dl-status>Ready</div>
      <div class="dl-contact"><span class="avatar big" data-dl-avatar>–</span><b data-dl-name>No active call</b><small data-dl-meta>Start a power-dial session</small><span class="dl-num" data-dl-num></span></div>
      <div class="dl-timer" data-dl-timer>00:00</div>
      <div class="dl-wave" data-dl-wave>${'<i></i>'.repeat(28)}</div>
      <div class="dl-actions">
        <button type="button" class="btn btn-primary" data-dl-start><span>Start power dial</span>${icon('phone-call')}</button>
        <button type="button" class="btn btn-danger" data-dl-hang disabled><span>Hang up</span>${icon('phone-off')}</button>
      </div>
      <div class="dl-dispo" data-dl-dispo>${['Interested', 'Callback', 'Voicemail', 'Not interested'].map((d) => `<button type="button" class="chip" data-dispo="${d}" disabled>${d}</button>`).join('')}</div>
      <label class="field"><span>Call notes</span><textarea rows="3" data-dl-notes placeholder="Notes save with the disposition…"></textarea></label>
    </div>
    <div class="dl-stats"><h3>${icon('chart-column')} Session stats</h3><div class="dl-kpis" data-dl-kpis></div><h4>Recent calls</h4><ul class="dl-history" data-dl-history><li class="muted small">No calls yet.</li></ul></div>
  </div>`, { title: 'Built for recruiting volume.', points: ['Power dialing and click-to-call', 'Local caller numbers for higher answer rates', 'Call notes and dispositions on every call', 'Team performance reports', 'Call recording and history', 'Works alongside Auto Appointment and SnyderCRM'] }),
});

/* ------------------------------------------------------------------ PARTNERS */
page({
  route: '/partners/', page: 'partners', active: '/partners/', title: 'Partnerships', seoTitle: 'Partnerships: micro1, Reflik & HireArc | Snyder Staffing', crumbs: [['Partners', '/partners/']],
  description: 'Snyder Staffing collaborates with micro1, Reflik and HireArc to bring AI speed, deeper signal and a bigger bench to every hire.',
  body: `${pageHero({ kicker: 'Partnerships', title: 'Better together. <em>By design.</em>', lead: 'micro1, Reflik and HireArc plug into the Snyder ecosystem so every client gets AI speed, deeper signal and a bigger bench — with Snyder recruiters guiding every step.', video: 'global-globe' })}
  ${partnersBlock}
  <section class="section"><div class="wrap">${sectionHead({ kicker: 'How collaboration works', title: 'One pipeline. <em>Three force multipliers.</em>', center: true })}
    <div class="outcome-grid">${[['Shared pipeline', 'Partner talent flows into the same Snyder pipeline as our own bench — one view, one report.'], ['Human-led matching', 'Snyder recruiters review every recommendation before it reaches your hiring managers.'], ['End-to-end delivery', 'Verification, onboarding and payroll run through Snyder, whichever partner sourced the hire.']].map(([t, d], i) => `<div class="outcome" data-reveal style="--d:${i * 0.08}s"><span class="o-n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </div></section>
  ${ctaBand({ title: 'Want to partner with Snyder?', text: 'We’re always open to collaborations that make hiring faster and fairer. Tell us what you’re building.' })}`,
});

partners.forEach((p) => {
  page({
    route: `/partners/${p.slug}/`, page: 'partner', active: '/partners/', title: `${p.name} × Snyder Staffing`, description: p.summary,
    seoTitle: `${p.name} Partnership | Snyder Staffing`, crumbs: [['Partners', '/partners/'], [p.name, `/partners/${p.slug}/`]],
    graph: [{ '@type': 'Organization', name: p.name, ...(p.url ? { url: p.url } : {}), description: p.kicker }],
    body: `${pageHero({ kicker: `Strategic partnership · ${p.kicker}`, title: p.headline, lead: p.summary, video: p.slug === 'micro1' ? 'talent-network' : p.slug === 'reflik' ? 'global-globe' : 'hero-reel',
      extra: `<div class="duo-logos" data-reveal><span class="duo"><img src="/brand/snyder-logo.svg" alt="Snyder Staffing" width="190" height="50"></span><span class="x">×</span><span class="duo">${partnerLogo(p)}</span></div>`,
      actions: btn('Hire through the partnership', '/contact/') + (p.jobsUrl ? `<a class="btn btn-ghost" href="${p.jobsUrl}" target="_blank" rel="noopener"><span>View open jobs</span>${icon('arrow-up-right')}</a>` : '') + (p.url ? `<a class="btn btn-ghost" href="${p.url}" target="_blank" rel="noopener"><span>Visit ${p.name}</span>${icon('arrow-up-right')}</a>` : '') })}
    <section class="section"><div class="wrap">
      ${sectionHead({ kicker: `${p.name} × Snyder`, title: 'What the collaboration <em>gives you.</em>' })}
      <div class="feature-grid">${p.points.map((pt, i) => `<div class="feature" data-tilt data-reveal style="--d:${i * 0.08}s"><span class="app-icon">${icon(pt.icon)}</span><h3>${pt.title}</h3><p>${pt.text}</p></div>`).join('')}</div>
    </div></section>
    <section class="section"><div class="wrap split">
      <div>${sectionHead({ kicker: 'The flow', title: 'From sourcing <em>to payroll.</em>' })}
        <ol class="flow-list">${[[`${p.name} sources & screens`, 'Candidates enter through the partner platform.'], ['Snyder recruiters match', 'Every profile is reviewed by a human against your role.'], ['Verify & interview', 'Background checks and interview support run in the same flow.'], ['Place & pay', 'Onboarding, contracts and payroll — handled by Snyder.']].map(([t, d], i) => `<li data-reveal style="--d:${i * 0.06}s"><span>${i + 1}</span><div><b>${t}</b><small>${d}</small></div></li>`).join('')}</ol></div>
      <div class="svc-visual" data-reveal><div class="svc-media">${videoEl('talent-network')}</div></div>
    </div></section>
    <section class="section"><div class="wrap">${sectionHead({ kicker: 'Other partnerships', title: 'Meet the rest of the network.' })}
      <div class="partner-mini">${partners.filter((o) => o.slug !== p.slug).map((o) => `<a class="mini-link" href="/partners/${o.slug}/"><span class="mi-logo">${partnerLogo(o)}</span><span><b>${o.name} × Snyder</b><small>${o.kicker}</small></span>${icon('arrow-right')}</a>`).join('')}</div>
    </div></section>
    ${ctaBand()}`,
  });
});

/* ------------------------------------------------------------------ PRICING */
page({
  route: '/pricing/', page: 'pricing', active: '/pricing/', title: 'Pricing', priority: '0.9', ogHeading: 'Websites $69 · CRM $999/yr · AI Agents $1,999',
  seoTitle: 'Pricing: Websites $69, CRM $999/yr, AI Agents $1,999 | Snyder', crumbs: [['Pricing', '/pricing/']], graph: pricingSchema(),
  description: 'Websites from $69, SnyderCRM for $999 per year and custom AI agents for $1,999 one-time. Email info@snyderstaffing.com to get started.',
  body: `${pageHero({ kicker: 'Pricing', title: 'Simple pricing. <em>Serious systems.</em>', lead: 'Websites from $69. CRM for $999 a year. AI agents for $1,999 one-time. Every plan starts with an email — we reply within one business day.', video: 'data-city', actions: btn('Email us', `mailto:${company.email}`, 'primary', 'mail') + btn('See live demos', '/demos/', 'ghost', 'play') })}
  ${pricingBlock(false)}
  <section class="section"><div class="wrap">${sectionHead({ kicker: 'How it works', title: 'From email to launch <em>in three steps.</em>', center: true })}
    <div class="outcome-grid">${[['Email us', `Send a note to ${company.email} with what you need — or use a button above for a pre-filled email.`], ['Get a plan', 'We reply within one business day with scope, timeline and a confirmed price.'], ['We build & launch', 'Your website, CRM or AI agent goes live — with support after launch.']].map(([t, d], i) => `<div class="outcome" data-reveal style="--d:${i * 0.08}s"><span class="o-n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </div></section>
  ${faqBlock}
  ${ctaBand({ title: 'Ready when you are.', text: `Email ${company.email} and tell us what you need. We respond within one business day.` })}`,
});

/* ------------------------------------------------------------------ PRODUCTS */
page({
  route: '/products/', page: 'products', active: '/products/', title: 'Products', seoTitle: 'Products: SnyderCRM, Snyder Dialer & Auto Appointment', crumbs: [['Products', '/products/']], graph: productSchemas(),
  description: 'Snyder Auto Appointment, Snyder Dialer and SnyderCRM — the software our own recruiters run on, now available to your team.',
  body: `${pageHero({ kicker: 'Products', title: 'Software our recruiters <em>run on.</em>', lead: 'AI calling that books appointments, a high-volume dialer and an all-in-one CRM — battle-tested on our own desks, now available to yours.', video: 'data-city' })}
  <section class="section"><div class="wrap product-rows">
    ${products.map((p, i) => `<article class="product-row${i % 2 ? ' flip' : ''}">
      <a class="pr-shot" href="${p.demo}" data-reveal data-tilt><img src="${p.image}" alt="${esc(p.name)} interface" loading="lazy" width="1600" height="1000"></a>
      <div class="pr-copy" data-reveal><p class="pc-name">${icon(p.icon)}${p.name}</p><h2 class="h2">${p.headline}</h2><p class="lead">${p.text}</p>
        <ul class="checks">${p.features.map((f) => `<li>${icon('check')}${f}</li>`).join('')}</ul>
        <div class="btn-row">${btn('Try the live demo', p.demo, 'primary', 'play')}<a class="btn btn-ghost" href="${p.url}" target="_blank" rel="noopener"><span>Visit site</span>${icon('arrow-up-right')}</a></div></div>
    </article>`).join('')}
  </div></section>
  ${ctaBand({ title: 'Get the Snyder stack for your team.' })}`,
});

/* ------------------------------------------------------------------ ECOSYSTEM */
page({
  route: '/ecosystem/', page: 'ecosystem', active: '/ecosystem/', title: 'Ecosystem', seoTitle: 'The Snyder Ecosystem: Talent, CRM, Payroll & AI', crumbs: [['Ecosystem', '/ecosystem/']],
  description: 'Talent feeds the CRM, the CRM feeds payroll, AI agents watch it all and dashboards report the truth in real time.',
  body: `${pageHero({ kicker: 'The ecosystem', title: 'Everything works together. <em>Nothing is siloed.</em>', lead: 'Every capability at Snyder plugs into the same live circuit. Drag the model to explore it.', video: 'data-city' })}
  <section class="section"><div class="wrap"><div class="eco-stage eco-full"><canvas class="eco-3d" data-eco3d aria-label="Interactive 3D diagram of the Snyder ecosystem"></canvas><div class="eco-labels" data-eco-labels></div><p class="eco-hint">${icon('move-3d')} Drag to rotate</p></div></div></section>
  <section class="section"><div class="wrap">${sectionHead({ kicker: 'The circuit', title: 'How value <em>flows.</em>' })}
    <div class="flow-cards">${[['users', 'Talent', 'Staffing, co-recruitment and partner pipelines bring people in — verified and interview-ready.'], ['layout-dashboard', 'CRM', 'Every candidate, client and deal lands in one CRM with automations on top.'], ['wallet', 'Payroll', 'Placements flow straight into compliant payroll — no re-keying.'], ['bot', 'AI Agents', 'Voice, chat and workflow agents work across the whole system around the clock.'], ['chart-no-axes-combined', 'Dashboards', 'Leadership sees pipeline, revenue and payroll in real time.']].map(([ic, t, d], i) => `<div class="flow-card" data-reveal style="--d:${i * 0.07}s"><span class="app-icon">${icon(ic)}</span><b>${t}</b><p>${d}</p>${i < 4 ? `<span class="flow-arrow">${icon('arrow-right')}</span>` : ''}</div>`).join('')}</div>
  </div></section>
  <section class="section"><div class="wrap">${sectionHead({ kicker: 'All modules', title: 'Thirteen apps. <em>One circuit.</em>' })}<div class="app-grid">${services.map(serviceCard).join('')}${appCta()}</div></div></section>
  ${ctaBand()}`,
});

/* ------------------------------------------------------------------ PROCESS */
page({
  route: '/process/', page: 'process', active: '/process/', title: 'Process', seoTitle: 'Our Process: From Consultation to Growth | Snyder Staffing', crumbs: [['Process', '/process/']],
  description: 'One flow, seven checkpoints, zero handoff friction — from consultation to growth.',
  body: `${pageHero({ kicker: 'Process', title: 'One flow. Seven checkpoints. <em>Zero friction.</em>', lead: 'Human and technical work run in parallel from day one, so people and systems arrive aligned.', video: 'talent-network' })}
  <section class="section"><div class="wrap"><div class="timeline" data-timeline><span class="tl-line" aria-hidden="true"><i data-tl-fill></i></span>
    ${steps.map((s, i) => `<article class="tl-item${i % 2 ? ' right' : ''}" data-reveal><span class="tl-dot">${icon(s.icon)}</span><div class="tl-card"><span class="step-n">${s.n}</span><h3>${s.title}</h3><p>${s.text}</p></div></article>`).join('')}
  </div></div></section>
  ${statsBlock}
  ${ctaBand()}`,
});

/* ------------------------------------------------------------------ WORK */
page({
  route: '/work/', page: 'work', active: '/work/', title: 'Work', seoTitle: 'Our Work: Hires, Launches & Systems | Snyder Staffing', crumbs: [['Work', '/work/']], pageType: 'CollectionPage',
  description: 'Launches, placements and systems Snyder Staffing has delivered across fintech, insurance, SaaS, logistics, retail and media.',
  body: `${pageHero({ kicker: 'Work', title: 'Launches, hires <em>and systems that ship.</em>', lead: 'A selection of outcomes delivered for teams across fintech, insurance, SaaS, logistics, retail and media.', video: 'hero-reel' })}
  <section class="section"><div class="wrap"><div class="work-grid">
    ${work.map((w, i) => `<article class="work-card" data-reveal data-tilt style="--d:${(i % 3) * 0.08}s"><div class="wc-media">${videoEl(w.video)}</div><div class="wc-body"><p class="wc-meta"><span>${w.sector}</span><span>${w.kind}</span></p><h3>${w.title}</h3><p>${w.text}</p></div></article>`).join('')}
  </div></div></section>
  ${statsBlock}
  ${testimonialsBlock}
  ${ctaBand({ title: 'Your launch could be next.' })}`,
});

/* ------------------------------------------------------------------ ABOUT */
page({
  route: '/about/', page: 'about', active: '/about/', title: 'About', seoTitle: 'About Snyder Staffing: Staffing Agency & Tech Company', crumbs: [['About', '/about/']], pageType: 'AboutPage',
  description: 'Snyder Staffing is a staffing agency and a technology company, engineered as one.',
  body: `${pageHero({ kicker: 'About Snyder', title: 'A staffing agency <em>and</em> a technology company. <em>Engineered as one.</em>', lead: 'We deliver elite talent and ship AI, SaaS, CRM, MVPs and automation under the same roof — so people and systems arrive aligned.', video: 'talent-network' })}
  <section class="section"><div class="wrap split">
    <div>${sectionHead({ kicker: 'Our story', title: 'From talent <em>to technology.</em>' })}
      <div class="prose" data-reveal><p>Snyder Staffing started where every business starts: with people. Placing great talent taught us that teams don’t just need hires — they need the systems those hires run on.</p>
      <p>So we built them. Today the same team that sources and verifies your engineers also ships your AI agents, CRM, payroll and product — one partner, one ecosystem, one operating system for growth.</p>
      <p>Our own recruiters run on the products we build: Snyder Auto Appointment, Snyder Dialer and SnyderCRM. If it works on our desks, it ships to yours.</p></div></div>
    <figure class="logo-showcase" data-reveal data-tilt><img src="/brand/snyder-logo-1080p.png" alt="Snyder Staffing logo" width="1920" height="1080" loading="lazy"></figure>
  </div></section>
  ${locationsBlock()}
  <section class="section"><div class="wrap">${sectionHead({ kicker: 'What we believe', title: 'Principles we <em>build on.</em>', center: true })}
    <div class="feature-grid">${[['users-round', 'People first', 'Technology should make great people greater — never replace the human judgment that makes a hire work.'], ['blocks', 'Modular by default', 'Every service plugs into every other. Start with one; add the rest when you’re ready.'], ['zap', 'Speed with care', 'Days, not weeks — without cutting corners on verification, compliance or code quality.'], ['shield-check', 'Compliance-first', 'Background checks, payroll and data handling built to hold up to audits.'], ['eye', 'Radical transparency', 'Live dashboards and weekly reporting. You always know where things stand.'], ['infinity', 'Partners for the long run', 'After-job support, training and technology upgrades long after go-live.']].map(([ic, t, d], i) => `<div class="feature" data-reveal data-tilt style="--d:${(i % 3) * 0.08}s"><span class="app-icon">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </div></section>
  ${statsBlock}
  ${partnersBlock}
  ${ctaBand()}`,
});

/* ------------------------------------------------------------------ CAREERS */
{
  const jobsFaq = [
    { q: 'Where do the open roles on this page come from?', a: 'The board lists live remote opportunities from our partner micro1, refreshed every few minutes. Each listing opens the official application, and Snyder recruiters support candidates through the process.' },
    { q: 'Are these jobs remote?', a: 'Most roles on the board are remote, contract or freelance expert engagements paid hourly. Each listing shows its pay range and the skills it asks for.' },
    { q: 'Can I send my résumé to Snyder directly?', a: `Yes. Email your résumé to ${company.email} with the role or field you want, or message us on WhatsApp at ${company.phones.map((p) => `${p.display} (${p.region})`).join(' or ')}. We match candidates to client roles as they open.` },
    { q: 'Which countries do you hire in?', a: 'We work with clients and candidates in the United States, United Kingdom, India, the United Arab Emirates, Canada, Australia and New Zealand, and many remote roles are open worldwide.' },
  ];
  const resumeMail = `mailto:${company.email}?subject=${encodeURIComponent('Résumé — open to opportunities')}`;
  page({
    route: '/careers/', page: 'careers', active: '/careers/', title: 'Careers', priority: '0.8',
    seoTitle: 'Careers & Open Remote Jobs | Snyder Staffing', crumbs: [['Careers', '/careers/']], pageType: 'CollectionPage',
    ogHeading: 'Open roles, updated live', ogKicker: 'Careers',
    graph: [faqPage(jobsFaq)],
    description: 'Browse live remote jobs in software, AI, data, medicine, finance, law and more — through Snyder Staffing and our micro1 partnership.',
    body: `${pageHero({ kicker: 'Careers', title: 'Find your next role. <em>Work from anywhere.</em>', lead: 'Live remote opportunities across engineering, AI, data, medicine, finance, law and more — sourced through our micro1 partnership and backed by Snyder recruiters.', video: 'talent-network',
      actions: btn('Browse open roles', '#jobs', 'primary', 'arrow-down') + `<a class="btn btn-ghost" href="${resumeMail}"><span>Send your résumé</span>${icon('mail')}</a>` })}
  <section class="section jobs-sec" id="jobs" data-morph="off"><div class="wrap">
    ${sectionHead({ kicker: 'Open roles', title: 'Live jobs, <em>updated every few minutes.</em>', lead: 'Search by title or skill, filter by field, and apply in a couple of clicks.' })}
    <form class="jobs-tools" data-jobs-form role="search" onsubmit="return false">
      <label class="jobs-search">${icon('search')}<input type="search" name="q" placeholder="Search roles or skills, e.g. React, nurse, finance" aria-label="Search jobs" autocomplete="off"></label>
      <label class="jobs-select">${icon('layers')}<select name="domain" aria-label="Filter by field"><option value="">All fields</option>${jobDomains.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>
    </form>
    <p class="jobs-status" data-jobs-status role="status" aria-live="polite">Loading open roles…</p>
    <div class="jobs-grid" data-jobs-grid aria-busy="true">${Array.from({ length: 6 }, () => '<div class="job-card job-skel" aria-hidden="true"><i></i><i></i><i></i></div>').join('')}</div>
    <div class="jobs-more"><button type="button" class="btn btn-ghost" data-jobs-more hidden><span>Load more roles</span>${icon('plus')}</button></div>
    <noscript><p class="jobs-status">Turn on JavaScript to load the live board, or <a href="${partners[0].jobsUrl}">browse open roles on micro1</a>.</p></noscript>
    ${jobsStrip()}
  </div></section>
  <section class="section" data-morph="team"><div class="wrap">${sectionHead({ kicker: 'Why Snyder', title: 'A recruiter in your corner, <em>not just a job board.</em>', center: true })}
    <div class="feature-grid">${[['globe', 'Remote-first roles', 'Work with teams in seven countries without relocating. Most roles are fully remote.'], ['bot', 'AI-fast screening', 'micro1’s AI interview gets your skills in front of hiring teams in days, not weeks.'], ['user-check', 'Human matching', 'Snyder recruiters review profiles and put you forward for the roles that fit.'], ['wallet', 'Onboarding & payroll handled', 'Contracts, background checks and payroll run through one team once you’re placed.']].map(([ic, t, d], i) => `<div class="feature" data-reveal style="--d:${i * 0.07}s"><span class="app-icon">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </div></section>
  ${faqSection(jobsFaq, 'Careers, <em>answered.</em>')}
  ${ctaBand({ title: 'Not seeing your role?', text: `Send your résumé to ${company.email} or WhatsApp us — we match candidates to new client roles every week.` })}`,
  });
}

/* ------------------------------------------------------------------ CONTACT */
page({
  route: '/contact/', page: 'contact', active: '/contact/', title: 'Contact', priority: '0.8', seoTitle: 'Contact Snyder Staffing | info@snyderstaffing.com', crumbs: [['Contact', '/contact/']], pageType: 'ContactPage',
  description: 'Tell us what you need — a team, a product, a system. We respond within one business day.',
  body: `${pageHero({ kicker: 'Contact', title: 'Let’s build <em>something remarkable.</em>', lead: 'Tell us what you need — a team, a product, a system. We respond within one business day.', video: 'global-globe' })}
  <section class="section"><div class="wrap contact-wrap">
    <div>${contactInfo}<div class="contact-map" data-reveal><img src="/images/globe-still.jpg" alt="" loading="lazy" width="1280" height="720"><span class="pin">${icon('map-pin')} Serving teams in 7 countries</span></div></div>
    <div class="form-card" data-reveal>${contactForm()}</div>
  </div></section>
  ${locationsBlock({ head: true })}
  ${faqBlock}`,
});

/* ------------------------------------------------------------------ LEGAL */
const legal = {
  privacy: ['Privacy Policy', 'How Snyder Staffing collects, uses and protects personal information.', [
    ['Information we collect', 'Information you give us (such as your name, email, company and project details when you contact us), information candidates provide during recruiting, and basic technical data such as pages visited.'],
    ['How we use it', 'To respond to enquiries, deliver staffing and technology services, run background checks with consent, process payroll, and improve our website and services.'],
    ['Sharing', 'We share information only with service providers and partners who help us deliver our services, when required by law, or with your consent. We do not sell personal information.'],
    ['Your choices', `You can request access to, correction of or deletion of your personal information by emailing ${company.email}.`],
  ]],
  terms: ['Terms of Service', 'The terms that apply when you use the Snyder Staffing website and services.', [
    ['Using this website', 'You may use this website for lawful purposes. Content is provided for general information and may change without notice.'],
    ['Services', 'Staffing, technology and payroll services are provided under separate written agreements, which take precedence over these terms.'],
    ['Demos', 'Interactive demos on this site use fictional data and run in your browser for illustration only.'],
    ['Contact', `Questions about these terms can be sent to ${company.email}.`],
  ]],
  security: ['Security', 'How we protect client, candidate and payroll data.', [
    ['Our approach', 'Security is built into how we staff, build and run payroll: least-privilege access, encryption in transit and at rest, and vetted vendors.'],
    ['Verification data', 'Background check data is handled under candidate consent and shared only with authorised client contacts.'],
    ['Engineering', 'Software we ship uses modern authentication, audited dependencies and cloud infrastructure on AWS or Azure.'],
    ['Report an issue', `To report a security concern, email ${company.email} with the subject “Security”.`],
  ]],
  dpa: ['Data Processing Addendum', 'Information for clients who need a data processing agreement.', [
    ['Scope', 'Our DPA covers personal data we process on behalf of clients while delivering staffing, background check, payroll and technology services.'],
    ['Requesting a DPA', `Clients can request a copy of our Data Processing Addendum by emailing ${company.email}.`],
    ['Sub-processors', 'A list of sub-processors used to deliver our services is available on request.'],
  ]],
};
Object.entries(legal).forEach(([slug, [title, lead, sections]]) => {
  page({
    route: `/${slug}/`, page: 'legal', title, description: lead, priority: '0.3', crumbs: [[title, `/${slug}/`]],
    body: `${pageHero({ kicker: 'Legal', title, lead })}
    <section class="section"><div class="wrap narrow prose">${sections.map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join('')}<p class="muted small">For the full legal text applicable to your engagement, contact <a href="mailto:${company.email}">${company.email}</a>.</p></div></section>`,
  });
});

/* ------------------------------------------------------------------ 404 */
fs.writeFileSync('404.html', shell({
  route: '/404', page: 'notfound', title: 'Page not found', description: 'This page could not be found.', noindex: true, image: '/og/home.jpg',
  body: `${pageHero({ kicker: '404', title: 'This page took <em>a different arc.</em>', lead: 'The page you’re looking for doesn’t exist — but everything else does.', actions: btn('Back home', '/', 'primary', 'house') + btn('Explore services', '/services/', 'ghost') })}`,
}));
written.push('404.html');

fs.writeFileSync('.pages.json', JSON.stringify(written, null, 2));
writeSeoFiles(pagesMeta);
console.log(`Generated ${written.length} pages`);
