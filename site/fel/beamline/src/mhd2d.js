import { getGL, resize, quadDrawer, slider, button, legend } from './glutil.js';

// 2D ideal MHD on a periodic square, solved with a finite-volume HLL scheme:
// minmod-limited piecewise-linear reconstruction, Heun (SSP-RK2) time
// stepping, and Dedner GLM divergence cleaning (a ninth wave, psi, carries
// div B errors away at the fastest signal speed and damps them).
//
// Scenarios:
//   Orszag–Tang  — the standard 2D MHD benchmark; supersonic vortex shocks
//   reconnection — double Harris current sheet; tearing islands form via
//                  (numerical) resistivity
//   KH shear     — magnetized Kelvin–Helmholtz; field tension stabilizes the
//                  rolls once vA ≳ Δv/2
//   z-pinch      — cross-section of an over-driven current column (a freshly
//                  struck discharge capillary — the active plasma lens):
//                  magnetic pressure beats plasma pressure, the column
//                  implodes, bounces, and rippled edges grow Rayleigh–Taylor
//                  fingers; return current flows in the "wall" where B fades
//
// This is the toy cousin of the production tools of this trade: GORGON
// (Imperial College's 3D resistive MHD code — wire-array z-pinches, MagLIF)
// and HELIOS (Prism's 1D Lagrangian radiation-MHD — discharge capillaries,
// z-pinch EUV lamps). They add resistivity, radiation transport, and tabular
// EOS; the ideal-MHD skeleton underneath is exactly what runs here.

const GAMMA = 5 / 3;
const NV = 9; // rho, mx, my, mz, Bx, By, Bz, E, psi
const IRHO = 0, IMX = 1, IMY = 2, IMZ = 3, IBX = 4, IBY = 5, IBZ = 6, IEN = 7, IPSI = 8;

function minmod(a, b) {
  return a * b <= 0 ? 0 : Math.abs(a) < Math.abs(b) ? a : b;
}

// ---------------------------------------------------------------------------
// Initial conditions. Where possible B comes from a vector potential Az
// (Bx = dAz/dy, By = -dAz/dx via central differences) so div B = 0 initially.
// ---------------------------------------------------------------------------

const SCENARIOS = {
  ot: {
    label: 'OT vortex', Lbox: 2 * Math.PI, defaultField: 'rho', defaultB0: 0.5,
    az: (x, y) => Math.cos(y) + 0.5 * Math.cos(2 * x),
    prim: (x, y) => ({
      rho: GAMMA * GAMMA, p: GAMMA,
      vx: -Math.sin(y), vy: Math.sin(x), vz: 0, Bz: 0,
    }),
  },
  recon: {
    label: 'reconnection', Lbox: 2, defaultField: 'jz', defaultB0: 1.0,
    az: (x, y, B0) => {
      const lam = 0.06;
      const sheet = yc => lam * Math.log(Math.cosh((y - yc) / lam));
      const pert = 0.04 * Math.cos(Math.PI * x) *
        (Math.exp(-(((y - 0.5) / (4 * lam)) ** 2)) - Math.exp(-(((y - 1.5) / (4 * lam)) ** 2)));
      return B0 * (sheet(0.5) - sheet(1.5) - y) + pert;
    },
    prim: (x, y, B0) => {
      const lam = 0.06;
      const bx = B0 * (Math.tanh((y - 0.5) / lam) - Math.tanh((y - 1.5) / lam) - 1);
      const sech2 = yc => 1 / Math.cosh((y - yc) / lam) ** 2;
      return {
        rho: 0.2 + sech2(0.5) + sech2(1.5),
        p: 0.1 + 0.5 * (B0 * B0 - bx * bx),
        vx: 0, vy: 0, vz: 0, Bz: 0,
      };
    },
  },
  kh: {
    label: 'KH shear', Lbox: 1, defaultField: 'rho', defaultB0: 0.2,
    az: null, // uniform Bx set directly
    prim: (x, y, B0) => {
      const a = 0.025;
      const layer = Math.tanh((y - 0.25) / a) - Math.tanh((y - 0.75) / a) - 1;
      const bump = yc => Math.exp(-(((y - yc) / 0.06) ** 2));
      return {
        rho: 1 + 0.5 * (1 + layer) * 0.5,
        p: 1,
        vx: 0.5 * layer,
        vy: 0.02 * Math.sin(4 * Math.PI * x) * (bump(0.25) + bump(0.75)),
        vz: 0, Bx: B0, By: 0, Bz: 0,
      };
    },
  },
  pinch: {
    label: 'z-pinch', Lbox: 1, defaultField: 'p', defaultB0: 0.8,
    az: (x, y, B0) => {
      const r = Math.hypot(x - 0.5, y - 0.5);
      const r0 = 0.16, r1 = 0.32, r2 = 0.46;
      // smoothly flatten Az beyond r1 so B returns to zero by the "wall"
      const rc = r < r1 ? r : r1 + (r2 - r1) * Math.tanh((r - r1) / (r2 - r1));
      return rc < r0
        ? -B0 * rc * rc / (2 * r0)
        : -B0 * r0 * (0.5 + Math.log(rc / r0));
    },
    prim: (x, y, B0, m) => {
      const dx = x - 0.5, dy = y - 0.5;
      const r = Math.hypot(dx, dy);
      const th = Math.atan2(dy, dx);
      const r0 = 0.16 * (1 + 0.1 * Math.cos(m * th));
      const edge = 1 / (1 + Math.exp((r - r0) / 0.01));
      // radial velocity ripple at the surface seeds the fingers
      const vr = 0.18 * Math.cos(m * th) * Math.exp(-(((r - 0.16) / 0.06) ** 2));
      // only 35% of the balancing pressure: the over-driven column implodes,
      // bounces, and Rayleigh–Taylor fingers grow as it decelerates
      return {
        rho: 0.15 + 0.85 * edge,
        p: 0.06 + (r < 0.16 ? 0.35 * B0 * B0 * (1 - (r / 0.16) ** 2) : 0),
        vx: vr * Math.cos(th), vy: vr * Math.sin(th), vz: 0, Bz: 0,
      };
    },
  },
};

function initState(N, key, B0, m) {
  const sc = SCENARIOS[key];
  const L = sc.Lbox, dx = L / N;
  const U = new Float64Array(N * N * NV);
  // sample Az at cell centers, derive B by central differences (periodic)
  let az = null;
  if (sc.az) {
    az = new Float64Array(N * N);
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        az[i + j * N] = sc.az((i + 0.5) * dx, (j + 0.5) * dx, B0);
      }
    }
  }
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const c = i + j * N;
      const pr = sc.prim((i + 0.5) * dx, (j + 0.5) * dx, B0, m);
      let Bx = pr.Bx || 0, By = pr.By || 0;
      if (az) {
        const ip = (i + 1) % N, im = (i + N - 1) % N;
        const jp = (j + 1) % N, jm = (j + N - 1) % N;
        Bx = (az[i + jp * N] - az[i + jm * N]) / (2 * dx);
        By = -(az[ip + j * N] - az[im + j * N]) / (2 * dx);
      }
      const o = c * NV;
      const v2 = pr.vx * pr.vx + pr.vy * pr.vy + pr.vz * pr.vz;
      const B2 = Bx * Bx + By * By + pr.Bz * pr.Bz;
      U[o + IRHO] = pr.rho;
      U[o + IMX] = pr.rho * pr.vx;
      U[o + IMY] = pr.rho * pr.vy;
      U[o + IMZ] = pr.rho * pr.vz;
      U[o + IBX] = Bx;
      U[o + IBY] = By;
      U[o + IBZ] = pr.Bz;
      U[o + IEN] = pr.p / (GAMMA - 1) + 0.5 * pr.rho * v2 + 0.5 * B2;
      U[o + IPSI] = 0;
    }
  }
  return U;
}

// ---------------------------------------------------------------------------
// Solver
// ---------------------------------------------------------------------------

function consToPrim(U, P, N) {
  const n = N * N;
  for (let c = 0; c < n; c++) {
    const o = c * NV;
    const rho = Math.max(1e-4, U[o + IRHO]);
    const vx = U[o + IMX] / rho, vy = U[o + IMY] / rho, vz = U[o + IMZ] / rho;
    const Bx = U[o + IBX], By = U[o + IBY], Bz = U[o + IBZ];
    const B2 = Bx * Bx + By * By + Bz * Bz;
    const p = Math.max(1e-6, (GAMMA - 1) * (U[o + IEN] - 0.5 * rho * (vx * vx + vy * vy + vz * vz) - 0.5 * B2));
    P[o] = rho; P[o + 1] = vx; P[o + 2] = vy; P[o + 3] = vz;
    P[o + 4] = p; P[o + 5] = Bx; P[o + 6] = By; P[o + 7] = Bz; P[o + 8] = U[o + IPSI];
  }
}

// prim layout: rho, vx, vy, vz, p, Bx, By, Bz, psi
function maxSignal(P, N) {
  let s = 1e-9;
  const n = N * N;
  for (let c = 0; c < n; c++) {
    const o = c * NV;
    const rho = P[o], p = P[o + 4];
    const B2 = P[o + 5] * P[o + 5] + P[o + 6] * P[o + 6] + P[o + 7] * P[o + 7];
    const cf = Math.sqrt((GAMMA * p + B2) / rho);
    const v = Math.max(Math.abs(P[o + 1]), Math.abs(P[o + 2]));
    if (v + cf > s) s = v + cf;
  }
  return s;
}

// HLL flux between reconstructed prim states qL/qR along direction d (0=x,1=y).
// GLM: the (Bn, psi) pair is solved exactly and substituted into both states.
function hllFlux(qL, qR, d, ch, F) {
  const IVN = 1 + d, IVT = 2 - d;             // prim: normal / transverse v
  const JBN = 5 + d, JBT = 6 - d;             // prim: normal / transverse B
  const KBN = 4 + d, KBT = 5 - d;             // cons flux slots for Bn / Bt
  const bnS = 0.5 * (qL[JBN] + qR[JBN]) - (qR[8] - qL[8]) / (2 * ch);
  const psiS = 0.5 * (qL[8] + qR[8]) - 0.5 * ch * (qR[JBN] - qL[JBN]);
  qL[JBN] = bnS; qR[JBN] = bnS;

  let SL = Infinity, SR = -Infinity;
  const FL = hllFlux.FL, FR = hllFlux.FR, UL = hllFlux.UL, UR = hllFlux.UR;
  for (let side = 0; side < 2; side++) {
    const q = side ? qR : qL;
    const Fs = side ? FR : FL, Us = side ? UR : UL;
    const rho = q[0], vx = q[1], vy = q[2], vz = q[3], p = q[4];
    const Bx = q[5], By = q[6], Bz = q[7];
    const vn = q[IVN], vt = q[IVT], Bn = bnS, Bt = q[JBT];
    const B2 = Bx * Bx + By * By + Bz * Bz;
    const pt = p + 0.5 * B2;
    const E = p / (GAMMA - 1) + 0.5 * rho * (vx * vx + vy * vy + vz * vz) + 0.5 * B2;
    const vDotB = vx * Bx + vy * By + vz * Bz;
    Us[IRHO] = rho;
    Us[IMX] = rho * vx; Us[IMY] = rho * vy; Us[IMZ] = rho * vz;
    Us[IBX] = Bx; Us[IBY] = By; Us[IBZ] = Bz;
    Us[IEN] = E; Us[IPSI] = q[8];
    Fs[IRHO] = rho * vn;
    Fs[1 + d] = rho * vn * vn + pt - Bn * Bn;   // normal momentum
    Fs[2 - d] = rho * vn * vt - Bn * Bt;        // in-plane transverse momentum
    Fs[IMZ] = rho * vn * vz - Bn * Bz;
    Fs[KBN] = psiS;
    Fs[KBT] = Bt * vn - Bn * vt;
    Fs[IBZ] = Bz * vn - Bn * vz;
    Fs[IEN] = (E + pt) * vn - Bn * vDotB;
    Fs[IPSI] = ch * ch * bnS;
    const a = GAMMA * p + B2;
    const disc = Math.max(0, a * a - 4 * GAMMA * p * Bn * Bn);
    const cf = Math.sqrt((a + Math.sqrt(disc)) / (2 * rho));
    if (vn - cf < SL) SL = vn - cf;
    if (vn + cf > SR) SR = vn + cf;
  }
  if (SL >= 0) { F.set(FL); return; }
  if (SR <= 0) { F.set(FR); return; }
  const inv = 1 / (SR - SL);
  for (let k = 0; k < NV; k++) {
    F[k] = (SR * FL[k] - SL * FR[k] + SL * SR * (UR[k] - UL[k])) * inv;
  }
  F[KBN] = psiS;
  F[IPSI] = ch * ch * bnS;
}
hllFlux.FL = new Float64Array(NV);
hllFlux.FR = new Float64Array(NV);
hllFlux.UL = new Float64Array(NV);
hllFlux.UR = new Float64Array(NV);

function makeStepper(N) {
  const n = N * N;
  const P = new Float64Array(n * NV);
  const SX = new Float64Array(n * NV);
  const SY = new Float64Array(n * NV);
  const R = new Float64Array(n * NV);
  const U1 = new Float64Array(n * NV);
  const qL = new Float64Array(NV), qR = new Float64Array(NV), F = new Float64Array(NV);

  function rhs(U, dx, ch) {
    consToPrim(U, P, N);
    for (let j = 0; j < N; j++) {
      const jp = (j + 1) % N, jm = (j + N - 1) % N;
      for (let i = 0; i < N; i++) {
        const ip = (i + 1) % N, im = (i + N - 1) % N;
        const o = (i + j * N) * NV;
        const ox1 = (ip + j * N) * NV, ox0 = (im + j * N) * NV;
        const oy1 = (i + jp * N) * NV, oy0 = (i + jm * N) * NV;
        for (let k = 0; k < NV; k++) {
          SX[o + k] = minmod(P[o + k] - P[ox0 + k], P[ox1 + k] - P[o + k]);
          SY[o + k] = minmod(P[o + k] - P[oy0 + k], P[oy1 + k] - P[o + k]);
        }
      }
    }
    R.fill(0);
    const idx = 1 / dx;
    // x interfaces between (i,j) and (i+1,j)
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const c = (i + j * N) * NV;
        const cr = (((i + 1) % N) + j * N) * NV;
        for (let k = 0; k < NV; k++) {
          qL[k] = P[c + k] + 0.5 * SX[c + k];
          qR[k] = P[cr + k] - 0.5 * SX[cr + k];
        }
        hllFlux(qL, qR, 0, ch, F);
        for (let k = 0; k < NV; k++) {
          R[c + k] -= F[k] * idx;
          R[cr + k] += F[k] * idx;
        }
      }
    }
    // y interfaces between (i,j) and (i,j+1)
    for (let j = 0; j < N; j++) {
      const cu = ((j + 1) % N) * N;
      for (let i = 0; i < N; i++) {
        const c = (i + j * N) * NV;
        const cr = (i + cu) * NV;
        for (let k = 0; k < NV; k++) {
          qL[k] = P[c + k] + 0.5 * SY[c + k];
          qR[k] = P[cr + k] - 0.5 * SY[cr + k];
        }
        hllFlux(qL, qR, 1, ch, F);
        for (let k = 0; k < NV; k++) {
          R[c + k] -= F[k] * idx;
          R[cr + k] += F[k] * idx;
        }
      }
    }
    return R;
  }

  return {
    step(U, dx) {
      consToPrim(U, P, N);
      const ch = maxSignal(P, N);
      const dt = 0.3 * dx / ch;
      const r1 = rhs(U, dx, ch);
      for (let q = 0; q < U.length; q++) U1[q] = U[q] + dt * r1[q];
      const r2 = rhs(U1, dx, ch);
      for (let q = 0; q < U.length; q++) U[q] = 0.5 * (U[q] + U1[q] + dt * r2[q]);
      const damp = Math.exp(-0.15 * ch * dt / dx);
      for (let c = 0; c < N * N; c++) U[c * NV + IPSI] *= damp;
      return dt;
    },
    prim: P,
  };
}

// ---------------------------------------------------------------------------

const FIELDS = {
  rho: { label: 'ρ', diverging: false },
  p: { label: 'p', diverging: false },
  bmag: { label: '|B|', diverging: false },
  jz: { label: 'Jz', diverging: true },
};

export default {
  id: 'mhd2d',
  title: '2. MHD lab (2D)',
  tag: 'GLM-MHD · HLL + minmod · 4 scenarios',
  subtitle: '2D ideal MHD, solved live (HLL finite volume, minmod reconstruction, Heun stepping, Dedner divergence cleaning). Scenarios: the Orszag–Tang vortex benchmark, tearing/reconnecting current sheets, magnetized Kelvin–Helmholtz (raise B₀ until tension irons the rolls flat), and an over-driven z-pinch cross-section that implodes, bounces, and grows Rayleigh–Taylor fingers — a freshly struck discharge capillary, i.e. the active plasma lens\'s own life story, and the same physics production codes like GORGON (3D resistive MHD: wire arrays, MagLIF) and HELIOS (1D radiation-MHD: discharge capillaries, EUV lamps) attack with resistivity, radiation, and real EOS. White contours are field lines (Az).',

  create(canvas, controlsEl) {
    const gl = getGL(canvas);

    let N = 128;
    let scenario = 'ot';
    let B0 = 0.5;
    let pinchM = 3;
    let field = SCENARIOS[scenario].defaultField;
    let showLines = true;
    let budgetMs = 6;
    let running = true;
    let t = 0;
    let raf = 0;

    let U = initState(N, scenario, B0, pinchM);
    let stepper = makeStepper(N);

    const reset = () => {
      U = initState(N, scenario, B0, pinchM);
      stepper = makeStepper(N);
      t = 0;
      loNorm = null;
    };

    // -- rendering ---------------------------------------------------------
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const quad = quadDrawer(gl, `#version 300 es
      precision highp float;
      in vec2 uv; out vec4 frag;
      uniform sampler2D uTex;
      uniform float uAspect;
      uniform int uDiverging, uLines;

      vec2 bilerp(vec2 p) {
        vec2 ts = vec2(textureSize(uTex, 0));
        vec2 q = p * ts - 0.5;
        ivec2 i0 = ivec2(floor(q));
        vec2 f = q - vec2(i0);
        ivec2 mx = ivec2(ts) - 1;
        vec2 a = texelFetch(uTex, clamp(i0, ivec2(0), mx), 0).rg;
        vec2 b = texelFetch(uTex, clamp(i0 + ivec2(1, 0), ivec2(0), mx), 0).rg;
        vec2 c = texelFetch(uTex, clamp(i0 + ivec2(0, 1), ivec2(0), mx), 0).rg;
        vec2 d = texelFetch(uTex, clamp(i0 + ivec2(1, 1), ivec2(0), mx), 0).rg;
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      vec3 seq(float t) {
        t = clamp(t, 0.0, 1.0);
        vec3 c0 = vec3(0.00, 0.00, 0.02), c1 = vec3(0.26, 0.04, 0.41);
        vec3 c2 = vec3(0.58, 0.15, 0.40), c3 = vec3(0.87, 0.32, 0.23);
        vec3 c4 = vec3(0.99, 0.65, 0.04), c5 = vec3(0.99, 1.00, 0.64);
        if (t < 0.25) return mix(c0, c1, t * 4.0);
        if (t < 0.5) return mix(c1, c2, (t - 0.25) * 4.0);
        if (t < 0.75) return mix(c2, c3, (t - 0.5) * 4.0);
        if (t < 0.9) return mix(c3, c4, (t - 0.75) / 0.15);
        return mix(c4, c5, (t - 0.9) / 0.1);
      }
      vec3 divg(float t) {
        float s = (t - 0.5) * 2.0;
        vec3 dark = vec3(0.03, 0.04, 0.07);
        return s < 0.0 ? mix(dark, vec3(0.25, 0.65, 1.0), -s) : mix(dark, vec3(1.0, 0.55, 0.15), s);
      }

      void main() {
        vec2 p = uv - 0.5;
        if (uAspect > 1.0) p.x *= uAspect; else p.y /= uAspect;
        vec2 sp = p + 0.5;
        if (sp.x < 0.0 || sp.x > 1.0 || sp.y < 0.0 || sp.y > 1.0) {
          frag = vec4(0.012, 0.017, 0.032, 1.0);
          return;
        }
        vec2 v = bilerp(sp);
        vec3 c = uDiverging == 1 ? divg(v.x) : seq(v.x);
        if (uLines == 1) {
          float a = v.y * 18.0;
          float w = max(fwidth(a), 1e-4);
          float line = 1.0 - smoothstep(0.6 * w, 1.6 * w, abs(fract(a) - 0.5));
          c = mix(c, vec3(0.85, 0.92, 1.0), line * 0.30);
        }
        frag = vec4(c, 1.0);
      }`);

    let texData = new Float32Array(N * N * 2);
    let azBuf = new Float64Array(N * N);
    let valsBuf = new Float64Array(N * N);
    let loNorm = null, hiNorm = null;

    function scalarAt(P, c) {
      const o = c * NV;
      if (field === 'rho') return P[o];
      if (field === 'p') return P[o + 4];
      if (field === 'bmag') return Math.hypot(P[o + 5], P[o + 6], P[o + 7]);
      return 0; // jz handled separately
    }

    function uploadTexture() {
      const P = stepper.prim;
      consToPrim(U, P, N);
      if (texData.length !== N * N * 2) {
        texData = new Float32Array(N * N * 2);
        azBuf = new Float64Array(N * N);
        valsBuf = new Float64Array(N * N);
      }
      const dx = SCENARIOS[scenario].Lbox / N;

      // Az by line integration: Bx = dAz/dy, By = -dAz/dx
      let az0 = 0;
      for (let j = 0; j < N; j++) {
        if (j > 0) az0 += P[(0 + (j - 1) * N) * NV + 5] * dx; // integrate Bx up column x=0
        azBuf[j * N] = az0;
        let a = az0;
        for (let i = 1; i < N; i++) {
          a -= P[(i - 1 + j * N) * NV + 6] * dx; // integrate -By along the row
          azBuf[i + j * N] = a;
        }
      }

      let lo = Infinity, hi = -Infinity;
      let azLo = Infinity, azHi = -Infinity;
      const n = N * N;
      const vals = valsBuf;
      if (field === 'jz') {
        for (let j = 0; j < N; j++) {
          const jp = (j + 1) % N, jm = (j + N - 1) % N;
          for (let i = 0; i < N; i++) {
            const ip = (i + 1) % N, im = (i + N - 1) % N;
            const dByDx = (P[(ip + j * N) * NV + 6] - P[(im + j * N) * NV + 6]) / (2 * dx);
            const dBxDy = (P[(i + jp * N) * NV + 5] - P[(i + jm * N) * NV + 5]) / (2 * dx);
            vals[i + j * N] = dByDx - dBxDy;
          }
        }
        for (let c = 0; c < n; c++) {
          const a = Math.abs(vals[c]);
          if (a > hi) hi = a;
        }
        lo = -hi;
      } else {
        for (let c = 0; c < n; c++) {
          const v = scalarAt(P, c);
          vals[c] = v;
          if (v < lo) lo = v;
          if (v > hi) hi = v;
        }
      }
      for (let c = 0; c < n; c++) {
        if (azBuf[c] < azLo) azLo = azBuf[c];
        if (azBuf[c] > azHi) azHi = azBuf[c];
      }
      if (hi - lo < 1e-9) hi = lo + 1e-9;
      if (azHi - azLo < 1e-9) azHi = azLo + 1e-9;
      // smooth the display range so the colormap doesn't flicker
      if (loNorm === null) { loNorm = lo; hiNorm = hi; }
      loNorm += 0.15 * (lo - loNorm);
      hiNorm += 0.15 * (hi - hiNorm);
      const inv = 1 / (hiNorm - loNorm), azInv = 1 / (azHi - azLo);
      for (let c = 0; c < n; c++) {
        texData[c * 2] = (vals[c] - loNorm) * inv;
        texData[c * 2 + 1] = (azBuf[c] - azLo) * azInv;
      }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, N, N, 0, gl.RG, gl.FLOAT, texData);
    }

    // -- controls ----------------------------------------------------------
    const scenarioBtns = {};
    const fieldBtns = {};
    const markActive = (btns, key) => {
      for (const [k, b] of Object.entries(btns)) {
        b.style.background = k === key ? '#1d2c44' : '';
        b.style.borderColor = k === key ? '#73dcff' : '';
      }
    };

    button(controlsEl, '⏯ pause/run', () => { running = !running; });
    button(controlsEl, '↺ reset', reset);
    let b0Slider = null;
    for (const [key, sc] of Object.entries(SCENARIOS)) {
      scenarioBtns[key] = button(controlsEl, sc.label, () => {
        scenario = key;
        field = SCENARIOS[key].defaultField;
        B0 = SCENARIOS[key].defaultB0;
        if (b0Slider) {
          b0Slider.value = B0;
          b0Slider.nextElementSibling.textContent = B0.toFixed(2);
        }
        markActive(scenarioBtns, scenario);
        markActive(fieldBtns, field);
        reset();
      });
    }
    for (const [key, f] of Object.entries(FIELDS)) {
      fieldBtns[key] = button(controlsEl, f.label, () => {
        field = key;
        loNorm = null;
        markActive(fieldBtns, field);
      });
    }
    const linesBtn = button(controlsEl, 'field lines: on', () => {
      showLines = !showLines;
      linesBtn.textContent = `field lines: ${showLines ? 'on' : 'off'}`;
    });
    slider(controlsEl, 'cells', 96, 256, 32, N, v => { N = Math.round(v); reset(); });
    b0Slider = slider(controlsEl, 'B₀ (recon/KH/pinch)', 0, 1.2, 0.05, B0, v => {
      B0 = v;
      if (scenario !== 'ot') reset();
    });
    slider(controlsEl, 'pinch mode m', 1, 6, 1, pinchM, v => {
      pinchM = Math.round(v);
      if (scenario === 'pinch') reset();
    });
    slider(controlsEl, 'compute ms/frame', 2, 14, 1, budgetMs, v => { budgetMs = v; });
    markActive(scenarioBtns, scenario);
    markActive(fieldBtns, field);

    const timeEl = document.createElement('span');
    timeEl.style.opacity = '0.7';
    timeEl.style.fontFamily = 'ui-monospace, monospace';
    controlsEl.appendChild(timeEl);
    legend(controlsEl, [['low', '#420a68'], ['high', '#fca50a'], ['field lines', '#d8e7ff']]);

    function frame() {
      const dx = SCENARIOS[scenario].Lbox / N;
      let steps = 0;
      if (running) {
        const start = performance.now();
        while (performance.now() - start < budgetMs) {
          t += stepper.step(U, dx);
          steps++;
        }
      }
      const aspect = resize(gl);
      uploadTexture();
      quad.draw(prog => {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0);
        gl.uniform1f(gl.getUniformLocation(prog, 'uAspect'), aspect);
        gl.uniform1i(gl.getUniformLocation(prog, 'uDiverging'), FIELDS[field].diverging ? 1 : 0);
        gl.uniform1i(gl.getUniformLocation(prog, 'uLines'), showLines ? 1 : 0);
      });
      timeEl.textContent = ` t=${t.toFixed(2)} · ${N}² · ${steps} steps/frame`;
      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    return { dispose: () => cancelAnimationFrame(raf) };
  },
};
