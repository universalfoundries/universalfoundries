// SPDX-License-Identifier: Apache-2.0
// Two small scenes: the power gap as cubes, and the printer whose mask forms the image.
import * as THREE from "three";
import { block, glow, mat, solid, tube } from "./kit.js";

export const SIDE = Math.cbrt(18600 / 0.25); // the big cube's edge, when the small cube's edge is 1

export function cubes() {
  const g = new THREE.Group(), big = block(SIDE, SIDE, SIDE, SIDE / 2 + 5, 0, -SIDE / 2, new THREE.MeshStandardMaterial({ color: 0x0044ff, roughness: 0.6 }), false);
  const p = [], h = SIDE / 2 + 0.03;
  for (let i = 0; i <= 42; i++) { const k = -SIDE / 2 + i * SIDE / 42; p.push(k, -h, h, k, h, h, -h, k, h, h, k, h, -h, k, -h, -h, k, h, -h, -h, k, -h, h, k, k, h, -h, k, h, h, -h, h, k, h, h, k); }
  const l = new THREE.BufferGeometry(); l.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  big.add(new THREE.LineSegments(l, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })));
  g.add(big, solid(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xe23a12, roughness: 0.6 }), [0, 0.5, 0]));
  return { group: g, tick() {} };
}

export function printer() {
  const g = new THREE.Group(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  g.add(block(26, 0.6, 20, 0, -0.6, 0), block(26, 15, 0.4, 0, 0, -9.8));
  // the beam comes in level, spreads, and turns down
  const cone = new THREE.CylinderGeometry(1.25, 0.12, 11, 40, 1, true), haze = glow(0.42);
  const wide = new THREE.Mesh(cone, haze); wide.rotation.z = Math.PI / 2; wide.position.set(5.5, 12, 0); g.add(wide);
  const m = solid(new THREE.CylinderGeometry(2, 2, 0.35, 60), mat.mirror, [-0.25, 12.2, 0]); m.rotation.z = -Math.PI / 4; g.add(m);
  g.add(tube([V(11, 12, 0), V(13.2, 12, 0)], 0.12, glow(0.8)), block(3, 3, 3, 12.2, 10.5, 0, mat.glass), block(0.5, 10.4, 0.5, 12.2, 0, -3, mat.grey), block(0.5, 12.6, 0.5, -1.6, 0, -4, mat.grey), solid(new THREE.BoxGeometry(0.4, 0.4, 4), mat.grey, [-1.5, 12.5, -2]));
  const down = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 7.6, 40, 1, true), haze); down.position.set(0, 8.1, 0); g.add(down);
  // the mask: a thin window in a frame
  const frame = new THREE.Shape().absarc(0, 0, 4.2, 0, 2 * Math.PI), hole = new THREE.Path().moveTo(-1.3, -1.65).lineTo(1.3, -1.65).lineTo(1.3, 1.65).lineTo(-1.3, 1.65).closePath();
  frame.holes.push(hole);
  const ringed = solid(new THREE.ExtrudeGeometry(frame, { depth: 0.3, bevelEnabled: false, curveSegments: 60 }), mat.dark, [0, 4.1, 0]); ringed.rotation.x = Math.PI / 2; ringed.position.y = 4.4; g.add(ringed);
  const noise = document.createElement("canvas"); noise.width = noise.height = 96;
  const q = noise.getContext("2d"); let s = 7;
  for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { s = (s * 16807) % 2147483647; const v = s % 5 < 2 ? 235 : 120; q.fillStyle = `rgb(${v},${v + 6},${v + 14})`; q.fillRect(x, y, 1, 1); }
  const tex = new THREE.CanvasTexture(noise); tex.magFilter = THREE.NearestFilter; tex.colorSpace = THREE.SRGBColorSpace;
  const film = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.3), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); film.rotation.x = -Math.PI / 2; film.position.y = 4.24; g.add(film);
  for (const [x, z] of [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]]) g.add(block(0.4, 4.05, 0.4, x * 0.85, 0.02, z * 0.85, mat.grey));
  const wafer = new THREE.Group();
  wafer.add(solid(new THREE.CylinderGeometry(6, 6, 0.12, 100), mat.mirror, [0, 2.66, 0]), solid(new THREE.CylinderGeometry(4.5, 4.5, 0.5, 60), mat.white, [0, 2.3, 0]));
  const spots = [];
  for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) if (Math.hypot(Math.abs(i) * 1.2 + 0.6, Math.abs(j) * 1.5 + 0.7) < 5.8) { const c = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.36), new THREE.MeshBasicMaterial({ color: 0x7f9dff })); c.rotation.x = -Math.PI / 2; c.position.set(i * 1.2, 2.73, j * 1.5); wafer.add(c); spots.push(c); }
  g.add(wafer, block(14, 1.6, 9, 0, 0, 0, mat.white));
  const out = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.5, 1.36), glow(0.4)); out.position.set(0, 3.45, 0); g.add(out);
  return {
    group: g,
    tick(t) {
      const lap = (t / 0.9) % (spots.length + 4), i = Math.min(spots.length - 1, Math.floor(lap)), u = lap % 1, a = spots[i].position, b = spots[Math.min(spots.length - 1, i + 1)].position, k = THREE.MathUtils.smoothstep(u, 0.55, 1);
      wafer.position.x = -(a.x + (b.x - a.x) * k); wafer.position.z = -(a.z + (b.z - a.z) * k);
      haze.opacity = u < 0.55 ? 0.45 : 0.18; out.visible = u < 0.55;
      spots.forEach((c, n) => { c.visible = n < i || (n === i && u > 0.3); });
    },
  };
}
