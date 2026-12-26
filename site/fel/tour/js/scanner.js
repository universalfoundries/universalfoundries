// SPDX-License-Identifier: Apache-2.0
// One printer, cut open. Mirror shapes and light paths come from our ray trace (data/optics.json).
import * as THREE from "three";
import { block, glow, mat, solid, swarm, tube } from "./kit.js";

const S = 0.0047, BASE = 1.0; // model units for each mm, and the height of the wafer
export const at = ([x, y, z]) => new THREE.Vector3(-y * S - 0.3, z * S + BASE, x * S);

function mirror(m) {
  const rings = 14, arms = 56, front = [], back = [], index = [], lift = m.up ? -1 : 1;
  const sag = (x, y) => { const r2 = x * x + y * y, root = Math.sqrt(Math.max(1e-6, 1 - m.c * m.c * r2)); let s = m.c * r2 / (1 + root), w = r2; for (const a of m.a) { w *= r2; s += a * w; } return s; };
  let deep = lift * -1e9;
  for (let i = 0; i <= rings; i++) for (let j = 0; j < arms; j++) {
    const a = 2 * Math.PI * j / arms, x = m.hx * i / rings * Math.cos(a), y = m.y + m.hy * i / rings * Math.sin(a), z = m.z + sag(x, y);
    front.push(...at([x, y, z]).toArray()); deep = lift > 0 ? Math.max(deep, z) : Math.min(deep, z);
  }
  for (let j = 0; j < arms; j++) { const a = 2 * Math.PI * j / arms; back.push(...at([m.hx * Math.cos(a), m.y + m.hy * Math.sin(a), deep + lift * 16]).toArray()); }
  for (let i = 0; i < rings; i++) for (let j = 0; j < arms; j++) { const a = i * arms + j, b = i * arms + (j + 1) % arms; index.push(a, b, a + arms, b, b + arms, a + arms); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(front, 3)); g.setIndex(index); g.computeVertexNormals();
  const rim = new THREE.BufferGeometry(), edge = front.slice(-arms * 3), v = [], k = [];
  v.push(...edge, ...back, ...at([0, m.y, deep + lift * 16]).toArray());
  for (let j = 0; j < arms; j++) { const n = (j + 1) % arms; k.push(j, n, j + arms, n, n + arms, j + arms, j + arms, n + arms, 2 * arms); }
  rim.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); rim.setIndex(k);
  const flat = rim.toNonIndexed(); flat.computeVertexNormals();
  const out = new THREE.Group();
  out.add(solid(g, mat.mirror), solid(flat, Object.assign(mat.dark.clone(), { side: THREE.DoubleSide })));
  return out;
}

/** The outline of the light between one surface and the next. */
function leg(rays, k, material) {
  const n = rays.length, v = [], index = [];
  for (const r of rays) v.push(...r[k].toArray(), ...r[k + 1].toArray());
  for (let i = 0; i < n; i++) { const a = 2 * i, b = 2 * ((i + 1) % n); index.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(index);
  return new THREE.Mesh(g, material);
}

export function scanner(optics) {
  const g = new THREE.Group();
  g.add(block(10, 0.4, 9, 0, 0, 0), block(10, 8.6, 0.25, 0, 0.4, -4.3), block(0.25, 8.6, 1.8, -4.9, 0.4, -3.4), block(0.25, 8.6, 1.8, 4.9, 0.4, -3.4));
  for (const m of optics.mirrors) {
    g.add(mirror(m));
    const p = at([0, m.y, m.z]); // arm that holds the mirror
    g.add(solid(new THREE.BoxGeometry(0.16, 0.16, 4 - m.hx * S), mat.grey, [p.x, p.y + (m.up ? -0.12 : 0.12), -(4 + m.hx * S) / 2]));
  }
  const places = optics.rays.map((place) => place.map((ray) => ray.map(at)));
  const haze = glow(0.13), thin = glow(0.6);
  for (const place of [places[0], places[2], places[4]]) for (let k = 0; k < 7; k++) g.add(leg(place, k, haze));
  const mid = places[2];
  for (let i = 0; i < 24; i += 4) for (let k = 0; k < 7; k++) g.add(tube([mid[i][k], mid[i][k + 1]], 0.012, thin));

  // light arrives from the hall, turns, and reaches the mask from the other side of straight up
  const hit = mid[0][0], far = at([0, 175, 830]), turn = far.clone(); // mirror image of the way out
  g.add(tube([new THREE.Vector3(0, 2, -5.6), new THREE.Vector3(turn.x, 2, -3), new THREE.Vector3(turn.x, turn.y, 0)], 0.1, glow(0.4)));
  g.add(tube([turn, hit], 0.06, glow(0.4)));
  const m1 = solid(new THREE.BoxGeometry(0.8, 0.1, 0.8), mat.mirror, [turn.x, turn.y - 0.12, 0]), m2 = solid(new THREE.BoxGeometry(0.7, 0.1, 0.9), mat.mirror, [turn.x, 1.88, -3.05]);
  m1.rotation.x = 0.6; m2.rotation.x = -0.9; g.add(m1, m2);

  const mask = new THREE.Group(), wafer = new THREE.Group();
  mask.add(solid(new THREE.BoxGeometry(152 * S, 0.05, 152 * S), mat.dark), solid(new THREE.BoxGeometry(1.5, 0.25, 1.2), mat.white, [0, 0.16, 0]));
  mask.position.set(hit.x, hit.y + 0.03, 0);
  wafer.add(solid(new THREE.CylinderGeometry(150 * S, 150 * S, 0.03, 80), mat.mirror), solid(new THREE.BoxGeometry(1.8, 0.24, 1.8), mat.white, [0, -0.14, 0]));
  const spot = at([0, optics.strip_radius, 0]);
  wafer.position.set(spot.x, BASE - 0.02, 0);
  // fields already printed
  const field = new THREE.PlaneGeometry(33 * S * 0.92, 26 * S * 0.92), done = [];
  for (let i = -4; i <= 4; i++) for (let j = -5; j <= 5; j++) if (Math.hypot(Math.abs(i * 33) + 16, Math.abs(j * 26) + 13) < 150) done.push([i * 33 * S, j * 26 * S]);
  const chips = swarm(field, new THREE.MeshBasicMaterial({ color: 0x7f9dff }), done.length), o = new THREE.Object3D();
  wafer.add(chips);
  g.add(mask, wafer, block(8, 0.5, 3, 0, 0.35, 0, mat.grey), block(6, 0.16, 1.4, hit.x, hit.y + 0.32, 0, mat.white));

  const pulses = swarm(new THREE.SphereGeometry(0.045, 10, 8), mat.blue, 48);
  g.add(pulses);
  return {
    group: g, wafer, mask,
    tick(t) {
      const lap = (t / 1.6) % (done.length + 6), i = Math.min(done.length - 1, Math.floor(lap)), u = lap % 1, scan = (Math.min(1, u / 0.7) - 0.5) * (i % 2 ? -1 : 1);
      const [x, z] = done[i];
      wafer.position.x = spot.x - x + scan * 33 * S; wafer.position.z = -z;
      mask.position.x = hit.x - scan * 132 * S; // four times as far, the other way
      done.forEach(([a, b], k) => { o.position.set(a, 0.017, b); o.rotation.x = -Math.PI / 2; o.scale.setScalar(k < i || (k === i && u > 0.7) ? 1 : 0.0001); o.updateMatrix(); chips.setMatrixAt(k, o.matrix); });
      chips.instanceMatrix.needsUpdate = true;
      o.rotation.x = 0; o.scale.setScalar(1);
      for (let k = 0; k < 48; k++) { const ray = mid[(k * 5) % 24], w = ((k / 48 + t * 0.09) % 1) * 7, n = Math.floor(w); o.position.lerpVectors(ray[n], ray[n + 1], w - n); o.updateMatrix(); pulses.setMatrixAt(k, o.matrix); }
      pulses.instanceMatrix.needsUpdate = true;
    },
  };
}
