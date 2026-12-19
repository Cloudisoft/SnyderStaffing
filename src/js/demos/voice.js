import '../../styles/demos.css';
import { drawVoiceOrb } from '../fx/voice-orb.js';

// Sample call (synthesized voices, fictional people): Ava books an interview with an applicant.
// Line timings match /audio/snyder-interview-call.mp3.
const SCRIPT = [
  { who: 'ava', at: [0.4, 5.84], text: 'Hi, is this Jordan? This is Ava calling from Snyder Staffing about the warehouse supervisor role you applied for.', events: [['users', 'Call connected', 'Outbound · campaign “October applicants”']] },
  { who: 'jordan', at: [6.39, 10.31], text: 'Oh hi, yes, this is Jordan. Thanks for calling back so quickly.' },
  { who: 'ava', at: [10.86, 17.1], text: 'Of course! The hiring manager would love a quick twenty-minute video interview. Do mornings or afternoons work better for you this week?' },
  { who: 'jordan', at: [17.65, 20.53], text: 'Mornings are best. Maybe Tuesday?' },
  { who: 'ava', at: [21.08, 26.52], text: 'Tuesday works. I have 9:30 or 10:30 in the morning, Eastern time. Which do you prefer?', events: [['calendar-search', 'Checked availability', 'Recruiter calendar · 2 open slots on Tue']] },
  { who: 'jordan', at: [27.07, 28.75], text: 'Let’s do 10:30.' },
  { who: 'ava', at: [29.3, 36.18], text: 'Perfect. I’ve booked Tuesday at 10:30 AM Eastern with Maria Lopez. Should I send the invite to jordan.b@example.com?', events: [['calendar-plus', 'Appointment booked', 'Tue 10:30 AM ET · 20 min · Maria Lopez']] },
  { who: 'jordan', at: [36.73, 38.33], text: 'Yes, that’s the one.' },
  { who: 'ava', at: [38.88, 44.48], text: 'Done. You’ll get an email with a Google Meet link now, and a reminder text the morning of. Anything else I can help with?', events: [['video', 'Invite emailed', 'Branded email + Google Meet link'], ['message-square', 'SMS scheduled', 'Reminder text the morning of']] },
  { who: 'jordan', at: [45.03, 47.35], text: 'No, that’s great. Thank you!' },
  { who: 'ava', at: [47.9, 50.46], text: 'You’re welcome, Jordan. Good luck on Tuesday. Goodbye!', events: [['file-audio', 'Call ended automatically', 'Recording, transcript & summary saved to the candidate']] },
];
const OUTCOME = '<b>Outcome:</b> Interview booked · Tue 10:30 AM ET with Maria Lopez · Google Meet invite + SMS reminder sent.';
const NAMES = { ava: 'Ava · AI agent', jordan: 'Jordan · applicant' };
const ICONS = {
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  'calendar-search': '<path d="M16 2v4M8 2v4M3 10h18M21 11V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"/><circle cx="17" cy="17" r="3"/><path d="m21 21-1.5-1.5"/>',
  'calendar-check': '<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18M9 16l2 2 4-4"/>',
  'calendar-plus': '<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18M12 14v6M9 17h6"/>',
  video: '<path d="m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 11"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  'message-square': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  'file-audio': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M10 17v-4M14 18v-6M18 16v-2M6 16v-1"/>',
};
const svg = (k) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function voiceDemo({ reduced }) {
  const root = document.querySelector('[data-voice-demo]');
  if (!root) return;
  const q = (s) => root.querySelector(s);
  const playBtn = q('[data-vd-play]'), timeEl = q('[data-vd-time]'), prog = q('[data-vd-progress]'), bar = q('.vd-progress');
  const tx = q('[data-vd-transcript]'), evs = q('[data-vd-events]'), outcome = q('[data-vd-outcome]');
  const audio = new Audio(root.dataset.audio); audio.preload = 'metadata';
  let total = 51, analyser = null, data = null, shown = 0, level = 0.08, raf = 0;
  audio.addEventListener('loadedmetadata', () => { total = audio.duration || total; paintTime(); });

  // Orb follows the real audio signal when Web Audio is available, otherwise the line timings.
  const speaker = (t) => SCRIPT.find((l) => t >= l.at[0] && t <= l.at[1])?.who;
  drawVoiceOrb(q('[data-voice-orb]'), { level: () => level, reduced });
  const ensureAnalyser = () => {
    if (analyser) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaElementSource(audio); analyser = ctx.createAnalyser(); analyser.fftSize = 512;
      src.connect(analyser); analyser.connect(ctx.destination); data = new Uint8Array(analyser.frequencyBinCount);
      if (ctx.state === 'suspended') ctx.resume();
    } catch { analyser = null; }
  };

  function paintTime() {
    const t = audio.currentTime;
    timeEl.textContent = `${fmt(t)} / ${fmt(total)}`; prog.style.width = `${(t / total) * 100}%`;
  }
  function addEvent([ic, tag, text], at) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="ev-ico">${svg(ic)}</span><span><b>${tag}</b> ${text}</span><time>${fmt(at)}</time>`;
    evs.append(li); requestAnimationFrame(() => li.classList.add('in'));
  }
  function reset() {
    tx.innerHTML = ''; evs.innerHTML = ''; shown = 0;
    outcome.innerHTML = '<b>Outcome:</b> Call in progress…'; outcome.classList.remove('done');
  }
  // Rebuild the transcript up to time t (handles seeking backwards).
  function sync(t) {
    const due = SCRIPT.filter((l) => l.at[0] <= t).length;
    if (due < shown) reset();
    while (shown < due) {
      const line = SCRIPT[shown++];
      const p = document.createElement('p'); p.className = `line ${line.who}`;
      p.innerHTML = `<span class="who">${NAMES[line.who]}</span><span class="txt">${line.text}</span>`;
      tx.append(p); tx.scrollTo({ top: tx.scrollHeight, behavior: 'smooth' });
      (line.events || []).forEach((e, i) => setTimeout(() => addEvent(e, line.at[0]), 300 + i * 450));
    }
    tx.querySelectorAll('.line').forEach((el, i) => el.classList.toggle('speaking', SCRIPT[i].at[0] <= t && t <= SCRIPT[i].at[1]));
  }
  function loop() {
    const t = audio.currentTime;
    paintTime(); sync(t);
    if (analyser) { analyser.getByteTimeDomainData(data); let sum = 0; for (const v of data) sum += ((v - 128) / 128) ** 2; level = Math.min(1, Math.sqrt(sum / data.length) * 5); }
    else { const w = speaker(t); level = w === 'ava' ? 0.55 + Math.random() * 0.4 : w ? 0.3 : 0.08; }
    if (!audio.paused) raf = requestAnimationFrame(loop);
  }

  playBtn.addEventListener('click', () => {
    if (audio.paused) {
      ensureAnalyser();
      if (audio.ended || audio.currentTime >= total - 0.05) { audio.currentTime = 0; reset(); }
      if (!shown) reset();
      audio.play().catch(() => { outcome.innerHTML = '<b>Audio blocked.</b> Tap play again to listen.'; });
    } else audio.pause();
  });
  audio.addEventListener('play', () => { root.classList.add('live'); playBtn.querySelector('span').textContent = 'Pause call'; cancelAnimationFrame(raf); loop(); });
  audio.addEventListener('pause', () => { playBtn.querySelector('span').textContent = audio.ended ? 'Replay call' : 'Resume call'; level = 0.08; });
  audio.addEventListener('ended', () => { root.classList.remove('live'); sync(total); outcome.innerHTML = OUTCOME; outcome.classList.add('done'); level = 0.08; paintTime(); });
  bar.addEventListener('click', (e) => { const r = bar.getBoundingClientRect(); audio.currentTime = ((e.clientX - r.left) / r.width) * total; sync(audio.currentTime); paintTime(); });
}
