// Ecosystem: a glossy core wired to every capability, with data pulses travelling the connections.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createStage, project, onTheme } from './stage.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createLogoModel } from './logo-model.js';
import iUsers from 'lucide-static/icons/users.svg?raw';
import iWallet from 'lucide-static/icons/wallet.svg?raw';
import iBot from 'lucide-static/icons/bot.svg?raw';
import iContact from 'lucide-static/icons/contact.svg?raw';
import iCloud from 'lucide-static/icons/cloud.svg?raw';
import iBlocks from 'lucide-static/icons/blocks.svg?raw';
import iGlobe from 'lucide-static/icons/globe.svg?raw';
import iWorkflow from 'lucide-static/icons/workflow.svg?raw';
import iShield from 'lucide-static/icons/shield-check.svg?raw';
import iRocket from 'lucide-static/icons/rocket.svg?raw';
import iGrad from 'lucide-static/icons/graduation-cap.svg?raw';

const NODES = ['Staffing', 'Payroll', 'AI Agents', 'CRM', 'SaaS', 'Modules', 'Websites', 'Automation', 'Background', 'MVP', 'Training'];
const ICONS = [iUsers, iWallet, iBot, iContact, iCloud, iBlocks, iGlobe, iWorkflow, iShield, iRocket, iGrad];

/** Draws a Lucide icon (orange stroke) into a transparent texture for the face of a node tile. */
function iconTexture(svg, color = '#ff8a3a') {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const src = svg.replace(/<!--.*?-->/s, '').replace(/currentColor/g, color).replace(/stroke-width="2"/, 'stroke-width="1.75"');
  const img = new Image();
  img.onload = () => { c.getContext('2d').drawImage(img, 40, 40, 176, 176); tex.needsUpdate = true; };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  return tex;
}

export function createEcoScene(canvas, { labelsEl = null, interactive = true, stageOpts = {} } = {}) {
  const stage = createStage(canvas, { fov: 38, ...stageOpts });
  const { scene, camera, renderer } = stage;
  camera.position.set(0, 1.6, 9.5);

  scene.add(new THREE.HemisphereLight(0x9aa6c0, 0x120804, 0.3));
  const key = new THREE.DirectionalLight(0xfff0e0, 2); key.position.set(-3, 6, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x86a2ff, 1.2); rim.position.set(4, -2, -5); scene.add(rim);

  const world = new THREE.Group(); scene.add(world);
  const core = createLogoModel(); core.group.scale.setScalar(0.95); world.add(core.group);

  // Each capability is a small machined tile (graphite lacquer, orange edge) carrying its icon.
  const tileGeo = new RoundedBoxGeometry(0.5, 0.5, 0.12, 5, 0.09);
  const tileMat = new THREE.MeshPhysicalMaterial({ color: 0x1a1d24, metalness: 0.55, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.08 });
  const edgeGeo = new RoundedBoxGeometry(0.54, 0.54, 0.08, 5, 0.1);
  const edgeMat = new THREE.MeshPhysicalMaterial({ color: 0xff5a0a, metalness: 0.2, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.06 });
  const faceGeo = new THREE.PlaneGeometry(0.42, 0.42);
  onTheme((light) => {
    tileMat.color.set(light ? 0xf7f5f1 : 0x1a1d24); tileMat.metalness = light ? 0 : 0.55; tileMat.roughness = light ? 0.3 : 0.34;
    stage.renderer.toneMappingExposure = light ? 0.9 : 0.8;
  });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.16, depthWrite: false });
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffa86a });

  const nodes = []; const curves = []; const pulses = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  NODES.forEach((name, i) => {
    const y = 1 - (i / (NODES.length - 1)) * 2; const r = Math.sqrt(1 - y * y); const th = golden * i;
    const p = new THREE.Vector3(Math.cos(th) * r, y * 0.62, Math.sin(th) * r).multiplyScalar(3.4);
    const g = new THREE.Group(); g.position.copy(p);
    const tile = new THREE.Group();
    tile.add(new THREE.Mesh(tileGeo, tileMat));
    const edge = new THREE.Mesh(edgeGeo, edgeMat); edge.position.z = -0.03; tile.add(edge);
    const face = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: iconTexture(ICONS[i]), transparent: true, depthWrite: false }));
    face.position.z = 0.062; tile.add(face);
    g.add(tile); world.add(g);
    nodes.push({ g, tile, name, i });
    const mid = p.clone().multiplyScalar(0.5).add(new THREE.Vector3(0, 0.6, 0));
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), mid, p);
    curves.push(curve);
    world.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.008, 6, false), lineMat));
    for (let k = 0; k < 2; k++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), pulseMat); world.add(s);
      pulses.push({ s, curve, off: Math.random(), speed: 0.18 + Math.random() * 0.15, dir: k ? 1 : -1 });
    }
  });
  // Ring links between neighbouring nodes — "nothing is siloed".
  nodes.forEach((n, i) => {
    const m = nodes[(i + 3) % nodes.length];
    const c = new THREE.LineCurve3(n.g.position, m.g.position);
    world.add(new THREE.Mesh(new THREE.TubeGeometry(c, 8, 0.004, 4, false), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, depthWrite: false })));
  });

  // Star dust
  const N = 900; const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(4 + Math.random() * 6); pos.set([v.x, v.y, v.z], i * 3); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  world.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffb27a, size: 0.018, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })));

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
    nodes.forEach((n, i) => {
      // Face the camera, with a gentle independent sway so each tile catches the light.
      n.tile.quaternion.copy(camera.quaternion);
      n.tile.rotateY(Math.sin(t * 0.9 + i) * 0.35); n.tile.rotateX(Math.cos(t * 0.7 + i * 1.3) * 0.18);
    });
    pulses.forEach((p) => { const u = (p.off + t * p.speed) % 1; p.s.position.copy(p.curve.getPoint(p.dir > 0 ? u : 1 - u)); });
    if (labels.length) {
      const place = (el, obj, dy) => {
        obj.getWorldPosition(tmp); const pr = project(tmp, camera, stage.size);
        const depth = tmp.clone().applyMatrix4(camera.matrixWorldInverse).z;
        el.style.transform = `translate3d(calc(${pr.x}px - 50%), ${pr.y + dy}px, 0)`;
        el.style.opacity = THREE.MathUtils.clamp(1.4 + (depth + 9.5) * 0.35, 0.25, 1).toFixed(2);
      };
      place(labels[0], core.group, 70);
      nodes.forEach((n, i) => place(labels[i + 1], n.g, 34));
    }
  }
  return { stage, update };
}

export default function mountEco(canvas) {
  const eco = createEcoScene(canvas, { labelsEl: canvas.parentElement.querySelector('[data-eco-labels]') });
  eco.stage.loop((t) => eco.update(t));
  return eco;
}
