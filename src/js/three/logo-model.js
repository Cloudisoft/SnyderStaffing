// 3D version of the Snyder mark: bevelled metallic gear, dark glass core and a sculpted person bust.
// Coordinates follow the 2D logo (200×200 viewBox, centre 100,100) scaled to 1 unit = 100px.
import * as THREE from 'three';

const toV = (x, y) => new THREE.Vector2((x - 100) / 100, -(y - 100) / 100);

function gearShape(teeth = 12, rOuter = 0.96, rRoot = 0.8, rHole = 0.56) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step + Math.PI / 2;
    [[rRoot, -0.5], [rRoot, -0.26], [rOuter, -0.17], [rOuter, 0.17], [rRoot, 0.26]].forEach(([r, k]) => {
      const t = a + step * k; pts.push(new THREE.Vector2(r * Math.cos(t), r * Math.sin(t)));
    });
  }
  shape.setFromPoints(pts);
  const hole = new THREE.Path(); hole.absarc(0, 0, rHole, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

function bezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return new THREE.Vector2(
    u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  );
}

function bustShape(clipR = 0.53) {
  // Shoulders: M58 160 C58 124 74 106 100 106 C126 106 142 124 142 160 Z, clipped to the inner circle.
  const raw = [];
  const segs = [[toV(58, 160), toV(58, 124), toV(74, 106), toV(100, 106)], [toV(100, 106), toV(126, 106), toV(142, 124), toV(142, 160)]];
  segs.forEach((s) => { for (let i = 0; i <= 40; i++) raw.push(bezier(...s, i / 40)); });
  for (let i = 1; i < 40; i++) raw.push(new THREE.Vector2(THREE.MathUtils.lerp(0.42, -0.42, i / 40), -0.6));
  const pts = raw.map((p) => (p.length() > clipR ? p.clone().setLength(clipR) : p));
  return new THREE.Shape(pts);
}

function tieShape() {
  const s = new THREE.Shape();
  [[100, 113], [94.5, 120], [98, 146], [100, 150], [102, 146], [105.5, 120]].forEach(([x, y], i) => {
    const v = toV(x, y); i ? s.lineTo(v.x, v.y) : s.moveTo(v.x, v.y);
  });
  s.closePath();
  return s;
}

export function createLogoModel({ envIntensity = 1 } = {}) {
  const group = new THREE.Group();

  // Materials modelled on real finishes: orange automotive lacquer, satin ceramic, smoked gunmetal.
  const orange = new THREE.MeshPhysicalMaterial({ color: 0xff5a0a, metalness: 0.2, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: envIntensity });
  const white = new THREE.MeshPhysicalMaterial({ color: 0xdde1e8, metalness: 0, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: envIntensity });
  const dark = new THREE.MeshPhysicalMaterial({ color: 0x07080b, metalness: 0.85, roughness: 0.24, clearcoat: 0.6, clearcoatRoughness: 0.12, envMapIntensity: envIntensity });
  const glow = new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.45 });

  const gearGeo = new THREE.ExtrudeGeometry(gearShape(), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.03, bevelSegments: 8, curveSegments: 96 });
  gearGeo.center();
  const gear = new THREE.Mesh(gearGeo, orange);
  gear.castShadow = true;
  group.add(gear);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.575, 0.575, 0.16, 96, 1), dark);
  core.rotation.x = Math.PI / 2;
  group.add(core);

  // Hairline inlay where gear meets core.
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.565, 0.008, 12, 160), glow);
  ring.position.z = 0.09;
  group.add(ring);

  const bust = new THREE.Group();
  const bodyGeo = new THREE.ExtrudeGeometry(bustShape(), { depth: 0.06, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 8, curveSegments: 24 });
  const body = new THREE.Mesh(bodyGeo, white);
  bust.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 64, 48), white);
  head.position.set(0, 0.2, 0.05);
  head.scale.z = 0.7;
  bust.add(head);
  const collar = new THREE.Shape();
  [[89, 106], [100, 121], [111, 106]].forEach(([x, y], i) => { const v = toV(x, y); i ? collar.lineTo(v.x, v.y) : collar.moveTo(v.x, v.y); });
  const collarMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(collar, { depth: 0.02, bevelEnabled: false }), dark);
  collarMesh.position.z = 0.1;
  bust.add(collarMesh);
  const tie = new THREE.Mesh(new THREE.ExtrudeGeometry(tieShape(), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.008, bevelSegments: 3 }), orange);
  tie.position.z = 0.115;
  bust.add(tie);
  bust.position.z = 0.03;
  group.add(bust);

  return { group, gear, core, bust, ring, materials: { orange, white, dark, glow } };
}

export const SERVICE_LABELS = ['MVP', 'Staffing', 'Background', 'CRM', 'Websites', 'Interview', 'SaaS', 'Resume', 'Modules', 'Payroll', 'Co-Recruit', 'AI Agents', 'AI Dev'];
