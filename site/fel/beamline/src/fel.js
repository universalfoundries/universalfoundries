// Universal Foundries modifications to Amir Hirsch's tour. See NOTICE and physics/README.md.
import { clamp, DEFAULT_BEAM, derive, ME_GEV, stageGain, STAGE1, STAGE2 } from './fel-physics.mjs';
import { getGL, resize, slider, button, legend } from './glutil.js';

const TAU = Math.PI * 2;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function add(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function mul(a, s) {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function norm(a) {
  const m = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / m, a[1] / m, a[2] / m];
}

function matMul(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

function perspective(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) / (near - far);
  out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
  return out;
}

function lookAt(eye, center, up) {
  const z = norm(sub(eye, center));
  const x = norm(cross(up, z));
  const y = cross(z, x);
  const out = new Float32Array(16);
  out[0] = x[0]; out[4] = x[1]; out[8] = x[2]; out[12] = -dot(x, eye);
  out[1] = y[0]; out[5] = y[1]; out[9] = y[2]; out[13] = -dot(y, eye);
  out[2] = z[0]; out[6] = z[1]; out[10] = z[2]; out[14] = -dot(z, eye);
  out[3] = 0; out[7] = 0; out[11] = 0; out[15] = 1;
  return out;
}

const IDENTITY = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

function transform(m, p) {
  const x = p[0], y = p[1], z = p[2];
  const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
  const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
  const cz = m[2] * x + m[6] * y + m[10] * z + m[14];
  const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [cx / cw, cy / cw, cz / cw, cw];
}

function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function basisBetween(a, b) {
  const axis = norm(sub(b, a));
  const pick = Math.abs(axis[1]) < 0.92 ? [0, 1, 0] : [0, 0, 1];
  const u = norm(cross(axis, pick));
  const v = cross(axis, u);
  return { axis, u, v };
}

function makeRenderer(gl) {
  const vs = `#version 300 es
    layout(location = 0) in vec3 aPos;
    layout(location = 1) in vec4 aColor;
    layout(location = 2) in float aSize;
    uniform mat4 uMvp;
    uniform float uPointScale;
    out vec4 vColor;
    void main() {
      vec4 clip = uMvp * vec4(aPos, 1.0);
      gl_Position = clip;
      gl_PointSize = clamp(aSize * uPointScale / max(0.35, clip.w), 2.0, 30.0);
      vColor = aColor;
    }`;
  const fs = `#version 300 es
    precision highp float;
    in vec4 vColor;
    uniform int uPointMode;
    out vec4 frag;
    void main() {
      vec4 c = vColor;
      if (uPointMode == 1) {
        vec2 d = gl_PointCoord * 2.0 - 1.0;
        float r = dot(d, d);
        if (r > 1.0) discard;
        c.a *= smoothstep(1.0, 0.12, r);
        c.rgb += 0.25 * smoothstep(0.35, 0.0, r);
      }
      frag = c;
    }`;

  const compile = (type, src) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));

  const vao = gl.createVertexArray();
  const buf = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 8 * 4, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 8 * 4, 3 * 4);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 8 * 4, 7 * 4);

  return {
    draw(vertices, mode, mvp, pointMode = false) {
      if (!vertices.length) return;
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW);
      gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uMvp'), false, mvp);
      gl.uniform1f(gl.getUniformLocation(prog, 'uPointScale'), gl.canvas.height * 0.045);
      gl.uniform1i(gl.getUniformLocation(prog, 'uPointMode'), pointMode ? 1 : 0);
      gl.drawArrays(mode, 0, vertices.length / 8);
    },
  };
}

function pushVertex(buf, p, color, size = 1) {
  buf.push(p[0], p[1], p[2], color[0], color[1], color[2], color[3], size);
}

function pushLine(lines, a, b, color) {
  pushVertex(lines, a, color);
  pushVertex(lines, b, color);
}

function pushLineStrip(lines, pts, color) {
  for (let i = 1; i < pts.length; i++) pushLine(lines, pts[i - 1], pts[i], color);
}

function shade(color, f) {
  return [color[0] * f, color[1] * f, color[2] * f, color[3]];
}

function fade(color, f) {
  return [color[0], color[1], color[2], color[3] * f];
}

function pushQuad(tris, a, b, c, d, color) {
  pushVertex(tris, a, color);
  pushVertex(tris, b, color);
  pushVertex(tris, c, color);
  pushVertex(tris, a, color);
  pushVertex(tris, c, color);
  pushVertex(tris, d, color);
}

function pushBox(tris, center, size, color) {
  const [cx, cy, cz] = center;
  const [sx, sy, sz] = size.map(v => v / 2);
  const p = [
    [cx - sx, cy - sy, cz - sz], [cx + sx, cy - sy, cz - sz],
    [cx + sx, cy + sy, cz - sz], [cx - sx, cy + sy, cz - sz],
    [cx - sx, cy - sy, cz + sz], [cx + sx, cy - sy, cz + sz],
    [cx + sx, cy + sy, cz + sz], [cx - sx, cy + sy, cz + sz],
  ];
  pushQuad(tris, p[0], p[1], p[2], p[3], shade(color, 0.72));
  pushQuad(tris, p[4], p[7], p[6], p[5], shade(color, 0.95));
  pushQuad(tris, p[0], p[4], p[5], p[1], shade(color, 0.62));
  pushQuad(tris, p[3], p[2], p[6], p[7], shade(color, 1.12));
  pushQuad(tris, p[1], p[5], p[6], p[2], shade(color, 0.85));
  pushQuad(tris, p[0], p[3], p[7], p[4], shade(color, 0.78));
}

// A flat plate whose plane is spanned by unit vectors u (width) and v (height).
function pushPlate(tris, lines, center, u, v, w, h, color, outline = true) {
  const du = mul(u, w / 2), dv = mul(v, h / 2);
  const a = add(sub(center, du), dv.map(x => -x));
  const b = add(add(center, du), dv.map(x => -x));
  const c = add(add(center, du), dv);
  const d = add(sub(center, du), dv);
  pushQuad(tris, a, b, c, d, color);
  pushQuad(tris, b, a, d, c, shade(color, 0.7));
  if (outline) {
    const oc = [Math.min(1, color[0] * 1.5 + 0.1), Math.min(1, color[1] * 1.5 + 0.1), Math.min(1, color[2] * 1.5 + 0.1), Math.min(1, color[3] + 0.25)];
    pushLineStrip(lines, [a, b, c, d, a], oc);
  }
}

function pushCylinder(tris, lines, a, b, r, color, segments = 24, rings = 5) {
  const { u, v } = basisBetween(a, b);
  const pa = [], pb = [];
  for (let i = 0; i <= segments; i++) {
    const th = i / segments * TAU;
    const off = add(mul(u, Math.cos(th) * r), mul(v, Math.sin(th) * r));
    pa.push(add(a, off));
    pb.push(add(b, off));
  }
  for (let i = 0; i < segments; i++) pushQuad(tris, pa[i], pb[i], pb[i + 1], pa[i + 1], color);
  for (let k = 0; k <= rings; k++) {
    const t = k / rings;
    const ring = [];
    for (let i = 0; i <= segments; i++) {
      const th = i / segments * TAU;
      const off = add(mul(u, Math.cos(th) * r), mul(v, Math.sin(th) * r));
      ring.push(add(add(mul(a, 1 - t), mul(b, t)), off));
    }
    pushLineStrip(lines, ring, [color[0] * 1.25, color[1] * 1.25, color[2] * 1.25, Math.min(0.7, color[3] + 0.18)]);
  }
}

function pushBeam(lines, points, a, b, radius, color, phase = 0) {
  const { u, v } = basisBetween(a, b);
  pushLine(lines, a, b, [color[0], color[1], color[2], Math.min(1, color[3] + 0.28)]);
  for (let i = 0; i < 8; i++) {
    const th = i / 8 * TAU + phase;
    const off = add(mul(u, Math.cos(th) * radius), mul(v, Math.sin(th) * radius));
    pushLine(lines, add(a, off), add(b, off), color);
  }
  for (let i = 0; i < 12; i++) {
    const t = (i + phase / TAU) / 12;
    const th = i * 2.399 + phase;
    const off = add(mul(u, Math.cos(th) * radius * 0.55), mul(v, Math.sin(th) * radius * 0.55));
    pushVertex(points, add(add(mul(a, 1 - t), mul(b, t)), off), [color[0], color[1], color[2], color[3] * 0.9 + 0.05], 3.2);
  }
}

function pushCone(lines, a, b, r0, r1, color) {
  const { u, v } = basisBetween(a, b);
  for (let i = 0; i < 14; i++) {
    const th = i / 14 * TAU;
    const oa = add(mul(u, Math.cos(th) * r0), mul(v, Math.sin(th) * r0));
    const ob = add(mul(u, Math.cos(th) * r1), mul(v, Math.sin(th) * r1));
    pushLine(lines, add(a, oa), add(b, ob), color);
  }
  for (let k = 0; k < 6; k++) {
    const t = k / 5;
    const ring = [];
    const center = add(mul(a, 1 - t), mul(b, t));
    const r = r0 * (1 - t) + r1 * t;
    for (let i = 0; i <= 32; i++) {
      const th = i / 32 * TAU;
      ring.push(add(center, add(mul(u, Math.cos(th) * r), mul(v, Math.sin(th) * r))));
    }
    pushLineStrip(lines, ring, [color[0], color[1], color[2], color[3] * 0.55]);
  }
}

function pushWake(lines, center, scale, time, strength, kp, alpha = 1) {
  for (let r = 0; r < 5; r++) {
    const pts = [];
    const rx = scale[0] * (1 - r * 0.08) * strength;
    const ry = scale[1] * (1 - r * 0.13);
    const rz = scale[2] * (1 - r * 0.13);
    const phase = time * 1.8 + r * 0.7;
    for (let i = 0; i <= 84; i++) {
      const t = i / 84 * TAU;
      pts.push([
        center[0] + Math.cos(t) * rx,
        center[1] + Math.sin(t) * ry * (1 + 0.06 * Math.sin(kp * t)),
        center[2] + Math.sin(t + phase) * rz * 0.72,
      ]);
    }
    pushLineStrip(lines, pts, [0.45, 0.88, 1.0, 0.32 * alpha]);
  }
}

function pushPlasmaParticles(points, x0, x1, radius, count, seed, time, color) {
  const rnd = lcg(seed);
  for (let i = 0; i < count; i++) {
    const x = x0 + rnd() * (x1 - x0);
    const th = rnd() * TAU;
    const rr = Math.sqrt(rnd()) * radius;
    const phase = rnd() * TAU;
    const y = Math.cos(th) * rr + Math.sin(time * 2.3 + phase) * 0.025;
    const z = Math.sin(th) * rr + Math.cos(time * 2.0 + phase) * 0.025;
    pushVertex(points, [x, y, z], color, 2.2 + rnd() * 2.4);
  }
}

function pushElectronBunch(points, center, seed, time, alpha = 1) {
  const rnd = lcg(seed);
  for (let i = 0; i < 54; i++) {
    const x = center[0] + (rnd() - 0.5) * 0.2;
    const y = center[1] + (rnd() - 0.5) * 0.1;
    const z = center[2] + (rnd() - 0.5) * 0.1;
    const pulse = 0.7 + 0.3 * Math.sin(time * 8 + i);
    pushVertex(points, [x, y, z], [1.0, 0.92 * pulse, 0.35, 0.95 * alpha], 3.4);
  }
}

function pushReticle(tris, lines) {
  pushBox(tris, [6.72, 0, 0], [0.08, 1.72, 1.06], [0.18, 0.2, 0.26, 0.9]);
  for (let i = -4; i <= 4; i++) {
    const y = i * 0.18;
    pushLine(lines, [6.66, y, -0.48], [6.66, y, 0.48], [0.75, 0.92, 1.0, 0.72]);
  }
  for (let i = -3; i <= 3; i++) {
    const z = i * 0.16;
    pushLine(lines, [6.65, -0.78, z], [6.65, 0.78, z], [0.75, 0.92, 1.0, 0.72]);
  }
  pushBox(tris, [6.61, -0.24, -0.08], [0.035, 0.42, 0.09], [0.02, 0.03, 0.05, 0.96]);
  pushBox(tris, [6.60, 0.22, 0.16], [0.035, 0.32, 0.12], [0.02, 0.03, 0.05, 0.96]);
  pushBox(tris, [6.59, 0.08, -0.27], [0.035, 0.13, 0.32], [0.02, 0.03, 0.05, 0.96]);
}

// ---------------------------------------------------------------------------
// Coordinates describe the drawing. Only the two wakefield stages are
// read as cm, and the undulator span as m for the single-pass estimate.
// ---------------------------------------------------------------------------

const Z_MIN = -8.4;
const Z_MAX = 7.0;
const GUN = { z0: -8.05, z1: -6.9 };
const CHICANE = { z0: 0.66, z1: 1.22 };
const WIGGLER = { z0: 1.28, z1: 4.14 };
const DUMP_Z = 4.18;
const RETICLE_Z = 6.72;

// ERL alternative: the wakefield stages give way to an SRF linac stretching
// far off to the left — ~4× the plasma pair here, kilometres in reality —
// with a recirculation loop returning the spent bunch for a decelerating
// energy-recovery pass. The injector moves back to feed the new entrance.
const ERL_EXTRA = 18;
const LINAC = { z0: STAGE1.z0 - ERL_EXTRA, z1: STAGE2.z1 };
const ERL_GUN = { z0: GUN.z0 - ERL_EXTRA, z1: GUN.z1 - ERL_EXTRA };
const ERL_Z_MIN = ERL_GUN.z0 - 0.35;

function polylineLengths(pts) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(...sub(pts[i], pts[i - 1])));
  }
  return cum;
}

function polylineAt(pts, cum, u) {
  const d = clamp(u, 0, 1) * cum[cum.length - 1];
  let i = 1;
  while (i < cum.length - 1 && d > cum[i]) i++;
  const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
  return add(pts[i - 1], mul(sub(pts[i], pts[i - 1]), f));
}

const ERL_LOOP_PTS = (() => {
  const pts = [[4.14, 0, 0]];
  for (let i = 0; i <= 24; i++) {
    const a = -Math.PI / 2 + i / 24 * Math.PI;
    pts.push([4.3 + 0.75 * Math.cos(a), 0, 0.75 + 0.75 * Math.sin(a)]);
  }
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI / 2 + i / 24 * Math.PI;
    pts.push([LINAC.z0 - 0.5 + 0.75 * Math.cos(a), 0, 0.75 + 0.75 * Math.sin(a)]);
  }
  pts.push([LINAC.z0, 0, 0]);
  return pts;
})();
const ERL_LOOP_CUM = polylineLengths(ERL_LOOP_PTS);

// Storage-ring alternative (SSMB): a short booster tops up a racetrack ring
// whose main straight reuses the undulator; radiation damping in the bends
// replaces both deceleration and heavy filtering. Runs at ~0.4 GeV → EUV.
const BOOST = { z0: STAGE1.z0, z1: -2.7 };
const RING_PTS = (() => {
  const pts = [[0.6, 0, 0], [4.3, 0, 0]];
  for (let i = 0; i <= 20; i++) {
    const a = -Math.PI / 2 + i / 20 * Math.PI;
    pts.push([4.3 + 0.8 * Math.cos(a), 0, 0.8 + 0.8 * Math.sin(a)]);
  }
  pts.push([0.6, 0, 1.6]);
  for (let i = 0; i <= 20; i++) {
    const a = Math.PI / 2 + i / 20 * Math.PI;
    pts.push([0.6 + 0.8 * Math.cos(a), 0, 0.8 + 0.8 * Math.sin(a)]);
  }
  return pts;
})();
const RING_CUM = polylineLengths(RING_PTS);

const MACHINE_NAME = { wf: 'wakefield stages', erl: 'ERL linac', ring: 'storage ring' };

function smoothRamp(z, a, b) {
  const t = clamp((z - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function energyGeV(z, D) {
  const gun = D.erl ? ERL_GUN : GUN;
  const w = 0.004 + 0.016 * smoothRamp(z, gun.z0, gun.z1)
    + (D.erl
      ? (D.Wf - 0.02) * clamp((z - LINAC.z0) / (LINAC.z1 - LINAC.z0), 0, 1)
      : D.ring
        ? (D.Wf - 0.02) * clamp((z - BOOST.z0) / (BOOST.z1 - BOOST.z0), 0, 1)
        : stageGain(clamp(z - STAGE1.z0, 0, STAGE1.z1 - STAGE1.z0), D)
          + stageGain(clamp(z - STAGE2.z0, 0, STAGE2.z1 - STAGE2.z0), D));
  // Show the incoming energy. The old fixed 5% loss had no beam-power basis.
  return w;
}

function wakeFieldGV(z, time, D) {
  if (D.erl) {
    return z >= LINAC.z0 && z <= LINAC.z1 ? D.Eacc * Math.sin(D.kp * z - time * 6) : 0;
  }
  if (D.ring) {
    return z >= BOOST.z0 && z <= BOOST.z1 ? D.Eacc * Math.sin(D.kp * z - time * 6) : 0;
  }
  let e = 0;
  for (const s of [STAGE1, STAGE2]) {
    if (z >= s.z0 && z <= s.z1) {
      const env = Math.sin(Math.PI * (z - s.z0) / (s.z1 - s.z0));
      e += D.Eacc * env * Math.sin(D.kp * z - time * 6);
    }
  }
  return e;
}

function densityAt(z, D) {
  const lens = 0.5 * D.n * smoothRamp(z, 5.1, 5.28) * (1 - smoothRamp(z, 5.66, 5.84));
  if (D.erl || D.ring) return lens;
  const cell = (s, r) => smoothRamp(z, s.z0 - r, s.z0 + r * 0.6) * (1 - smoothRamp(z, s.z1 - r * 0.6, s.z1 + r));
  return D.n * (cell(STAGE1, 0.25) + cell(STAGE2, 0.25)) + lens;
}

function beamSizeUm(z, D) {
  if (D.erl || D.ring) {
    const gun = D.erl ? ERL_GUN : GUN;
    if (z < gun.z0 || z > WIGGLER.z1) return NaN;
    const g = Math.max(45, energyGeV(z, D) / ME_GEV);
    return 1000 * Math.sqrt(D.betaM * D.emit / g);
  }
  if (z < GUN.z0 || z > WIGGLER.z1) return NaN;
  const W = energyGeV(z, D);
  const g = Math.max(60, W / ME_GEV);
  const matched = s => {
    const sigM = Math.sqrt(1.414 * D.emit / (0.19 * Math.sqrt(D.n) * Math.sqrt(g)));
    const phase = 30 * Math.sqrt(D.n) * (z - s.z0) / Math.sqrt(g / 1500);
    return sigM * (1 + D.mismatch * Math.abs(Math.cos(phase)));
  };
  if (z < GUN.z1) return 260 * (1 - 0.7 * smoothRamp(z, GUN.z0, GUN.z1));
  if (z < STAGE1.z0 - 0.4) return 78 * Math.exp(-(z - GUN.z1) / 0.75) + 2.2;
  if (z < STAGE1.z0) {
    const entryFrom = 78 * Math.exp(-((STAGE1.z0 - 0.4) - GUN.z1) / 0.75) + 2.2;
    return entryFrom + (z - (STAGE1.z0 - 0.4)) / 0.4 * (3.0 - entryFrom);
  }
  if (z <= STAGE1.z1) return matched(STAGE1);
  if (z <= STAGE2.z1) {
    if (z >= STAGE2.z0) return matched(STAGE2);
    const gExit = Math.max(60, energyGeV(STAGE1.z1, D) / ME_GEV);
    const sigE = Math.sqrt(1.414 * D.emit / (0.19 * Math.sqrt(D.n) * Math.sqrt(gExit)));
    const theta = D.emit / (gExit * sigE) * 1e4;
    return Math.hypot(sigE, theta * (z - STAGE1.z1));
  }
  const gExit = Math.max(60, energyGeV(STAGE2.z1, D) / ME_GEV);
  const sigE = Math.sqrt(1.414 * D.emit / (0.19 * Math.sqrt(D.n) * Math.sqrt(gExit)));
  const theta = D.emit / (gExit * sigE) * 1e4;
  const drift = Math.hypot(sigE, theta * (z - STAGE2.z1));
  if (z < WIGGLER.z0) return drift;
  const sigU = 1000 * Math.sqrt(D.betaM * D.emit / g);
  const capture = smoothRamp(z, WIGGLER.z0, WIGGLER.z0 + 0.5);
  const entry = Math.hypot(sigE, theta * (WIGGLER.z0 - STAGE2.z1));
  return entry * (1 - capture) + sigU * capture;
}

// Beam size across the stage-1 → stage-2 gap, with or without the active
// plasma lens that recaptures the diverging bunch.
function gapSigma(z, D, lens) {
  const gExit = Math.max(60, energyGeV(STAGE1.z1, D) / ME_GEV);
  const sigE = Math.sqrt(1.414 * D.emit / (0.19 * Math.sqrt(D.n) * Math.sqrt(gExit)));
  const theta = D.emit / (gExit * sigE) * 1e4;
  const drift = zz => Math.hypot(sigE, theta * (zz - STAGE1.z1));
  const LENS_Z = -2.13;
  if (z <= STAGE1.z1) return sigE;
  if (!lens || z <= LENS_Z) return drift(z);
  const sAtLens = drift(LENS_Z);
  const u = clamp((z - LENS_Z) / (STAGE2.z0 - LENS_Z), 0, 1);
  return sAtLens + (sigE * 0.95 - sAtLens) * (u * u * (3 - 2 * u));
}

function bunchProfileKA(t, D, ped = D.pedestal) {
  const s = D.sigT;
  const main = D.Ipk * Math.exp(-t * t / (2 * s * s));
  const tail = D.Ipk * ped * (
    0.55 * Math.exp(-((t - 3.2 * s) ** 2) / (2 * (2.2 * s) ** 2)) +
    0.35 * Math.exp(-t * t / (2 * (4.5 * s) ** 2))
  );
  return main + tail;
}

function spectrumAU(delta, D, sig = D.sigDelta, ped = D.pedestal) {
  const core = Math.exp(-delta * delta / (2 * sig * sig));
  const tail = ped * 0.7 * (delta < 0 ? Math.exp(delta / 2.0) : Math.exp(-delta * delta / 0.4));
  return core + tail;
}

// The glow traces the optical path even if the model cannot predict gain.
function lightOpacity(z, D) {
  if (!D.fel?.gainM) return 0.35;
  const length = clamp(z, WIGGLER.z0, WIGGLER.z1) - WIGGLER.z0;
  return 0.25 + 0.6 * Math.min(1, Math.exp((length - D.fel.saturationM) / D.fel.gainM));
}

// ---------------------------------------------------------------------------
// Beam trajectory through the machine (scene coordinates)
// ---------------------------------------------------------------------------

function chicaneY(x, disp = 1) {
  if (x <= CHICANE.z0 || x >= CHICANE.z1) return 0;
  return -0.17 * disp * Math.sin(Math.PI * (x - CHICANE.z0) / (CHICANE.z1 - CHICANE.z0));
}

function pathY(x, K, erl = false) {
  let y = chicaneY(x);
  if (x > WIGGLER.z0 && x < WIGGLER.z1) {
    const t = (x - WIGGLER.z0) / (WIGGLER.z1 - WIGGLER.z0);
    const win = smoothRamp(t, 0, 0.08) * (1 - smoothRamp(t, 0.92, 1));
    y += Math.sin(t * TAU * 7) * (0.05 + 0.045 * K) * win;
  }
  if (!erl && x > DUMP_Z) y += -(x - DUMP_Z) * 1.05;
  return y;
}

// ---------------------------------------------------------------------------
// Tour definition
// ---------------------------------------------------------------------------

const TOUR_KNOTS_T = [0, 0.09, 0.21, 0.29, 0.42, 0.52, 0.63, 0.72, 0.85, 0.94, 1.0];
const TOUR_KNOTS_X = [-8.0, -5.4, -5.15, -4.85, STAGE1.z1, STAGE2.z0, STAGE2.z1, WIGGLER.z0, WIGGLER.z1, 4.62, 4.62];
// same tour clock, but the bunch marches down the long linac instead
const TOUR_KNOTS_X_ERL = [-26.0, -23.4, -17.5, -12.0, -6.5, -3.0, STAGE2.z1, WIGGLER.z0, WIGGLER.z1, 4.62, 4.62];
// ring: gun → booster → transfer → injected at the ring, creeping toward the
// undulator while the circulating beam carries the story on the back straight
const TOUR_KNOTS_X_RING = [-8.0, -5.4, BOOST.z1, 0.55, 0.85, 1.0, 1.15, WIGGLER.z0, WIGGLER.z1, 4.3, 4.3];

function bunchXAt(T, machine = 'wf') {
  const knots = machine === 'erl' ? TOUR_KNOTS_X_ERL : machine === 'ring' ? TOUR_KNOTS_X_RING : TOUR_KNOTS_X;
  for (let i = 1; i < TOUR_KNOTS_T.length; i++) {
    if (T <= TOUR_KNOTS_T[i]) {
      const u = (T - TOUR_KNOTS_T[i - 1]) / (TOUR_KNOTS_T[i] - TOUR_KNOTS_T[i - 1]);
      return lerp(knots[i - 1], knots[i], u);
    }
  }
  return knots[knots.length - 1];
}

const STOPS = [
  {
    id: 'source', chip: 'source', title: 'Electron source', color: '#ffd27a',
    t0: 0.00, t1: 0.09,
    cam: { target: [-7.1, -0.05, 0], dist: 3.8, yaw: 0.5, pitch: 0.28 },
    graphs: ['current', 'energy_gun', 'sigx_gun'],
    labels: [
      ['UV cathode laser', [-8.42, 0.75, 0.35]],
      ['photocathode', [-8.08, -0.42, 0]],
      ['RF accelerating cavities', [-7.45, 0.52, 0]],
      ['focusing solenoid', [-6.78, 0.65, 0]],
    ],
    text: 'It all starts with a photoinjector: a UV laser flash knocks electrons off a copper cathode, and microwave cavities push the bunch to ~20 MeV within centimetres. This seed bunch is short and cold but slow — the plasma stages downstream will multiply its energy a hundred-fold. It flies through a small hole drilled in the laser fold mirror to share the axis with the drive laser.',
    erlTitle: 'Electron source, CW edition',
    erlCam: { target: [-25.1, -0.05, 0], dist: 3.8, yaw: 0.5, pitch: 0.28 },
    erlGraphs: ['current', 'energy_gun_erl', 'sigx_gun_erl'],
    erlLabels: [
      ['CW SRF photoinjector — a bunch every microsecond', [-25.3, 0.8, 0]],
      ['no drive-laser optics to share an axis with', [-24.1, -0.55, 0]],
    ],
    erlText: 'It still starts with a photoinjector — but a gentler one. Instead of a few heroic bunches per second timed to a petawatt laser, a continuous-wave SRF gun emits a bunch every microsecond, around the clock. Each carries less charge than the wakefield version, but the FEL cares about average power, and a megahertz repetition rate wins that contest by orders of magnitude. Note what is missing: no drilled mirror, no drive laser to share an axis with.',
    ringTitle: 'Electron source, top-up edition',
    ringGraphs: ['current', 'energy_gun', 'sigx_gun'],
    ringLabels: [['top-up injector: only replaces lost electrons', [-7.45, 0.75, 0]]],
    ringText: 'The machine barely needs the gun anymore. In a storage ring the same electrons circulate for hours, so the injector\'s only job is top-up: replacing the few lost each second to stray-gas collisions and Touschek scattering (electrons knocking each other out of the bunch). Filtering and reinjection to replace lost electrons is exactly how every synchrotron light source on Earth already runs — the question this tour answers is what else the ring must do to lase.',
  },
  {
    id: 'cpa', chip: 'CPA laser', title: 'CPA drive laser', color: '#ff9a6b',
    t0: 0.09, t1: 0.21,
    cam: { target: [-7.0, -0.32, 1.3], dist: 3.4, yaw: 0.3, pitch: 0.5 },
    graphs: ['laserChain', 'laserPulse', 'chirp'],
    labels: [
      ['oscillator: nJ, 30 fs', [-7.82, 0.22, 1.7]],
      ['stretcher gratings', [-7.2, 0.36, 1.64]],
      ['amplifier: joules, still long', [-6.62, 0.3, 1.7]],
      ['compressor gratings', [-6.08, 0.36, 1.64]],
      ['splitter → stage-2 drive', [-5.66, 0.26, 1.95]],
      ['drilled mirror onto axis', [-5.5, 0.36, 0]],
    ],
    text: 'A petawatt pulse would vaporize any amplifier crystal, so chirped-pulse amplification cheats: gratings stretch the 30 fs seed ~10,000× in time (the chirp graph shows red arriving before blue), the long dim pulse is amplified safely to joules, and a second grating pair recompresses it — power jumps nine orders of magnitude at the compressor. And one pulse is not enough: splitters carve off a fresh drive for each plasma stage, plus the ionizer beams.',
    erlChip: 'SRF cavities', erlTitle: 'Superconducting RF, not petawatts',
    erlCam: { target: [-20.5, 0, 0], dist: 4.5, yaw: 0.55, pitch: 0.3 },
    erlGraphs: ['wake', 'energy', 'sigx'],
    erlLabels: [['niobium cavities at 2 K — superconducting RF', [-20.5, 0.75, 0]]],
    erlText: 'The wakefield machine needs the most violent laser on Earth at this point in the tour. The ERL replaces it with plumbing. Niobium cavities cooled to 2 K are superconducting: RF energy sloshes in them for billions of cycles with almost no loss, so they can push electrons forward at ~25 MV/m continuously rather than in femtosecond bursts. Four thousand times weaker than a plasma wake — and that is exactly the point: nothing here breaks, saturates, or misfires at megahertz rates.',
    ringChip: 'booster', ringTitle: 'A modest booster',
    ringCam: { target: [-3.7, -0.05, 0], dist: 3.4, yaw: 0.55, pitch: 0.3 },
    ringGraphs: ['energy', 'wake', 'sigx'],
    ringLabels: [['booster linac → 0.4 GeV ring energy', [-3.7, 0.7, 0]]],
    ringText: 'No petawatt laser, no kilometres of cryomodules — just a short booster that lifts top-up bunches to the ring energy of ~0.4 GeV. And it idles most of the time, because it only replaces losses. The job of keeping the stored beam at energy belongs to a single RF cavity inside the ring itself, a few metres downstream.',
  },
  {
    id: 'prime', chip: 'prime plasma', title: 'Priming the plasma', color: '#73f2ff',
    t0: 0.21, t1: 0.29,
    cam: { target: [-3.0, 0, 0], dist: 5.0, yaw: 0.45, pitch: 0.35 },
    graphs: ['density', 'wake', 'sigx'],
    labels: [
      ['ionizer laser 1', [-4.55, 1.05, -0.35]],
      ['plasma cell 1', [-3.6, -0.62, 0]],
      ['ionizer laser 2', [-1.14, 1.0, 0.4]],
      ['plasma cell 2', [-0.6, -0.58, 0]],
    ],
    text: 'Before the drive pulse arrives, ionization lasers fire across each cell, ripping electrons off the gas to prepare a plasma column with a tailored density profile. Density n₀ rules everything downstream: the accelerating field grows as √n₀, but the usable (dephasing) length shrinks as n₀^-3/2 — a fundamental trade-off you can explore with the n₀ slider.',
    erlChip: 'cryoplant', erlTitle: 'Two kelvin, kilometres of it',
    erlCam: { target: [-14.5, 0, 0], dist: 5.5, yaw: 0.5, pitch: 0.35 },
    erlGraphs: ['energy', 'wake', 'sigx'],
    erlLabels: [['cryomodule: a cavity string in superfluid helium', [-14.5, 0.75, 0]]],
    erlText: 'No plasma to prime here — instead, cryogenics. Each cryomodule is a vacuum thermos holding a string of cavities in a bath of superfluid helium at 2 kelvin, colder than deep space. The helium plant feeding kilometres of this is a building-sized machine and a real bite out of the wall-plug power — the ERL\'s version of the wakefield\'s efficiency problem, but a solved, industrial one that runs for years between hiccups.',
    ringChip: 'injection', ringTitle: 'Top-up injection',
    ringCam: { target: [0.4, 0, 0.3], dist: 3.2, yaw: 0.5, pitch: 0.35 },
    ringGraphs: ['energy', 'sigx', 'current'],
    ringLabels: [['fresh bunches merge onto the stored orbit', [0.5, 0.6, 0.25]]],
    ringText: 'Fresh bunches merge onto the circulating orbit here, nudged in by pulsed magnets while the stored beam barely notices. The scoreboard flips completely between machines: the wakefield builds a new beam every shot, the ERL one per microsecond — the ring builds one per hour and just tops it up. Beam current is something you own, not something you keep paying for.',
  },
  {
    id: 'stage1', chip: 'stage 1', title: 'Wakefield stage 1', color: '#ff785a',
    t0: 0.29, t1: 0.42,
    cam: { target: [-3.6, -0.05, 0], dist: 3.4, yaw: 0.55, pitch: 0.3 },
    graphs: ['energy_s1', 'wake_s1', 'sigx_s1', 'spec_s1'],
    labels: [
      ['drive pulse + wake bubble', [-3.3, 0.62, 0]],
      ['bunch surfs the wake', [-3.3, -0.6, 0]],
    ],
    text: 'The drive pulse shoves plasma electrons aside, leaving a positively charged bubble in its wake with ~100 GV/m fields — a thousand times anything a metal cavity survives. The electron bunch surfs the back of this bubble. The σx graph shows it staying matched (µm-small) inside the plasma; the spectrum already shows a low-energy pedestal of "dark current" electrons trapped at the wrong phase.',
    erlChip: 'ride the RF', erlTitle: 'Riding the RF wave',
    erlCam: { target: [-9, 0, 0], dist: 5, yaw: 0.55, pitch: 0.3 },
    erlGraphs: ['energy', 'wake', 'sigx', 'spectrum'],
    erlLabels: [['+25 MV every metre, hour after hour', [-9, 0.75, 0]]],
    erlText: 'The bunch surfs here too — but on a microwave, not a plasma wave. The RF crest travels in lockstep with the electrons, so there is no dephasing and no dark current: every metre of cavity adds the same ~25 MV, with phase held to fractions of a degree. Energy climbs as a straight line on the graph, and the spectrum stays a clean needle. Boring by design — which is the whole sales pitch.',
    ringChip: 'circulate', ringTitle: 'The ring: damping for free',
    ringCam: { target: [2.45, 0, 0.8], dist: 6.5, yaw: 0.45, pitch: 0.5 },
    ringGraphs: ['energy', 'sigx', 'spectrum'],
    ringLabels: [
      ['bending magnets: synchrotron-radiation damping', [5.0, 0.5, 0.8]],
      ['the stored beam circulates for hours', [2.45, 0.45, 1.1]],
    ],
    ringText: 'Here is the trick the single-pass machines cannot copy. Every turn through the bends, electrons radiate away a little of their transverse and longitudinal jitter, and the RF cavity restores the lost energy along the beam direction only. Over a few milliseconds — thousands of turns — this radiation damping relaxes the beam back to the same equilibrium, no matter what roughed it up. The undulator can heat the beam and the ring simply forgets. No deceleration, no dump: the cure for spent phase space is patience, not energy recovery.',
  },
  {
    id: 'staging', chip: 'staging', title: 'Staging: the hard part', color: '#ffb547',
    t0: 0.42, t1: 0.52,
    cam: { target: [-2.05, -0.05, 0.3], dist: 2.5, yaw: 0.5, pitch: 0.3 },
    graphs: ['gap_sigx', 'spec_s1', 'laserPulse'],
    labels: [
      ['spent drive → dump', [-2.28, 0.6, 0.18]],
      ['active plasma lens', [-2.13, -0.52, 0]],
      ['plasma mirror couples fresh drive', [-1.96, 0.5, 0.28]],
      ['stage-2 drive pulse', [-1.98, 0.12, 1.25]],
    ],
    text: 'Coupling two plasma stages is the hardest problem in the whole machine. The spent drive pulse — depleted and wrinkled after stage 1 — must be dumped, and a fresh petawatt pulse folded onto the axis by a plasma mirror the electrons fly straight through. Meanwhile the µm-small bunch diverges violently in the gap: an active plasma lens (a current-carrying capillary) refocuses it into stage 2. The dashed curve shows the blow-up without that lens — and everything must align to femtoseconds and microns, shot after shot.',
    erlChip: 'no staging', erlTitle: 'The staging problem, deleted',
    erlCam: { target: [-3.2, 0, 0], dist: 4.5, yaw: 0.5, pitch: 0.3 },
    erlGraphs: ['energy', 'sigx', 'spectrum'],
    erlLabels: [['no plasma mirrors, no femtosecond alignment — just more linac', [-3.2, 0.7, 0]]],
    erlText: 'The hardest problem in the wakefield machine — coupling stages with plasma mirrors and femtosecond alignment — simply does not exist here. The linac just continues: one RF phase reference runs down the whole tunnel, and cavity N+1 needs nothing from cavity N but a beam pipe. Fewer miracles per metre is what all this length buys.',
    ringChip: 'modulator', ringTitle: 'SSMB: microbunches that persist',
    ringCam: { target: [2.3, 0, 1.6], dist: 3.0, yaw: 0.4, pitch: 0.35 },
    ringGraphs: ['current', 'spectrum', 'sigx'],
    ringLabels: [['laser modulator re-imprints the microbunches each turn', [2.3, 0.62, 1.6]]],
    ringText: 'The ring model assumes a 0.1% energy spread. Driving the beam into saturation could heat the whole bunch on each pass. A proposed alternative uses a laser to maintain a density ripple while the beam circulates. The simulation illustrates that idea and assumes the ripple survives.',
  },
  {
    id: 'stage2', chip: 'stage 2', title: 'Wakefield stage 2', color: '#9aa7ff',
    t0: 0.52, t1: 0.63,
    cam: { target: [-0.6, -0.05, 0], dist: 3.4, yaw: 0.55, pitch: 0.3 },
    graphs: ['energy_s2', 'wake_s2', 'sigx_s2', 'spec_s2'],
    labels: [
      ['fresh drive pulse from staging optics', [-1.4, 0.6, 0]],
      ['energy doubles again', [-0.5, -0.62, 0]],
    ],
    text: 'One stage is not enough: the bunch eventually outruns the wake (dephasing), so a second, fresh plasma cell — driven by its own CPA pulse coupled in at the staging optics — repeats the trick and roughly doubles the energy. Quality is the price: each transfer adds energy spread and emittance, which the spectrum\'s growing pedestal shows. The FEL downstream will only tolerate so much.',
    erlChip: 'linac exit', erlTitle: 'Linac exit: 3 GeV, intact',
    erlGraphs: ['energy_s2', 'wake_s2', 'spectrum'],
    erlLabels: [['linac exit: 3 GeV, energy spread ~0.05%', [-0.4, 0.7, 0]]],
    erlText: 'Kilometres later (a few metres here), the bunch leaves the linac at ~3 GeV with the injector\'s quality intact: energy spread ~0.05%, emittance preserved, no pedestal of trapped junk. Compare this spectrum with the wakefield version\'s — no handoffs meant nothing got damaged along the way. That cleanliness is about to pay off in the undulator.',
    ringChip: 'RF cavity', ringTitle: 'The cavity that never decelerates',
    ringCam: { target: [3.5, 0, 1.6], dist: 3.0, yaw: 0.5, pitch: 0.35 },
    ringGraphs: ['energy', 'spectrum', 'xpower'],
    ringLabels: [['RF restores energy lost to radiation', [3.5, 0.62, 1.6]]],
    ringText: 'A superconducting RF cavity would replenish energy lost to radiation each turn. The tour holds the beam at 0.4 GeV and leaves the required RF power, damping and energy balance open.',
  },
  {
    id: 'filter', chip: 'filter', title: 'Beam filtration', color: '#8fe388',
    t0: 0.63, t1: 0.72,
    cam: { target: [0.94, -0.12, 0], dist: 2.7, yaw: 0.6, pitch: 0.32 },
    graphs: ['current_filter', 'spec_filter', 'slit_T'],
    labels: [
      ['dipole chicane', [0.74, 0.55, 0]],
      ['collimator slit', [0.94, -0.62, 0]],
      ['dark current absorbed', [0.82, -0.14, 0.32]],
    ],
    text: 'Not every electron is worth keeping. The dark-current pedestal — lower-energy electrons trapped at the wrong wake phase — would lase poorly and spoil the FEL gain. A magnetic chicane disperses the beam by energy (lower energy bends more), and a collimator slit scrapes the tail off. Compare the dashed (before) and solid (after) curves: the clean core survives.',
    erlChip: 'compress', erlTitle: 'Compress (little to filter)',
    erlGraphs: ['current', 'spec_filter', 'energy'],
    erlLabels: [['chicane doubles as a bunch compressor', [0.94, 0.55, 0]]],
    erlText: 'There is almost nothing to filter — SRF linacs make vanishingly little dark current, so the dashed and solid curves nearly coincide. The chicane earns its keep another way: as a bunch compressor. Run the linac slightly off-crest to tilt energy along the bunch, and the chicane\'s energy-dependent path lengths telescope it down to the kiloamp peak current the FEL demands. Same magnets, different job.',
    ringChip: 'scraper', ringTitle: 'Filtering, the sane amount',
    ringLabels: [['collimators trim the rare Touschek strays', [0.94, 0.55, 0]]],
    ringText: 'The filtering instinct lives here — at the right scale. Collimators scrape the rare electrons that Touschek scattering flings to large amplitude or wrong energy: a fraction of a percent per hour, not per pass, and top-up injection quietly replaces them. Filtering as housekeeping works; filtering as the engine of beam quality would mean discarding the whole FEL-heated core every pass, at full energy. Damping does the heavy lifting so the scraper only trims.',
  },
  {
    id: 'undulator', chip: 'undulator', title: 'Undulator / FEL gain', color: '#ff5d6c',
    t0: 0.72, t1: 0.85,
    cam: { target: [2.7, 0, 0], dist: 4.2, yaw: 0.5, pitch: 0.38 },
    graphs: ['xpower', 'spec_filter', 'sigx'],
    ringGraphs: ['photon_spec_euv', 'current', 'sigx'],
    labels: [
      ['alternating magnet array', [2.4, 1.0, 0]],
      ['proposed coherent emission', [3.3, -0.62, 0]],
    ],
    text: 'Alternating magnets make the electrons radiate. A narrow enough distribution of electron energies lets the radiation organize the bunch and amplify itself. Compare the beam spread σδ with the FEL bandwidth ρ. At the default settings the spread is about 7.7 times wider, so we withhold the gain estimate. The purple cone traces the proposed light path.',
    erlTitle: 'How long to saturation?',
    erlText: 'The ERL preset assumes a narrower energy spread. The estimate gives the distance Lg for the power to grow by a factor of e, and Lsat to reach saturation. With the default settings that takes about 44 m. The drawing allows just 2.86 m. Changing the undulator strength K changes both the resonance and the gain.',
    ringTitle: 'Radiating every turn',
    ringLabels: [
      ['alternating magnet array', [2.4, 1.0, 0]],
      ['a second undulator shares the stored beam', [1.5, 0.55, 1.6]],
    ],
    ringText: 'In a storage ring, steady-state microbunching (SSMB) aims to maintain a density ripple on successive turns. The single-pass gain model cannot predict the power of this source. The plot shows where its radiation would peak if the ripple could be sustained.',
  },
  {
    id: 'xray', chip: 'x-ray out', title: 'X-rays to the reticle', color: '#b684ff',
    t0: 0.85, t1: 0.94,
    cam: { target: [5.5, -0.1, 0], dist: 4.6, yaw: 0.55, pitch: 0.3 },
    graphs: ['xpower', 'photon_spec', 'energy'],
    labels: [
      ['e⁻ dump', [4.68, -0.85, 0]],
      ['lens driver laser', [5.42, 0.8, -0.5]],
      ['proposed plasma lens', [5.47, -0.55, 0.3]],
      ['reticle', [6.72, 0.95, 0]],
    ],
    text: 'The electron energy and magnet strength set the wavelength. The cone shows where the radiation would need to go. Whether a plasma lens can deliver enough usable light to the mask with the required uniformity remains an open question.',
    erlTitle: 'X-rays, continuously',
    erlLabels: [
      ['spent beam → return loop, not a dump', [4.5, 0.4, 0.6]],
      ['lens driver laser', [5.42, 0.8, -0.5]],
      ['proposed plasma lens', [5.47, -0.55, 0.3]],
      ['reticle', [6.72, 0.95, 0]],
    ],
    erlText: 'The beam would return through the linac to give energy back to the cavities. To estimate exposure we would also need the energy in each light pulse, the sustained repetition rate and the fraction of light reaching the wafer.',
    ringChip: 'EUV out', ringTitle: 'Tuning the EUV wavelength',
    ringGraphs: ['photon_spec_euv', 'energy'],
    ringLabels: [
      ['EUV path to the reticle', [5.2, 0.45, 0.34]],
      ['no spent beam — it is already on its way around', [4.7, 0.4, 0.95]],
      ['proposed plasma lens', [5.47, -0.55, 0.3]],
      ['reticle', [6.72, 0.95, 0]],
    ],
    ringText: 'At 0.4 GeV with a 1 cm magnetic period, the default K of 1.20 gives 14.04 nm. Reaching the 13.5 nm lithography target would take K near 1.144. Try the K slider and watch the wavelength under the plots. Matching the wavelength leaves the delivered power unknown.',
  },
  {
    id: 'outlook', chip: 'outlook', title: 'Reality check & outlook', color: '#7fd0ff',
    t0: 0.94, t1: 1.00,
    cam: { target: [-0.5, 0, 0], dist: 13.5, yaw: 0.35, pitch: 0.4 },
    graphs: ['energy', 'xpower'],
    labels: [],
    text: 'The gradients here are real: laser wakefields have already reached ~10 GeV in a ~30 cm channel (BELLA, dual-pulse guided), and beam-driven wakefields at FACET-II run similar fields. What lithography actually demands is different — kilowatt-class average power, 24/7, with every stage holding femtosecond and micron alignment for months, while today\'s petawatt drivers manage a few shots per second at <1% wall-plug efficiency. That is why a superconducting energy-recovery linac (ERL) is a serious rival for an x-ray litho source: kilometres long and "only" ~10–30 MV/m, but continuous-wave, emittance-preserving, and it recycles nearly all of each bunch\'s energy back into the RF. Wakefields win on size; ERLs win on average power and stability. The fab needs both curves on this page to be boring — and that, not peak gradient, is the race. Use the swap buttons below (or the machine switch up top) to tour the rivals: an energy-recovery linac or an SSMB storage ring.',
    erlChip: 'recovery', erlTitle: 'Energy recovery & reality check',
    erlCam: { target: [-9, 0.2, 0], dist: 26, yaw: 0.24, pitch: 0.34 },
    erlText: 'The finale: the return loop threads the spent bunch back through the linac half an RF period off-crest, so every cavity that once pushed now pulls. The beam decelerates from 3 GeV to ~20 MeV, handing its energy to the RF field for the next bunches — that is what makes megahertz operation affordable, and why the dump at the far end is small. The price is the machine itself: kilometres of 2-kelvin niobium, heavily foreshortened even in this view — the linac drawn here is only 4× the wakefield pair. Wakefields win on size; the ERL wins on average power, stability, and boredom. Use the swap buttons below to compare the rivals.',
    ringTitle: 'Three machines, one race',
    ringCam: { target: [0.2, 0, 0.6], dist: 12, yaw: 0.35, pitch: 0.45 },
    ringText: 'Each route faces a different test. The wakefield accelerator needs a smaller energy spread. The ERL needs enough magnetic length for gain. The storage ring needs to sustain its density ripple. All three need measurements of the light that reaches the wafer.',
  },
];

function stopIndexAt(T) {
  for (let i = STOPS.length - 1; i >= 0; i--) {
    if (T >= STOPS[i].t0) return i;
  }
  return 0;
}

// ---------------------------------------------------------------------------
// Diagnostic graphs (2D canvas overlay)
// ---------------------------------------------------------------------------

const INK = '#cdd6f4';
const INK_MUTED = '#7d879c';
const COLOR_ELECTRON = '#a68f1f';
const COLOR_WAKE = '#e05534';
const COLOR_XRAY = '#9455e0';
const COLOR_LASER = '#e0632f';
const COLOR_GREEN = '#3fae72';

const Z_TICKS = [-8, -4, 0, 4];
const ERL_Z_TICKS = [-25, -15, -5, 5];

const PANELS = {
  energy: {
    title: 'electron energy', unit: 'GeV', color: COLOR_ELECTRON,
    xMin: Z_MIN, xMax: Z_MAX, xTicks: Z_TICKS, xUnit: 'm', bands: true, bandLabels: true, marker: true,
    fn: (x, t, D) => energyGeV(x, D),
    yMin: () => 0, yMax: D => Math.max(0.6, 1.25 * D.Wf),
  },
  wake: {
    title: 'wake field Ez', unit: 'GV/m', color: COLOR_WAKE,
    xMin: Z_MIN, xMax: Z_MAX, xTicks: Z_TICKS, xUnit: 'm', bands: true, marker: true,
    fn: (x, t, D) => wakeFieldGV(x, t, D),
    yMin: D => -1.15 * D.Eacc, yMax: D => 1.15 * D.Eacc,
  },
  sigx: {
    title: 'beam size σx', unit: 'µm', color: COLOR_ELECTRON,
    xMin: Z_MIN, xMax: Z_MAX, xTicks: Z_TICKS, xUnit: 'm', bands: true, marker: true,
    fn: (x, t, D) => beamSizeUm(x, D),
    yMin: () => 0, yMax: D => D.erl || D.ring ? 240 : Math.max(8, 1250 * Math.sqrt(D.betaM * D.emit / Math.max(200, D.gamma))),
  },
  current: {
    title: 'bunch current', unit: 'kA', color: COLOR_ELECTRON,
    xMin: -15, xMax: 25, xTicks: [-10, 0, 10, 20], xUnit: 'fs', bands: false, marker: false,
    fn: (x, t, D) => bunchProfileKA(x, D),
    yMin: () => 0, yMax: D => 1.2 * D.Ipk,
  },
  spectrum: {
    title: 'energy spectrum', unit: 'dN/dδ', color: COLOR_ELECTRON,
    xMin: -8, xMax: 4, xTicks: [-8, -4, 0, 4], xUnit: '%', bands: false, marker: false,
    fn: (x, t, D) => spectrumAU(x, D),
    yMin: () => 0, yMax: () => 1.25,
  },
  xpower: {
    title: 'SASE estimate', unit: 'log₁₀ W', color: COLOR_XRAY,
    xMin: WIGGLER.z0, xMax: WIGGLER.z1, xTicks: [1.5, 2.5, 3.5], xUnit: 'm', marker: true,
    fn: (x, t, D) => Math.log10(D.fel.seedGW * 1e9)
      + Math.min(x - WIGGLER.z0, D.fel.saturationM) / D.fel.gainM * Math.LOG10E,
    yMin: D => Math.floor(Math.log10(D.fel.seedGW * 1e9)),
    yMax: D => Math.ceil(Math.log10(D.fel.satGW * 1e9)),
  },
  bandwidth: {
    title: 'beam spread', unit: 'a.u.', color: COLOR_XRAY, note: 'dashed = ρ',
    xMin: -4, xMax: 4, xTicks: [-4, 0, 4], xUnit: 'ρ', marker: false,
    fn: (x, t, D) => Math.exp(-0.5 * (x / D.fel.spreadRatio) ** 2),
    fn2: x => Math.exp(-0.5 * x * x),
    yMin: () => 0, yMax: () => 1.1,
  },
  density: {
    title: 'plasma density', unit: '10¹⁸ cm⁻³', color: COLOR_GREEN,
    xMin: Z_MIN, xMax: Z_MAX, xTicks: Z_TICKS, xUnit: 'm', bands: true, marker: true,
    fn: (x, t, D) => densityAt(x, D),
    yMin: () => 0, yMax: D => 1.3 * D.n,
  },
  laserChain: {
    title: 'laser power through CPA chain', unit: 'log₁₀ W', color: COLOR_LASER,
    xMin: -0.4, xMax: 3.4, xTicks: [0, 1, 2, 3], xTickLabels: ['oscillator', 'stretcher', 'amplifier', 'compressor'],
    xUnit: '', bands: false, marker: false,
    fn: (x, t, D) => {
      const i = clamp(Math.floor(x), 0, 2);
      const u = clamp(x - i, 0, 1);
      return lerp(D.chainLogW[i], D.chainLogW[i + 1], u);
    },
    yMin: () => 0, yMax: () => 16,
  },
  laserPulse: {
    title: 'drive pulse power', unit: 'TW', color: COLOR_LASER, note: 'dashed: stretched ×10⁴',
    xMin: -700, xMax: 700, xTicks: [-500, 0, 500], xUnit: 'fs', bands: false, marker: false,
    fn: (x, t, D) => D.PcompTW * Math.exp(-x * x / (2 * 13 * 13)),
    fn2: (x, t, D) => 1e4 * (D.pulseJ / 0.5e-9 / 1e12) * Math.exp(-x * x / (2 * 380 * 380)),
    yMin: () => 0, yMax: D => 1.2 * D.PcompTW,
  },
  current_filter: {
    title: 'bunch current: filtered', unit: 'kA', color: COLOR_GREEN, note: 'dashed: before slit',
    xMin: -15, xMax: 25, xTicks: [-10, 0, 10, 20], xUnit: 'fs', bands: false, marker: false,
    fn: (x, t, D) => bunchProfileKA(x, D, D.pedestalF),
    fn2: (x, t, D) => bunchProfileKA(x, D),
    yMin: () => 0, yMax: D => 1.2 * D.Ipk,
  },
  spec_filter: {
    title: 'spectrum: filtered', unit: 'dN/dδ', color: COLOR_GREEN, note: 'dashed: before slit',
    xMin: -8, xMax: 4, xTicks: [-8, -4, 0, 4], xUnit: '%', bands: false, marker: false,
    fn: (x, t, D) => spectrumAU(x, D, D.sigDeltaF, D.pedestalF),
    fn2: (x, t, D) => spectrumAU(x, D),
    yMin: () => 0, yMax: () => 1.25,
  },
};

function zoomPanel(baseId, id, z0, z1, ticks, overrides = {}) {
  PANELS[id] = { ...PANELS[baseId], xMin: z0, xMax: z1, xTicks: ticks, bandLabels: false, ...overrides };
}
zoomPanel('energy', 'energy_s1', STAGE1.z0 - 0.35, STAGE1.z1 + 0.35, [-4.5, -3.5, -2.5],
  { yMax: D => 1.3 * energyGeV(STAGE1.z1, D) });
zoomPanel('wake', 'wake_s1', STAGE1.z0 - 0.35, STAGE1.z1 + 0.35, [-4.5, -3.5, -2.5]);
zoomPanel('sigx', 'sigx_s1', STAGE1.z0 - 0.35, STAGE1.z1 + 0.35, [-4.5, -3.5, -2.5], { yMax: () => 6 });
zoomPanel('energy', 'energy_s2', STAGE2.z0 - 0.45, STAGE2.z1 + 0.35, [-2, -1, 0],
  { yMax: D => 1.15 * D.Wf });
zoomPanel('wake', 'wake_s2', STAGE2.z0 - 0.45, STAGE2.z1 + 0.35, [-2, -1, 0]);
zoomPanel('sigx', 'sigx_s2', STAGE2.z0 - 0.45, STAGE2.z1 + 0.35, [-2, -1, 0], { yMax: () => 8 });
PANELS.spec_s1 = {
  ...PANELS.spectrum, title: 'spectrum @ stage 1 exit',
  fn: (x, t, D) => spectrumAU(x, D, D.sigDelta * 1.9, D.pedestal * 0.7),
};
PANELS.spec_s2 = { ...PANELS.spectrum, title: 'spectrum @ stage 2 exit' };
PANELS.energy_gun = {
  ...PANELS.energy, title: 'energy (injector)', unit: 'MeV',
  xMin: -8.4, xMax: -4.5, xTicks: [-8, -6.5, -5], bandLabels: false,
  fn: (x, t, D) => 1000 * energyGeV(x, D),
  yMax: () => 30,
};
PANELS.sigx_gun = {
  ...PANELS.sigx, title: 'beam size (injector)',
  xMin: -8.4, xMax: -4.5, xTicks: [-8, -6.5, -5], bandLabels: false,
  yMax: () => 300,
};
PANELS.energy_gun_erl = {
  ...PANELS.energy_gun,
  xMin: ERL_GUN.z0 - 0.35, xMax: ERL_GUN.z1 + 2.4, xTicks: [-26, -24.5, -23],
};
PANELS.sigx_gun_erl = {
  ...PANELS.sigx_gun,
  xMin: ERL_GUN.z0 - 0.35, xMax: ERL_GUN.z1 + 2.4, xTicks: [-26, -24.5, -23],
};
PANELS.chirp = {
  title: 'chirp: λ across stretched pulse', unit: 'nm', color: COLOR_LASER, note: 'red arrives first',
  xMin: -350, xMax: 350, xTicks: [-250, 0, 250], xUnit: 'ps', bands: false, marker: false,
  fn: x => Math.abs(x) <= 250 ? 800 + x * (20 / 250) : NaN,
  yMin: () => 770, yMax: () => 830,
};
PANELS.slit_T = {
  title: 'collimator transmission', unit: 'T(δ)', color: COLOR_GREEN, note: 'tail blocked',
  xMin: -8, xMax: 4, xTicks: [-8, -4, 0, 4], xUnit: '%', bands: false, marker: false,
  fn: x => 1 / (1 + Math.exp(-(x + 2.2) * 4)),
  yMin: () => 0, yMax: () => 1.25,
};
PANELS.photon_spec = {
  title: 'resonance', unit: 'a.u.', color: COLOR_XRAY, note: 'width exaggerated',
  xMin: 0, xMax: 18, xTicks: [0, 6, 12, 18], xUnit: 'keV', bands: false, marker: false,
  fn: (x, t, D) => {
    const s = Math.max(0.12, 0.25 + 0.03 * D.Eph);
    return Math.exp(-((x - D.Eph) ** 2) / (2 * s * s));
  },
  yMin: () => 0, yMax: () => 1.25,
};
PANELS.photon_spec_euv = {
  ...PANELS.photon_spec, title: 'EUV resonance',
  xMin: 0, xMax: 0.25, xTicks: [0, 0.1, 0.2],
  fn: (x, t, D) => Math.exp(-((x - D.Eph) ** 2) / (2 * 0.012 * 0.012)),
};
PANELS.gap_sigx = {
  title: 'σx across the stage gap', unit: 'µm', color: '#ffb547', note: 'dashed: no plasma lens',
  xMin: STAGE1.z1 - 0.12, xMax: STAGE2.z0 + 0.4, xTicks: [-2.3, -2.0, -1.7], xUnit: 'm', bands: true, marker: true,
  fn: (x, t, D) => gapSigma(x, D, true),
  fn2: (x, t, D) => gapSigma(x, D, false),
  yMin: () => 0, yMax: D => 1.2 * gapSigma(STAGE2.z0 + 0.4, D, false),
};

const DEFAULT_PANEL_IDS = ['energy', 'wake', 'sigx', 'current', 'spectrum', 'xpower'];

const STAGE_BANDS = [
  { ...GUN, label: 'gun' },
  { ...STAGE1, label: 'S1' },
  { ...STAGE2, label: 'S2' },
  { ...CHICANE, label: 'filt' },
  { ...WIGGLER, label: 'wiggler' },
];

const ERL_BANDS = [
  { ...ERL_GUN, label: 'gun' },
  { ...LINAC, label: 'linac' },
  { ...CHICANE, label: '' },
  { ...WIGGLER, label: 'wiggler' },
];

const RING_BANDS = [
  { ...GUN, label: 'gun' },
  { ...BOOST, label: 'boost' },
  { z0: 0.6, z1: 4.3, label: 'ring' },
  { ...WIGGLER, label: '' },
];

function fmt(v, digits = 2) {
  if (!isFinite(v)) return '—';
  const a = Math.abs(v);
  if (a >= 100) return v.toFixed(0);
  if (a >= 10) return v.toFixed(1);
  return v.toFixed(digits);
}

function drawGraphs(ctx, cssW, cssH, dpr, time, D, zMark, hover, cols, panels) {
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, cssW, cssH);

  const gap = 6, footerH = 30;
  const rows = Math.ceil(panels.length / cols);
  const panelW = (cssW - gap * (cols - 1)) / cols;
  const panelH = (cssH - footerH - gap * (rows - 1)) / rows;
  const padL = 38, padR = 8, titleH = 14, botH = 11;
  let hoverInfo = null;

  panels.forEach((panel, pi) => {
    const col = pi % cols, row = Math.floor(pi / cols);
    const left = col * (panelW + gap);
    const top = row * (panelH + gap);
    const plotL = left + padL, plotW = panelW - padL - padR;
    const plotTop = top + titleH, plotH = panelH - titleH - botH;
    const yMin = panel.yMin(D), yMax = panel.yMax(D);
    // machine-spanning panels (they share the Z_TICKS array) stretch to cover
    // the much longer linac when the ERL is swapped in
    const wide = D.erl && panel.xTicks === Z_TICKS;
    const xMin = wide ? ERL_Z_MIN : panel.xMin;
    const xMax = panel.xMax;
    const xTicks = wide ? ERL_Z_TICKS : panel.xTicks;
    const xToPx = x => plotL + (x - xMin) / (xMax - xMin) * plotW;
    const yToPx = v => plotTop + (1 - (v - yMin) / (yMax - yMin)) * plotH;
    const isHovered = hover && hover.x >= left && hover.x <= left + panelW && hover.y >= top && hover.y <= top + panelH;

    ctx.fillStyle = isHovered ? 'rgba(13, 17, 27, 0.97)' : 'rgba(9, 12, 19, 0.94)';
    ctx.strokeStyle = isHovered ? panel.color : '#1e2430';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(left + 0.5, top + 0.5, panelW - 1, panelH - 1, 6);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.rect(plotL, plotTop, plotW, plotH);
    ctx.clip();

    const stageBands = D.erl ? ERL_BANDS : D.ring ? RING_BANDS : STAGE_BANDS;
    if (panel.bands) {
      for (const band of stageBands) {
        ctx.fillStyle = 'rgba(125, 135, 156, 0.07)';
        ctx.fillRect(xToPx(band.z0), plotTop, xToPx(band.z1) - xToPx(band.z0), plotH);
      }
      ctx.strokeStyle = 'rgba(125, 135, 156, 0.22)';
      for (const band of stageBands) {
        for (const z of [band.z0, band.z1]) {
          const x = xToPx(z);
          ctx.beginPath();
          ctx.moveTo(x, plotTop);
          ctx.lineTo(x, plotTop + plotH);
          ctx.stroke();
        }
      }
      const rx = xToPx(RETICLE_Z);
      ctx.beginPath();
      ctx.moveTo(rx, plotTop);
      ctx.lineTo(rx, plotTop + plotH);
      ctx.stroke();
      if (panel.bandLabels) {
        ctx.fillStyle = INK_MUTED;
        ctx.font = '8.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        for (const band of stageBands) ctx.fillText(band.label, (xToPx(band.z0) + xToPx(band.z1)) / 2, plotTop + 8);
        ctx.fillText('ret.', xToPx(RETICLE_Z) - 6, plotTop + 8);
      }
    }

    ctx.strokeStyle = 'rgba(205, 214, 244, 0.09)';
    const gridVals = yMin < 0 ? [yMin, 0, yMax] : [yMin, (yMin + yMax) / 2, yMax];
    for (const v of gridVals) {
      const y = yToPx(v);
      ctx.beginPath();
      ctx.moveTo(plotL, y);
      ctx.lineTo(left + panelW - padR, y);
      ctx.stroke();
    }

    const drawCurve = (fn, dashed) => {
      ctx.strokeStyle = dashed ? 'rgba(205, 214, 244, 0.45)' : panel.color;
      ctx.lineWidth = dashed ? 1.2 : 2;
      ctx.lineJoin = 'round';
      ctx.setLineDash(dashed ? [4, 3] : []);
      ctx.beginPath();
      const N = 150;
      let pen = false;
      for (let i = 0; i <= N; i++) {
        const x = xMin + i / N * (xMax - xMin);
        const v = fn(x, time, D);
        if (!isFinite(v)) { pen = false; continue; }
        const px = xToPx(x), py = yToPx(clamp(v, yMin, yMax));
        if (!pen) { ctx.moveTo(px, py); pen = true; }
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    };
    if (panel.fn2) drawCurve(panel.fn2, true);
    drawCurve(panel.fn, false);

    if (panel.marker && zMark >= xMin && zMark <= xMax) {
      const mv = panel.fn(zMark, time, D);
      if (isFinite(mv)) {
        ctx.beginPath();
        ctx.arc(xToPx(zMark), yToPx(clamp(mv, yMin, yMax)), 3.2, 0, TAU);
        ctx.fillStyle = panel.color;
        ctx.strokeStyle = 'rgba(9, 12, 19, 0.9)';
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();

    ctx.fillStyle = INK_MUTED;
    ctx.font = '8.5px system-ui, sans-serif';
    ctx.textAlign = 'right';
    for (const v of gridVals) {
      const label = Math.abs(v) >= 10 ? v.toFixed(0) : Math.abs(v) < 0.095 && v !== 0 ? v.toFixed(2) : v.toFixed(1);
      ctx.fillText(label, plotL - 4, yToPx(v) + 3);
    }
    ctx.textAlign = 'center';
    xTicks.forEach((xv, ti) => {
      const label = panel.xTickLabels
        ? panel.xTickLabels[ti]
        : ti === xTicks.length - 1 ? `${xv} ${panel.xUnit}` : `${xv}`;
      ctx.fillText(label, xToPx(xv), top + panelH - 3);
    });

    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = '600 10px system-ui, sans-serif';
    ctx.fillText(panel.title, left + 6, top + 10);
    const titleW = ctx.measureText(panel.title).width;
    ctx.fillStyle = INK_MUTED;
    ctx.font = '8.5px system-ui, sans-serif';
    ctx.fillText(panel.unit, left + 6 + titleW + 6, top + 10);
    if (panel.note) {
      ctx.textAlign = 'right';
      ctx.fillText(panel.note, left + panelW - 8, top + 10);
      ctx.textAlign = 'left';
    }

    if (hover && hover.x >= plotL && hover.x <= plotL + plotW && hover.y >= top && hover.y <= top + panelH) {
      const hx = xMin + (hover.x - plotL) / plotW * (xMax - xMin);
      const hv = panel.fn(hx, time, D);
      ctx.strokeStyle = 'rgba(205, 214, 244, 0.45)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(hover.x, plotTop);
      ctx.lineTo(hover.x, plotTop + plotH);
      ctx.stroke();
      ctx.setLineDash([]);
      hoverInfo = { panel, hx, hv };
    }
  });

  const statsTop = rows * (panelH + gap) + 3;
  ctx.fillStyle = 'rgba(9, 12, 19, 0.9)';
  ctx.beginPath();
  ctx.roundRect(0, statsTop, cssW, 26, 5);
  ctx.fill();
  ctx.fillStyle = INK_MUTED;
  ctx.font = '9px ui-monospace, monospace';
  ctx.textAlign = 'left';
  const line1 = `Beam ${fmt(D.Wf)} GeV · ${fmt(D.Ipk)} kA · σδ ${fmt(D.sigDeltaF, 3)}% · εn ${fmt(D.emit)} µm`;
  const gainText = D.ring ? 'SSMB power unknown' : D.fel.gainM
    ? `Lg ${fmt(D.fel.gainM)} m · Lsat ${fmt(D.fel.saturationM)} m`
    : `σδ/ρ ${fmt(D.fel.spreadRatio)} · gain uncertain`;
  const line2 = `${D.wavelengthNm.toPrecision(4)} nm · ${D.Eph.toPrecision(3)} keV · ${gainText}`;
  ctx.fillText(line1, 4, statsTop + 9, cssW - 8);
  ctx.fillStyle = D.fel && !D.fel.gainM ? '#ffbf69' : INK;
  ctx.fillText(line2, 4, statsTop + 21, cssW - 8);

  if (hoverInfo) {
    const { panel, hx, hv } = hoverInfo;
    const xName = panel.xTickLabels ? 'stage'
      : ({ '%': 'δ', ρ: 'δ', fs: 't', keV: 'E', ps: 't' }[panel.xUnit] || 'z');
    const text = `${xName} = ${fmt(hx)} ${panel.xUnit} → ${fmt(hv)} ${panel.unit}`;
    ctx.font = '10px system-ui, sans-serif';
    const boxW = ctx.measureText(text).width + 24;
    const bx = clamp(hover.x + 10, 2, cssW - boxW - 2);
    const by = clamp(hover.y - 26, 2, cssH - 22);
    ctx.fillStyle = 'rgba(19, 24, 38, 0.96)';
    ctx.strokeStyle = '#2c3444';
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = panel.color;
    ctx.fillRect(bx + 7, by + 8, 8, 3);
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.fillText(text, bx + 19, by + 13);
  }
  ctx.restore();
  return hoverInfo;
}

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}

// ---------------------------------------------------------------------------
// DOM helpers
// ---------------------------------------------------------------------------

function createLabel(parent, text, color) {
  const el = document.createElement('div');
  el.textContent = text;
  Object.assign(el.style, {
    position: 'absolute',
    transform: 'translate(-50%, -50%)',
    padding: '4px 7px',
    border: `1px solid ${color}`,
    borderRadius: '4px',
    background: 'rgba(7, 10, 16, 0.78)',
    color: '#e7edf8',
    fontSize: '11px',
    lineHeight: '1.15',
    maxWidth: '158px',
    whiteSpace: 'normal',
    textAlign: 'center',
    boxShadow: `0 0 18px ${color}33`,
  });
  parent.appendChild(el);
  return el;
}

function createPopup(parent) {
  const el = document.createElement('div');
  Object.assign(el.style, {
    position: 'absolute',
    left: '12px',
    top: '12px',
    maxWidth: 'min(460px, calc(100% - 24px))',
    maxHeight: 'calc(100% - 110px)',
    display: 'flex',
    flexDirection: 'column',
    background: 'rgba(10, 14, 22, 0.93)',
    border: '1px solid #2c3444',
    borderRadius: '8px',
    padding: '14px 17px',
    fontSize: '15px',
    lineHeight: '1.6',
    color: '#dfe7f5',
    pointerEvents: 'auto',
    boxShadow: '0 6px 28px rgba(0,0,0,0.5)',
  });
  const topRow = document.createElement('div');
  Object.assign(topRow.style, { display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px' });
  const chip = document.createElement('div');
  Object.assign(chip.style, {
    display: 'inline-block',
    fontSize: '9px',
    fontWeight: '700',
    letterSpacing: '0.8px',
    padding: '2px 7px',
    borderRadius: '9px',
  });
  const spacer = document.createElement('div');
  spacer.style.flex = '1';
  const mkBtn = label => {
    const b = document.createElement('button');
    b.textContent = label;
    Object.assign(b.style, {
      all: 'unset', cursor: 'pointer', color: '#8fa0bd', fontSize: '15px',
      width: '26px', height: '26px', textAlign: 'center', lineHeight: '26px',
      borderRadius: '6px', border: '1px solid #2c3444', flexShrink: '0',
    });
    b.addEventListener('pointerenter', () => { b.style.background = '#1e2430'; b.style.color = '#fff'; });
    b.addEventListener('pointerleave', () => { b.style.background = 'transparent'; b.style.color = '#8fa0bd'; });
    return b;
  };
  const minBtn = mkBtn('–');
  minBtn.title = 'minimize';
  const closeBtn = mkBtn('×');
  closeBtn.title = 'close';
  topRow.append(chip, spacer, minBtn, closeBtn);
  const title = document.createElement('div');
  Object.assign(title.style, { fontWeight: '700', fontSize: '17px', marginBottom: '6px' });
  const body = document.createElement('div');
  Object.assign(body.style, { opacity: '0.88', overflowY: 'auto', minHeight: '0' });
  const actions = document.createElement('div');
  Object.assign(actions.style, { display: 'none', gap: '8px', marginTop: '11px', flexWrap: 'wrap' });
  const mkAction = () => {
    const b = document.createElement('button');
    Object.assign(b.style, {
      all: 'unset', cursor: 'pointer', fontSize: '13px', fontWeight: '600',
      padding: '6px 16px', borderRadius: '6px', background: '#1d2c44',
      border: '1px solid #73dcff', color: '#fff',
    });
    b.addEventListener('pointerenter', () => { b.style.background = '#24405f'; });
    b.addEventListener('pointerleave', () => { b.style.background = '#1d2c44'; });
    return b;
  };
  const contBtn = mkAction();
  contBtn.textContent = 'continue ▶';
  const swapBtnA = mkAction();
  swapBtnA.style.borderColor = '#3a4458';
  const swapBtnB = mkAction();
  swapBtnB.style.borderColor = '#3a4458';
  const loopBtn = mkAction();
  loopBtn.textContent = '↺ close & loop forever';
  loopBtn.style.borderColor = '#3a4458';
  actions.append(contBtn, swapBtnA, swapBtnB, loopBtn);
  el.append(topRow, title, body, actions);
  parent.appendChild(el);

  const pill = document.createElement('button');
  Object.assign(pill.style, {
    all: 'unset', cursor: 'pointer', position: 'absolute', left: '12px', top: '12px',
    background: 'rgba(10, 14, 22, 0.93)', border: '1px solid #2c3444', borderRadius: '16px',
    padding: '6px 14px', fontSize: '12px', color: '#cdd6f4', pointerEvents: 'auto',
    display: 'none', boxShadow: '0 4px 18px rgba(0,0,0,0.45)',
  });
  parent.appendChild(pill);

  return { el, chip, title, body, actions, contBtn, swapBtnA, swapBtnB, loopBtn, minBtn, closeBtn, pill };
}

function createTourBar(parent, onScrub, onJump, onScrollMode) {
  const bar = document.createElement('div');
  Object.assign(bar.style, {
    position: 'absolute',
    left: '12px',
    right: '12px',
    bottom: '10px',
    background: 'rgba(10, 14, 22, 0.9)',
    border: '1px solid #2c3444',
    borderRadius: '8px',
    padding: '7px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    pointerEvents: 'auto',
  });

  const chipsRow = document.createElement('div');
  Object.assign(chipsRow.style, { display: 'flex', gap: '4px', overflowX: 'auto', scrollbarWidth: 'none' });
  const chips = STOPS.map((stop, i) => {
    const chip = document.createElement('button');
    chip.textContent = stop.chip;
    Object.assign(chip.style, {
      all: 'unset',
      cursor: 'pointer',
      fontSize: '10px',
      padding: '3px 9px',
      borderRadius: '10px',
      border: '1px solid #2c3444',
      color: '#aab3c5',
      whiteSpace: 'nowrap',
      flexShrink: '0',
    });
    chip.addEventListener('click', () => onJump(i));
    chipsRow.appendChild(chip);
    return chip;
  });

  const sliderRow = document.createElement('div');
  Object.assign(sliderRow.style, { display: 'flex', alignItems: 'center', gap: '8px' });
  const mkNav = (txt, dir) => {
    const b = document.createElement('button');
    b.textContent = txt;
    Object.assign(b.style, {
      all: 'unset', cursor: 'pointer', fontSize: '12px', color: '#aab3c5',
      padding: '1px 6px', border: '1px solid #2c3444', borderRadius: '5px',
    });
    b.addEventListener('click', () => onJump(null, dir));
    return b;
  };
  const prev = mkNav('◀', -1);
  const next = mkNav('▶', 1);
  const range = document.createElement('input');
  Object.assign(range, { type: 'range', min: 0, max: 1000, step: 1, value: 0 });
  Object.assign(range.style, { flex: '1', width: 'auto', margin: '0' });
  range.addEventListener('input', () => onScrub(range.valueAsNumber / 1000));
  const timeEl = document.createElement('span');
  Object.assign(timeEl.style, {
    fontFamily: 'ui-monospace, monospace',
    fontSize: '10px',
    color: '#8fa0bd',
    minWidth: '148px',
    textAlign: 'right',
    whiteSpace: 'nowrap',
  });
  const scrollLabel = document.createElement('label');
  Object.assign(scrollLabel.style, {
    display: 'flex', alignItems: 'center', gap: '4px',
    fontSize: '10px', color: '#aab3c5', cursor: 'pointer', whiteSpace: 'nowrap',
  });
  const scrollBox = document.createElement('input');
  scrollBox.type = 'checkbox';
  scrollBox.addEventListener('change', () => onScrollMode(scrollBox.checked));
  scrollLabel.append(scrollBox, document.createTextNode('scroll mode'));
  sliderRow.append(prev, range, next, timeEl, scrollLabel);

  bar.append(chipsRow, sliderRow);
  parent.appendChild(bar);

  return {
    el: bar, range,
    setTime(text) { timeEl.textContent = text; },
    setChips(machine) {
      chips.forEach((chip, i) => {
        chip.textContent = (machine !== 'wf' && STOPS[i][machine + 'Chip']) || STOPS[i].chip;
      });
    },
    setActive(idx) {
      chips.forEach((chip, i) => {
        const on = i === idx;
        chip.style.background = on ? '#1d2c44' : 'transparent';
        chip.style.color = on ? '#fff' : '#aab3c5';
        chip.style.borderColor = on ? STOPS[i].color : '#2c3444';
      });
    },
  };
}

// ---------------------------------------------------------------------------
// CPA table geometry: pulse path on the laser table, then folded onto axis
// ---------------------------------------------------------------------------

const TABLE_Y = 0;
const CPA_NODES = [
  [-7.78, TABLE_Y, 1.7],
  [-7.18, TABLE_Y, 1.7],
  [-6.62, TABLE_Y, 1.7],
  [-6.08, TABLE_Y, 1.7],
  [-5.5, TABLE_Y, 1.7],
  [-5.5, TABLE_Y, 0.04],
];
const CPA_SEG_LEN = [];
{
  let total = 0;
  for (let i = 1; i < CPA_NODES.length; i++) {
    total += Math.hypot(...sub(CPA_NODES[i], CPA_NODES[i - 1]));
    CPA_SEG_LEN.push(total);
  }
}

function cpaPulseAt(u) {
  const total = CPA_SEG_LEN[CPA_SEG_LEN.length - 1];
  const d = clamp(u, 0, 1) * total;
  let i = 0;
  while (i < CPA_SEG_LEN.length - 1 && d > CPA_SEG_LEN[i]) i++;
  const d0 = i === 0 ? 0 : CPA_SEG_LEN[i - 1];
  const segFrac = (d - d0) / (CPA_SEG_LEN[i] - d0);
  const pos = add(CPA_NODES[i], mul(sub(CPA_NODES[i + 1], CPA_NODES[i]), segFrac));
  const dir = norm(sub(CPA_NODES[i + 1], CPA_NODES[i]));
  const distFrac = d / total;
  const stretched = distFrac > 0.19 && distFrac < 0.62;
  const amplified = distFrac > 0.42;
  const compressed = distFrac > 0.62;
  return {
    pos, dir,
    len: stretched ? 0.42 : 0.06,
    bright: compressed ? 1.6 : amplified ? 1.0 : 0.5,
  };
}

// ---------------------------------------------------------------------------

export default {
  id: 'fel',
  title: '6. Wakefield FEL',
  tag: 'guided x-ray beamline tour',
  subtitle: 'Full x-ray FEL beamline: a photoinjector sources electrons, a CPA laser is stretched/amplified/compressed to petawatt power, wakefield stages accelerate the bunch (with tricky staging optics in between), a chicane filters dark current, the undulator lases, and a plasma lens focuses the x-rays onto the reticle. Follow the 10-stop guided tour with explainers at every station — and use the machine switch in the header to retell the whole tour for a kilometre-scale energy-recovery linac (#erl) or an SSMB storage ring (#ring) in place of the wakefield stages. Switch tour off to free-explore with the full diagnostics overlay.',

  create(canvas, controlsEl) {
    const gl = getGL(canvas);
    const renderer = makeRenderer(gl);
    const params = { ...DEFAULT_BEAM, timeScale: 1.0 };
    let running = true;
    let showGraphs = true;
    let autoOrbit = false;
    let tourMode = true;
    let tourT = 0.001;
    let camFollow = true;
    let lastStopIdx = -1;
    let scrollMode = false;
    let tourWait = false;
    let ambient = false;
    let machine = 'wf';
    let hoverZInfo = null;
    let raf = 0;
    let simTime = 0;
    let lastFrame = performance.now();

    const cam = { yaw: 0.5, pitch: 0.28, dist: 3.8, target: [-7.1, -0.05, 0] };
    const pointers = new Map();
    let lastPinch = null;

    function panBy(dx, dy) {
      const d = [
        Math.sin(cam.yaw) * Math.cos(cam.pitch),
        Math.sin(cam.pitch),
        Math.cos(cam.yaw) * Math.cos(cam.pitch),
      ];
      const right = norm(cross([0, 1, 0], d));
      const upv = cross(d, right);
      const k = cam.dist * 0.0016;
      cam.target = add(cam.target, add(mul(right, -dx * k), mul(upv, dy * k)));
    }

    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    const onContextMenu = e => e.preventDefault();
    const onPointerDown = e => {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, button: e.button, shift: e.shiftKey });
      camFollow = false;
      if (autoOrbit) {
        autoOrbit = false;
        orbitBtn.textContent = 'auto-orbit: off';
      }
      canvas.style.cursor = 'grabbing';
    };
    const onPointerMove = e => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (lastPinch) cam.dist = clamp(cam.dist * lastPinch / dist, 2.2, 60);
        lastPinch = dist;
        panBy(dx * 0.5, dy * 0.5);
      } else if (p.button === 2 || p.button === 1 || p.shift) {
        panBy(dx, dy);
      } else {
        cam.yaw -= dx * 0.0055;
        cam.pitch = clamp(cam.pitch + dy * 0.005, -0.2, 1.5);
      }
    };
    const onPointerEnd = e => {
      pointers.delete(e.pointerId);
      lastPinch = null;
      if (!pointers.size) canvas.style.cursor = 'grab';
    };
    const onWheel = e => {
      e.preventDefault();
      if (scrollMode && tourMode) {
        tourT = clamp(tourT + e.deltaY * 0.00012, 0, 0.9999);
        camFollow = true;
        tourWait = false;
        ambient = false;
        return;
      }
      camFollow = false;
      cam.dist = clamp(cam.dist * Math.exp(e.deltaY * 0.0012), 2.2, 60);
    };
    canvas.addEventListener('contextmenu', onContextMenu);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerEnd);
    canvas.addEventListener('pointercancel', onPointerEnd);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const overlay = document.createElement('div');
    Object.assign(overlay.style, {
      position: 'absolute',
      inset: '0',
      pointerEvents: 'none',
      overflow: 'hidden',
    });
    canvas.parentElement.appendChild(overlay);

    const graphCanvas = document.createElement('canvas');
    Object.assign(graphCanvas.style, {
      position: 'absolute',
      inset: 'auto',
      top: '10px',
      right: '10px',
      pointerEvents: 'auto',
      cursor: 'crosshair',
    });
    overlay.appendChild(graphCanvas);
    const graphCtx = graphCanvas.getContext('2d');
    let graphHover = null;
    graphCanvas.addEventListener('pointermove', e => {
      const r = graphCanvas.getBoundingClientRect();
      graphHover = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    graphCanvas.addEventListener('pointerleave', () => { graphHover = null; });

    const popup = createPopup(overlay);
    let popupMin = false;
    let popupHidden = false;
    popup.minBtn.addEventListener('click', () => {
      popupMin = !popupMin;
      popup.minBtn.textContent = popupMin ? '+' : '–';
      popup.body.style.display = popupMin ? 'none' : 'block';
    });
    popup.closeBtn.addEventListener('click', () => { popupHidden = true; });
    popup.pill.addEventListener('click', () => { popupHidden = false; ambient = false; });
    popup.contBtn.addEventListener('click', () => {
      const idx = stopIndexAt(tourT);
      tourWait = false;
      tourT = idx >= STOPS.length - 1 ? 0.001 : STOPS[idx + 1].t0 + 0.002;
      camFollow = true;
    });
    popup.loopBtn.addEventListener('click', () => {
      ambient = true;
      tourWait = false;
      popupHidden = true;
    });
    let machineChangeCb = null;
    let swapTargets = ['erl', 'ring'];
    const setMachine = m => {
      machine = m;
      camFollow = true;
      lastStopIdx = -1;
      tourBar.setChips(m);
      if (machineChangeCb) machineChangeCb(m);
    };
    popup.swapBtnA.addEventListener('click', () => setMachine(swapTargets[0]));
    popup.swapBtnB.addEventListener('click', () => setMachine(swapTargets[1]));
    const setMachineExternal = m => {
      if (MACHINE_NAME[m] && m !== machine) setMachine(m);
    };

    const graphCloseBtn = document.createElement('button');
    graphCloseBtn.textContent = '×';
    graphCloseBtn.title = 'hide graphs';
    Object.assign(graphCloseBtn.style, {
      all: 'unset', cursor: 'pointer', position: 'absolute', zIndex: '5',
      textAlign: 'center', color: '#cdd6f4', pointerEvents: 'auto',
      background: 'rgba(19, 24, 38, 0.95)', border: '1px solid #3a4458', borderRadius: '50%',
      boxShadow: '0 2px 10px rgba(0,0,0,0.5)',
    });
    overlay.appendChild(graphCloseBtn);
    const graphOpenBtn = document.createElement('button');
    graphOpenBtn.textContent = '📈 graphs';
    Object.assign(graphOpenBtn.style, {
      all: 'unset', cursor: 'pointer', position: 'absolute', top: '10px', right: '10px', zIndex: '5',
      background: 'rgba(10, 14, 22, 0.93)', border: '1px solid #2c3444', borderRadius: '16px',
      padding: '6px 14px', fontSize: '12px', color: '#cdd6f4', pointerEvents: 'auto',
      display: 'none', boxShadow: '0 4px 18px rgba(0,0,0,0.45)',
    });
    overlay.appendChild(graphOpenBtn);
    const setShowGraphs = v => {
      showGraphs = v;
      graphBtn.textContent = `graphs: ${v ? 'on' : 'off'}`;
    };
    graphCloseBtn.addEventListener('click', () => setShowGraphs(false));
    graphOpenBtn.addEventListener('click', () => setShowGraphs(true));

    const tourBar = createTourBar(
      overlay,
      t => { tourT = t; camFollow = true; tourWait = false; ambient = false; },
      (idx, dir) => {
        const cur = stopIndexAt(tourT);
        const target = idx != null ? idx : clamp(cur + dir, 0, STOPS.length - 1);
        tourT = STOPS[target].t0 + 0.002;
        camFollow = true;
        tourWait = false;
        ambient = false;
      },
      on => { scrollMode = on; },
    );

    const stopLabels = [];
    STOPS.forEach((stop, si) => {
      const mkStopLabel = (text, pos, mode) => {
        const el = createLabel(overlay, text, stop.color);
        el.style.fontSize = '10.5px';
        el.style.padding = '3px 6px';
        el.style.display = 'none';
        stopLabels.push({ si, pos, el, mode });
      };
      for (const [text, pos] of stop.labels || []) mkStopLabel(text, pos, 'wf');
      for (const [text, pos] of stop.erlLabels || []) mkStopLabel(text, pos, 'erl');
      for (const [text, pos] of stop.ringLabels || []) mkStopLabel(text, pos, 'ring');
    });
    // stops without dedicated labels for a machine reuse their wakefield ones
    const stopHasLabels = STOPS.map(s => ({
      erl: !!(s.erlLabels && s.erlLabels.length),
      ring: !!(s.ringLabels && s.ringLabels.length),
    }));

    const labelData = [
      ['photoinjector: electron source', 'e⁻ gun', [-7.45, 0.72, 0], '#ffd27a'],
      ['CPA table: stretch → amplify → compress', 'CPA', [-6.7, 0.62, 1.7], '#ff9a6b'],
      ['ionization laser: plasma particles', 'ionizer', [-4.55, 0.86, 0.62], '#73f2ff'],
      ['CPA drive laser + wake bubble', 'CPA wake', [-3.25, -0.62, 0], '#ff785a'],
      ['stage 2 ionizer and plasma', 'stage 2', [-1.18, 0.86, -0.55], '#9aa7ff'],
      ['chicane + slit: energy filter', 'filter', [0.94, 0.72, 0], '#8fe388'],
      ['wiggler magnet array', 'wiggler', [2.85, 0.98, 0], '#ff5d6c'],
      ['proposed light path', 'light path', [5.18, 0.42, 0.34], '#b684ff'],
      ['plasma steering laser', 'steering', [5.45, -0.74, -0.4], '#6dfcc8'],
      ['reticle mask', 'reticle', [6.72, -0.83, 0.5], '#d7ecff'],
    ].map(([text, shortText, pos, color], idx) => ({ text, shortText, pos, idx, el: createLabel(overlay, text, color) }));
    // indices of wakefield-only labels to hide when the ERL is swapped in
    const WAKEFIELD_LABEL_IDX = new Set([1, 2, 3, 4]);

    const erlLabels = [
      ['superconducting RF linac — kilometres in reality, drawn compressed', [-11, 1.1, 0]],
      ['energy-recovery return loop', [-1.5, 0.3, 1.6]],
      ['spent beam decelerates on a 2nd pass: energy → back into the RF', [-16, -1.0, 0.5]],
      ['~20 MeV dregs → small dump', [0.95, -1.15, 0.45]],
    ].map(([text, pos]) => {
      const el = createLabel(overlay, text, '#7fd0ff');
      el.style.fontSize = '10.5px';
      el.style.padding = '3px 6px';
      el.style.display = 'none';
      return { text, pos, el };
    });

    // Emissive visibility: full once a stop is past, ramping while active, dim before.
    function tourVis(tour, stopIdx) {
      if (!tour) return 1;
      if (tour.idx > stopIdx) return 1;
      if (tour.idx === stopIdx) return 0.25 + 0.75 * Math.min(1, tour.u * 3);
      return 0.12;
    }

    function frame() {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastFrame) / 1000);
      lastFrame = now;
      if (running) simTime += dt * params.timeScale;
      const time = simTime;
      const erlMode = machine === 'erl';
      const ringMode = machine === 'ring';
      // per-stop content variant for the active machine, falling back to wakefield
      const sv = (stop, key) => (machine !== 'wf' && stop[machine + key]) || stop[key.toLowerCase()];
      const D = derive(params, machine);
      const vis = params.a0 / 2.6;

      let tour = null;
      if (tourMode) {
        if (running && !scrollMode && !tourWait) {
          const prevIdx = stopIndexAt(tourT);
          tourT += dt * params.timeScale / 75;
          if (ambient || popupHidden) {
            tourT %= 1;
          } else if (tourT >= STOPS[prevIdx].t1) {
            tourT = Math.min(STOPS[prevIdx].t1 - 0.0004, 0.9995);
            tourWait = true;
          }
        }
        const idx = stopIndexAt(tourT);
        const stop = STOPS[idx];
        const u = clamp((tourT - stop.t0) / (stop.t1 - stop.t0), 0, 1);
        tour = { idx, stop, u, bunchX: bunchXAt(tourT, machine) };
        tourBar.range.value = Math.round(tourT * 1000);
        const tNs = (tour.bunchX - (erlMode ? LINAC.z0 : STAGE1.z0)) / 0.2998;
        tourBar.setTime(`z ${tour.bunchX >= 0 ? '+' : ''}${tour.bunchX.toFixed(1)} m · t ${tNs >= 0 ? '+' : '−'}${Math.abs(tNs).toFixed(1)} ns`);
        if (idx !== lastStopIdx) {
          lastStopIdx = idx;
          camFollow = true;
          tourBar.setActive(idx);
          const stopTitle = sv(stop, 'Title');
          popup.pill.textContent = `ⓘ ${idx + 1}/${STOPS.length} · ${stopTitle}`;
          popup.chip.textContent = `STEP ${idx + 1} / ${STOPS.length}`;
          popup.chip.style.background = `${stop.color}22`;
          popup.chip.style.color = stop.color;
          popup.chip.style.border = `1px solid ${stop.color}66`;
          popup.title.textContent = stopTitle;
          popup.body.textContent = sv(stop, 'Text');
          popup.el.style.borderColor = `${stop.color}66`;
        }
        if (camFollow) {
          const k = 1 - Math.exp(-dt * 2.6);
          const c = sv(stop, 'Cam');
          cam.yaw = lerp(cam.yaw, c.yaw, k);
          cam.pitch = lerp(cam.pitch, c.pitch, k);
          cam.dist = lerp(cam.dist, c.dist, k);
          cam.target = [
            lerp(cam.target[0], c.target[0], k),
            lerp(cam.target[1], c.target[1], k),
            lerp(cam.target[2], c.target[2], k),
          ];
        }
      }

      const aspect = resize(gl);
      if (!tourMode && autoOrbit && running) cam.yaw += dt * 0.05 * Math.cos(simTime * 0.13);
      const narrowFit = clamp(1.7 / Math.max(0.72, aspect), 1, 2.35);
      const dist = cam.dist * narrowFit;
      const dir = [
        Math.sin(cam.yaw) * Math.cos(cam.pitch),
        Math.sin(cam.pitch),
        Math.cos(cam.yaw) * Math.cos(cam.pitch),
      ];
      const graphShift = showGraphs && aspect > 1.15 ? (tourMode ? 0.9 : 1.5) : 0;
      const target = add(cam.target, [graphShift, 0, 0]);
      const eye = add(target, mul(dir, dist));
      const proj = perspective(50 * Math.PI / 180, aspect, 0.1, 80);
      const view = lookAt(eye, target, [0, 1, 0]);
      const mvp = matMul(proj, view);

      const solidTris = [];
      const tris = [];
      const lines = [];
      const glowLines = [];
      const glowPoints = [];

      // -- backdrop gradient ------------------------------------------------
      const backdrop = [];
      const topC = [0.05, 0.075, 0.135, 1], botC = [0.012, 0.017, 0.032, 1];
      pushVertex(backdrop, [-1, -1, 0.9995], botC);
      pushVertex(backdrop, [1, -1, 0.9995], botC);
      pushVertex(backdrop, [1, 1, 0.9995], topC);
      pushVertex(backdrop, [-1, -1, 0.9995], botC);
      pushVertex(backdrop, [1, 1, 0.9995], topC);
      pushVertex(backdrop, [-1, 1, 0.9995], topC);

      // -- floor grid (stretches left to reach the ERL's distant injector) ---
      const floorMinX = erlMode ? ERL_Z_MIN : Z_MIN;
      pushLine(lines, [floorMinX, -0.78, -0.58], [Z_MAX, -0.78, -0.58], [0.35, 0.46, 0.6, 0.42]);
      pushLine(lines, [floorMinX, -0.78, 0.58], [Z_MAX, -0.78, 0.58], [0.35, 0.46, 0.6, 0.42]);
      for (let x = Math.ceil(floorMinX * 2) / 2; x <= 7; x += 0.5) pushLine(lines, [x, -0.78, -0.58], [x, -0.78, 0.58], [0.28, 0.34, 0.46, 0.28]);
      if (machine === 'wf') {
        for (let z = 0.8; z <= 2.4; z += 0.4) pushLine(lines, [-8.2, -0.78, z], [-5.2, -0.78, z], [0.28, 0.34, 0.46, 0.2]);
      }

      // -- support pedestals ------------------------------------------------
      for (const x of [-3.6, -0.6, 1.6, 2.7, 3.8, 5.45]) {
        pushBox(solidTris, [x, -0.62, 0], [0.16, 0.32, 0.16], [0.16, 0.18, 0.24, 1]);
      }

      // ======================================================================
      // Electron gun (photoinjector) — shifted back to feed the ERL entrance
      // ======================================================================
      const gunVis = tourVis(tour, 0);
      const gDx = erlMode ? -ERL_EXTRA : 0;
      pushBox(solidTris, [gDx - 8.08, 0, 0], [0.14, 0.52, 0.52], [0.32, 0.26, 0.2, 1]);
      pushBox(solidTris, [gDx - 8.08, -0.52, 0], [0.3, 0.52, 0.4], [0.15, 0.17, 0.23, 1]);
      pushCylinder(tris, lines, [gDx - 7.98, 0, 0], [gDx - 7.62, 0, 0], 0.3, [0.62, 0.42, 0.24, 0.9], 20, 2);
      pushCylinder(tris, lines, [gDx - 7.56, 0, 0], [gDx - 7.2, 0, 0], 0.3, [0.62, 0.42, 0.24, 0.9], 20, 2);
      pushCylinder(tris, lines, [gDx - 7.14, 0, 0], [gDx - 6.95, 0, 0], 0.3, [0.62, 0.42, 0.24, 0.9], 20, 2);
      pushCylinder(tris, lines, [gDx - 6.88, 0, 0], [gDx - 6.68, 0, 0], 0.42, [0.2, 0.28, 0.55, 0.9], 24, 2);
      // UV cathode laser
      pushBeam(glowLines, glowPoints, [gDx - 8.55, 0.85, 0.45], [gDx - 8.1, 0.03, 0.02], 0.05, [0.62, 0.4, 1.0, 0.5 * gunVis], time * 2.6);
      pushVertex(glowPoints, [gDx - 8.06, 0, 0], [0.8, 0.6, 1.0, 0.85 * gunVis], 5.0 * (0.7 + 0.3 * Math.sin(time * 9)));
      // beam pipe from gun to stage 1 / linac entrance (with drilled-mirror crossing)
      pushCylinder(tris, lines, [gDx - 6.68, 0, 0], [gDx - 4.88, 0, 0], 0.06, [0.4, 0.44, 0.52, 0.5], 12, 1);
      // e-beam glow inside pipe
      pushLine(glowLines, [gDx - 6.68, 0, 0], [gDx - 4.88, 0, 0], [1.0, 0.85, 0.4, 0.35 * gunVis]);

      if (machine === 'wf') {
        // ======================================================================
        // CPA laser table
        // ======================================================================
        const cpaVis = tourVis(tour, 1);
        pushBox(solidTris, [-6.7, -0.28, 1.7], [2.6, 0.07, 1.05], [0.13, 0.15, 0.2, 1]);
        for (const [lx, lz] of [[-7.85, 1.3], [-7.85, 2.1], [-5.55, 1.3], [-5.55, 2.1]]) {
          pushBox(solidTris, [lx, -0.55, lz], [0.09, 0.47, 0.09], [0.1, 0.11, 0.15, 1]);
        }
        // oscillator
        pushBox(solidTris, [-7.82, -0.1, 1.7], [0.26, 0.22, 0.3], [0.2, 0.22, 0.3, 1]);
        pushVertex(glowPoints, [-7.68, -0.05, 1.7], [1.0, 0.35, 0.2, 0.8 * cpaVis], 3.4);
        // stretcher gratings (tilted, with diffraction rainbow lines)
        const gratU1 = norm([0.55, 0, 0.83]);
        const gratU2 = norm([0.55, 0, -0.83]);
        pushPlate(tris, lines, [-7.34, -0.02, 1.62], gratU1, [0, 1, 0], 0.3, 0.26, [0.55, 0.58, 0.66, 0.92]);
        pushPlate(tris, lines, [-7.06, -0.02, 1.8], gratU2, [0, 1, 0], 0.3, 0.26, [0.55, 0.58, 0.66, 0.92]);
        pushLine(glowLines, [-7.34, 0.02, 1.5], [-7.06, 0.02, 1.92], [1.0, 0.25, 0.2, 0.5 * cpaVis]);
        pushLine(glowLines, [-7.34, -0.02, 1.51], [-7.06, -0.02, 1.91], [0.3, 1.0, 0.4, 0.4 * cpaVis]);
        pushLine(glowLines, [-7.34, -0.06, 1.52], [-7.06, -0.06, 1.9], [0.3, 0.45, 1.0, 0.4 * cpaVis]);
        // amplifier slab
        pushBox(solidTris, [-6.62, -0.06, 1.7], [0.42, 0.18, 0.26], [0.1, 0.42, 0.3, 1]);
        pushVertex(glowPoints, [-6.62, -0.02, 1.7], [0.35, 1.0, 0.6, (0.35 + 0.3 * Math.sin(time * 5)) * cpaVis], 6.5);
        // compressor gratings
        pushPlate(tris, lines, [-6.22, -0.02, 1.78], gratU2, [0, 1, 0], 0.3, 0.26, [0.55, 0.58, 0.66, 0.92]);
        pushPlate(tris, lines, [-5.94, -0.02, 1.62], gratU1, [0, 1, 0], 0.3, 0.26, [0.55, 0.58, 0.66, 0.92]);
        pushLine(glowLines, [-6.22, 0.02, 1.9], [-5.94, 0.02, 1.5], [1.0, 0.25, 0.2, 0.5 * cpaVis]);
        pushLine(glowLines, [-6.22, -0.02, 1.89], [-5.94, -0.02, 1.51], [0.3, 1.0, 0.4, 0.4 * cpaVis]);
        // splitter, fold mirror on table + drilled mirror on axis
        pushPlate(tris, lines, [-5.66, 0, 1.7], norm([1, 0, 1]), [0, 1, 0], 0.16, 0.2, [0.6, 0.7, 0.82, 0.5]);
        pushPlate(tris, lines, [-5.5, 0, 1.7], norm([1, 0, 1]), [0, 1, 0], 0.24, 0.24, [0.7, 0.74, 0.84, 0.95]);
        pushPlate(tris, lines, [-5.5, 0, 0], norm([1, 0, 1]), [0, 1, 0], 0.3, 0.3, [0.7, 0.74, 0.84, 0.9]);
        pushVertex(glowPoints, [-5.5, 0, 0], [1.0, 0.9, 0.5, 0.5 * gunVis], 2.6);
        // stage-2 drive line: split off the compressor, routed to the staging plasma mirror
        const stagingVis = tourVis(tour, 4);
        const routeA = Math.max(0.3 * cpaVis, 0.65 * stagingVis);
        pushPlate(tris, lines, [-5.66, 0, 1.95], norm([1, 0, -1]), [0, 1, 0], 0.16, 0.2, [0.6, 0.7, 0.82, 0.7]);
        pushPlate(tris, lines, [-1.98, 0, 1.95], norm([1, 0, 1]), [0, 1, 0], 0.18, 0.22, [0.7, 0.74, 0.84, 0.85]);
        pushLineStrip(glowLines, [
          [-5.66, 0, 1.72], [-5.66, 0, 1.95], [-1.98, 0, 1.95], [-1.98, 0, 0.12],
        ], [1.0, 0.42, 0.2, routeA]);
        // beam path on the table
        pushLineStrip(glowLines, CPA_NODES, [1.0, 0.32, 0.18, 0.3 * cpaVis]);
        // travelling pulse: in tour cpa stop it tracks the scrub, otherwise cycles
        const pulseU = tour && tour.idx === 1 ? tour.u : (time * 0.14) % 1;
        const pulse = cpaPulseAt(pulseU);
        if (cpaVis > 0.14) {
          const half = mul(pulse.dir, pulse.len / 2);
          pushCylinder(tris, glowLines, sub(pulse.pos, half), add(pulse.pos, half), 0.06 * pulse.bright + 0.03, [1.0, 0.45, 0.18, 0.3 * cpaVis], 14, 1);
          pushVertex(glowPoints, pulse.pos, [1.0, 0.55, 0.25, 0.9 * cpaVis], 4.5 * pulse.bright);
        }

        // ======================================================================
        // Plasma stages + ionizers
        // ======================================================================
        const primeVis = tourVis(tour, 2);
        const s1Vis = tourVis(tour, 3);
        const s2Vis = tourVis(tour, 5);
        const particleCount = Math.round(clamp(110 * params.density / 1.2, 40, 300));
        pushCylinder(tris, lines, [STAGE1.z0, 0, 0], [STAGE1.z1, 0, 0], 0.43, [0.08, 0.54, 0.75, 0.23], 32, 6);
        pushCylinder(tris, lines, [STAGE2.z0, 0, 0], [STAGE2.z1, 0, 0], 0.38, [0.12, 0.38, 0.82, 0.22], 32, 6);
        pushPlasmaParticles(glowPoints, STAGE1.z0 + 0.05, STAGE1.z1, 0.38, Math.round(particleCount * primeVis), 9, time, [0.45, 0.94, 1.0, 0.82 * primeVis]);
        pushPlasmaParticles(glowPoints, STAGE2.z0 + 0.06, STAGE2.z1 - 0.03, 0.33, Math.round(particleCount * 0.75 * primeVis), 21, time + 0.4, [0.62, 0.72, 1.0, 0.8 * primeVis]);

        pushBeam(glowLines, glowPoints, [-4.55, 1.48, -0.82], [-4.55, -0.42, 0.58], 0.1 * Math.sqrt(params.inj), [0.45, 0.95, 1.0, 0.45 * primeVis], -time * 2.0);
        pushBeam(glowLines, glowPoints, [-1.14, 1.34, 0.78], [-1.14, -0.38, -0.58], 0.095 * Math.sqrt(params.inj), [0.58, 0.62, 1.0, 0.46 * primeVis], time * 1.7);

        // drive laser on axis + wake bubbles
        if (tour) {
          const bx = tour.bunchX;
          if (tour.idx >= 2 && tour.idx <= 4) {
            pushBeam(glowLines, glowPoints, [-5.5, 0, 0], [Math.min(-2.4, Math.max(-5.0, bx + 0.6)), 0, 0], 0.17 * vis, [1.0, 0.32, 0.18, 0.3 * s1Vis], time * 2.2);
          }
          if (tour.idx === 5) {
            pushBeam(glowLines, glowPoints, [-1.95, 0, 0], [Math.min(0.62, bx + 0.7), 0, 0], 0.17 * vis, [1.0, 0.32, 0.18, 0.3 * s2Vis], time * 2.4);
          }
          if (tour.idx === 3 || tour.idx === 5) {
            const stage = tour.idx === 3 ? STAGE1 : STAGE2;
            const px = clamp(bx + 0.32, stage.z0 + 0.3, stage.z1 - 0.2);
            pushCylinder(tris, glowLines, [px - 0.13, 0, 0], [px + 0.13, 0, 0], 0.29 * vis, [1.0, 0.5, 0.18, 0.25], 22, 1);
            pushWake(glowLines, [clamp(bx + 0.12, stage.z0 + 0.35, stage.z1 - 0.3), 0, 0], [0.4, 0.34, 0.34], time, vis, D.kp);
          } else if (tour.idx === 4) {
            // fresh drive #2 dropping onto the axis at the plasma mirror
            const zPos = Math.max(0.12, 1.95 * (1 - tour.u * 1.25));
            pushCylinder(tris, glowLines, [-1.98, 0, zPos + 0.1], [-1.98, 0, Math.max(0.02, zPos - 0.1)], 0.2 * vis, [1.0, 0.5, 0.18, 0.35], 18, 1);
            pushVertex(glowPoints, [-1.98, 0, zPos], [1.0, 0.55, 0.25, 0.9], 5.0);
          } else if (tour.idx > 5) {
            pushWake(glowLines, [-3.36, 0, 0], [0.42, 0.36, 0.36], time, vis, D.kp, 0.35);
            pushWake(glowLines, [-0.54, 0, 0], [0.34, 0.31, 0.31], time + 0.6, vis * 0.9, D.kp, 0.35);
          }
        } else {
          const drivePulse = -5.4 + (time * 0.82 % 2.9);
          pushBeam(glowLines, glowPoints, [-5.5, 0, 0], [-2.4, 0, 0], 0.17 * vis, [1.0, 0.32, 0.18, 0.32], time * 2.2);
          pushBeam(glowLines, glowPoints, [-1.95, 0, 0], [0.56, 0, 0], 0.16 * vis, [1.0, 0.32, 0.18, 0.3], time * 2.4);
          pushCylinder(tris, glowLines, [drivePulse - 0.13, 0, 0], [drivePulse + 0.13, 0, 0], 0.29 * vis, [1.0, 0.5, 0.18, 0.22], 22, 1);
          pushWake(glowLines, [-3.36, 0, 0], [0.42, 0.36, 0.36], time, vis, D.kp);
          pushWake(glowLines, [-0.54, 0, 0], [0.34, 0.31, 0.31], time + 0.6, vis * 0.9, D.kp);
        }

        // ======================================================================
        // Staging optics between the two plasma cells
        // ======================================================================
        // spent drive #1 diverging into its dump
        pushCone(glowLines, [-2.33, 0, 0], [-2.16, 0.3, 0.16], 0.04, 0.12, [1.0, 0.45, 0.15, 0.3 * Math.max(s1Vis * 0.5, stagingVis)]);
        pushBox(solidTris, [-2.13, 0.42, 0.22], [0.14, 0.14, 0.14], [0.14, 0.13, 0.12, 1]);
        // active plasma lens capillary
        pushCylinder(tris, lines, [-2.18, 0, 0], [-2.08, 0, 0], 0.1, [0.3, 0.85, 1.0, 0.4], 16, 1);
        pushBox(solidTris, [-2.2, -0.26, 0], [0.05, 0.26, 0.2], [0.2, 0.24, 0.32, 1]);
        pushBox(solidTris, [-2.06, -0.26, 0], [0.05, 0.26, 0.2], [0.2, 0.24, 0.32, 1]);
        pushVertex(glowPoints, [-2.13, 0, 0], [0.4, 0.9, 1.0, 0.6 * stagingVis], 4.2);
        // plasma mirror (transparent to electrons, reflects the fresh drive)
        pushPlate(tris, lines, [-1.98, 0, 0], norm([1, 0, 1]), [0, 1, 0], 0.3, 0.3, [0.5, 0.75, 0.85, 0.55]);
        pushVertex(glowPoints, [-1.98, 0, 0], [1.0, 0.6, 0.3, 0.7 * stagingVis], 3.4);
      } else if (machine === 'erl') {
        // ==================================================================
        // ERL: superconducting linac + energy-recovery return loop
        // ==================================================================
        const nMod = 24;
        const modLen = (LINAC.z1 - LINAC.z0) / nMod;
        for (let i = 0; i < nMod; i++) {
          const x0 = LINAC.z0 + i * modLen;
          pushCylinder(tris, lines, [x0 + 0.05, 0, 0], [x0 + modLen - 0.05, 0, 0], 0.3, [0.3, 0.38, 0.55, 0.85], 24, 2);
          if (i) pushCylinder(tris, lines, [x0 - 0.05, 0, 0], [x0 + 0.05, 0, 0], 0.35, [0.44, 0.5, 0.62, 0.9], 16, 1);
          if (i % 3 === 1) pushBox(solidTris, [x0 + modLen / 2, -0.62, 0], [0.16, 0.32, 0.16], [0.16, 0.18, 0.24, 1]);
        }
        // CW RF standing wave inside the cavities
        for (let i = 0; i < 190; i++) {
          const x = LINAC.z0 + (i + 0.5) / 190 * (LINAC.z1 - LINAC.z0);
          const a = 0.16 + 0.45 * Math.abs(Math.sin(x * 6.0 - time * 5));
          pushVertex(glowPoints, [x, 0, 0], [0.5, 0.78, 1.0, a], 2.7);
        }
        // return loop pipe + spent bunches heading back for recovery
        pushLineStrip(lines, ERL_LOOP_PTS, [0.42, 0.48, 0.62, 0.6]);
        pushLineStrip(glowLines, ERL_LOOP_PTS, [1.0, 0.85, 0.35, 0.14]);
        for (let k = 0; k < 52; k++) {
          const s = (time * 0.05 + k / 52) % 1;
          pushVertex(glowPoints, polylineAt(ERL_LOOP_PTS, ERL_LOOP_CUM, s), [1.0, 0.86, 0.38, 0.75], 3.1);
        }
        // second pass: decelerating bunches hand their energy back to the RF
        for (let k = 0; k < 24; k++) {
          const s = (time * 0.09 + k / 24) % 1;
          const x = LINAC.z0 + s * (LINAC.z1 - LINAC.z0);
          const f = 1 - 0.85 * s;
          pushVertex(glowPoints, [x, 0.05, 0], [1.0, 0.45 + 0.5 * f, 0.3 + 0.3 * f, 0.15 + 0.6 * f], 1.4 + 2.0 * f);
        }
        // ~20 MeV dregs bent down into a small dump
        pushLineStrip(glowLines, [[LINAC.z1, 0.05, 0], [0.68, -0.3, 0.2], [0.8, -0.62, 0.3]], [1.0, 0.75, 0.4, 0.3]);
        pushBox(solidTris, [0.84, -0.7, 0.32], [0.18, 0.15, 0.15], [0.12, 0.12, 0.14, 1]);
      } else {
        // ==================================================================
        // Storage ring (SSMB): booster, top-up line, racetrack, RF, modulator
        // ==================================================================
        for (let i = 0; i < 3; i++) {
          const x0 = BOOST.z0 + i * 0.72;
          pushCylinder(tris, lines, [x0 + 0.04, 0, 0], [x0 + 0.68, 0, 0], 0.24, [0.3, 0.38, 0.55, 0.85], 20, 2);
        }
        for (let i = 0; i < 18; i++) {
          const x = BOOST.z0 + (i + 0.5) / 18 * (BOOST.z1 - BOOST.z0);
          pushVertex(glowPoints, [x, 0, 0], [0.5, 0.78, 1.0, 0.16 + 0.45 * Math.abs(Math.sin(x * 6.0 - time * 5))], 2.7);
        }
        // transfer line and an occasional top-up bunch heading for the ring
        pushCylinder(tris, lines, [BOOST.z1, 0, 0], [0.5, 0, 0], 0.06, [0.4, 0.44, 0.52, 0.5], 12, 1);
        const topUp = (time * 0.11) % 1;
        if (topUp < 0.72) {
          pushVertex(glowPoints, [BOOST.z0 + topUp / 0.72 * (0.55 - BOOST.z0), 0, 0], [1.0, 0.86, 0.38, 0.85], 3.4);
        }
        // injection kicker
        pushBox(solidTris, [0.52, 0.18, 0], [0.12, 0.16, 0.3], [0.25, 0.3, 0.42, 1]);
        // ring pipe + stored beam circulating
        pushLineStrip(lines, RING_PTS, [0.42, 0.48, 0.62, 0.6]);
        pushLineStrip(glowLines, RING_PTS, [1.0, 0.85, 0.35, 0.14]);
        for (let k = 0; k < 36; k++) {
          const s = (time * 0.07 + k / 36) % 1;
          pushVertex(glowPoints, polylineAt(RING_PTS, RING_CUM, s), [1.0, 0.86, 0.38, 0.75], 3.0);
        }
        // synchrotron fans off the bends: light leaves tangent to the orbit
        for (const [cx, a0] of [[4.3, -Math.PI / 2], [0.6, Math.PI / 2]]) {
          for (let i = 1; i < 6; i++) {
            const a = a0 + i / 6 * Math.PI;
            const p = [cx + 0.8 * Math.cos(a), 0, 0.8 + 0.8 * Math.sin(a)];
            const tangent = [-Math.sin(a), 0, Math.cos(a)];
            pushLine(glowLines, p, add(p, mul(tangent, 0.55)), [0.7, 0.9, 1.0, 0.28 + 0.14 * Math.sin(time * 3 + i)]);
          }
        }
        // RF cavity on the back straight replaces the radiated energy
        pushCylinder(tris, lines, [3.3, 0, 1.6], [3.7, 0, 1.6], 0.16, [0.75, 0.62, 0.25, 0.9], 16, 2);
        pushVertex(glowPoints, [3.5, 0, 1.6], [1.0, 0.85, 0.4, 0.5 + 0.3 * Math.sin(time * 6)], 4.5);
        // SSMB laser modulator keeps the beam permanently microbunched
        pushPlate(tris, lines, [2.42, 0, 1.6], norm([1, 0, 1]), [0, 1, 0], 0.18, 0.2, [0.6, 0.7, 0.82, 0.7]);
        pushBeam(glowLines, glowPoints, [2.3, 1.15, 2.3], [2.42, 0.02, 1.62], 0.06, [0.4, 1.0, 0.5, 0.5], time * 2.1);
        // second undulator sharing the stored beam
        for (let i = 0; i < 6; i++) {
          const x = 1.25 + i * 0.14;
          const red = i % 2 === 0;
          pushBox(solidTris, [x, 0.22, 1.6], [0.1, 0.12, 0.3], red ? [0.92, 0.15, 0.2, 1] : [0.16, 0.32, 0.9, 1]);
          pushBox(solidTris, [x, -0.22, 1.6], [0.1, 0.12, 0.3], red ? [0.16, 0.32, 0.9, 1] : [0.92, 0.15, 0.2, 1]);
        }
        pushCone(glowLines, [1.2, 0, 1.6], [0.62, 0, 1.6], 0.03, 0.1, [0.78, 0.55, 1.0, 0.4]);
      }

      // inter-stage beam pipe after stage 2
      pushCylinder(tris, lines, [STAGE2.z1, 0, 0], [CHICANE.z0, 0, 0], 0.06, [0.4, 0.44, 0.52, 0.45], 12, 1);

      // ======================================================================
      // Chicane + collimator (beam filtration)
      // ======================================================================
      const filtVis = tourVis(tour, 6);
      for (const dx of [0.7, 0.83, 1.05, 1.18]) {
        pushBox(solidTris, [dx, 0.13, 0], [0.09, 0.22, 0.36], [0.25, 0.3, 0.42, 1]);
        pushBox(solidTris, [dx, -0.38, 0], [0.09, 0.22, 0.36], [0.25, 0.3, 0.42, 1]);
      }
      // collimator plates: slit at the dispersed core height
      pushBox(solidTris, [0.94, 0.05, 0], [0.05, 0.3, 0.44], [0.09, 0.1, 0.13, 1]);
      pushBox(solidTris, [0.94, -0.42, 0], [0.05, 0.26, 0.44], [0.09, 0.1, 0.13, 1]);
      // dark-current tail hitting the lower plate
      if (filtVis > 0.14) {
        const rnd = lcg(77);
        const sprayA = (tour && tour.idx === 6 ? 0.9 : 0.45) * D.pedestal / 0.2;
        for (let i = 0; i < 26; i++) {
          const px = 0.78 + rnd() * 0.13;
          const py = -0.2 - rnd() * 0.12;
          const jitter = Math.sin(time * 7 + i * 2.4) * 0.012;
          pushVertex(glowPoints, [px, py + jitter, (rnd() - 0.5) * 0.2], [1.0, 0.45, 0.2, clamp(sprayA, 0, 0.85) * filtVis * rnd()], 2.6);
        }
        // dispersed tail trajectory (bends deeper, absorbed at plate)
        const tailPts = [];
        for (let i = 0; i <= 24; i++) {
          const x = CHICANE.z0 + i / 24 * (0.93 - CHICANE.z0);
          tailPts.push([x, chicaneY(x, 1.75), 0]);
        }
        pushLineStrip(glowLines, tailPts, [1.0, 0.5, 0.25, 0.4 * filtVis]);
      }

      // ======================================================================
      // Wiggler
      // ======================================================================
      const undVis = tourVis(tour, 7);
      const magN = 14;
      for (let i = 0; i < magN; i++) {
        const x = 1.28 + i * 0.22;
        const red = i % 2 === 0;
        const c = red ? [0.92, 0.15, 0.2, 1.0] : [0.16, 0.32, 0.9, 1.0];
        pushBox(solidTris, [x, 0.58, 0], [0.17, 0.28, 0.78], c);
        pushBox(solidTris, [x, -0.58, 0], [0.17, 0.28, 0.78], red ? [0.16, 0.32, 0.9, 1.0] : [0.92, 0.15, 0.2, 1.0]);
      }
      pushBox(solidTris, [2.76, 0, -0.5], [3.32, 0.08, 0.08], [0.48, 0.54, 0.62, 1.0]);
      pushBox(solidTris, [2.76, 0, 0.5], [3.32, 0.08, 0.08], [0.48, 0.54, 0.62, 1.0]);

      // ======================================================================
      // Beam dump (full-energy dump only exists in wakefield mode; the ERL
      // recovers the energy and dumps a low-power dreg past the linac)
      // ======================================================================
      if (machine === 'wf') {
        pushBox(solidTris, [4.36, 0.1, 0], [0.1, 0.3, 0.34], [0.3, 0.34, 0.46, 1]);
        pushBox(solidTris, [4.68, -0.52, 0], [0.34, 0.4, 0.42], [0.12, 0.12, 0.14, 1]);
        for (let i = 0; i < 3; i++) {
          pushLine(lines, [4.53 + i * 0.11, -0.34, -0.21], [4.53 + i * 0.11, -0.34, 0.21], [0.55, 0.5, 0.2, 0.6]);
        }
      }

      // ======================================================================
      // Electron trajectory + bunch
      // ======================================================================
      if (tour) {
        const bx = tour.bunchX;
        const by = pathY(bx, params.K, machine !== 'wf');
        if (tourT > 0.005) {
          const trail = [];
          const xs = erlMode ? ERL_GUN.z0 + 0.05 : -8.0;
          for (let i = 0; i <= 220; i++) {
            const x = xs + i / 220 * (bx - xs);
            if (x > bx) break;
            trail.push([x, pathY(x, params.K, machine !== 'wf'), 0]);
          }
          if (trail.length > 1) pushLineStrip(glowLines, trail, [1.0, 0.88, 0.32, 0.5]);
          const bunchAlpha = tour.idx === 8 ? Math.max(0.25, 1 - tour.u * 0.9) : tour.idx > 8 ? 0.25 : 1;
          pushElectronBunch(glowPoints, [bx, by, 0], 38, time, bunchAlpha);
        }
      } else {
        const bunchX = 0.35 + Math.sin(time * 1.6) * 0.16;
        pushElectronBunch(glowPoints, [bunchX, 0, 0], 38, time);
        const fullPath = [];
        for (let i = 0; i <= 260; i++) {
          const x = CHICANE.z0 - 0.15 + i / 260 * (4.62 - CHICANE.z0 + 0.15);
          fullPath.push([x, pathY(x, params.K, machine !== 'wf'), 0]);
        }
        pushLineStrip(glowLines, fullPath, [1.0, 0.9, 0.3, 0.7]);
      }

      // ======================================================================
      // X-rays, steering lens, reticle
      // ======================================================================
      const xrayVis = tourVis(tour, 8);
      const LENS_IN = 5.22, LENS_OUT = 5.72, FOCUS_X = 6.62;
      let xrayFront = FOCUS_X;
      let xrayStart = 4.18;
      let xrayOn = true;
      if (tour) {
        if (tour.idx < 7) {
          xrayOn = false;
        } else if (tour.idx === 7) {
          xrayStart = WIGGLER.z0 + 0.15;
          xrayFront = clamp(tour.bunchX, WIGGLER.z0 + 0.3, WIGGLER.z1);
        } else if (tour.idx === 8) {
          xrayStart = 4.18;
          xrayFront = lerp(4.3, FOCUS_X, tour.u);
        } else {
          xrayStart = 4.18;
          xrayFront = FOCUS_X;
        }
      }
      if (xrayOn && xrayFront > xrayStart + 0.1) {
        const growth = lightOpacity(xrayFront, D);
        const rAt = x => 0.045 + 0.3 * clamp((x - 4.18) / (LENS_IN - 4.18), 0, 1);
        // diverging cone up to the plasma lens
        const divEnd = Math.min(xrayFront, LENS_IN);
        pushCone(glowLines, [xrayStart, 0, 0], [divEnd, 0, 0], 0.045, rAt(divEnd), [0.64, 0.9, 1.0, 0.42 * growth]);
        // converging cone after the lens, focused onto the reticle
        if (xrayFront > LENS_OUT) {
          const convEnd = Math.min(xrayFront, FOCUS_X);
          const rConv = x => lerp(0.3, 0.03, clamp((x - LENS_OUT) / (FOCUS_X - LENS_OUT), 0, 1));
          pushCone(glowLines, [LENS_OUT, 0, 0], [convEnd, 0, 0], 0.3, rConv(convEnd), [0.72, 0.85, 1.0, 0.5 * growth]);
        }
        for (let i = 0; i < 5; i++) {
          const y = (i - 2) * 0.045 * Math.sin(time * 1.3 + i);
          pushLine(glowLines, [xrayStart, y, 0], [divEnd, y * 2.4, 0], [0.78, 0.55, 1.0, (0.3 + 0.55 * growth)]);
          if (xrayFront > LENS_OUT) {
            pushLine(glowLines, [LENS_OUT, y * 2.4, 0], [Math.min(xrayFront, FOCUS_X), y * 0.12, 0], [0.78, 0.55, 1.0, (0.3 + 0.55 * growth)]);
          }
        }
      }

      pushBeam(glowLines, glowPoints, [5.42, 1.1, -0.72], [5.42, -0.52, 0.45], 0.08, [0.42, 1.0, 0.78, 0.48 * xrayVis], time * 1.4);
      pushCylinder(tris, lines, [5.22, 0, 0], [5.72, 0, 0], 0.32, [0.24, 0.95, 0.78, 0.18], 28, 4);
      pushReticle(tris, lines);

      // reticle exposure glow when the x-ray front arrives
      if (xrayOn && xrayFront >= 6.5) {
        const rnd = lcg(4242);
        for (let i = 0; i < 22; i++) {
          pushVertex(glowPoints, [6.64, (rnd() - 0.5) * 1.2, (rnd() - 0.5) * 0.8], [0.75, 0.65, 1.0, 0.5 + 0.4 * Math.sin(time * 6 + i)], 2.4 + rnd() * 2);
        }
        pushVertex(glowPoints, [6.62, 0, 0], [0.85, 0.7, 1.0, 0.9], 8.5);
      }

      // hovering a z-axis graph highlights that position in the 3D scene
      if (hoverZInfo) {
        const [hr, hg, hb] = hoverZInfo.rgb;
        const hx = hoverZInfo.x;
        const ring = [];
        for (let i = 0; i <= 40; i++) {
          const th = i / 40 * TAU;
          ring.push([hx, Math.cos(th) * 0.62, Math.sin(th) * 0.62]);
        }
        pushLineStrip(glowLines, ring, [hr, hg, hb, 0.75]);
        pushLine(glowLines, [hx, -0.78, 0], [hx, 0.95, 0], [hr, hg, hb, 0.45]);
        pushVertex(glowPoints, [hx, 0, 0], [hr, hg, hb, 0.9], 4.5);
      }

      // ======================================================================
      // Draw
      // ======================================================================
      gl.clearColor(0.012, 0.017, 0.032, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      renderer.draw(backdrop, gl.TRIANGLES, IDENTITY, false);
      gl.enable(gl.DEPTH_TEST);
      renderer.draw(solidTris, gl.TRIANGLES, mvp, false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      renderer.draw(tris, gl.TRIANGLES, mvp, false);
      renderer.draw(lines, gl.LINES, mvp, false);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      renderer.draw(glowLines, gl.LINES, mvp, false);
      renderer.draw(glowPoints, gl.POINTS, mvp, true);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(true);

      // ======================================================================
      // Overlays: graphs, labels, popup, tour bar
      // ======================================================================
      const rect = canvas.getBoundingClientRect();
      const narrow = rect.width < 560;

      const stopGraphs = tour ? sv(tour.stop, 'Graphs') : DEFAULT_PANEL_IDS;
      const activePanels = stopGraphs.map(id => {
        if (id !== 'xpower') return PANELS[id];
        if (D.ring) return PANELS.photon_spec_euv;
        return D.fel.gainM ? PANELS.xpower : PANELS.bandwidth;
      });
      graphCanvas.style.display = showGraphs ? 'block' : 'none';
      let graphW = 0, graphH = 0;
      if (showGraphs && rect.width > 0) {
        const cols = narrow ? 2 : 1;
        const cssW = narrow ? rect.width - 20 : Math.min(340, Math.max(260, rect.width * 0.34));
        const rows = Math.ceil(activePanels.length / cols);
        const maxH = tourMode ? rect.height - 140 : rect.height - 60;
        const panelH = narrow ? 74 : clamp(maxH / rows - 6, 56, 118);
        const cssH = rows * (panelH + 6) - 6 + 30;
        const dpr = window.devicePixelRatio || 1;
        const bw = Math.round(cssW * dpr), bh = Math.round(cssH * dpr);
        if (graphCanvas.width !== bw || graphCanvas.height !== bh) {
          graphCanvas.width = bw;
          graphCanvas.height = bh;
          graphCanvas.style.width = `${cssW}px`;
          graphCanvas.style.height = `${cssH}px`;
        }
        const zSpanMin = erlMode ? ERL_Z_MIN : Z_MIN;
        const zMark = tour ? tour.bunchX : zSpanMin + (time * 1.15) % (Z_MAX - zSpanMin + 0.5);
        const hi = drawGraphs(graphCtx, cssW, cssH, dpr, time, D, zMark, graphHover, cols, activePanels);
        hoverZInfo = hi && hi.panel.xUnit === 'm' && isFinite(hi.hx)
          ? { x: hi.hx, rgb: hexToRgb(hi.panel.color) }
          : null;
        graphW = cssW;
        graphH = cssH;
      } else {
        hoverZInfo = null;
      }

      popup.el.style.display = tourMode && !popupHidden ? 'flex' : 'none';
      popup.pill.style.display = tourMode && popupHidden ? 'block' : 'none';
      tourBar.el.style.display = tourMode ? 'flex' : 'none';
      if (tour) {
        const lastStop = tour.idx === STOPS.length - 1;
        popup.actions.style.display = tourWait ? 'flex' : 'none';
        popup.contBtn.textContent = lastStop ? '↻ restart tour' : 'continue ▶';
        swapTargets = ['wf', 'erl', 'ring'].filter(m => m !== machine);
        popup.swapBtnA.textContent = `⇄ ${MACHINE_NAME[swapTargets[0]]}`;
        popup.swapBtnB.textContent = `⇄ ${MACHINE_NAME[swapTargets[1]]}`;
        popup.swapBtnA.style.display = lastStop ? 'inline-block' : 'none';
        popup.swapBtnB.style.display = lastStop ? 'inline-block' : 'none';
        popup.loopBtn.style.display = lastStop ? 'inline-block' : 'none';
      }

      graphOpenBtn.style.display = showGraphs ? 'none' : 'block';
      graphCloseBtn.style.display = showGraphs && graphW > 0 ? 'block' : 'none';
      if (showGraphs && graphW > 0) {
        const sz = narrow ? 34 : 24;
        Object.assign(graphCloseBtn.style, {
          width: `${sz}px`, height: `${sz}px`, lineHeight: `${sz}px`,
          fontSize: narrow ? '19px' : '14px',
          top: `${10 - sz / 3}px`,
          right: `${10 - sz / 3}px`,
        });
      }

      const popupW = popup.el.style.display === 'none' ? 0 : popup.el.offsetWidth;
      const popupH = popup.el.style.display === 'none' ? 0 : popup.el.offsetHeight;

      for (const item of stopLabels) {
        const wantMode = machine !== 'wf' && stopHasLabels[item.si][machine] ? machine : 'wf';
        const active = tour && tour.idx === item.si && item.mode === wantMode;
        if (!active) {
          item.el.style.display = 'none';
          continue;
        }
        const p = transform(mvp, item.pos);
        const lx = (p[0] * 0.5 + 0.5) * rect.width;
        const ly = (-p[1] * 0.5 + 0.5) * rect.height;
        const underGraphs = showGraphs && lx > rect.width - graphW - 90 && ly < graphH + 26;
        const underPopup = lx < popupW + 40 && ly < popupH + 40;
        const visible = !underGraphs && !underPopup && p[3] > 0 && p[2] > -1 && p[2] < 1;
        item.el.style.display = visible ? 'block' : 'none';
        item.el.style.fontSize = narrow ? '9.5px' : '10.5px';
        item.el.style.left = `${lx}px`;
        item.el.style.top = `${ly}px`;
      }

      for (const item of labelData) {
        if (tourMode || (machine !== 'wf' && WAKEFIELD_LABEL_IDX.has(item.idx))) {
          item.el.style.display = 'none';
          continue;
        }
        const pos = erlMode && item.idx === 0 ? [item.pos[0] - ERL_EXTRA, item.pos[1], item.pos[2]] : item.pos;
        const p = transform(mvp, pos);
        const lx = (p[0] * 0.5 + 0.5) * rect.width;
        const ly = (-p[1] * 0.5 + 0.5) * rect.height;
        const underGraphs = showGraphs && lx > rect.width - graphW - 90 && ly < graphH + 26;
        const visible = !underGraphs && p[3] > 0 && p[2] > -1 && p[2] < 1;
        item.el.style.display = visible ? 'block' : 'none';
        item.el.textContent = narrow ? item.shortText : item.text;
        item.el.style.fontSize = narrow ? '10px' : '11px';
        item.el.style.padding = narrow ? '3px 5px' : '4px 7px';
        item.el.style.maxWidth = narrow ? '84px' : '158px';
        item.el.style.left = `${lx}px`;
        item.el.style.top = `${ly}px`;
      }

      const erlShow = erlMode && (!tour || tour.idx === STOPS.length - 1);
      for (const item of erlLabels) {
        if (!erlShow) {
          item.el.style.display = 'none';
          continue;
        }
        const p = transform(mvp, item.pos);
        const lx = (p[0] * 0.5 + 0.5) * rect.width;
        const ly = (-p[1] * 0.5 + 0.5) * rect.height;
        const underGraphs = showGraphs && lx > rect.width - graphW - 90 && ly < graphH + 26;
        const underPopup = lx < popupW + 40 && ly < popupH + 40;
        const visible = !underGraphs && !underPopup && p[3] > 0 && p[2] > -1 && p[2] < 1;
        item.el.style.display = visible ? 'block' : 'none';
        item.el.style.left = `${lx}px`;
        item.el.style.top = `${ly}px`;
      }

      raf = requestAnimationFrame(frame);
    }

    const pauseBtn = button(controlsEl, 'pause', () => {
      running = !running;
      pauseBtn.textContent = running ? 'pause' : 'run';
    });
    const tourBtn = button(controlsEl, 'tour: on', () => {
      tourMode = !tourMode;
      tourBtn.textContent = `tour: ${tourMode ? 'on' : 'off'}`;
      tourWait = false;
      ambient = false;
      if (tourMode) {
        camFollow = true;
        lastStopIdx = -1;
      }
    });
    slider(controlsEl, 'time ×', 0, 3, 0.05, params.timeScale, v => { params.timeScale = v; });
    slider(controlsEl, 'plasma n₀ (10¹⁸ cm⁻³)', 0.4, 4, 0.05, params.density, v => { params.density = v; });
    slider(controlsEl, 'drive laser a₀', 1.5, 4, 0.05, params.a0, v => { params.a0 = v; });
    slider(controlsEl, 'ionizer injector', 0.5, 2, 0.05, params.inj, v => { params.inj = v; });
    slider(controlsEl, 'undulator K', 0.5, 2.5, 0.01, params.K, v => { params.K = v; });
    const orbitBtn = button(controlsEl, 'auto-orbit: off', () => {
      autoOrbit = !autoOrbit;
      orbitBtn.textContent = `auto-orbit: ${autoOrbit ? 'on' : 'off'}`;
    });
    const graphBtn = button(controlsEl, 'graphs: on', () => {
      showGraphs = !showGraphs;
      graphBtn.textContent = `graphs: ${showGraphs ? 'on' : 'off'}`;
    });
    const hint = document.createElement('span');
    hint.textContent = 'drag rotate · shift-drag pan · scroll zoom';
    hint.style.opacity = '0.55';
    controlsEl.appendChild(hint);
    legend(controlsEl, [
      ['e⁻ source', '#ffd27a'],
      ['CPA laser', '#ff785a'],
      ['ionizers', '#73f2ff'],
      ['electron bunch', '#ffe568'],
      ['filter', '#8fe388'],
      ['x-rays', '#b684ff'],
    ]);

    raf = requestAnimationFrame(frame);
    return {
      setMachine: setMachineExternal,
      onMachineChange: fn => { machineChangeCb = fn; },
      dispose: () => {
        cancelAnimationFrame(raf);
        canvas.removeEventListener('contextmenu', onContextMenu);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerEnd);
        canvas.removeEventListener('pointercancel', onPointerEnd);
        canvas.removeEventListener('wheel', onWheel);
        overlay.remove();
      },
    };
  },
};
