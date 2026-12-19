import '../../styles/demos.css';
import { drawVoiceOrb } from '../fx/voice-orb.js';

// Fictional sample call: Ava (AI agent) books an interview with an applicant.
const SCRIPT = [
  { who: 'ava', text: 'Hi, is this Jordan? This is Ava, an AI assistant calling from Snyder Staffing about your application for the Warehouse Lead role.' },
  { who: 'jordan', text: 'Oh, hi! Yes, this is Jordan.' },
  { who: 'ava', text: 'Great! Thanks for applying. Are you still interested in the position?' },
  { who: 'jordan', text: 'Yes, definitely.', events: [['users', 'CRM', 'Applicant status → Interested']] },
  { who: 'ava', text: 'Wonderful. Maya, the recruiter, would love to do a quick video interview. Would Thursday or Friday work better for you?', events: [['calendar-search', 'Calendar', 'Checking Maya Chen’s availability… 4 open slots Thu–Fri']] },
  { who: 'jordan', text: 'Thursday afternoon would be best.' },
  { who: 'ava', text: 'I have Thursday at 2 PM, or 3:30 PM. Which do you prefer?', events: [['calendar-check', 'Calendar', 'Thu 2:00 PM free · Thu 3:30 PM free']] },
  { who: 'jordan', text: "Let's do three thirty." },
  { who: 'ava', text: "Perfect. You're booked for Thursday at 3:30 PM with Maya. I'm sending a Google Meet invite to your email, and a text reminder, right now.", events: [['calendar-plus', 'Booking', 'Interview created — Thu 3:30 PM · 30 min'], ['video', 'Invite', 'Google Meet link sent to jordan.r@example.com'], ['message-square', 'SMS', 'Reminder scheduled 1 hour before']] },
  { who: 'jordan', text: 'Awesome, thank you!' },
  { who: 'ava', text: "You're welcome, Jordan. Good luck, and have a great day!", events: [['file-audio', 'CRM', 'Recording, transcript & summary attached to candidate']] },
];
const OUTCOME = '<b>Outcome:</b> Interview booked · Thu 3:30 PM with Maya Chen (Google Meet) · invite + SMS reminder sent.';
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
const words = (s) => s.split(/\s+/).length;
const durOf = (line) => 0.6 + words(line.text) / 2.6; // seconds, for silent playback & progress
const TOTAL = SCRIPT.reduce((a, l) => a + durOf(l), 0);
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function voiceDemo({ reduced }) {
  const root = document.querySelector('[data-voice-demo]');
  if (!root) return;
  const q = (s) => root.querySelector(s);
  const playBtn = q('[data-vd-play]'), timeEl = q('[data-vd-time]'), prog = q('[data-vd-progress]');
  const tx = q('[data-vd-transcript]'), evs = q('[data-vd-events]'), outcome = q('[data-vd-outcome]'), speakBox = q('[data-vd-voice]');
  const synth = window.speechSynthesis;
  if (!synth) { speakBox.checked = false; speakBox.disabled = true; speakBox.parentElement.title = 'Speech is not supported in this browser'; }
  timeEl.textContent = `0:00 / ${fmt(TOTAL)}`;

  let level = 0.1, speaking = null, running = false, runId = 0, elapsed = 0, clockStart = 0;
  drawVoiceOrb(q('[data-voice-orb]'), { level: () => level, reduced });
  setInterval(() => {
    const target = speaking === 'ava' ? 0.55 + Math.random() * 0.45 : speaking === 'jordan' ? 0.2 + Math.random() * 0.2 : 0.08;
    level += (target - level) * 0.5;
  }, 90);

  const pickVoices = () => {
    const vs = (synth?.getVoices() || []).filter((v) => /^en(-|_|$)/i.test(v.lang));
    const find = (re) => vs.find((v) => re.test(v.name));
    const ava = find(/Samantha|Aria|Jenny|Google US English|Zira|Female|Ava/i) || vs[0];
    const jordan = find(/Daniel|Guy|Google UK English Male|David|Alex|Male|Fred/i) || vs.find((v) => v !== ava) || vs[0];
    return { ava, jordan };
  };
  synth?.getVoices();

  const sayLine = (line, id) => new Promise((resolve) => {
    if (!speakBox.checked || !synth) { setTimeout(resolve, durOf(line) * 1000); return; }
    const u = new SpeechSynthesisUtterance(line.text);
    const v = pickVoices()[line.who];
    if (v) u.voice = v;
    u.rate = line.who === 'ava' ? 1.04 : 1; u.pitch = line.who === 'ava' ? 1.08 : 0.82;
    let done = false; const finish = () => { if (!done) { done = true; resolve(); } };
    u.onend = finish; u.onerror = finish;
    setTimeout(finish, durOf(line) * 1000 + 6000); // safety net if the engine never fires onend
    synth.speak(u);
    if (id !== runId) finish();
  });

  const addEvent = ([ic, tag, text]) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="ev-ico">${svg(ic)}</span><span><b>${tag}</b> ${text}</span><time>${fmt(elapsed)}</time>`;
    evs.append(li); requestAnimationFrame(() => li.classList.add('in'));
  };

  const tick = () => {
    if (!running) return;
    const t = Math.min(TOTAL, elapsed + (performance.now() - clockStart) / 1000);
    timeEl.textContent = `${fmt(t)} / ${fmt(TOTAL)}`; prog.style.width = `${(t / TOTAL) * 100}%`;
    requestAnimationFrame(tick);
  };

  const stop = (finished = false) => {
    running = false; runId++; speaking = null; synth?.cancel();
    root.classList.remove('live');
    playBtn.querySelector('span').textContent = finished ? 'Replay call' : 'Play call';
    if (finished) { timeEl.textContent = `${fmt(TOTAL)} / ${fmt(TOTAL)}`; prog.style.width = '100%'; }
  };

  const play = async () => {
    const id = ++runId; running = true; elapsed = 0;
    root.classList.add('live');
    tx.innerHTML = ''; evs.innerHTML = ''; outcome.innerHTML = '<b>Outcome:</b> Call in progress…'; outcome.classList.remove('done');
    playBtn.querySelector('span').textContent = 'Stop call';
    addEvent(['users', 'Dialer', 'Calling Jordan Rivera (new applicant, 4 min ago)']);
    for (const line of SCRIPT) {
      if (id !== runId) return;
      clockStart = performance.now(); requestAnimationFrame(tick);
      const p = document.createElement('p'); p.className = `line ${line.who}`;
      p.innerHTML = `<span class="who">${NAMES[line.who]}</span><span class="txt">${line.text}</span>`;
      tx.append(p); tx.scrollTo({ top: tx.scrollHeight, behavior: 'smooth' });
      speaking = line.who;
      await sayLine(line, id);
      if (id !== runId) return;
      elapsed += durOf(line);
      speaking = null;
      (line.events || []).forEach((e, i) => setTimeout(() => id === runId && addEvent(e), i * 450));
      await new Promise((r) => setTimeout(r, 250));
    }
    if (id !== runId) return;
    outcome.innerHTML = OUTCOME; outcome.classList.add('done');
    stop(true);
  };

  playBtn.addEventListener('click', () => (running ? stop() : play()));
  addEventListener('pagehide', () => synth?.cancel());
}
