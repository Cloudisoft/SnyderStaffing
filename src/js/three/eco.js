// Ecosystem: a glossy core wired to every capability, with data pulses travelling the connections.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createStage, project } from './stage.js';
import { createLogoModel } from './logo-model.js';

const NODES = ['Staffing', 'Payroll', 'AI Agents', 'CRM', 'SaaS', 'Modules', 'Websites', 'Automation', 'Background', 'MVP', 'Training'];

export function createEcoScene(canvas, { labelsEl = null, interactive = true, stageOpts = {} } = {}) {
  const stage = createStage(canvas, { fov: 38, bloom: { strength: 0.45, radius: 0.5, threshold: 0.92 }, ...stageOpts });
  const { scene, camera, renderer } = stage;
  camera.position.set(0, 1.6, 9.5);

  scene.add(new THREE.AmbientLight(0xffffff, 0.2));
  const key = new THREE.DirectionalLight(0xfff0e0, 1.4); key.position.set(-3, 6, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7f9cff, 1.6); rim.position.set(4, -2, -5); scene.add(rim);

  const world = new THREE.Group(); scene.add(world);
  const core = createLogoModel({ envIntensity: 0.8 }); core.group.scale.setScalar(0.95); world.add(core.group);

  const nodeMat = new THREE.MeshPhysicalMaterial({ color: 0x1a1d25, metalness: 0.6, roughness: 0.2, clearcoat: 1 });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xff8a3a, toneMapped: false });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.28, toneMapped: false });
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffd0a0, toneMapped: false });

  const nodes = []; const curves = []; const pulses = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  NODES.forEach((name, i) => {
    const y = 1 - (i / (NODES.length - 1)) * 2; const r = Math.sqrt(1 - y * y); const th = golden * i;
    const p = new THREE.Vector3(Math.cos(th) * r, y * 0.62, Math.sin(th) * r).multiplyScalar(3.4);
    const g = new THREE.Group(); g.position.copy(p);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), nodeMat));
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.012, 8, 64), ringMat); g.add(halo);
    world.add(g);
    nodes.push({ g, halo, name });
    const mid = p.clone().multiplyScalar(0.5).add(new THREE.Vector3(0, 0.6, 0));
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), mid, p);
    curves.push(curve);
    world.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.008, 6, false), lineMat));
    for (let k = 0; k < 2; k++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), pulseMat); world.add(s);
      pulses.push({ s, curve, off: Math.random(), speed: 0.18 + Math.random() * 0.15, dir: k ? 1 : -1 });
    }
  });
  // Ring links between neighbouring nodes — "nothing is siloed".
  nodes.forEach((n, i) => {
    const m = nodes[(i + 3) % nodes.length];
    const c = new THREE.LineCurve3(n.g.position, m.g.position);
    world.add(new THREE.Mesh(new THREE.TubeGeometry(c, 8, 0.004, 4, false), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08 })));
  });

  // Star dust
  const N = 900; const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(4 + Math.random() * 6); pos.set([v.x, v.y, v.z], i * 3); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  world.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffb27a, size: 0.025, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })));

  let controls = null;
  if (interactive) {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false; controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = 0.06;
    controls.autoRotate = true; controls.autoRotateSpeed = 0.6; controls.minPolarAngle = 0.9; controls.maxPolarAngle = 2.1;
  }

  const labels = [];
  if (labelsEl) {
    labelsEl.innerHTML = `<span class="core">Snyder</span>` + NODES.map((n) => `<span>${n}</span>`).join('');
    labels.push(...labelsEl.children);
  }
  const tmp = new THREE.Vector3();

  function update(t) {
    if (controls) controls.update(); else { world.rotation.y = t * 0.18; }
    core.gear.rotation.z = -t * 0.4;
    core.group.quaternion.copy(camera.quaternion);
    nodes.forEach((n, i) => { n.halo.quaternion.copy(camera.quaternion); n.halo.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.12); });
    pulses.forEach((p) => { const u = (p.off + t * p.speed) % 1; p.s.position.copy(p.curve.getPoint(p.dir > 0 ? u : 1 - u)); });
    if (labels.length) {
      const place = (el, obj, dy) => {
        obj.getWorldPosition(tmp); const pr = project(tmp, camera, stage.size);
        const depth = tmp.clone().applyMatrix4(camera.matrixWorldInverse).z;
        el.style.transform = `translate3d(calc(${pr.x}px - 50%), ${pr.y + dy}px, 0)`;
        el.style.opacity = THREE.MathUtils.clamp(1.4 + (depth + 9.5) * 0.35, 0.25, 1).toFixed(2);
      };
      place(labels[0], core.group, 70);
      nodes.forEach((n, i) => place(labels[i + 1], n.g, 18));
    }
  }
  return { stage, update };
}

export default function mountEco(canvas) {
  const eco = createEcoScene(canvas, { labelsEl: canvas.parentElement.querySelector('[data-eco-labels]') });
  eco.stage.loop((t) => eco.update(t));
  return eco;
}
