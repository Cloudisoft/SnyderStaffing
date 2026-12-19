// Home hero: the 3D Snyder mark with a spinning gear, orbiting service modules and a particle halo.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, project, onTheme } from './stage.js';
import { createLogoModel, SERVICE_LABELS } from './logo-model.js';

export function createHeroScene(canvas, { labelsEl = null, stageOpts = {}, layout = 'auto' } = {}) {
  const stage = createStage(canvas, { ...stageOpts });
  const { scene, camera } = stage;
  camera.position.set(0, 0, 8.2);

  // Three-point studio light: warm key, cool rim, low warm kicker from below.
  scene.add(new THREE.HemisphereLight(0x9aa6c0, 0x120804, 0.25));
  const key = new THREE.DirectionalLight(0xfff0e2, 2.1); key.position.set(-4, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x86a2ff, 1.3); rim.position.set(5, 2, -4); scene.add(rim);
  const warm = new THREE.PointLight(0xff6a00, 1.6, 9, 2); warm.position.set(0, -2.4, 2.2); scene.add(warm);

  const root = new THREE.Group(); scene.add(root);

  const logo = createLogoModel();
  logo.group.scale.setScalar(1.2);
  root.add(logo.group);

  // Orbit rings
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0.2, depthWrite: false });
  const orbit = new THREE.Group(); orbit.rotation.set(1.18, 0.12, -0.18); root.add(orbit);
  [2.15, 2.6].forEach((r, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, i ? 0.004 : 0.007, 8, 256), ringMat.clone());
    ring.material.opacity = i ? 0.08 : 0.2; orbit.add(ring);
  });

  // Service modules: machined chips (graphite and anodised orange) riding the orbit.
  const tileGeo = new RoundedBoxGeometry(0.24, 0.24, 0.07, 4, 0.03);
  const tileMats = [
    new THREE.MeshPhysicalMaterial({ color: 0x1a1d24, metalness: 0.85, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
    new THREE.MeshPhysicalMaterial({ color: 0xff5a0a, metalness: 0.2, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.06 }),
  ];
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xff9a52 });
  // Light mode swaps graphite chips for white ceramic so they sit naturally on the paper background.
  onTheme((light) => {
    tileMats[0].color.set(light ? 0xf4f2ee : 0x1a1d24); tileMats[0].metalness = light ? 0 : 0.85; tileMats[0].roughness = light ? 0.3 : 0.3;
    stage.renderer.toneMappingExposure = light ? 0.9 : 0.8;
  });
  const modules = SERVICE_LABELS.map((label, i) => {
    const m = new THREE.Group();
    const tile = new THREE.Mesh(tileGeo, tileMats[i % 2]); m.add(tile);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), lightMat); led.scale.setScalar(0.7); led.position.set(0.07, 0.07, 0.04); m.add(led);
    orbit.add(m);
    return { m, tile, a: (i / SERVICE_LABELS.length) * Math.PI * 2, r: 2.15, label };
  });

  // Particle halo
  const N = 1100; const pos = new Float32Array(N * 3); const col = new Float32Array(N * 3);
  const cA = new THREE.Color(0xff7a1a), cB = new THREE.Color(0xffe2c8);
  for (let i = 0; i < N; i++) {
    const r = 2.2 + Math.pow(Math.random(), 0.6) * 3.4; const th = Math.random() * Math.PI * 2; const ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.7, r * Math.sin(ph) * Math.sin(th)], i * 3);
    const c = cA.clone().lerp(cB, Math.random()); col.set([c.r, c.g, c.b], i * 3);
  }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.016, vertexColors: true, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  root.add(particles);

  // HTML labels that follow the modules
  const labelEls = labelsEl ? [...labelsEl.children] : [];
  const tmp = new THREE.Vector3();

  const state = { mx: 0, my: 0, sx: 0, sy: 0, scroll: 0, intro: 0 };

  function place() {
    const aspect = stage.size.w / stage.size.h;
    const wide = layout === 'center' ? false : aspect > 1.15;
    root.position.x = wide ? Math.min(2.9, 1.45 * aspect) : 0;
    state.wide = wide;
    root.position.y = 0;
    const s = wide ? 1 : Math.min(1, aspect * 0.95);
    root.scale.setScalar(s * (layout === 'center' ? 1.1 : 1));
  }

  function update(t) {
    place();
    state.sx += (state.mx - state.sx) * 0.05; state.sy += (state.my - state.sy) * 0.05;
    const intro = Math.min(1, state.intro); const e = 1 - Math.pow(1 - intro, 3);
    const sc = state.scroll;

    logo.group.rotation.y = Math.sin(t * 0.45) * 0.38 + state.sx * 0.5 + (1 - e) * -2.2 + sc * 1.2;
    logo.group.rotation.x = Math.sin(t * 0.33) * 0.08 - state.sy * 0.3 + sc * 0.3;
    logo.group.position.y = Math.sin(t * 0.8) * 0.08 + sc * 1.2;
    logo.group.position.z = -sc * 2;
    logo.gear.rotation.z = -t * 0.35;
    logo.group.scale.setScalar(1.02 * (0.6 + 0.4 * e));

    orbit.rotation.z = -0.18 + state.sx * 0.15;
    modules.forEach((o, i) => {
      const a = o.a + t * 0.22;
      o.m.position.set(Math.cos(a) * o.r * e, Math.sin(a) * o.r * e, Math.sin(t * 1.3 + i) * 0.06);
      o.m.rotation.set(t * 0.8 + i, t * 0.6 + i * 0.4, 0);
      const el = labelEls[i];
      if (el) {
        o.m.getWorldPosition(tmp);
        const p = project(tmp, camera, stage.size);
        const front = Math.sin(a) < 0.15; // orbit is tilted: lower half faces the camera
        const overCopy = state.wide && p.x < stage.size.w * 0.54;
        const op = overCopy ? 0 : (front ? 1 : 0.28) * e * (1 - sc * 1.4);
        el.style.transform = `translate3d(${p.x + 14}px, ${p.y - 12}px, 0)`;
        el.style.opacity = Math.max(0, op).toFixed(2);
      }
    });
    particles.rotation.y = t * 0.03 + state.sx * 0.1;
    particles.rotation.x = state.sy * 0.05;
    camera.position.x = state.sx * 0.25; camera.position.y = -state.sy * 0.18;
    camera.lookAt(root.position.x * 0.15, 0, 0);
  }

  return { stage, state, update };
}

export default function mountHero(canvas, { reduced } = {}) {
  const labelsEl = document.querySelector('[data-orbit-labels]');
  const hero = createHeroScene(canvas, { labelsEl });
  const { state } = hero;
  addEventListener('pointermove', (e) => { state.mx = e.clientX / innerWidth - 0.5; state.my = e.clientY / innerHeight - 0.5; }, { passive: true });
  const heroEl = canvas.closest('.hero');
  addEventListener('scroll', () => { state.scroll = Math.min(1, Math.max(0, scrollY / heroEl.offsetHeight)); }, { passive: true });
  if (reduced) { state.intro = 1; hero.update(0); hero.stage.render(); return hero; }
  hero.stage.loop((t, dt) => { state.intro += dt * 0.6; hero.update(t); });
  return hero;
}
