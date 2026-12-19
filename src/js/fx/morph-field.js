// Scroll-driven particle sculpture: one fixed cloud of points that re-forms into a new shape for
// each section (the Snyder gear, a globe, and staffing/tech pictograms such as a team, a résumé,
// a handshake, a chip or code brackets). Sections opt in with data-morph="shape"
// and can pin the shape with data-morph-side="left|right|center"; "off" fades the cloud away so it
// never competes with sections that carry their own 3D or video.
import * as THREE from 'three';
import iUsers from 'lucide-static/icons/users.svg?raw';
import iBriefcase from 'lucide-static/icons/briefcase-business.svg?raw';
import iResume from 'lucide-static/icons/file-user.svg?raw';
import iHandshake from 'lucide-static/icons/handshake.svg?raw';
import iChip from 'lucide-static/icons/cpu.svg?raw';
import iCode from 'lucide-static/icons/code-xml.svg?raw';
import iBot from 'lucide-static/icons/bot.svg?raw';
import iHeadset from 'lucide-static/icons/headset.svg?raw';
import iChart from 'lucide-static/icons/chart-column-increasing.svg?raw';
import iNetwork from 'lucide-static/icons/network.svg?raw';
import iSearch from 'lucide-static/icons/user-search.svg?raw';
import iCalendar from 'lucide-static/icons/calendar-check.svg?raw';

// Staffing and technology pictograms the cloud can become. Each is rasterised once and its strokes
// sampled into points, so the particles draw a recognisable icon rather than an abstract figure.
const ICONS = { team: iUsers, briefcase: iBriefcase, resume: iResume, handshake: iHandshake, chip: iChip, code: iCode, bot: iBot, headset: iHeadset, chart: iChart, network: iNetwork, search: iSearch, calendar: iCalendar };
export const FLAT = new Set(['gear', ...Object.keys(ICONS)]);

const TAU = Math.PI * 2;
const rand = (() => { let s = 1337; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
const gauss = () => (rand() + rand() + rand() - 1.5) / 1.5;

/* ---------- shape generators: each fills N points into a Float32Array ---------- */
function fill(n, fn) { const a = new Float32Array(n * 3); const v = new THREE.Vector3(); for (let i = 0; i < n; i++) { fn(i, v); a[i * 3] = v.x; a[i * 3 + 1] = v.y; a[i * 3 + 2] = v.z; } return a; }

function gearPoint(i, v, n) {
  // The Snyder mark: 12-tooth gear rim, inner ring, head and shoulders.
  const k = i / n;
  if (k < 0.55) {
    const teeth = 12, step = TAU / teeth; const a = rand() * TAU; const local = ((a % step) + step) % step / step;
    const tooth = local > 0.3 && local < 0.7; const rOut = tooth ? 2.05 : 1.72;
    const r = 1.32 + rand() * (rOut - 1.32);
    v.set(Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.16);
  } else if (k < 0.68) {
    const a = rand() * TAU; const r = 1.18 + gauss() * 0.03; v.set(Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.05);
  } else if (k < 0.8) {
    const a = rand() * TAU, p = Math.acos(2 * rand() - 1), r = 0.34 * Math.cbrt(rand());
    v.set(Math.sin(p) * Math.cos(a) * r, 0.42 + Math.cos(p) * r, Math.sin(p) * Math.sin(a) * r * 0.6);
  } else {
    // shoulders: half-ellipse clipped by the inner ring
    let x, y; do { x = (rand() * 2 - 1) * 0.85; y = -1.1 + rand() * 0.95; } while ((x * x) / 0.72 + ((y + 0.15) * (y + 0.15)) / 0.75 > 1 || x * x + y * y > 1.1);
    v.set(x, y, gauss() * 0.08);
  }
}
const SHAPES = {
  gear: (n) => fill(n, (i, v) => gearPoint(i, v, n)),
  globe: (n) => fill(n, (i, v) => {
    if (i < n * 0.78) { const y = 1 - (i / (n * 0.78)) * 2; const r = Math.sqrt(1 - y * y); const t = i * 2.39996; v.set(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(1.85); }
    else { const a = rand() * TAU; const r = 2.5 + gauss() * 0.04; v.set(Math.cos(a) * r, gauss() * 0.03, Math.sin(a) * r).applyAxisAngle(new THREE.Vector3(1, 0, 0.3).normalize(), 0.45); }
  }),
  scatter: (n) => fill(n, (i, v) => { v.set(gauss() * 4, gauss() * 2.6, gauss() * 2.5); }),
};

const ICON_PIX = 256;
function iconMask(svg) {
  const src = svg.replace(/stroke-width="[^"]*"/, 'stroke-width="1.6"').replace(/width="24"/, `width="${ICON_PIX}"`).replace(/height="24"/, `height="${ICON_PIX}"`).replace(/currentColor/g, '#fff');
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = ICON_PIX;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0, ICON_PIX, ICON_PIX);
      const d = g.getImageData(0, 0, ICON_PIX, ICON_PIX).data; const pts = [];
      for (let y = 0; y < ICON_PIX; y++) for (let x = 0; x < ICON_PIX; x++) if (d[(y * ICON_PIX + x) * 4 + 3] > 120) pts.push(x, y);
      res(pts);
    };
    img.onerror = () => res(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  });
}
function iconShape(pix, n) {
  const count = pix.length / 2; const s = 4.6 / ICON_PIX;
  return fill(n, (i, v) => {
    const j = Math.floor(rand() * count) * 2;
    v.set((pix[j] + rand() - ICON_PIX / 2) * s, (ICON_PIX / 2 - pix[j + 1] - rand()) * s, gauss() * 0.14 + (i % 2 ? 0.08 : -0.08));
  });
}
export async function loadIconShapes() {
  await Promise.all(Object.entries(ICONS).map(async ([k, svg]) => { const pix = await iconMask(svg); if (pix?.length) SHAPES[k] = (n) => iconShape(pix, n); }));
}

const VERT = /* glsl */ `
  attribute vec3 posB; attribute float aRand;
  uniform float uMix; uniform float uTime; uniform float uSize; uniform float uPixel;
  varying float vRand; varying float vDepth;
  void main() {
    float m = clamp(uMix * 1.5 - aRand * 0.5, 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);
    vec3 p = mix(position, posB, m);
    // in-flight particles swirl outward a little, like dust lifted between shapes
    float lift = sin(m * 3.14159);
    p += normalize(p + 0.001) * lift * (0.35 + aRand * 0.5);
    // gentle idle drift
    p += vec3(sin(uTime * 0.6 + aRand * 40.0), cos(uTime * 0.5 + aRand * 31.0), sin(uTime * 0.4 + aRand * 17.0)) * 0.025;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vDepth = clamp((-mv.z - 4.0) / 8.0, 0.0, 1.0);
    vRand = aRand;
    gl_PointSize = uSize * uPixel * (0.6 + aRand * 0.8) * (6.0 / -mv.z);
  }`;
const FRAG = /* glsl */ `
  uniform vec3 uColorA; uniform vec3 uColorB; uniform float uOpacity;
  varying float vRand; varying float vDepth;
  void main() {
    vec2 c = gl_PointCoord - 0.5; float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    vec3 col = mix(uColorA, uColorB, vRand);
    gl_FragColor = vec4(col, a * uOpacity * (1.0 - vDepth * 0.65));
  }`;

export async function initMorphField(canvas, { gsap, ScrollTrigger, reduced = false } = {}) {
  if (!canvas) return null;
  await loadIconShapes();
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' }); } catch (e) { return null; }
  const small = innerWidth < 760;
  const N = small ? 3600 : 9000;
  const dpr = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5);
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60); camera.position.z = 9;

  const cache = {}; const shape = (name) => (cache[name] ||= (SHAPES[name] || SHAPES.scatter)(N));
  const geo = new THREE.BufferGeometry();
  const posA = shape('scatter').slice(); const posB = shape('scatter').slice();
  geo.setAttribute('position', new THREE.BufferAttribute(posA, 3));
  geo.setAttribute('posB', new THREE.BufferAttribute(posB, 3));
  const rnd = new Float32Array(N); for (let i = 0; i < N; i++) rnd[i] = rand(); geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);

  const uniforms = {
    uMix: { value: 1 }, uTime: { value: 0 }, uSize: { value: small ? 3.4 : 3.8 }, uPixel: { value: dpr },
    uColorA: { value: new THREE.Color() }, uColorB: { value: new THREE.Color() }, uOpacity: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false });
  const points = new THREE.Points(geo, mat);
  const holder = new THREE.Group(); holder.add(points); scene.add(holder);

  const setTheme = () => {
    const light = document.documentElement.dataset.theme === 'light';
    mat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending; mat.needsUpdate = true;
    uniforms.uColorA.value.set(light ? 0xe04e08 : 0xff7a1a);
    uniforms.uColorB.value.set(light ? 0xf59a5c : 0xffd2ae);
  };
  setTheme(); addEventListener('themechange', setTheme);

  // On narrow screens shrink the sculpture to fit the width and keep it quieter behind the copy.
  let fit = 1, peak = 1;
  const resize = () => {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const visW = Math.tan(THREE.MathUtils.degToRad(20)) * 9 * camera.aspect * 2;
    fit = Math.min(1, (visW * 0.82) / 5); peak = w < 760 ? 0.5 : 1;
    holder.scale.setScalar(fit);
  };
  resize();
  // Ignore the address bar sliding in and out on phones (height-only changes): re-allocating the
  // canvas mid-scroll is what makes mobile scrolling hitch.
  let lastW = innerWidth, lastH = innerHeight;
  addEventListener('resize', () => {
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 160) return;
    lastW = innerWidth; lastH = innerHeight; resize();
  });

  /* morph controller */
  const state = { current: 'scatter', side: 'right', x: 0, xTarget: 0, opacity: 0 };
  let tween = null;
  const freeze = () => {
    // bake the on-screen blend into posA so a morph can start from wherever the cloud is
    const m0 = uniforms.uMix.value;
    if (m0 >= 1) { posA.set(posB); return; }
    for (let i = 0; i < N; i++) {
      let m = Math.min(1, Math.max(0, m0 * 1.5 - rnd[i] * 0.5)); m = m * m * (3 - 2 * m);
      for (let k = 0; k < 3; k++) { const j = i * 3 + k; posA[j] += (posB[j] - posA[j]) * m; }
    }
  };
  const morphTo = (name, side) => {
    const wide = innerWidth / innerHeight > 1.15 && innerWidth > 900;
    const halfW = Math.tan(THREE.MathUtils.degToRad(20)) * 9 * camera.aspect;
    state.xTarget = !wide || side === 'center' ? 0 : (side === 'left' ? -1 : 1) * halfW * 0.5;
    const off = name === 'off';
    gsap.to(state, { opacity: off ? 0 : peak, duration: off ? 0.6 : 1.2, ease: 'power2.out' });
    if (off || name === state.current) return;
    state.current = name;
    freeze(); posB.set(shape(name));
    geo.attributes.position.needsUpdate = true; geo.attributes.posB.needsUpdate = true;
    uniforms.uMix.value = 0;
    tween?.kill(); tween = gsap.to(uniforms.uMix, { value: 1, duration: reduced ? 0 : 2.2, ease: 'power2.inOut' });
  };

  const sections = [...document.querySelectorAll('[data-morph]')];
  sections.forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec, start: 'top 60%', end: 'bottom 40%',
      onToggle: (self) => { if (self.isActive) morphTo(sec.dataset.morph, sec.dataset.morphSide || 'right'); },
    });
  });
  if (!sections.length) morphTo('scatter', 'center');

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; }, { passive: true });

  let last = performance.now(), t = 0;
  const tick = () => {
    requestAnimationFrame(tick);
    const now = performance.now(); const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (document.hidden) return;
    t += reduced ? 0 : dt;
    pointer.sx += (pointer.x - pointer.sx) * 0.04; pointer.sy += (pointer.y - pointer.sy) * 0.04;
    state.x += (state.xTarget - state.x) * 0.05;
    uniforms.uTime.value = t; uniforms.uOpacity.value = state.opacity;
    canvas.style.visibility = state.opacity < 0.01 ? 'hidden' : 'visible';
    if (state.opacity < 0.01) return;
    holder.position.x = state.x;
    // flat shapes (the mark and the pictograms) sway so they stay readable; volumes turn freely
    const flat = FLAT.has(state.current);
    points.rotation.y = (flat ? Math.sin(t * 0.3) * (state.current === 'gear' ? 0.55 : 0.28) : t * 0.12 + scrollY * 0.0004) + pointer.sx * 0.5;
    points.rotation.x = (flat ? 0.05 : 0.25) + pointer.sy * 0.3;
    renderer.render(scene, camera);
  };
  tick();
  return { morphTo };
}
