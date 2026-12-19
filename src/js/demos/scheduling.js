import '../../styles/demos.css';

// Booking flow demo: month calendar → time slots → details → confirmation with a real .ics file.
const pad = (n) => String(n).padStart(2, '0');
const seeded = (n) => { const x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); };

export default function scheduling() {
  const root = document.querySelector('[data-sched-demo]');
  if (!root) return;
  const q = (s) => root.querySelector(s);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  q('[data-sd-tz]').textContent = tz.replace(/_/g, ' ');

  const today = new Date(); today.setHours(0, 0, 0, 0);
  let view = new Date(today.getFullYear(), today.getMonth(), 1);
  let selDay = null, selTime = null;
  const dFmt = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const tFmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

  const slotsFor = (d) => {
    const key = d.getFullYear() * 1000 + d.getMonth() * 40 + d.getDate();
    const out = [];
    for (let m = 9 * 60; m <= 16 * 60 + 30; m += 30) if (seeded(key + m) > 0.42) out.push(m);
    return out;
  };
  const available = (d) => d > today && d.getDay() !== 0 && d.getDay() !== 6 && (d - today) / 864e5 <= 45 && slotsFor(d).length > 0;

  function renderCal() {
    q('[data-sd-month]').textContent = view.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const days = q('[data-sd-days]'); days.innerHTML = '';
    const first = view.getDay(); const n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    for (let i = 0; i < first; i++) days.append(document.createElement('span'));
    for (let d = 1; d <= n; d++) {
      const date = new Date(view.getFullYear(), view.getMonth(), d);
      const b = document.createElement('button'); b.type = 'button'; b.textContent = d;
      b.className = 'sd-day'; b.disabled = !available(date);
      if (+date === +today) b.classList.add('today');
      if (selDay && +date === +selDay) b.classList.add('sel');
      b.setAttribute('aria-label', dFmt.format(date) + (b.disabled ? ' — unavailable' : ''));
      b.addEventListener('click', () => { selDay = date; renderCal(); renderSlots(); });
      days.append(b);
    }
    q('[data-sd-prev]').disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
  }

  function renderSlots() {
    const list = q('[data-sd-slots]'); list.innerHTML = '';
    if (!selDay) return;
    q('[data-sd-date]').textContent = dFmt.format(selDay);
    slotsFor(selDay).forEach((m, i) => {
      const t = new Date(selDay); t.setHours(0, m);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sd-slot'; b.textContent = tFmt.format(t);
      b.style.animationDelay = `${i * 0.03}s`;
      b.addEventListener('click', () => { selTime = t; openForm(); });
      list.append(b);
    });
  }

  function openForm() {
    root.classList.add('step-form');
    q('[data-sd-form]').hidden = false;
    q('[data-sd-summary]').textContent = `${dFmt.format(selTime)} · ${tFmt.format(selTime)}`;
    q('[data-sd-name]').focus();
  }
  q('[data-sd-back]').addEventListener('click', () => { root.classList.remove('step-form'); q('[data-sd-form]').hidden = true; });

  q('[data-sd-book]').addEventListener('click', () => {
    const name = q('[data-sd-name]').value.trim() || 'Demo Guest';
    const email = q('[data-sd-email]').value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { q('[data-sd-email]').classList.add('invalid'); q('[data-sd-email]').focus(); return; }
    const platform = q('[data-sd-platform]').value;
    const code = Math.random().toString(36).slice(2, 12);
    const link = platform === 'Zoom' ? `https://zoom.us/j/${String(Math.floor(1e9 + Math.random() * 9e9))}` : `https://meet.google.com/${code.slice(0, 3)}-${code.slice(3, 7)}-${code.slice(7, 10)}`;
    const end = new Date(selTime.getTime() + 30 * 60000);
    const utc = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Snyder Staffing//Scheduling Demo//EN', 'BEGIN:VEVENT', `UID:${code}@snyderstaffing.com`, `DTSTAMP:${utc(new Date())}`, `DTSTART:${utc(selTime)}`, `DTEND:${utc(end)}`,
      'SUMMARY:Intro call with a Snyder recruiter (demo)', `DESCRIPTION:Demo booking for ${name}. Meeting link (demo): ${link}`, `LOCATION:${platform}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    root.classList.remove('step-form'); root.classList.add('step-done');
    q('[data-sd-form]').hidden = true;
    const done = q('[data-sd-done]'); done.hidden = false;
    done.innerHTML = `<div class="sd-check"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-15"/></svg></div>
      <h3>You’re booked, ${name.split(' ')[0].replace(/[<>&"]/g, '')}!</h3>
      <p class="muted">${dFmt.format(selTime)} · ${tFmt.format(selTime)} – ${tFmt.format(end)} (${tz.replace(/_/g, ' ')})</p>
      <div class="sd-invite"><span class="sd-pl">${platform}</span><code>${link}</code></div>
      <ul class="sd-steps"><li>Confirmation email${email ? ` → ${email.replace(/[<>&"]/g, '')}` : ''}</li><li>SMS reminder 1 hour before</li><li>Booking synced to SnyderCRM</li></ul>
      <div class="btn-row"><a class="btn btn-primary" href="${url}" download="snyder-demo-booking.ics"><span>Add to calendar (.ics)</span></a><button type="button" class="btn btn-ghost" data-sd-again><span>Book another</span></button></div>
      <p class="muted small">Demo only — the meeting link is illustrative and no email is sent.</p>`;
    done.querySelector('[data-sd-again]').addEventListener('click', () => { done.hidden = true; root.classList.remove('step-done'); selTime = null; renderSlots(); });
  });

  q('[data-sd-prev]').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCal(); });
  q('[data-sd-next]').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCal(); });

  // Pre-select the first available day so the slots column is never empty.
  for (let i = 1; i < 30; i++) { const d = new Date(today); d.setDate(d.getDate() + i); if (available(d)) { selDay = d; view = new Date(d.getFullYear(), d.getMonth(), 1); break; } }
  renderCal(); renderSlots();
}
