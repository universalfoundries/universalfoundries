import { getGL, resize, lineDrawer, quadDrawer, slider, button, legend } from './glutil.js';

// Brio & Wu (1988) MHD shock tube — the standard verification benchmark.
// 1D ideal MHD, gamma = 2, Bx = 0.75 held constant.
// Left state:  rho=1,     p=1,   By=+1
// Right state: rho=0.125, p=0.1, By=-1
// Solved with a first-order HLL finite-volume scheme. By t≈0.1 the solution
// shows the famous five-wave structure: fast rarefaction, slow compound
// wave, contact discontinuity, slow shock, fast rarefaction.

const GAMMA = 2.0;
const BX = 0.75;
const NVAR = 7; // rho, mx, my, mz, By, Bz, E
const T_END = 0.12;

function primToCons(rho, vx, vy, vz, p, By, Bz) {
  const B2 = BX * BX + By * By + Bz * Bz;
  const E = p / (GAMMA - 1) + 0.5 * rho * (vx * vx + vy * vy + vz * vz) + 0.5 * B2;
  return [rho, rho * vx, rho * vy, rho * vz, By, Bz, E];
}

function makeState(N) {
  const U = new Float64Array(N * NVAR);
  for (let i = 0; i < N; i++) {
    const x = (i + 0.5) / N;
    const [rho, mx, my, mz, By, Bz, E] = x < 0.5
      ? primToCons(1.0, 0, 0, 0, 1.0, 1.0, 0)
      : primToCons(0.125, 0, 0, 0, 0.1, -1.0, 0);
    U.set([rho, mx, my, mz, By, Bz, E], i * NVAR);
  }
  return U;
}

function cellPrim(U, i, out) {
  const o = i * NVAR;
  const rho = U[o], vx = U[o + 1] / rho, vy = U[o + 2] / rho, vz = U[o + 3] / rho;
  const By = U[o + 4], Bz = U[o + 5], E = U[o + 6];
  const B2 = BX * BX + By * By + Bz * Bz;
  const p = Math.max(1e-8, (GAMMA - 1) * (E - 0.5 * rho * (vx * vx + vy * vy + vz * vz) - 0.5 * B2));
  out[0] = rho; out[1] = vx; out[2] = vy; out[3] = vz; out[4] = p; out[5] = By; out[6] = Bz;
  return out;
}

function fastSpeed(rho, p, By, Bz) {
  const B2 = BX * BX + By * By + Bz * Bz;
  const a = GAMMA * p + B2;
  const disc = Math.max(0, a * a - 4 * GAMMA * p * BX * BX);
  return Math.sqrt((a + Math.sqrt(disc)) / (2 * rho));
}

function flux(prim, F) {
  const [rho, vx, vy, vz, p, By, Bz] = prim;
  const B2 = BX * BX + By * By + Bz * Bz;
  const pt = p + 0.5 * B2;
  const E = p / (GAMMA - 1) + 0.5 * rho * (vx * vx + vy * vy + vz * vz) + 0.5 * B2;
  const vDotB = vx * BX + vy * By + vz * Bz;
  F[0] = rho * vx;
  F[1] = rho * vx * vx + pt - BX * BX;
  F[2] = rho * vx * vy - BX * By;
  F[3] = rho * vx * vz - BX * Bz;
  F[4] = By * vx - BX * vy;
  F[5] = Bz * vx - BX * vz;
  F[6] = (E + pt) * vx - BX * vDotB;
}

export default {
  id: 'mhd',
  title: '1. MHD verification',
  tag: 'Brio–Wu shock tube · HLL',
  subtitle: 'Brio–Wu shock tube (γ=2, Bx=0.75) — verifies the MHD core against the classic five-wave benchmark, the same rite of passage production codes like GORGON and HELIOS pass before anyone trusts them on a real pinch. ρ cyan, By magenta, p amber.',

  create(canvas, controlsEl) {
    const gl = getGL(canvas);
    const lines = lineDrawer(gl);
    const bg = quadDrawer(gl, `#version 300 es
      precision highp float; in vec2 uv; out vec4 frag;
      void main() {
        float grid = step(0.98, fract(uv.x * 10.0)) + step(0.98, fract(uv.y * 8.0));
        frag = vec4(vec3(0.045, 0.055, 0.09) + grid * 0.02, 1.0);
      }`);

    let N = 400;
    let U = makeState(N);
    let t = 0;
    let running = true;
    let raf = 0;

    const primL = new Float64Array(NVAR), primR = new Float64Array(NVAR);
    const FL = new Float64Array(NVAR), FR = new Float64Array(NVAR);

    function step() {
      const dx = 1 / N;
      // global max signal speed for CFL
      let smax = 1e-6;
      for (let i = 0; i < N; i++) {
        cellPrim(U, i, primL);
        smax = Math.max(smax, Math.abs(primL[1]) + fastSpeed(primL[0], primL[4], primL[5], primL[6]));
      }
      const dt = Math.min(0.4 * dx / smax, T_END - t);
      const Unew = new Float64Array(U);
      const Fhll = new Float64Array(NVAR);
      let Fprev = new Float64Array(NVAR);

      for (let f = 0; f <= N; f++) {
        const iL = Math.max(0, f - 1), iR = Math.min(N - 1, f);
        cellPrim(U, iL, primL); cellPrim(U, iR, primR);
        flux(primL, FL); flux(primR, FR);
        const cL = fastSpeed(primL[0], primL[4], primL[5], primL[6]);
        const cR = fastSpeed(primR[0], primR[4], primR[5], primR[6]);
        const SL = Math.min(primL[1] - cL, primR[1] - cR);
        const SR = Math.max(primL[1] + cL, primR[1] + cR);
        for (let k = 0; k < NVAR; k++) {
          const uL = U[iL * NVAR + k], uR = U[iR * NVAR + k];
          Fhll[k] = SL >= 0 ? FL[k]
            : SR <= 0 ? FR[k]
            : (SR * FL[k] - SL * FR[k] + SL * SR * (uR - uL)) / (SR - SL);
        }
        if (f > 0) {
          for (let k = 0; k < NVAR; k++) Unew[(f - 1) * NVAR + k] -= (dt / dx) * (Fhll[k] - Fprev[k]);
        }
        Fprev.set(Fhll);
      }
      U = Unew;
      t += dt;
    }

    const prim = new Float64Array(NVAR);
    function profile(field) {
      const pts = new Float32Array(N * 2);
      for (let i = 0; i < N; i++) {
        cellPrim(U, i, prim);
        let v;
        if (field === 'rho') v = prim[0];                       // 0..1
        else if (field === 'By') v = (prim[5] + 1.1) / 2.2;     // -1.1..1.1
        else v = prim[4];                                        // p, 0..1
        pts[i * 2] = (i + 0.5) / N;
        pts[i * 2 + 1] = 0.08 + 0.84 * Math.min(1, Math.max(0, v));
      }
      return pts;
    }

    const timeEl = document.createElement('span');
    timeEl.style.opacity = '0.7';

    function frame() {
      if (running && t < T_END) {
        for (let s = 0; s < 4 && t < T_END; s++) step();
      }
      resize(gl);
      bg.draw();
      lines.draw(profile('rho'), [0.45, 0.95, 1.0, 1.0]);
      lines.draw(profile('By'), [1.0, 0.4, 0.9, 1.0]);
      lines.draw(profile('p'), [1.0, 0.75, 0.3, 1.0]);
      timeEl.textContent = ` t = ${t.toFixed(4)}${t >= T_END ? ' (done — reset to rerun)' : ''}`;
      raf = requestAnimationFrame(frame);
    }

    button(controlsEl, '⏯ pause/run', () => { running = !running; });
    button(controlsEl, '↺ reset', () => { U = makeState(N); t = 0; running = true; });
    slider(controlsEl, 'cells', 100, 1600, 50, N, v => { N = Math.round(v); U = makeState(N); t = 0; });
    legend(controlsEl, [['ρ density', '#73f2ff'], ['By', '#ff66e5'], ['p pressure', '#ffbf4d']]);
    controlsEl.appendChild(timeEl);

    raf = requestAnimationFrame(frame);
    return { dispose: () => cancelAnimationFrame(raf) };
  },
};
