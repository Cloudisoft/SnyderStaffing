// Animated "voice orb": layered glowing blobs whose amplitude follows a level() callback (0..1).
export function drawVoiceOrb(canvas, { level = () => 0.3, reduced = false } = {}) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, cx = W / 2, cy = H / 2, R = W * 0.26;
  let smooth = 0, raf, visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const blob = (t, amp, k, rot, color, width) => {
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const n = Math.sin(a * 3 + t * 1.7 + k) * 0.5 + Math.sin(a * 5 - t * 2.3 + k * 2) * 0.3 + Math.sin(a * 7 + t * 3.1) * 0.2;
      const r = R * (1 + n * amp * 0.35);
      const x = cx + Math.cos(a + rot) * r, y = cy + Math.sin(a + rot) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  };
  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const t = performance.now() / 1000;
    smooth += (Math.max(0, Math.min(1, level())) - smooth) * 0.15;
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.9);
    g.addColorStop(0, `rgba(255,140,50,${0.35 + smooth * 0.35})`); g.addColorStop(0.45, 'rgba(255,90,0,.12)'); g.addColorStop(1, 'rgba(255,90,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const core = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.05, cx, cy, R);
    core.addColorStop(0, '#ffe0c2'); core.addColorStop(0.35, '#ff8a2a'); core.addColorStop(1, '#a83200');
    ctx.beginPath(); ctx.arc(cx, cy, R * (0.78 + smooth * 0.08), 0, Math.PI * 2); ctx.fillStyle = core; ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    blob(t, 0.4 + smooth, 0, 0, 'rgba(255,170,90,.55)', 2.4);
    blob(t * 1.2, 0.3 + smooth * 1.2, 2, 1, 'rgba(255,110,30,.45)', 1.6);
    blob(t * 0.8, 0.5 + smooth * 0.8, 4, 2, 'rgba(255,220,180,.25)', 1.2);
    ctx.globalCompositeOperation = 'source-over';
  };
  if (reduced) { frame(); cancelAnimationFrame(raf); return; }
  frame();
}
