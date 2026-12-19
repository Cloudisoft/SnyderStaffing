import '../../styles/demos.css';

// SnyderCRM demo: drag-and-drop pipeline, contacts table and live reports. All data is fictional and stays in localStorage.
const STAGES = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won'];
const OWNERS = ['Maya Chen', 'Leo Park', 'Ana Ruiz', 'Sam Okafor'];
const SEED = [
  ['Northwind Logistics', 'Priya Shah', 'Staffing · 12 drivers', 48000, 0], ['Helios Health', 'Marcus Lee', 'AI voice agent', 36000, 1],
  ['Vertex AI', 'Elena Novak', 'MVP build', 72000, 2], ['Meridian Bank', 'Tom Becker', 'Background checks', 21000, 3],
  ['Lumen Retail', 'Grace Kim', 'Payroll · 3 countries', 54000, 4], ['Halcyon Media', 'Omar Haddad', 'CRM + dashboards', 29000, 1],
  ['Orbit Labs', 'Sofia Rossi', 'SaaS platform', 95000, 2], ['Fabric.io', 'Jin Wu', 'Co-recruitment', 33000, 0],
  ['Ferrous Steel', 'Dana White', 'Staffing · 30 techs', 88000, 3], ['Kepler Freight', 'Ravi Patel', 'Dialer seats', 12000, 4],
  ['Stratum Energy', 'Lucy Grant', 'Interview support', 9000, 0], ['Acme Corp', 'Noah Fisher', 'Websites + CRM', 26000, 1],
  ['Atlas Insurance', 'Mia Torres', 'Auto Appointment', 41000, 4], ['Beacon Schools', 'Ian Brooks', 'Resume program', 7000, 2],
];
const POOL = [['Summit Foods', 'Ella Moore', 'Staffing · 8 roles'], ['Nimbus Cloud', 'Chris Diaz', 'AI agents'], ['Pioneer Auto', 'Hana Ito', 'Dialer + CRM'], ['Crest Hotels', 'Ben Cole', 'Payroll'], ['Quanta Bio', 'Zoe Adams', 'MVP build']];
const KEY = 'snyder-crm-demo-v1';
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const kfmt = (n) => (n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : `$${Math.round(n / 1000)}k`);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2);

const fresh = () => SEED.map(([co, contact, need, value, stage], i) => ({ id: i + 1, co, contact, need, value, stage, owner: OWNERS[i % 4], age: (i * 3) % 17 + 1 }));
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch { return fresh(); } };

export default function crm() {
  const root = document.querySelector('[data-crm-demo]');
  if (!root) return;
  const q = (s) => root.querySelector(s);
  let deals = load(); let filter = ''; let poolI = 0;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(deals)); } catch { /* storage may be unavailable */ } };
  const visible = () => deals.filter((d) => !filter || `${d.co} ${d.contact} ${d.need} ${d.owner}`.toLowerCase().includes(filter));

  function kpis() {
    const open = deals.filter((d) => d.stage < 4); const won = deals.filter((d) => d.stage === 4);
    const pipe = open.reduce((a, d) => a + d.value, 0); const wonV = won.reduce((a, d) => a + d.value, 0);
    const rate = Math.round((won.length / Math.max(1, deals.length)) * 100);
    q('[data-crm-kpis]').innerHTML = [['Open pipeline', kfmt(pipe), `${open.length} deals`], ['Won this quarter', kfmt(wonV), `${won.length} deals`], ['Win rate', `${rate}%`, 'all deals'], ['Avg. deal size', kfmt(deals.reduce((a, d) => a + d.value, 0) / deals.length), 'across pipeline']]
      .map(([l, v, s]) => `<div class="kpi"><small>${l}</small><b>${v}</b><span>${s}</span></div>`).join('');
  }

  function board() {
    const list = visible();
    q('[data-crm-board]').innerHTML = STAGES.map((s, si) => {
      const ds = list.filter((d) => d.stage === si); const total = ds.reduce((a, d) => a + d.value, 0);
      return `<section class="col" data-stage="${si}"><header><b>${s}</b><span>${ds.length} · ${kfmt(total)}</span></header><div class="col-body">
        ${ds.map((d) => `<article class="deal${si === 4 ? ' won' : ''}" draggable="true" data-id="${d.id}">
          <div class="deal-top"><b>${esc(d.co)}</b><span>${money.format(d.value)}</span></div>
          <p>${esc(d.need)}</p>
          <div class="deal-foot"><span class="avatar xs" title="${esc(d.owner)}">${initials(d.owner)}</span><small>${esc(d.contact)} · ${d.age}d</small>
          ${si < 4 ? `<button type="button" class="adv" data-adv="${d.id}" aria-label="Move ${esc(d.co)} to ${STAGES[si + 1]}">→</button>` : ''}</div></article>`).join('')}
      </div></section>`;
    }).join('');
  }

  function rows() {
    q('[data-crm-rows]').innerHTML = visible().map((d) => `<tr><td><span class="avatar xs">${initials(d.contact)}</span>${esc(d.contact)}</td><td>${esc(d.co)}</td><td><span class="pill s${d.stage}">${STAGES[d.stage]}</span></td><td>${money.format(d.value)}</td><td>${esc(d.owner)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No matches.</td></tr>';
  }

  function reports() {
    const won = deals.filter((d) => d.stage === 4).reduce((a, d) => a + d.value, 0);
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const vals = [62, 78, 71, 96, 118, Math.round(won / 1000)];
    const max = Math.max(...vals) * 1.15; const W = 600, H = 240, pb = 28, bw = 54, gap = (W - 40 - bw * 6) / 5;
    q('[data-crm-chart]').innerHTML = `<defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb35c"/><stop offset="1" stop-color="#ff5500"/></linearGradient></defs>
      ${[0.25, 0.5, 0.75, 1].map((f) => `<line x1="20" x2="${W - 20}" y1="${(H - pb) * (1 - f) + 4}" y2="${(H - pb) * (1 - f) + 4}" stroke="rgba(255,255,255,.07)"/>`).join('')}
      ${vals.map((v, i) => { const h = ((H - pb - 10) * v) / max; const x = 20 + i * (bw + gap); return `<g><rect x="${x}" y="${H - pb - h}" width="${bw}" height="${h}" rx="8" fill="${i === 5 ? 'url(#cg)' : 'rgba(255,255,255,.14)'}"><title>${months[i]}: $${v}k</title></rect><text x="${x + bw / 2}" y="${H - pb - h - 8}" text-anchor="middle" fill="#cfd4df" font-size="12">$${v}k</text><text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" fill="#6b7385" font-size="12">${months[i]}</text></g>`; }).join('')}`;
    const byStage = STAGES.map((s, i) => deals.filter((d) => d.stage === i).reduce((a, d) => a + d.value, 0));
    const fm = Math.max(...byStage);
    q('[data-crm-funnel]').innerHTML = STAGES.map((s, i) => `<div class="f-row"><span>${s}</span><i style="--w:${(byStage[i] / fm) * 100}%"></i><b>${kfmt(byStage[i])}</b></div>`).join('');
  }

  const all = () => { kpis(); board(); rows(); reports(); };
  const move = (id, stage) => {
    const d = deals.find((x) => x.id === id); if (!d || d.stage === stage) return;
    d.stage = stage; d.age = 0; save(); all();
    const el = q(`[data-id="${id}"]`); el?.classList.add('flash');
  };

  // Drag & drop (mouse) + arrow buttons (touch/keyboard)
  const boardEl = q('[data-crm-board]');
  boardEl.addEventListener('dragstart', (e) => { const c = e.target.closest('.deal'); if (!c) return; e.dataTransfer.setData('text/plain', c.dataset.id); e.dataTransfer.effectAllowed = 'move'; c.classList.add('dragging'); });
  boardEl.addEventListener('dragend', (e) => e.target.closest('.deal')?.classList.remove('dragging'));
  boardEl.addEventListener('dragover', (e) => { const col = e.target.closest('.col'); if (!col) return; e.preventDefault(); boardEl.querySelectorAll('.col').forEach((c) => c.classList.toggle('over', c === col)); });
  boardEl.addEventListener('dragleave', (e) => { if (!boardEl.contains(e.relatedTarget)) boardEl.querySelectorAll('.col').forEach((c) => c.classList.remove('over')); });
  boardEl.addEventListener('drop', (e) => { const col = e.target.closest('.col'); if (!col) return; e.preventDefault(); move(+e.dataTransfer.getData('text/plain'), +col.dataset.stage); });
  boardEl.addEventListener('click', (e) => { const b = e.target.closest('[data-adv]'); if (!b) return; const d = deals.find((x) => x.id === +b.dataset.adv); move(d.id, d.stage + 1); });

  root.querySelectorAll('[data-crm-view]').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('[data-crm-view]').forEach((x) => x.classList.toggle('active', x === b));
    root.querySelectorAll('[data-crm-pane]').forEach((p) => { p.hidden = p.dataset.crmPane !== b.dataset.crmView; });
  }));
  q('[data-crm-search]').addEventListener('input', (e) => { filter = e.target.value.trim().toLowerCase(); board(); rows(); });
  q('[data-crm-add]').addEventListener('click', () => {
    const [co, contact, need] = POOL[poolI++ % POOL.length];
    const id = Math.max(0, ...deals.map((d) => d.id)) + 1;
    deals.push({ id, co, contact, need, value: 5000 + Math.round(Math.random() * 60) * 1000, stage: 0, owner: OWNERS[id % 4], age: 0 });
    save(); all(); q(`[data-id="${id}"]`)?.classList.add('flash');
  });
  q('[data-crm-reset]').addEventListener('click', () => { deals = fresh(); save(); all(); });
  all();
}
