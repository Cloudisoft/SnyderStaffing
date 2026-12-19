// Lightweight 2D "constellation" field behind every page. Cheap: capped particle count, paused when hidden.
export function initBackgroundField(canvas, { reduced } = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, dpr, pts = [];
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(w < 760 ? 34 : 70, Math.round((w * h) / 24000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18, r: Math.random() * 1.4 + 0.3, o: Math.random() * 0.5 + 0.2 }));
  };
  resize();
  addEventListener('resize', resize);
  let scrollV = 0, lastScroll = scrollY;
  const draw = () => {
    const sy = scrollY; scrollV += ((sy - lastScroll) - scrollV) * 0.1; lastScroll = sy;
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy - scrollV * 0.04 * p.r;
      if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10;
    }
    ctx.lineWidth = 0.6;
    const light = document.documentElement.dataset.theme === 'light';
    const dot = light ? '214,96,24' : '255,190,140'; const ln = light ? 0.16 : 0.10;
    // Batch lines into four opacity buckets (4 strokes a frame instead of hundreds) and dots into one path.
    const buckets = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j]; const dx = a.x - b.x, dy = a.y - b.y; const d2 = dx * dx + dy * dy;
        if (d2 < 15000) { const k = Math.min(3, (d2 / 3750) | 0); buckets[k].moveTo(a.x, a.y); buckets[k].lineTo(b.x, b.y); }
      }
    }
    buckets.forEach((p, k) => { ctx.strokeStyle = `rgba(255,122,26,${ln * (1 - (k + 0.5) / 4)})`; ctx.stroke(p); });
    const dots = new Path2D();
    for (const a of pts) { dots.moveTo(a.x + a.r, a.y); dots.arc(a.x, a.y, a.r, 0, Math.PI * 2); }
    ctx.fillStyle = `rgba(${dot},.55)`; ctx.fill(dots);
  };
  if (reduced) { draw(); return; }
  let raf;
  // 30 fps is plenty for slow drift and halves the cost while the page scrolls.
  let skip = false;
  const loop = () => { skip = !skip; if (!skip) draw(); raf = requestAnimationFrame(loop); };
  loop();
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else loop(); });
}
