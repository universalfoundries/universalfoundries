// SPDX-License-Identifier: Apache-2.0
// The accelerator, the magnets that make light, and the hall of printers. A model, not to scale.
import * as THREE from "three";
import { RED, block, glow, mat, solid, swarm, tube } from "./kit.js";
import { scanner } from "./scanner.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const AXIS = 2, LINE = 18, BEND = 62, UND = 26, PERIOD = 2.6;
export const HERE = V(116, 0, LINE + 14); // the opened printer

/** The electrons' whole trip, as evenly spaced points with their energy from 0 to 1. */
function trip() {
  const p = [], add = (x, z, e) => p.push([x, z, e]);
  const line = (x0, z0, x1, z1, e0, e1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) * 4); for (let i = 0; i < n; i++) { const t = i / n; add(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, e0 + (e1 - e0) * t); } };
  const arc = (cx, from, e) => { const n = Math.ceil(Math.PI * LINE * 4); for (let i = 0; i < n; i++) { const a = from + Math.PI * i / n; add(cx + LINE * Math.cos(a), LINE * Math.sin(a) * -1, e); } };
  line(84, -28, BEND, -LINE, 0, 0);
  line(BEND, -LINE, -BEND, -LINE, 0, 1);
  arc(-BEND, Math.PI / 2, 1);
  const n = Math.ceil(2 * BEND * 4);
  for (let i = 0; i < n; i++) { const x = -BEND + 2 * BEND * i / n, w = Math.max(0, Math.min(1, (UND - Math.abs(x)) / 1.5)); add(x, LINE + 0.62 * w * Math.sin(2 * Math.PI * x / PERIOD), 1); }
  arc(BEND, -Math.PI / 2, 1);
  line(BEND, -LINE, -BEND, -LINE, 1, 0);
  line(-BEND, -LINE, -84, -28, 0, 0);
  return p;
}

export async function campus(optics) {
  const g = new THREE.Group(), path = trip();
  g.add(block(182, 0.5, 66, 0, -0.5, 0));
  g.add(block(122, 0.5, 66, 153, -0.5, LINE));
  // ring pipe: the arcs and straights
  const pipe = path.filter((_, i) => i % 6 === 0).map(([x, z]) => V(x, AXIS, z));
  for (const [a, b] of [[V(-BEND, 0, 0), 1], [V(BEND, 0, 0), -1]]) {
    const pts = []; for (let i = 0; i <= 40; i++) { const t = -Math.PI / 2 + Math.PI * i / 40; pts.push(V(a.x - b * LINE * Math.cos(t), AXIS, LINE * Math.sin(t))); }
    g.add(tube(pts, 0.42, mat.glass));
    for (let i = 0; i < 9; i++) { const t = -Math.PI / 2 + Math.PI * (i + 0.5) / 9, m = block(3, 2.2, 1.9, a.x - b * LINE * Math.cos(t), AXIS - 1.1, LINE * Math.sin(t), i % 2 ? mat.grey : mat.white); m.rotation.y = b > 0 ? t + Math.PI / 2 : -t + Math.PI / 2; m.material = i % 2 ? mat.grey : mat.white; m.scale.y = 1; open(m); g.add(m); }
  }
  g.add(tube([V(84, AXIS, -28), V(BEND, AXIS, -LINE)], 0.42, mat.glass), tube([V(-BEND, AXIS, -LINE), V(-84, AXIS, -28)], 0.42, mat.glass));
  g.add(tube([V(-BEND, AXIS, LINE), V(-UND, AXIS, LINE)], 0.42, mat.glass), tube([V(UND, AXIS, LINE), V(BEND, AXIS, LINE)], 0.42, mat.glass));
  g.add(block(6, 4, 5, 86, 0, -29), block(5, 5, 6, -86, 0, -29, mat.dark));

  // superconducting cavities in vessels cut open toward the outside
  const cells = [];
  for (let i = 0; i <= 28 * 8; i++) cells.push(new THREE.Vector2(0.34 + 0.5 * Math.sin(Math.PI * i / 8) ** 2, -5 + 10 * i / 224));
  const cavity = new THREE.LatheGeometry(cells, 30, -0.2, Math.PI * 1.25), shell = new THREE.CylinderGeometry(1.75, 1.75, 11.6, 40, 1, true, Math.PI * 0.42, Math.PI * 0.98);
  for (let i = 0; i < 9; i++) {
    const x = -BEND + 10 + i * 13, m = new THREE.Group(); // the lathe axis lies along x
    const a = solid(cavity, mat.metal), b = solid(shell, Object.assign(mat.white.clone(), { side: THREE.DoubleSide }));
    m.add(a, b);
    for (const y of [-5.8, 5.8]) { const r = solid(new THREE.TorusGeometry(1.75, 0.12, 8, 40), mat.grey, [0, y, 0]); r.rotation.x = Math.PI / 2; m.add(r); }
    m.rotation.set(Math.PI, 0, Math.PI / 2);
    m.position.set(x, AXIS, -LINE);
    g.add(m);
    g.add(block(1, 0.3, 3, x - 4, 0, -LINE, mat.grey), block(1, 0.3, 3, x + 4, 0, -LINE, mat.grey));
  }

  // two rows of magnets, poles alternating; the upper row is glass so the beam shows
  const half = PERIOD / 2, n = Math.round(2 * UND / half);
  for (let i = 0; i < n; i++) {
    const x = -UND + (i + 0.5) * half;
    g.add(block(half * 0.94, 1.0, 2.6, x, AXIS - 1.65, LINE, i % 2 ? mat.dark : mat.white));
    const top = block(half * 0.94, 1.0, 2.6, x, AXIS + 0.65, LINE, i % 2 ? Object.assign(mat.dark.clone(), { transparent: true, opacity: 0.22, depthWrite: false }) : mat.glass);
    g.add(top);
  }
  g.add(block(2 * UND + 2, 0.35, 3.6, 0, 0, LINE, mat.grey));

  // light grows along the magnets, then runs to the hall
  const grow = []; for (let i = 0; i <= 60; i++) grow.push(new THREE.Vector2(0.012 + 0.34 * Math.exp((i / 60 - 1) * 5), -UND + 2 * UND * i / 60));
  const beam = new THREE.Mesh(new THREE.LatheGeometry(grow, 24), glow(0.55));
  beam.rotation.z = -Math.PI / 2; beam.position.set(0, AXIS, LINE);
  g.add(beam, tube([V(UND, AXIS, LINE), V(206, AXIS, LINE)], 0.3, glow(0.6)));
  g.add(block(5, 3.2, 3.2, 80, 0.3, LINE, mat.glass));

  const weave = path.filter(([x, z], i) => Math.abs(z - LINE) < 0.7 && Math.abs(x) < UND + 1 && i % 2 === 0).map(([x, z]) => V(x, AXIS, z));
  g.add(solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(weave), weave.length * 2, 0.045, 6), mat.red, [0, 0, 0], false));

  // twelve printers, two rows
  const ways = [];
  const inside = scanner(optics);
  for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
    const x = 116 + i * 16, z = LINE + side * 14, turn = V(x - 7, AXIS, LINE), end = V(x, AXIS, LINE + side * 8.4);
    ways.push([turn, end]);
    g.add(tube([turn, end], 0.13, glow(0.6)));
    const m = block(1.5, 0.9, 0.3, x - 7, AXIS - 0.45, LINE + side * 0.45, mat.dark); m.rotation.y = -side * 0.4; g.add(m);
    if (i === 0 && side === 1) { inside.group.position.copy(HERE); g.add(inside.group); continue; }
    g.add(block(10, 8, 9, x, 0, z), block(4, 1.4, 5, x - 1, 8, z, mat.grey), block(3.4, 4.5, 2, x + 3, 0, z + side * 5.4, mat.grey));
  }

  const bunches = swarm(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }), 110);
  const flashes = swarm(new THREE.SphereGeometry(1, 12, 8), mat.blue, 60);
  g.add(bunches, flashes);
  const o = new THREE.Object3D(), pale = new THREE.Color(0xe9b9a8), hot = new THREE.Color(RED), c = new THREE.Color();
  const gap = path.length / 110;
  return {
    group: g, inside,
    tick(t) {
      for (let i = 0; i < 110; i++) {
        const [x, z, e] = path[Math.floor((i * gap + t * 46) % path.length)];
        o.position.set(x, AXIS, z); const s = 0.17 + 0.13 * e; o.scale.set(s * 1.5, s, s); o.updateMatrix();
        bunches.setMatrixAt(i, o.matrix); bunches.setColorAt(i, c.copy(pale).lerp(hot, e));
      }
      for (let i = 0; i < 60; i++) {
        const u = (i / 60 + t * 0.12) % 1;
        if (i < 24) { const w = (i / 24 + t * 0.14) % 1; o.position.set(UND + w * 172, AXIS, LINE); o.scale.set(1.1, 0.3, 0.3); o.rotation.set(0, 0, 0); }
        else { const [a, b] = ways[i % 12]; o.position.lerpVectors(a, b, (u * 5 + i * 0.37) % 1); o.scale.setScalar(0.2); }
        o.updateMatrix(); flashes.setMatrixAt(i, o.matrix); o.rotation.set(0, 0, 0);
      }
      bunches.instanceMatrix.needsUpdate = flashes.instanceMatrix.needsUpdate = true; bunches.instanceColor.needsUpdate = true;
      inside.tick(t);
    },
  };
}

/** Make a bend magnet see-through enough to show the bunches inside it. */
function open(m) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.55; m.material.depthWrite = false; m.castShadow = false; }
