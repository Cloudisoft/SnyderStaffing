// Home hero: the 3D Snyder mark with a spinning gear, orbiting service modules and a particle halo.
import * as THREE from 'three';
import { createStage, project } from './stage.js';
import { createLogoModel, SERVICE_LABELS } from './logo-model.js';

function glowTexture(inner = 'rgba(255,120,30,1)', outer = 'rgba(255,80,0,0)') {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, inner); gr.addColorStop(0.35, 'rgba(255,100,20,.35)'); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createHeroScene(canvas, { labelsEl = null, stageOpts = {}, layout = 'auto' } = {}) {
  const stage = createStage(canvas, { bloom: { strength: 0.5, radius: 0.55, threshold: 0.9 }, ...stageOpts });
  const { scene, camera } = stage;
  camera.position.set(0, 0, 8.2);

  scene.add(new THREE.AmbientLight(0xffffff, 0.08));
  const key = new THREE.DirectionalLight(0xfff1e6, 1.5); key.position.set(-4, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7d9bff, 1.8); rim.position.set(5, 2, -4); scene.add(rim);
  const warm = new THREE.PointLight(0xff6a00, 5, 10, 2); warm.position.set(0, -2.2, 2.5); scene.add(warm);

  const root = new THREE.Group(); scene.add(root);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.3 }));
  halo.scale.set(6.5, 6.5, 1); halo.position.z = -1.6; root.add(halo);

  const logo = createLogoModel({ envIntensity: 0.8 });
  logo.group.scale.setScalar(1.2);
  root.add(logo.group);

  // Orbit rings
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.35, toneMapped: false });
  const orbit = new THREE.Group(); orbit.rotation.set(1.18, 0.12, -0.18); root.add(orbit);
  [2.15, 2.6].forEach((r, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, i ? 0.004 : 0.007, 8, 256), ringMat.clone());
    ring.material.opacity = i ? 0.18 : 0.42; orbit.add(ring);
  });

  // Service modules — glossy rounded tiles riding the orbit.
  const tileGeo = new THREE.BoxGeometry(0.22, 0.22, 0.08, 4, 4, 2);
  const tileMats = [
    new THREE.MeshPhysicalMaterial({ color: 0xff7a1a, metalness: 0.4, roughness: 0.25, clearcoat: 1 }),
    new THREE.MeshPhysicalMaterial({ color: 0xf2f4f8, metalness: 0.1, roughness: 0.2, clearcoat: 1 }),
  ];
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffb070, toneMapped: false });
  const modules = SERVICE_LABELS.map((label, i) => {
    const m = new THREE.Group();
    const tile = new THREE.Mesh(tileGeo, tileMats[i % 2]); m.add(tile);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), lightMat); led.position.set(0.07, 0.07, 0.05); m.add(led);
    orbit.add(m);
    return { m, tile, a: (i / SERVICE_LABELS.length) * Math.PI * 2, r: 2.15, label };
  });

  // Particle halo
  const N = 1800; const pos = new Float32Array(N * 3); const col = new Float32Array(N * 3);
  const cA = new THREE.Color(0xff7a1a), cB = new THREE.Color(0xffe2c8);
  for (let i = 0; i < N; i++) {
    const r = 2.2 + Math.pow(Math.random(), 0.6) * 3.4; const th = Math.random() * Math.PI * 2; const ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.7, r * Math.sin(ph) * Math.sin(th)], i * 3);
    const c = cA.clone().lerp(cB, Math.random()); col.set([c.r, c.g, c.b], i * 3);
  }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.022, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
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
    logo.group.scale.setScalar(1.2 * (0.6 + 0.4 * e));
    halo.material.opacity = 0.26 + Math.sin(t * 1.4) * 0.05;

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
