// Careers job board: loads live roles from /api/jobs (server.mjs proxies micro1's public portal),
// with search, a field filter, "load more" paging and the query kept in the URL so results can be shared.
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => `$${Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
const range = (r, unit) => {
  if (!r) return '';
  const lo = r.min ?? r.max, hi = r.max ?? r.min;
  if (lo == null) return '';
  return (lo === hi ? money(lo) : `${money(lo)}–${money(hi)}`) + unit;
};
const pay = (j) => range(j.hourly, '/hr') || range(j.yearly, '/yr') || range(j.monthly, '/mo');
const ago = (d) => {
  const t = Date.parse(String(d).replace(' ', 'T') + 'Z');
  if (Number.isNaN(t)) return '';
  const days = Math.floor((Date.now() - t) / 864e5);
  return days <= 0 ? 'Posted today' : days === 1 ? 'Posted yesterday' : days < 30 ? `Posted ${days} days ago` : `Posted ${new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
};
const ICON = {
  arrow: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>',
  pin: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
};

function card(j, domains) {
  const field = domains.get(j.domain) || '';
  const p = pay(j);
  return `<a class="job-card" href="${esc(j.apply)}" target="_blank" rel="noopener">
    <div class="job-top"><span class="job-field">${esc(field || 'Open role')}</span>${p ? `<span class="job-pay">${esc(p)}</span>` : ''}</div>
    <h3>${esc(j.title)}</h3>
    <p class="job-meta">${ICON.pin}<span>${esc(j.location === 'remote' ? 'Remote' : j.location || 'Remote')}</span><span class="dot">·</span><span>${esc(ago(j.posted))}</span></p>
    ${j.skills.length ? `<ul class="job-skills">${j.skills.slice(0, 4).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
    <span class="job-apply">Apply now ${ICON.arrow}</span>
  </a>`;
}

export default function careers() {
  const form = document.querySelector('[data-jobs-form]');
  const grid = document.querySelector('[data-jobs-grid]');
  const status = document.querySelector('[data-jobs-status]');
  const more = document.querySelector('[data-jobs-more]');
  if (!form || !grid) return;
  const domains = new Map([...form.domain.options].filter((o) => o.value).map((o) => [o.value, o.textContent]));

  const params = new URLSearchParams(location.search);
  form.q.value = params.get('q') || '';
  if (domains.has(params.get('field'))) form.domain.value = params.get('field');

  let page = 1, total = 0, shown = 0, ctrl = null, timer = 0;

  async function load(reset) {
    ctrl?.abort(); ctrl = new AbortController();
    if (reset) { page = 1; shown = 0; }
    grid.setAttribute('aria-busy', 'true');
    more.hidden = true;
    if (reset) status.textContent = 'Loading open roles…';
    const qs = new URLSearchParams({ page, q: form.q.value.trim(), domain: form.domain.value });
    try {
      const r = await fetch(`/api/jobs?${qs}`, { signal: ctrl.signal });
      if (!r.ok) throw new Error(String(r.status));
      const d = await r.json();
      total = d.total;
      const html = d.jobs.map((j) => card(j, domains)).join('');
      if (reset) grid.innerHTML = html; else grid.insertAdjacentHTML('beforeend', html);
      shown += d.jobs.length;
      const what = [form.q.value.trim() && `“${form.q.value.trim()}”`, form.domain.value && domains.get(form.domain.value)].filter(Boolean).join(' in ');
      status.textContent = total
        ? `${total.toLocaleString('en-US')} open role${total === 1 ? '' : 's'}${what ? ` for ${what}` : ''} — showing ${shown}.`
        : `No open roles${what ? ` for ${what}` : ''} right now. Try another search, or send us your résumé.`;
      more.hidden = shown >= total || !d.jobs.length;
    } catch (e) {
      if (e.name === 'AbortError') return;
      if (reset) grid.innerHTML = '';
      status.innerHTML = 'The live board is taking a break. <a href="https://www.micro1.ai/experts/opportunities" target="_blank" rel="noopener">Browse all roles on micro1</a> or email your résumé to <a href="mailto:info@snyderstaffing.com">info@snyderstaffing.com</a>.';
    } finally {
      grid.setAttribute('aria-busy', 'false');
    }
  }

  const sync = () => {
    const u = new URL(location.href);
    form.q.value.trim() ? u.searchParams.set('q', form.q.value.trim()) : u.searchParams.delete('q');
    form.domain.value ? u.searchParams.set('field', form.domain.value) : u.searchParams.delete('field');
    history.replaceState(null, '', u);
  };
  form.q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { sync(); load(true); }, 350); });
  form.domain.addEventListener('change', () => { sync(); load(true); });
  more.addEventListener('click', () => { page += 1; load(false); });

  // Start fetching only when the board is near the viewport (or straight away when deep-linked to it).
  const start = () => load(true);
  if (location.hash === '#jobs' || params.has('q') || params.has('field')) start();
  else new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: '600px' }).observe(grid);
}
