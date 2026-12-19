// Cinematic scenes rendered offline into the site's five MP4 videos (see scripts/render-videos.mjs).
// Each scene is deterministic in t (seconds) and loops seamlessly every LOOP seconds.
import * as THREE from 'three';
import { createStage } from '../../src/js/three/stage.js';
import { createHeroScene } from '../../src/js/three/hero.js';
import { createEcoScene } from '../../src/js/three/eco.js';
import { feature } from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';

export const LOOP = 8;
const TAU = Math.PI * 2;
const ph = (t, k = 1) => (t / LOOP) * TAU * k; // loop-safe phase

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function glowSprite(color = '255,120,30', size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, `rgba(${color},1)`); gr.addColorStop(0.3, `rgba(${color},.35)`); gr.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function addBackdrop(scene, top = 0x120a06, bottom = 0x050608) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, `#${top.toString(16).padStart(6, '0')}`); gr.addColorStop(1, `#${bottom.toString(16).padStart(6, '0')}`);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; scene.background = tex;
}

/* 1 ─ HERO REEL: the 3D mark, orbiting services and a slow cinematic camera arc */
function heroReel(canvas, W, H) {
  const hero = createHeroScene(canvas, { layout: 'center', stageOpts: { fixedSize: [W, H], preserve: true, alpha: false } });
  addBackdrop(hero.stage.scene, 0x1a0d05, 0x050608);
  hero.state.intro = 1;
  if (hero.stage.bloomPass) { hero.stage.bloomPass.strength = 0.32; hero.stage.bloomPass.threshold = 0.95; }
  hero.stage.renderer.toneMappingExposure = 0.85;
  hero.stage.scene.traverse((o) => { if (o.isSprite) { o.material.opacity = 0.1; o.userData.fixed = true; } });
  return (t) => {
    hero.state.mx = Math.sin(ph(t)) * 0.7; hero.state.my = Math.sin(ph(t, 2)) * 0.25;
    hero.state.sx = hero.state.mx; hero.state.sy = hero.state.my;
    hero.update(t);
    hero.stage.scene.traverse((o) => { if (o.isSprite) o.material.opacity = 0.1; });
    hero.stage.camera.position.z = 8.6 + Math.cos(ph(t)) * 0.5;
    hero.stage.render();
  };
}

/* 2 ─ TALENT NETWORK: a living graph of people, candidate cards flowing toward a match */
function talentNetwork(canvas, W, H) {
  const stage = createStage(canvas, { fixedSize: [W, H], preserve: true, alpha: false, fov: 42, bloom: { strength: 0.7, radius: 0.6, threshold: 0.6 } });
  const { scene, camera } = stage; addBackdrop(scene, 0x0d0a10, 0x050608);
  scene.fog = new THREE.FogExp2(0x07080b, 0.05);
  const R = rng(7); const N = 220; const nodes = [];
  const nodeMat = [new THREE.MeshBasicMaterial({ color: 0xff8a3a, toneMapped: false }), new THREE.MeshBasicMaterial({ color: 0xffe2c8, toneMapped: false }), new THREE.MeshBasicMaterial({ color: 0x6f7a90 })];
  const geo = new THREE.SphereGeometry(1, 16, 12);
  for (let i = 0; i < N; i++) {
    const p = new THREE.Vector3((R() - 0.5) * 22, (R() - 0.5) * 10, (R() - 0.5) * 22);
    const kind = R() < 0.18 ? 0 : R() < 0.5 ? 1 : 2;
    const m = new THREE.Mesh(geo, nodeMat[kind]); m.scale.setScalar(kind === 0 ? 0.09 : 0.05); m.position.copy(p); scene.add(m);
    nodes.push({ p, m, kind, ph: R() * TAU });
  }
  const segs = [];
  nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => { if (a.p.distanceTo(b.p) < 2.6) segs.push(a.p.x, a.p.y, a.p.z, b.p.x, b.p.y, b.p.z); }));
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
  scene.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.22 })));
  // pulses along edges
  const pulseGeo = new THREE.SphereGeometry(0.05, 8, 8); const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffd2a8, toneMapped: false });
  const pulses = Array.from({ length: 80 }, (_, k) => { const e = Math.floor(R() * (segs.length / 6)) * 6; const m = new THREE.Mesh(pulseGeo, pulseMat); scene.add(m); return { m, a: new THREE.Vector3(segs[e], segs[e + 1], segs[e + 2]), b: new THREE.Vector3(segs[e + 3], segs[e + 4], segs[e + 5]), off: R(), sp: 1 + Math.floor(R() * 3) }; });
  // candidate cards
  const names = ['Avery J. · React', 'Priya S. · Data', 'Carlos M. · Ops', 'Mei L. · Product', 'Jordan R. · Logistics', 'Sam O. · DevOps', 'Elena N. · Design', 'Omar H. · Sales'];
  const cards = names.map((n, i) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 200; const g = c.getContext('2d');
    g.fillStyle = 'rgba(18,20,27,.92)'; g.beginPath(); g.roundRect(4, 4, 504, 192, 28); g.fill();
    g.strokeStyle = 'rgba(255,140,60,.55)'; g.lineWidth = 3; g.stroke();
    const gr = g.createLinearGradient(30, 40, 130, 160); gr.addColorStop(0, '#ffb35c'); gr.addColorStop(1, '#ff5500');
    g.fillStyle = gr; g.beginPath(); g.arc(90, 100, 52, 0, TAU); g.fill();
    g.fillStyle = '#160a02'; g.font = '700 44px Sora, Inter, sans-serif'; g.textAlign = 'center'; g.fillText(n.split(' ')[0][0] + n.split(' ')[1][0], 90, 116);
    g.textAlign = 'left'; g.fillStyle = '#f4f6fb'; g.font = '600 34px Inter, sans-serif'; g.fillText(n.split(' · ')[0], 170, 88);
    g.fillStyle = '#9aa3b5'; g.font = '28px Inter, sans-serif'; g.fillText(n.split(' · ')[1], 170, 128);
    const score = 88 + ((i * 7) % 11); g.fillStyle = '#3ee69a'; g.font = '700 30px Inter, sans-serif'; g.fillText(`${score}% match`, 170, 168);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    scene.add(m); return { m, i };
  });
  const hub = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); hub.scale.set(5, 5, 1); scene.add(hub);
  return (t) => {
    const a = ph(t);
    camera.position.set(Math.sin(a) * 9, 1.6 + Math.sin(a * 2) * 0.6, Math.cos(a) * 9);
    camera.lookAt(0, 0, 0);
    nodes.forEach((n) => { n.m.position.y = n.p.y + Math.sin(a * 2 + n.ph) * 0.12; });
    pulses.forEach((p) => { const u = ((t / LOOP) * p.sp + p.off) % 1; p.m.position.lerpVectors(p.a, p.b, u); });
    cards.forEach((c) => {
      const k = c.i / cards.length; const u = ((t / LOOP) + k) % 1; const ang = k * TAU + a * 0.5;
      const r = 6.5 * (1 - u) + 0.6; c.m.position.set(Math.cos(ang) * r, Math.sin(ang * 1.3) * 1.6 * (1 - u) + 0.2, Math.sin(ang) * r);
      c.m.quaternion.copy(camera.quaternion);
      const fade = Math.min(1, u * 6) * Math.min(1, (1 - u) * 5); c.m.material.opacity = fade; c.m.scale.setScalar(0.65 + 0.35 * (1 - u));
    });
    hub.material.opacity = 0.6 + Math.sin(a * 4) * 0.15;
    stage.render();
  };
}

/* 3 ─ AI VOICE: displaced liquid-metal orb inside a circular equaliser */
function aiVoice(canvas, W, H) {
  const stage = createStage(canvas, { fixedSize: [W, H], preserve: true, alpha: false, fov: 35, bloom: { strength: 0.85, radius: 0.7, threshold: 0.55 } });
  const { scene, camera } = stage; addBackdrop(scene, 0x160903, 0x040506);
  camera.position.set(0, 0, 9);
  scene.add(new THREE.AmbientLight(0xffffff, 0.1));
  const key = new THREE.DirectionalLight(0xffe7d0, 1.6); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x6f8cff, 2); rim.position.set(4, -1, -4); scene.add(rim);
  const geo = new THREE.IcosahedronGeometry(1.6, 64); const base = geo.attributes.position.array.slice();
  const orb = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xff5a10, metalness: 0.6, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x401000, envMapIntensity: 1.1 }));
  scene.add(orb);
  const inner = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite('255,110,20'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); inner.scale.set(9, 9, 1); inner.position.z = -2; scene.add(inner);
  const BARS = 128; const barGeo = new THREE.BoxGeometry(0.05, 1, 0.05); barGeo.translate(0, 0.5, 0);
  const barMat = new THREE.MeshBasicMaterial({ color: 0xff8a3a, toneMapped: false });
  const ring = new THREE.Group(); scene.add(ring);
  const bars = Array.from({ length: BARS }, (_, i) => { const b = new THREE.Mesh(barGeo, barMat); const ang = (i / BARS) * TAU; b.position.set(Math.cos(ang) * 2.5, Math.sin(ang) * 2.5, 0); b.rotation.z = ang - Math.PI / 2; ring.add(b); return b; });
  [3.3, 3.9].forEach((r, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 256), new THREE.MeshBasicMaterial({ color: 0xffb070, transparent: true, opacity: i ? 0.2 : 0.4, toneMapped: false })); scene.add(m); });
  const R = rng(3); const dust = new Float32Array(1500 * 3); for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(4 + R() * 8); dust.set([v.x, v.y, v.z - 3], i * 3); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  const pts = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffc08a, size: 0.03, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(pts);
  const v = new THREE.Vector3();
  return (t) => {
    const a = ph(t); const speech = 0.5 + 0.5 * Math.sin(a * 6) * Math.sin(a * 2 + 1); // syllable-like envelope
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      v.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]); const n = v.clone().normalize();
      const d = Math.sin(n.x * 4 + a * 2) * Math.sin(n.y * 5 + a * 3) * Math.sin(n.z * 3 + a) * (0.1 + speech * 0.16) + Math.sin(n.y * 9 + a * 4) * 0.025;
      v.addScaledVector(n, d); pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
    orb.rotation.set(Math.sin(a) * 0.3, a, 0);
    bars.forEach((b, i) => { const k = i / BARS; b.scale.y = 0.08 + (0.25 + speech * 0.9) * Math.pow(Math.abs(Math.sin(k * TAU * 3 + a * 4) * Math.sin(k * TAU * 7 - a * 2)), 1.5); });
    ring.rotation.z = a * 0.25;
    camera.position.set(Math.sin(a) * 1.2, Math.cos(a * 2) * 0.5, 9); camera.lookAt(0, 0, 0);
    inner.material.opacity = 0.35 + speech * 0.3;
    pts.rotation.y = a * 0.1;
    stage.render();
  };
}

/* 4 ─ GLOBAL GLOBE: dotted earth from Natural Earth data, with live connection arcs */
function globalGlobe(canvas, W, H) {
  const stage = createStage(canvas, { fixedSize: [W, H], preserve: true, alpha: false, fov: 35, bloom: { strength: 0.8, radius: 0.6, threshold: 0.55 } });
  const { scene, camera } = stage; addBackdrop(scene, 0x0c0907, 0x040506);
  camera.position.set(0, 0.8, 9.6);
  // Rasterise land into an equirectangular mask.
  const MW = 1440, MH = 720; const mc = document.createElement('canvas'); mc.width = MW; mc.height = MH; const g = mc.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, MW, MH); g.fillStyle = '#fff';
  const land = feature(land110, land110.objects.land);
  land.features.forEach((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).forEach((poly) => {
    g.beginPath(); poly.forEach((ringC) => ringC.forEach(([lon, lat], i) => { const x = ((lon + 180) / 360) * MW, y = ((90 - lat) / 180) * MH; i ? g.lineTo(x, y) : g.moveTo(x, y); })); g.fill('evenodd');
  }));
  const mask = g.getImageData(0, 0, MW, MH).data;
  const isLand = (lat, lon) => { const x = Math.floor(((lon + 180) / 360) * MW) % MW, y = Math.min(MH - 1, Math.floor(((90 - lat) / 180) * MH)); return mask[(y * MW + x) * 4] > 128; };
  const RAD = 2.6; const ll = (lat, lon, r = RAD) => { const p = (90 - lat) * Math.PI / 180, q = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(q), r * Math.cos(p), r * Math.sin(p) * Math.sin(q)); };
  const dots = [];
  for (let lat = -84; lat <= 84; lat += 1.25) { const n = Math.max(1, Math.floor(288 * Math.cos(lat * Math.PI / 180))); for (let j = 0; j < n; j++) { const lon = -180 + (j / n) * 360; if (isLand(lat, lon)) { const v = ll(lat, lon); dots.push(v.x, v.y, v.z); } } }
  const globe = new THREE.Group(); scene.add(globe);
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(RAD * 0.995, 96, 64), new THREE.MeshStandardMaterial({ color: 0x0c0e13, metalness: 0, roughness: 0.95, envMapIntensity: 0.05 })));
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dots, 3));
  globe.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffa35a, size: 0.036, transparent: true, opacity: 0.95, toneMapped: false })));
  scene.add(new THREE.AmbientLight(0xffffff, 0.3)); const key = new THREE.DirectionalLight(0xffe0c0, 1.5); key.position.set(-4, 3, 5); scene.add(key);
  const atm = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite('255,120,40'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.55 })); atm.scale.set(8.6, 8.6, 1); atm.position.z = -1; scene.add(atm);
  // Hubs & arcs (Snyder HQ in Florida to talent markets)
  const hubs = [[27.3, -82.5], [40.7, -74], [37.8, -122.4], [51.5, -0.1], [19.1, 72.9], [12.97, 77.6], [-23.5, -46.6], [14.6, 121], [52.2, 21], [6.5, 3.4], [43.7, -79.4], [-33.9, 151.2], [25.2, 55.3], [19.4, -99.1]];
  const arcMat = new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.75, toneMapped: false });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff0e0, toneMapped: false });
  const arcs = hubs.slice(1).map(([la, lo], i) => {
    const a = ll(...hubs[0]); const b = ll(la, lo); const mid = a.clone().add(b).multiplyScalar(0.5); mid.setLength(RAD + a.distanceTo(b) * 0.45);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    globe.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.006, 6, false), arcMat));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), headMat); globe.add(head);
    const pin = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.07, 32), new THREE.MeshBasicMaterial({ color: 0xffb070, side: THREE.DoubleSide, transparent: true, toneMapped: false }));
    pin.position.copy(b.clone().setLength(RAD + 0.01)); pin.lookAt(b.clone().multiplyScalar(2)); globe.add(pin);
    return { curve, head, pin, off: i / 13 };
  });
  const hq = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); hq.position.copy(ll(...hubs[0], RAD + 0.02)); globe.add(hq);
  return (t) => {
    const a = ph(t);
    globe.rotation.y = -a + 0.25; globe.rotation.x = 0.3;
    arcs.forEach((r) => { const u = ((t / LOOP) * 2 + r.off) % 1; r.head.position.copy(r.curve.getPoint(u)); const s = 1 + ((u * 3) % 1) * 2; r.pin.scale.setScalar(s); r.pin.material.opacity = 1 - ((u * 3) % 1); });
    camera.position.x = Math.sin(a) * 0.6; camera.lookAt(0, 0, 0);
    stage.render();
  };
}

/* 5 ─ DATA CITY: an animated 3D bar-chart landscape with floating glass dashboards */
function dataCity(canvas, W, H) {
  const stage = createStage(canvas, { fixedSize: [W, H], preserve: true, alpha: false, fov: 40, bloom: { strength: 0.45, radius: 0.5, threshold: 0.85 } });
  const { scene, camera } = stage; addBackdrop(scene, 0x0f0a08, 0x040506);
  scene.environmentIntensity = 0.4;
  scene.fog = new THREE.Fog(0x06070a, 10, 30);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const key = new THREE.DirectionalLight(0xffe7d0, 1.6); key.position.set(-6, 10, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x6f8cff, 0.5); rim.position.set(6, 4, -8); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshPhysicalMaterial({ color: 0x08090c, metalness: 0.8, roughness: 0.35 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const grid = new THREE.GridHelper(60, 60, 0x3a2416, 0x1a1410); grid.position.y = 0.001; scene.add(grid);
  const G = 15; const bars = [];
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x1b1e26, metalness: 0.5, roughness: 0.25, clearcoat: 1 });
  const hotMat = new THREE.MeshPhysicalMaterial({ color: 0xff5a10, metalness: 0.4, roughness: 0.25, clearcoat: 1, emissive: 0x3a1000 });
  const capMat = new THREE.MeshBasicMaterial({ color: 0xff9a4a, toneMapped: false });
  const bg = new THREE.BoxGeometry(0.62, 1, 0.62); bg.translate(0, 0.5, 0); const cg = new THREE.BoxGeometry(0.62, 0.04, 0.62);
  const R = rng(11);
  for (let x = 0; x < G; x++) for (let z = 0; z < G; z++) {
    const hot = R() < 0.14; const m = new THREE.Mesh(bg, hot ? hotMat : bodyMat); m.position.set((x - G / 2) * 0.9, 0, (z - G / 2) * 0.9); scene.add(m);
    const cap = new THREE.Mesh(cg, capMat); cap.position.copy(m.position); cap.visible = hot || R() < 0.25; scene.add(cap);
    bars.push({ m, cap, x, z, base: 0.3 + R() * 1.2, hot });
  }
  const panel = (title, value, sub, color) => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d');
    g.fillStyle = 'rgba(16,18,24,.82)'; g.beginPath(); g.roundRect(4, 4, 632, 352, 32); g.fill(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#9aa3b5'; g.font = '500 30px Inter, sans-serif'; g.fillText(title, 40, 70);
    g.fillStyle = '#f4f6fb'; g.font = '700 84px Sora, Inter, sans-serif'; g.fillText(value, 40, 170);
    g.fillStyle = color; g.font = '600 30px Inter, sans-serif'; g.fillText(sub, 40, 220);
    g.strokeStyle = '#ff7a1a'; g.lineWidth = 5; g.beginPath(); [0, 30, 18, 52, 40, 70, 58, 92].forEach((y, i) => { const px = 40 + i * 78, py = 320 - y; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke();
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  };
  const panels = [panel('Payroll · this cycle', '$1.20M', 'on-time · 100%', '#3ee69a'), panel('Live pipeline', '323', '+18 today', '#3ee69a'), panel('Revenue · MoM', '+12.4%', '$482,190', '#ffb35c')];
  panels.forEach((p, i) => { p.position.set(-4 + i * 4, 4.2 + (i % 2) * 0.6, -1 - i); scene.add(p); });
  return (t) => {
    const a = ph(t);
    bars.forEach((b) => { const w = Math.sin(b.x * 0.55 + a * 2) * Math.cos(b.z * 0.45 - a) * 0.5 + 0.5; const h = b.base + w * (b.hot ? 3.4 : 1.8); b.m.scale.y = h; b.cap.position.y = h + 0.02; });
    camera.position.set(Math.sin(a) * 13, 7 + Math.sin(a * 2) * 0.6, Math.cos(a) * 13); camera.lookAt(0, 2, 0);
    panels.forEach((p, i) => { p.quaternion.copy(camera.quaternion); p.position.y = 4.4 + Math.sin(a * 2 + i * 2) * 0.25; });
    stage.render();
  };
}

export const SCENES = { 'hero-reel': heroReel, 'talent-network': talentNetwork, 'ai-voice': aiVoice, 'global-globe': globalGlobe, 'data-city': dataCity, eco: (c, W, H) => { const e = createEcoScene(c, { interactive: false, stageOpts: { fixedSize: [W, H], preserve: true, alpha: false } }); addBackdrop(e.stage.scene); return (t) => { e.update(t); e.stage.render(); }; } };
