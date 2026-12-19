// Shared renderer setup: physically-based lighting, studio environment reflections and bloom.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * A dark product-photography studio used only for reflections: a black cyclorama lit by a few
 * soft boxes (warm key strip, cool rim strip, faint top panel). Metal and lacquer pick up crisp,
 * believable highlights instead of the flat grey glare of a bright room.
 */
export function studioEnvironment(renderer, { warm = 0xffe2c6, cool = 0x9db4ff } = {}) {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x020203);
  const panel = (w, h, color, intensity, pos, look) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(...look); env.add(m);
  };
  panel(2.2, 7, warm, 3.2, [-5, 2, 4], [0, 0, 0]);     // key strip, front-left
  panel(1.2, 7, cool, 2.0, [6, 1, -3], [0, 0, 0]);     // rim strip, back-right
  panel(8, 3, 0xffffff, 0.55, [0, 7, 0], [0, 0, 0]);   // soft top panel
  panel(10, 2, 0xff6a1a, 0.18, [0, -5, 2], [0, 0, 0]); // faint warm bounce from the floor
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.02).texture;
  pmrem.dispose();
  return tex;
}

export function createStage(canvas, { fov = 35, bloom = null, maxDpr = 1.75, alpha = true, preserve = false, fixedSize = null } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance', preserveDrawingBuffer: preserve });
  renderer.toneMapping = THREE.NeutralToneMapping; // Khronos PBR Neutral: keeps brand colours true, rolls off highlights softly
  renderer.toneMappingExposure = 0.8;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  // Post-processing only where a soft bloom is wanted on an opaque frame (the offline videos).
  // Everything else renders straight to the canvas, which keeps the browser's MSAA and true transparency.
  const bloomPass = bloom && !alpha ? new UnrealBloomPass(new THREE.Vector2(256, 256), bloom.strength, bloom.radius, bloom.threshold) : null;
  let composer = null;
  if (bloomPass) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }
  const draw = () => (composer ? composer.render() : renderer.render(scene, camera));

  const size = { w: 1, h: 1 };
  const resize = () => {
    const w = fixedSize ? fixedSize[0] : canvas.clientWidth || canvas.parentElement.clientWidth;
    const h = fixedSize ? fixedSize[1] : canvas.clientHeight || canvas.parentElement.clientHeight;
    if (!w || !h) return;
    size.w = w; size.h = h;
    const dpr = fixedSize ? 1 : Math.min(devicePixelRatio || 1, maxDpr);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(w, h); }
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
      draw();
    };
    tick();
  };

  return { THREE, renderer, scene, camera, composer, bloomPass, resize, size, loop, render: draw };
}

/** Runs fn(isLight) now and whenever the visitor switches between light and dark mode. */
export function onTheme(fn) {
  const run = () => fn(document.documentElement.dataset.theme === 'light');
  run(); addEventListener('themechange', run);
}

/** Projects a world position to CSS pixels inside the canvas. */
export function project(v, camera, size, out = new THREE.Vector3()) {
  out.copy(v).project(camera);
  return { x: (out.x * 0.5 + 0.5) * size.w, y: (-out.y * 0.5 + 0.5) * size.h, z: out.z };
}
