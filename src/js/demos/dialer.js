import '../../styles/demos.css';

// Snyder Dialer demo: simulated power-dial session over a fictional recruiter call list.
const LIST = [
  ['Avery Johnson', 'Warehouse Lead · Tampa, FL', '(813) 555-0142'], ['Carlos Mendez', 'Forklift Operator · Sarasota, FL', '(941) 555-0177'],
  ['Brianna Scott', 'Shift Supervisor · Orlando, FL', '(407) 555-0118'], ['Derek Huang', 'Inventory Specialist · Tampa, FL', '(813) 555-0193'],
  ['Fatima Ali', 'Warehouse Associate · Bradenton, FL', '(941) 555-0125'], ['George Miller', 'Logistics Coordinator · Lakeland, FL', '(863) 555-0161'],
  ['Hannah Park', 'Picker / Packer · Sarasota, FL', '(941) 555-0108'], ['Isaac Brown', 'Dock Lead · St. Petersburg, FL', '(727) 555-0134'],
];
// Scripted outcomes so the session always shows a mix: answered, voicemail, no answer.
const OUTCOMES = ['answer', 'voicemail', 'answer', 'noanswer', 'answer', 'answer', 'voicemail', 'answer'];

export default function dialer() {
  const root = document.querySelector('[data-dialer-demo]');
  if (!root) return;
  const q = (s) => root.querySelector(s);
  const listEl = q('[data-dl-list]'), status = q('[data-dl-status]'), timer = q('[data-dl-timer]'), notes = q('[data-dl-notes]');
  const startBtn = q('[data-dl-start]'), hangBtn = q('[data-dl-hang]'), dispoBtns = [...root.querySelectorAll('[data-dispo]')];
  const st = { i: -1, running: false, state: 'idle', t0: 0, talk: 0, dials: 0, connects: 0, interested: 0, results: {} };
  let audio = null, timerRaf = 0, pending = 0;

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const tone = (on) => {
    try {
      if (on) {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        const o = audio.createOscillator(), o2 = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = 440; o2.frequency.value = 480; g.gain.value = 0;
        o.connect(g); o2.connect(g); g.connect(audio.destination); o.start(); o2.start();
        const now = audio.currentTime;
        for (let k = 0; k < 3; k++) { g.gain.setValueAtTime(0.04, now + k * 1.2); g.gain.setValueAtTime(0, now + k * 1.2 + 0.6); }
        o.stop(now + 3.6); o2.stop(now + 3.6);
      }
    } catch { /* audio not available */ }
  };

  function renderList() {
    listEl.innerHTML = LIST.map(([n, role, num], i) => {
      const r = st.results[i];
      return `<li class="${i === st.i && st.state !== 'idle' ? 'active' : ''}${r ? ' done' : ''}"><span class="avatar xs">${n.split(' ').map((w) => w[0]).join('')}</span><span class="dl-li"><b>${n}</b><small>${role}</small></span><span class="dl-res">${r ? `<em class="r-${r.replace(/\s/g, '').toLowerCase()}">${r}</em>` : `<button type="button" class="icon-btn sm" data-click="${i}" aria-label="Call ${n}"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg></button>`}</span></li>`;
    }).join('');
    q('[data-dl-progress]').textContent = `${Object.keys(st.results).length} / ${LIST.length} called`;
  }
  function renderStats() {
    q('[data-dl-kpis]').innerHTML = [['Dials', st.dials], ['Connects', st.connects], ['Talk time', fmt(st.talk)], ['Interested', st.interested]].map(([l, v]) => `<div class="kpi"><small>${l}</small><b>${v}</b></div>`).join('');
  }
  function setContact(i) {
    const [n, role, num] = LIST[i];
    q('[data-dl-avatar]').textContent = n.split(' ').map((w) => w[0]).join('');
    q('[data-dl-name]').textContent = n; q('[data-dl-meta]').textContent = role; q('[data-dl-num]').textContent = `${num} · local caller ID (941)`;
  }
  const setState = (s, label) => { st.state = s; root.dataset.state = s; status.textContent = label; };
  const runTimer = () => { cancelAnimationFrame(timerRaf); const loop = () => { timer.textContent = fmt((performance.now() - st.t0) / 1000); timerRaf = requestAnimationFrame(loop); }; loop(); };
  const addHistory = (i, result, secs) => {
    const h = q('[data-dl-history]'); if (h.querySelector('.muted')) h.innerHTML = '';
    const li = document.createElement('li'); li.innerHTML = `<b>${LIST[i][0]}</b><span class="r-${result.replace(/\s/g, '').toLowerCase()}">${result}</span><small>${fmt(secs)}${notes.value ? ` · “${notes.value.slice(0, 60).replace(/[<>&]/g, '')}”` : ''}</small>`;
    h.prepend(li);
  };

  function dial(i) {
    clearTimeout(pending);
    st.i = i; st.dials++; setContact(i); renderList(); renderStats();
    setState('dialing', 'Dialing…'); timer.textContent = '00:00'; notes.value = '';
    hangBtn.disabled = false; dispoBtns.forEach((b) => { b.disabled = true; });
    tone(true);
    pending = setTimeout(() => {
      const o = OUTCOMES[i];
      if (o === 'answer') { st.connects++; st.t0 = performance.now(); setState('connected', 'Connected'); runTimer(); renderStats(); }
      else finish(o === 'voicemail' ? 'Voicemail' : 'No answer', true);
    }, 2600 + Math.random() * 900);
  }

  function hangUp() {
    clearTimeout(pending); cancelAnimationFrame(timerRaf);
    if (st.state === 'connected') {
      st.talk += (performance.now() - st.t0) / 1000;
      setState('wrap', 'Wrap-up — choose a disposition'); hangBtn.disabled = true; dispoBtns.forEach((b) => { b.disabled = false; }); renderStats();
    } else if (st.state === 'dialing') finish('No answer', true);
  }

  function finish(result, auto = false) {
    cancelAnimationFrame(timerRaf);
    const secs = st.state === 'wrap' ? Math.round((performance.now() - st.t0) / 1000) : 0;
    st.results[st.i] = result; if (result === 'Interested') st.interested++;
    addHistory(st.i, result, secs);
    dispoBtns.forEach((b) => { b.disabled = true; }); hangBtn.disabled = true;
    renderList(); renderStats();
    const next = LIST.findIndex((_, k) => !st.results[k]);
    if (st.running && next !== -1) { setState('next', auto ? `${result} — dialing next…` : 'Saved — dialing next…'); pending = setTimeout(() => dial(next), 1500); }
    else { st.running = false; setState('idle', next === -1 ? 'Session complete 🎉' : 'Ready'); startBtn.disabled = next === -1; startBtn.querySelector('span').textContent = 'Resume power dial'; }
  }

  startBtn.addEventListener('click', () => {
    if (st.running) { st.running = false; clearTimeout(pending); if (st.state === 'dialing' || st.state === 'next') { setState('idle', 'Paused'); hangBtn.disabled = true; } startBtn.querySelector('span').textContent = 'Resume power dial'; return; }
    const next = LIST.findIndex((_, k) => !st.results[k]); if (next === -1) return;
    st.running = true; startBtn.querySelector('span').textContent = 'Pause session';
    if (st.state === 'idle' || st.state === 'next') dial(next);
  });
  hangBtn.addEventListener('click', hangUp);
  dispoBtns.forEach((b) => b.addEventListener('click', () => finish(b.dataset.dispo)));
  listEl.addEventListener('click', (e) => { const b = e.target.closest('[data-click]'); if (b && (st.state === 'idle' || st.state === 'next')) { clearTimeout(pending); dial(+b.dataset.click); } });

  setState('idle', 'Ready'); renderList(); renderStats();
}
