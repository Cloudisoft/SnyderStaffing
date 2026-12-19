// Generates the HD Snyder Staffing logo set as pure-vector SVG (text converted to outlines).
import opentype from 'opentype.js';
import fs from 'node:fs';
import path from 'node:path';

const FONT = process.argv[2];
const OUT = process.argv[3] || 'public/brand';
const buf = fs.readFileSync(FONT);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
fs.mkdirSync(OUT, { recursive: true });

const f = (n) => +n.toFixed(2);

// ---------- Gear mark (viewBox 0 0 200 200, centre 100,100) ----------
function gearPath(cx, cy, teeth, rOuter, rRoot, rHole) {
  const pts = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step - Math.PI / 2;
    const seq = [
      [rRoot, a - step * 0.5],
      [rRoot, a - step * 0.26],
      [rOuter, a - step * 0.17],
      [rOuter, a + step * 0.17],
      [rRoot, a + step * 0.26],
    ];
    for (const [r, t] of seq) pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
  }
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}` + pts.slice(1).map((p) => `L${f(p[0])} ${f(p[1])}`).join('') + 'Z';
  // hole (counter-clockwise for evenodd)
  d += `M${cx + rHole} ${cy}A${rHole} ${rHole} 0 1 0 ${cx - rHole} ${cy}A${rHole} ${rHole} 0 1 0 ${cx + rHole} ${cy}Z`;
  return d;
}

const GEAR = gearPath(100, 100, 12, 96, 80, 56);

function markDefs(id) {
  return `
  <linearGradient id="${id}-g" x1="30" y1="10" x2="170" y2="190" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#FFB35C"/><stop offset=".38" stop-color="#FF7A1A"/><stop offset=".72" stop-color="#FF5500"/><stop offset="1" stop-color="#C73A00"/>
  </linearGradient>
  <linearGradient id="${id}-hl" x1="100" y1="4" x2="100" y2="120" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="${id}-in" cx="100" cy="84" r="64" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#2A2F3A"/><stop offset="1" stop-color="#0B0D12"/>
  </radialGradient>
  <linearGradient id="${id}-p" x1="100" y1="58" x2="100" y2="156" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D9DEE8"/>
  </linearGradient>
  <clipPath id="${id}-c"><circle cx="100" cy="100" r="53"/></clipPath>`;
}

function markBody(id) {
  return `
  <circle cx="100" cy="100" r="57" fill="url(#${id}-in)"/>
  <g clip-path="url(#${id}-c)">
    <circle cx="100" cy="80" r="17" fill="url(#${id}-p)"/>
    <path d="M58 160 C58 124 74 106 100 106 C126 106 142 124 142 160 Z" fill="url(#${id}-p)"/>
    <path d="M89 106 L100 121 L111 106 Z" fill="#0B0D12" opacity=".9"/>
    <path d="M100 113 L94.5 120 L98 146 L100 150 L102 146 L105.5 120 Z" fill="url(#${id}-g)"/>
    <path d="M96.5 108 L100 113 L103.5 108 Z" fill="#FF7A1A"/>
  </g>
  <path d="${GEAR}" fill="url(#${id}-g)" fill-rule="evenodd"/>
  <path d="${GEAR}" fill="url(#${id}-hl)" fill-rule="evenodd" opacity=".7"/>
  <circle cx="100" cy="100" r="56" fill="none" stroke="#FFD2A6" stroke-opacity=".35" stroke-width="1.2"/>`;
}

// ---------- Wordmark ----------
function textPath(str, x, y, size, tracking = 0) {
  let cursor = x;
  let d = '';
  const glyphs = font.stringToGlyphs(str);
  glyphs.forEach((g, i) => {
    d += g.getPath(cursor, y, size).toPathData(2);
    const adv = (g.advanceWidth / font.unitsPerEm) * size;
    const kern = i < glyphs.length - 1 ? (font.getKerningValue(g, glyphs[i + 1]) / font.unitsPerEm) * size : 0;
    cursor += adv + kern + (i < glyphs.length - 1 ? tracking : 0);
  });
  return { d, width: cursor - x };
}
function measure(str, size, tracking) { return textPath(str, 0, 0, size, tracking).width; }

const WM_SIZE = 120;
const snyderW = measure('SNYDER', WM_SIZE, 4);
const staffSize = 47;
// track STAFFING so it spans exactly the width of SNYDER
const staffRaw = measure('STAFFING', staffSize, 0);
const staffTrack = (snyderW - staffRaw) / 7;

function horizontal(id, { light = false } = {}) {
  const markSize = 200; // mark occupies 0..200 height
  const gap = 34;
  const tx = markSize + gap;
  const snyder = textPath('SNYDER', tx, 112, WM_SIZE, 4);
  const staffing = textPath("STAFFING", tx + 2, 176, staffSize, staffTrack);
  const W = Math.ceil(tx + snyderW + 6);
  return {
    W, H: 200,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 200" width="${W}" height="200" role="img" aria-label="Snyder Staffing">
<defs>${markDefs(id)}
  <linearGradient id="${id}-w" x1="0" y1="20" x2="0" y2="112" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#FFB35C"/><stop offset=".45" stop-color="#FF7A1A"/><stop offset="1" stop-color="#FF4D00"/>
  </linearGradient>
</defs>
${markBody(id)}
<path d="${snyder.d}" fill="url(#${id}-w)"/>
<path d="${staffing.d}" fill="${light ? '#0B0D12' : '#FFFFFF'}"/>
</svg>`,
  };
}

const dark = horizontal('sd');
const light = horizontal('sl', { light: true });
fs.writeFileSync(path.join(OUT, 'snyder-logo.svg'), dark.svg);
fs.writeFileSync(path.join(OUT, 'snyder-logo-light-bg.svg'), light.svg);
fs.writeFileSync(path.join(OUT, 'snyder-mark.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="Snyder Staffing"><defs>${markDefs('sm')}</defs>${markBody('sm')}</svg>`);
fs.writeFileSync(path.join(OUT, 'logo-meta.json'), JSON.stringify({ width: dark.W, height: dark.H, gear: GEAR }, null, 2));
console.log('logo', dark.W, 'x', dark.H);
