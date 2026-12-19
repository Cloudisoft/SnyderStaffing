// Inner-page hero ornament: the 3D mark floating on the right, wrapped in glass rings. Kept light (no bloom).
import * as THREE from 'three';
import { createStage } from './stage.js';
import { createLogoModel } from './logo-model.js';

export default function mountAmbient(canvas) {
  const stage = createStage(canvas, { bloom: null, maxDpr: 1.5 });
  const { scene, camera } = stage;
  camera.position.set(0, 0, 9);
  scene.add(new THREE.HemisphereLight(0x9aa6c0, 0x120804, 0.25));
  const key = new THREE.DirectionalLight(0xfff0e2, 2); key.position.set(-4, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x86a2ff, 1.2); rim.position.set(5, 2, -4); scene.add(rim);

  const root = new THREE.Group(); scene.add(root);
  const logo = createLogoModel(); logo.group.scale.setScalar(1.1); root.add(logo.group);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.08, transmission: 0, transparent: true, opacity: 0.07, clearcoat: 1 });
  const rings = [2.2, 2.7, 3.2].map((r, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025 - i * 0.006, 16, 200), i === 0 ? new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.3 }) : glass);
    root.add(m); return m;
  });

  const state = { mx: 0, my: 0 };
  addEventListener('pointermove', (e) => { state.mx += ((e.clientX / innerWidth - 0.5) - state.mx) * 0.1; state.my += ((e.clientY / innerHeight - 0.5) - state.my) * 0.1; }, { passive: true });
  const hero = canvas.closest('.page-hero');

  stage.loop((t) => {
    const aspect = stage.size.w / stage.size.h;
    const wide = aspect > 1.2;
    root.visible = wide;
    if (!wide) return;
    const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * aspect;
    root.position.set(halfW * 0.7, 0.3, 0);
    root.scale.setScalar(Math.min(1, halfW / 5));
    const sc = Math.min(1, scrollY / (hero?.offsetHeight || 800));
    logo.group.rotation.y = Math.sin(t * 0.4) * 0.45 + state.mx * 0.6 + sc;
    logo.group.rotation.x = Math.sin(t * 0.3) * 0.1 - state.my * 0.3;
    logo.group.position.y = Math.sin(t * 0.7) * 0.1 + sc;
    logo.gear.rotation.z = -t * 0.3;
    rings.forEach((r, i) => { r.rotation.x = 1.1 + Math.sin(t * 0.3 + i) * 0.2; r.rotation.y = t * (0.1 + i * 0.05) * (i % 2 ? -1 : 1); });
  });
}
