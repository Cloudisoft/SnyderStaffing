// Shared renderer setup: physically-based lighting, studio environment reflections and bloom.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export function createStage(canvas, { fov = 35, bloom = { strength: 0.7, radius: 0.6, threshold: 0.82 }, maxDpr = 1.75, alpha = true, preserve = false, fixedSize = null } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance', preserveDrawingBuffer: preserve });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = bloom ? new UnrealBloomPass(new THREE.Vector2(256, 256), bloom.strength, bloom.radius, bloom.threshold) : null;
  if (bloomPass) composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  const size = { w: 1, h: 1 };
  const resize = () => {
    const w = fixedSize ? fixedSize[0] : canvas.clientWidth || canvas.parentElement.clientWidth;
    const h = fixedSize ? fixedSize[1] : canvas.clientHeight || canvas.parentElement.clientHeight;
    if (!w || !h) return;
    size.w = w; size.h = h;
    const dpr = fixedSize ? 1 : Math.min(devicePixelRatio || 1, maxDpr);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  if (!fixedSize) new ResizeObserver(resize).observe(canvas);

  // Only render while on screen.
  let visible = true;
  if (!fixedSize) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(canvas);

  const loop = (fn) => {
    let last = performance.now(), elapsed = 0;
    const tick = () => {
      requestAnimationFrame(tick);
      const now = performance.now(); const dt = Math.min((now - last) / 1000, 0.05); last = now;
      if (!visible || document.hidden) return;
      elapsed += dt;
      fn(elapsed, dt);
      composer.render();
    };
    tick();
  };

  return { THREE, renderer, scene, camera, composer, bloomPass, resize, size, loop, render: () => composer.render() };
}

/** Projects a world position to CSS pixels inside the canvas. */
export function project(v, camera, size, out = new THREE.Vector3()) {
  out.copy(v).project(camera);
  return { x: (out.x * 0.5 + 0.5) * size.w, y: (-out.y * 0.5 + 0.5) * size.h, z: out.z };
}
