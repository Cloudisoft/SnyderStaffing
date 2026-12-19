// Scroll-driven particle sculpture: one fixed cloud of points that re-forms into a new shape for
// each section (gear, globe, orbit, helix, bars, modules…). Sections opt in with data-morph="shape"
// and can pin the shape with data-morph-side="left|right|center"; "off" fades the cloud away so it
// never competes with sections that carry their own 3D or video.
import * as THREE from 'three';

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
  orbit: (n) => fill(n, (i, v) => {
    if (i < n * 0.25) { const a = rand() * TAU, p = Math.acos(2 * rand() - 1), r = 0.55 * Math.pow(rand(), 0.6); v.set(Math.sin(p) * Math.cos(a) * r, Math.cos(p) * r, Math.sin(p) * Math.sin(a) * r); }
    else { const ring = i % 3; const a = rand() * TAU; const R = [1.4, 2.0, 2.6][ring]; const r = R + gauss() * 0.06; v.set(Math.cos(a) * r, gauss() * 0.05, Math.sin(a) * r); v.applyAxisAngle(new THREE.Vector3(1, 0, 0), 1.1 + ring * 0.25); v.applyAxisAngle(new THREE.Vector3(0, 0, 1), ring * 0.5 - 0.4); }
  }),
  helix: (n) => fill(n, (i, v) => {
    const t = rand(); const y = (t - 0.5) * 4.6; const a = t * TAU * 2.4;
    if (i % 5 === 0) { const s = rand() * 2 - 1; v.set(Math.cos(a) * 0.9 * s, y, Math.sin(a) * 0.9 * s); }
    else { const side = i % 2 ? 0 : Math.PI; v.set(Math.cos(a + side) * 0.9 + gauss() * 0.04, y, Math.sin(a + side) * 0.9 + gauss() * 0.04); }
  }),
  bars: (n) => fill(n, (i, v) => {
    const cols = 6, rows = 4; const c = i % (cols * rows); const cx = c % cols, cz = Math.floor(c / cols);
    const h = 0.5 + Math.abs(Math.sin(cx * 1.7 + cz * 0.9)) * 2.4 + (cx / cols) * 1.2;
    const face = rand(); let x = (rand() - 0.5) * 0.42, z = (rand() - 0.5) * 0.42; if (face < 0.5) x = Math.sign(x || 1) * 0.21; else z = Math.sign(z || 1) * 0.21;
    v.set((cx - (cols - 1) / 2) * 0.62 + x, rand() * h - 1.6, (cz - (rows - 1) / 2) * 0.62 + z);
  }),
  modules: (n) => fill(n, (i, v) => {
    const c = i % 27; const gx = (c % 3) - 1, gy = (Math.floor(c / 3) % 3) - 1, gz = Math.floor(c / 9) - 1;
    const s = 0.5; const p = [rand() - 0.5, rand() - 0.5, rand() - 0.5]; const ax = Math.floor(rand() * 3); p[ax] = Math.sign(p[ax] || 1) * 0.5;
    v.set(gx * 1.15 + p[0] * s * 2, gy * 1.15 + p[1] * s * 2, gz * 1.15 + p[2] * s * 2).multiplyScalar(0.85);
  }),
  rings: (n) => fill(n, (i, v) => {
    const k = i % 3; const a = rand() * TAU; const r = 1.05 + gauss() * 0.05;
    v.set(Math.cos(a) * r, Math.sin(a) * r, gauss() * 0.05);
    if (k === 1) v.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
    v.x += (k - 1) * 1.15; v.y += k === 1 ? 0.15 : 0;
  }),
  wave: (n) => fill(n, (i, v) => {
    const x = (rand() - 0.5) * 5.6, z = (rand() - 0.5) * 3.2;
    v.set(x, Math.sin(x * 1.6) * Math.cos(z * 1.2) * 0.55 + Math.sin(x * 4) * 0.12, z);
  }),
  scatter: (n) => fill(n, (i, v) => { v.set(gauss() * 4, gauss() * 2.6, gauss() * 2.5); }),
};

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

export function initMorphField(canvas, { gsap, ScrollTrigger, reduced = false } = {}) {
  if (!canvas) return null;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' }); } catch (e) { return null; }
  const small = innerWidth < 760;
  const N = small ? 4500 : 9000;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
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
    uMix: { value: 1 }, uTime: { value: 0 }, uSize: { value: small ? 3 : 3.8 }, uPixel: { value: dpr },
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

  const resize = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  resize(); addEventListener('resize', resize);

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
    gsap.to(state, { opacity: off ? 0 : 1, duration: off ? 0.6 : 1.2, ease: 'power2.out' });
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
    // flat shapes (the mark, rings, wave) sway so they stay readable; volumes turn freely
    const flat = state.current === 'gear' || state.current === 'rings' || state.current === 'wave';
    points.rotation.y = (flat ? Math.sin(t * 0.3) * 0.55 : t * 0.12 + scrollY * 0.0004) + pointer.sx * 0.6;
    points.rotation.x = (flat ? 0.05 : 0.25) + pointer.sy * 0.3;
    renderer.render(scene, camera);
  };
  tick();
  return { morphTo };
}
