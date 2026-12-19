// Process progress line (home/services strip) and vertical timeline (process page).
export function initProcessLine({ ScrollTrigger }) {
  const track = document.querySelector('[data-process]');
  if (track) {
    const line = track.querySelector('.process-line'); const items = [...track.querySelectorAll('.step')];
    ScrollTrigger.create({
      trigger: track, start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: (st) => { line.style.setProperty('--p', `${st.progress * 100}%`); items.forEach((it, i) => it.classList.toggle('lit', st.progress >= i / (items.length - 1) - 0.02)); },
    });
  }
  const tl = document.querySelector('[data-timeline]');
  if (tl) {
    const fill = tl.querySelector('[data-tl-fill]'); const items = [...tl.querySelectorAll('.tl-item')];
    ScrollTrigger.create({
      trigger: tl, start: 'top 60%', end: 'bottom 60%', scrub: true,
      onUpdate: (st) => { fill.parentElement.style.setProperty('--p', `${st.progress * 100}%`); fill.style.height = `${st.progress * 100}%`; items.forEach((it, i) => it.classList.toggle('lit', st.progress >= (i + 0.3) / items.length)); },
    });
  }
}

export default function processPage({ ScrollTrigger }) { initProcessLine({ ScrollTrigger }); }
