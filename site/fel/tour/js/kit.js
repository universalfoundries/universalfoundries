// SPDX-License-Identifier: Apache-2.0
// Shared colours, materials and small shapes for the paper-model look.
import * as THREE from "three";

export const BLUE = 0x0044ff, RED = 0xe23a12, INK = 0x09090b, GROUND = 0xe9eaec, NIGHT = 0x05070d;
const paint = (color, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...more });
export const mat = {
  white: paint(0xf6f7f9), grey: paint(0xc3c7ce), dark: paint(0x23262d, { roughness: 0.5 }), ground: paint(0xc9cdd4, { roughness: 1 }),
  metal: paint(0x9aa3b2, { roughness: 0.32, metalness: 0.55, side: THREE.DoubleSide }), mirror: paint(0xdfe6f2, { roughness: 0.12, metalness: 0.7, side: THREE.DoubleSide }),
  red: new THREE.MeshBasicMaterial({ color: RED }), blue: new THREE.MeshBasicMaterial({ color: BLUE }),
  glass: new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false }),
  line: new THREE.LineBasicMaterial({ color: 0x5b6270 }),
};
export const glow = (opacity, color = BLUE) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });

export function solid(geometry, material, at = [0, 0, 0], shadow = true) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...at);
  m.castShadow = shadow && !material.transparent;
  m.receiveShadow = true;
  return m;
}

/** A box that stands on y, with drawn edges. */
export function block(w, h, d, x, y, z, material = mat.white, edges = true) {
  const g = new THREE.BoxGeometry(w, h, d);
  const m = solid(g, material, [x, y + h / 2, z]);
  if (edges) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), mat.line));
  return m;
}

export function tube(points, radius, material, closed = false) {
  const path = new THREE.CurvePath();
  for (let i = 1; i < points.length; i++) path.add(new THREE.LineCurve3(points[i - 1], points[i]));
  return solid(new THREE.TubeGeometry(points.length > 2 ? new THREE.CatmullRomCurve3(points, closed, "catmullrom", 0) : path, Math.max(2, points.length * 4), radius, 10), material, [0, 0, 0], false);
}

/** Many copies of one shape, moved each frame. */
export function swarm(geometry, material, count) {
  const m = new THREE.InstancedMesh(geometry, material, count);
  m.frustumCulled = false;
  return m;
}
