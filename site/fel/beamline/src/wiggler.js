// Universal Foundries modifications to Amir Hirsch's beamline (see NOTICE).
import { getGL, resize, lineDrawer, quadDrawer, slider, button, legend } from './glutil.js';
import { ME_GEV, planarResonance as felPlanarResonance } from './fel-physics.mjs';

// Relativistic planar undulator & wiggler simulation:
//   1. Exact 2D relativistic Lorentz trajectory integration (RK4) through a
//      planar Halbach magnet array with [1/4, -3/4, +1, -1, ...] adiabatic
//      entrance/exit matching poles so <x> = 0 and beta_x^2 + beta_z^2 = 1 - gamma^-2.
//   2. Exact Lienard-Wiechert single-period Fourier radiation amplitude (Kim 1989,
//      AIP Conf. Proc. 184), reproducing planar Bessel [JJ]_n odd harmonics on
//      axis, off-axis Doppler redshift & even-harmonic turn-on (gamma*theta > 0),
//      and the K <= 1 undulator -> K >> 1 synchrotron-wiggler comb crossover.

export { ME_GEV };
export const HC_KEV_NM = 1.239841984332;  // h*c [keV * nm], CODATA 2022
export const K_CONST_T_CM = 0.9337287;    // e / (2*pi*m_e*c) [T^-1 cm^-1]
const C_M_S = 299792458;

export function undulatorK(B0_T, periodCm) {
  return K_CONST_T_CM * B0_T * periodCm;
}

export function peakFieldT(K, periodCm) {
  return K / (K_CONST_T_CM * periodCm);
}

// Shares ./fel-physics.mjs planarResonance(energyGeV, periodCm, K) for the on-axis
// fundamental, extended with harmonic index n >= 1 and reduced angle gammaTheta = gamma * theta.
export function planarResonance(energyGeV, periodCm, K, harmonic = 1, gammaTheta = 0) {
  const base = felPlanarResonance(energyGeV, periodCm, K);
  if (harmonic === 1 && gammaTheta === 0) return base;
  const offAxisScale = (1 + 0.5 * K * K + gammaTheta * gammaTheta) / ((1 + 0.5 * K * K) * harmonic);
  const wavelengthNm = base.wavelengthNm * offAxisScale;
  return { gamma: base.gamma, wavelengthNm, photonKeV: HC_KEV_NM / wavelengthNm };
}

// Bending-magnet / high-K wiggler critical photon energy E_c [keV] = 3 hbar e B0 gamma^2 / (2 m_e)
export function criticalEnergyKeV(energyGeV, B0_T) {
  return 0.665025 * energyGeV * energyGeV * B0_T;
}

// Total spontaneous power radiated per ampere of average beam current [kW / A]
// for sinusoidal planar field B(z) = B0 cos(k_u z): P[kW] = 0.633 * E^2[GeV] * B0^2[T] * L[m] * I[A].
export function spontaneousPowerKwPerAmp(energyGeV, B0_T, periodCm, periods) {
  const lengthM = (periodCm * periods) / 100;
  return 0.6333 * energyGeV * energyGeV * B0_T * B0_T * lengthM;
}

// Integer-order Bessel function J_n(x) via power series (small x) or Miller downward recurrence.
export function besselJ(n, x) {
  const order = Math.trunc(n);
  if (order < 0) return (order % 2 === 0 ? 1 : -1) * besselJ(-order, x);
  const ax = Math.abs(x);
  if (ax === 0) return order === 0 ? 1 : 0;
  const sign = x < 0 && order % 2 !== 0 ? -1 : 1;

  if (ax <= 12 && ax <= order + 6) {
    let term = Math.pow(0.5 * ax, order);
    for (let k = 2; k <= order; k++) term /= k;
    let sum = term;
    const quarterX2 = -0.25 * ax * ax;
    for (let k = 1; k <= 60; k++) {
      term *= quarterX2 / (k * (order + k));
      sum += term;
      if (Math.abs(term) <= 1e-15 * Math.abs(sum)) break;
    }
    return sign * sum;
  }

  // Miller's downward recurrence from M >> max(order, ax)
  const start = Math.max(order, Math.ceil(ax)) + Math.ceil(4 * Math.sqrt(ax) + 28);
  let jNext = 0;
  let jCurr = 1e-30;
  let target = 0;
  let normEvenSum = 0;
  for (let m = start; m >= 0; m--) {
    if (m === order) target = jCurr;
    if (m % 2 === 0) normEvenSum += m === 0 ? jCurr : 2 * jCurr;
    const jPrev = ((2 * m) / ax) * jCurr - jNext;
    jNext = jCurr;
    jCurr = jPrev;
    if (Math.abs(jCurr) > 1e30) {
      jCurr *= 1e-30;
      jNext *= 1e-30;
      target *= 1e-30;
      normEvenSum *= 1e-30;
    }
  }
  return sign * (target / normEvenSum);
}

// On-axis planar undulator coupling [JJ]_n = J_{(n-1)/2}(n*xi) - J_{(n+1)/2}(n*xi) for odd n (0 for even n).
export function planarCouplingJJ(n, K) {
  if (n <= 0 || n % 2 === 0) return 0;
  if (K === 0) return n === 1 ? 1 : 0;
  const xi = (K * K) / (4 * (1 + 0.5 * K * K));
  const m = (n - 1) / 2;
  return besselJ(m, n * xi) - besselJ(m + 1, n * xi);
}

// Dimensionless angular flux brightness F_n(K, gammaTheta) in the wiggle plane (phi = 0)
// via 1-period Lienard-Wiechert phase quadrature. At gammaTheta = 0 this equals
// n^2 K^2 / (1 + K^2/2)^2 * [JJ]_n^2 to machine precision, and off-axis it naturally
// captures even harmonics and high-K wiggler multi-harmonic combs.
export function harmonicAngularBrightness(n, K, gammaTheta = 0) {
  const u = gammaTheta;
  const denom = 1 + 0.5 * K * K + u * u;
  const M = Math.max(64, 16 * Math.ceil(n / 2));
  const dZeta = (2 * Math.PI) / M;
  let reX = 0;
  let imX = 0;
  for (let j = 0; j < M; j++) {
    const zeta = (j + 0.5) * dZeta;
    // Normalized retarded phase psi(zeta) in [0, 2*pi]:
    const psi =
      zeta +
      (-2 * u * K * (1 - Math.cos(zeta)) - 0.25 * K * K * Math.sin(2 * zeta)) / denom;
    const vxScaled = u - K * Math.sin(zeta);
    const ang = n * psi;
    reX += vxScaled * Math.cos(ang);
    imX += vxScaled * Math.sin(ang);
  }
  reX /= M;
  imX /= M;
  // Factor of 2 converts |(1/2pi) int (-K sin zeta) e^{in psi}|^2 = (K/2)^2 [JJ]_n^2 to K^2 [JJ]_n^2:
  const amp2 = 4 * (reX * reX + imX * imX);
  return ((n * n) / (denom * denom)) * amp2;
}

// Magnetic field profile B_y(z) [T] with 1-period [1/4, 3/4] adiabatic Halbach termination at each end
// so an electron entering on-axis with vx = 0 oscillates symmetrically about x = 0 with zero net steering.
export function halbachFieldBy(zCm, periodCm, B0_T, corePeriods) {
  const totalCm = (corePeriods + 2) * periodCm;
  if (zCm <= 0 || zCm >= totalCm) return 0;
  const u = zCm / periodCm; // in [0, corePeriods + 2]
  const totalU = corePeriods + 2;
  let env = 1.0;
  if (u < 0.5) env = 0.25;
  else if (u < 1.0) env = 0.75;
  else if (u > totalU - 0.5) env = 0.25;
  else if (u > totalU - 1.0) env = 0.75;
  return env * B0_T * Math.sin(2 * Math.PI * u);
}

// Integrate exact 2D relativistic Lorentz equation d(gamma m v)/dt = -e (v x B_y y_hat) via RK4.
export function integrateTrajectory({
  energyGeV = 2.1,
  periodCm = 1.0,
  B0_T = 1.285,
  periods = 12,
  stepsPerPeriod = 28,
} = {}) {
  const gamma = energyGeV / ME_GEV;
  const beta = Math.sqrt(1 - 1 / (gamma * gamma));
  const v0 = beta * C_M_S;
  const totalPeriods = periods + 2;
  const totalM = (totalPeriods * periodCm) / 100;
  const nSteps = Math.max(32, Math.round(totalPeriods * stepsPerPeriod));
  const dt = totalM / (v0 * nSteps);
  // e / (gamma * m_e) in C/kg: e/m_e = 1.75882001076e11 C/kg
  const qOverGammaM = 1.75882001076e11 / gamma;

  const zCm = new Float64Array(nSteps + 1);
  const xUm = new Float64Array(nSteps + 1);
  const thetaGamma = new Float64Array(nSteps + 1);
  const byT = new Float64Array(nSteps + 1);

  let z = 0;
  let x = 0;
  let vz = v0;
  let vx = 0;

  // For electron (-e) in +y magnetic field: v x B = (vx*0 - 0, 0, vz*By) wait:
  // (vx x_hat + vz z_hat) x (By y_hat) = vx*By z_hat - vz*By x_hat.
  // Force F = -e (v x B) = +e vz By x_hat - e vx By z_hat.
  const accel = (zz, vvx, vvz) => {
    const B = halbachFieldBy(zz * 100, periodCm, B0_T, periods);
    return [qOverGammaM * vvz * B, -qOverGammaM * vvx * B];
  };

  let maxExcursionUm = 0;
  let maxAngleRad = 0;
  let zCoreTime = 0;
  let zCoreDist = 0;

  for (let i = 0; i <= nSteps; i++) {
    zCm[i] = z * 100;
    xUm[i] = x * 1e6;
    const angle = Math.atan2(vx, vz);
    thetaGamma[i] = gamma * angle;
    byT[i] = halbachFieldBy(z * 100, periodCm, B0_T, periods);

    const inCore = z * 100 >= periodCm && z * 100 <= (periods + 1) * periodCm;
    if (inCore) {
      maxExcursionUm = Math.max(maxExcursionUm, Math.abs(xUm[i]));
      maxAngleRad = Math.max(maxAngleRad, Math.abs(angle));
    }
    if (i === nSteps) break;

    const [ax1, az1] = accel(z, vx, vz);
    const [ax2, az2] = accel(z + 0.5 * dt * vz, vx + 0.5 * dt * ax1, vz + 0.5 * dt * az1);
    const [ax3, az3] = accel(z + 0.5 * dt * (vz + 0.5 * dt * az1), vx + 0.5 * dt * ax2, vz + 0.5 * dt * az2);
    const [ax4, az4] = accel(z + dt * (vz + 0.5 * dt * az2), vx + dt * ax3, vz + dt * az3);

    const zPrev = z;
    x += (dt / 6) * (vx + 2 * (vx + 0.5 * dt * ax1) + 2 * (vx + 0.5 * dt * ax2) + (vx + dt * ax3));
    z += (dt / 6) * (vz + 2 * (vz + 0.5 * dt * az1) + 2 * (vz + 0.5 * dt * az2) + (vz + dt * az3));
    vx += (dt / 6) * (ax1 + 2 * ax2 + 2 * ax3 + ax4);
    vz += (dt / 6) * (az1 + 2 * az2 + 2 * az3 + az4);
    // Re-project onto exact relativistic speed shell v0 to eliminate drift over thousands of steps
    const vMag = Math.hypot(vx, vz);
    vx *= v0 / vMag;
    vz *= v0 / vMag;

    if (inCore) {
      zCoreTime += dt;
      zCoreDist += z - zPrev;
    }
  }

  const K = undulatorK(B0_T, periodCm);
  const analyticExcursionUm = ((K / (gamma * ((2 * Math.PI) / (periodCm / 100)))) * 1e6);
  const meanBetaZ = zCoreTime > 0 ? zCoreDist / (C_M_S * zCoreTime) : beta;
  const speedNorm = Math.hypot(vx, vz) / C_M_S;

  return {
    gamma,
    K,
    zCm,
    xUm,
    thetaGamma,
    byT,
    maxExcursionUm,
    analyticExcursionUm,
    maxAngleMrad: maxAngleRad * 1e3,
    coneHalfAngleMrad: 1e3 / gamma,
    meanBetaZ,
    speedNorm,
  };
}

// Compute multi-harmonic angular-spectral flux curve I(E_ph) across harmonics 1..maxHarmonic.
export function computeSpectrum({
  energyGeV = 2.1,
  periodCm = 1.0,
  B0_T = 1.285,
  periods = 100,
  gammaTheta = 0,
  energySpreadPct = 0.12,
  numPoints = 300,
} = {}) {
  const K = undulatorK(B0_T, periodCm);
  const fund0 = planarResonance(energyGeV, periodCm, K, 1, 0);
  const fundObs = planarResonance(energyGeV, periodCm, K, 1, gammaTheta);
  const Ec = criticalEnergyKeV(energyGeV, B0_T);
  const maxHarmonic = K > 3.5 ? 29 : K > 1.8 ? 17 : 11;

  const harmonics = [];
  for (let n = 1; n <= maxHarmonic; n++) {
    const res = planarResonance(energyGeV, periodCm, K, n, gammaTheta);
    const brightness = harmonicAngularBrightness(n, K, gammaTheta);
    harmonics.push({ n, photonKeV: res.photonKeV, wavelengthNm: res.wavelengthNm, brightness });
  }

  const eMax = Math.max(fund0.photonKeV * Math.min(maxHarmonic + 1, 8), Ec * 2.4, fundObs.photonKeV * 5.5);
  const eKeV = new Float64Array(numPoints);
  const flux = new Float64Array(numPoints);
  const sigmaRel = energySpreadPct / 100;

  let peakFlux = 1e-12;
  for (let i = 0; i < numPoints; i++) {
    const e = ((i + 0.5) / numPoints) * eMax;
    eKeV[i] = e;
    let val = 0;
    for (const h of harmonics) {
      if (h.brightness < 1e-6) continue;
      // Fractional FWHM of harmonic n: homogeneous ~0.886 / (n * Nu) plus inhomogeneous 2 * sigma_delta
      const relSigma = Math.hypot(0.376 / (h.n * periods), 2 * sigmaRel);
      const sigE = Math.max(eMax / numPoints, h.photonKeV * relSigma);
      const d = (e - h.photonKeV) / sigE;
      if (Math.abs(d) < 7) {
        // Normalize width moderately so narrow lines remain visible alongside broadened higher harmonics
        val += h.brightness * Math.exp(-0.5 * d * d);
      }
    }
    flux[i] = val;
    if (val > peakFlux) peakFlux = val;
  }

  return {
    K,
    gamma: fund0.gamma,
    fundamentalOnAxis: fund0,
    fundamentalAtAngle: fundObs,
    criticalKeV: Ec,
    eMaxKeV: eMax,
    eKeV,
    flux,
    peakFlux,
    harmonics,
    powerKwPerAmp: spontaneousPowerKwPerAmp(energyGeV, B0_T, periodCm, periods),
  };
}

const PRESETS = [
  {
    key: 'euv92',
    label: '92 eV (13.5 nm)',
    note: '0.40 GeV storage-ring EUV baseline tuned to 13.5 nm (K = 1.144)',
    energyGeV: 0.40,
    periodCm: 1.0,
    B0_T: 1.225,
    periods: 80,
    gammaTheta: 0.0,
  },
  {
    key: 'beuv185',
    label: '185 eV (6.7 nm)',
    note: '0.58 GeV BEUV window (64% La/B₄C mirrors; ~9× EUV dose in 30 nm PMMA)',
    energyGeV: 0.58,
    periodCm: 1.0,
    B0_T: 1.290,
    periods: 100,
    gammaTheta: 0.0,
  },
  {
    key: 'cedge300',
    label: '300 eV (4.1 nm)',
    note: '0.74 GeV above carbon K-edge (284 eV): resist absorption recovers (~5× EUV dose)',
    energyGeV: 0.74,
    periodCm: 1.0,
    B0_T: 1.295,
    periods: 120,
    gammaTheta: 0.0,
  },
  {
    key: 'lcls2',
    label: '1 keV (1.24 nm)',
    note: 'LCLS-II 4 GeV CW SRF soft X-ray undulator (λu = 3.9 cm; ~160× EUV dose)',
    energyGeV: 4.00,
    periodCm: 3.9,
    B0_T: 0.660,
    periods: 87,
    gammaTheta: 0.0,
  },
  {
    key: 'lwfa',
    label: 'LWFA 2.4 keV',
    note: 'fel.js laser-wakefield baseline (2.1 GeV, λu = 1 cm, K = 1.2)',
    energyGeV: 2.10,
    periodCm: 1.0,
    B0_T: 1.285,
    periods: 120,
    gammaTheta: 0.0,
  },
  {
    key: 'wiggler',
    label: 'High-K Wiggler',
    note: 'K ≈ 6.3 multipole wiggler: 1/γ cone sweeps past observer into comb',
    energyGeV: 1.50,
    periodCm: 5.0,
    B0_T: 1.350,
    periods: 30,
    gammaTheta: 0.0,
  },
];

function fmtVal(v) {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  if (a >= 100) return v.toFixed(0);
  if (a >= 10) return v.toFixed(1);
  if (a >= 1) return v.toFixed(2);
  if (a >= 0.01) return v.toFixed(3);
  return v.toExponential(1);
}

export default {
  id: 'wiggler',
  title: '5. Wiggler & undulator',
  tag: 'Lorentz RK4 trajectory · [JJ]ₙ harmonics',
  subtitle: 'Relativistic electron trajectory integrated live (RK4) through a Halbach magnet array, paired with exact Lienard–Wiechert harmonic interference. When K ≲ 1 (undulator), the 1/γ headlight cone stays locked on the observer and all Nᵤ periods interfere into sharp odd harmonics (even harmonics appear off-axis at γθ > 0). Crank B₀ or λᵤ so K ≫ 1 (wiggler), and the 1/γ cone sweeps like a lighthouse into a broadband synchrotron comb up to E_c.',

  create(canvas, controlsEl) {
    const gl = getGL(canvas);
    const lines = lineDrawer(gl);
    const bg = quadDrawer(gl, `#version 300 es
      precision highp float;
      in vec2 uv; out vec4 frag;
      uniform float uTime, uPeriods, uBnorm, uConeRatio, uObsShift, uBunchX, uBunchY, uBunchSlope;
      void main() {
        // Scene occupies top 54% of viewport; bottom 46% is reserved for diagnostic graphs
        vec3 col = vec3(0.038, 0.046, 0.075);
        if (uv.y < 0.45) {
          frag = vec4(vec3(0.030, 0.037, 0.060), 1.0);
          return;
        }
        float sy = (uv.y - 0.45) / 0.55; // [0, 1] inside upper stage
        float grid = step(0.985, fract(uv.x * 16.0)) + step(0.985, fract(sy * 8.0));
        col += grid * 0.014;

        // Halbach alternating N/S magnet poles (entrance/core/exit region x in [0.06, 0.80])
        float x0 = 0.06, x1 = 0.80;
        float gapHalf = mix(0.27, 0.17, clamp(uBnorm, 0.0, 1.0));
        if (uv.x >= x0 && uv.x <= x1) {
          float u = (uv.x - x0) / (x1 - x0) * uPeriods;
          float pole = mod(floor(u * 2.0), 2.0);
          float sep = smoothstep(0.0, 0.06, fract(u * 2.0)) * smoothstep(1.0, 0.94, fract(u * 2.0));
          float topPole = smoothstep(0.5 + gapHalf, 0.5 + gapHalf + 0.015, sy) * step(sy, 0.93);
          float botPole = smoothstep(0.5 - gapHalf, 0.5 - gapHalf - 0.015, sy) * step(0.07, sy);
          vec3 nCol = vec3(0.62, 0.18, 0.20);
          vec3 sCol = vec3(0.16, 0.34, 0.68);
          vec3 pColTop = mix(nCol, sCol, pole);
          vec3 pColBot = mix(sCol, nCol, pole);
          col = mix(col, pColTop, topPole * sep * 0.78);
          col = mix(col, pColBot, botPole * sep * 0.78);
        }

        // Far-field detector screen at x = 0.94
        float screenMask = exp(-pow((uv.x - 0.94) / 0.005, 2.0)) * step(0.10, sy) * step(sy, 0.90);
        col += screenMask * vec3(0.30, 0.38, 0.52);

        // Sweeping relativistic 1/gamma headlight cone emitted from moving electron bunch
        float dx = uv.x - uBunchX;
        if (dx > 0.0 && uv.x < 0.945) {
          float yCenter = uBunchY + uBunchSlope * dx;
          float coneHalfW = 0.012 + dx * uConeRatio;
          float angDist = (sy - yCenter) / coneHalfW;
          float cone = exp(-0.5 * angDist * angDist) * exp(-dx * 1.45);
          col += cone * vec3(0.68, 0.42, 1.0) * 0.52;
        }

        // Observer pinhole glow on detector screen
        float obsY = 0.5 + uObsShift;
        float pinGlow = exp(-pow((uv.x - 0.94) / 0.012, 2.0) - pow((sy - obsY) / 0.028, 2.0));
        col += pinGlow * vec3(0.35, 0.92, 0.68) * 0.75;

        // Moving electron bunch highlight
        float bGlow = exp(-pow((uv.x - uBunchX) / 0.013, 2.0) - pow((sy - uBunchY) / 0.024, 2.0));
        col += bGlow * vec3(1.0, 0.92, 0.45);

        frag = vec4(col, 1.0);
      }`);

    // 2D overlay canvas for diagnostic plots & quantitative readouts
    const overlay = document.createElement('canvas');
    Object.assign(overlay.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'auto',
    });
    const host = canvas.parentElement;
    host.appendChild(overlay);
    const ctx = overlay.getContext('2d');

    const state = {
      energyGeV: PRESETS[0].energyGeV,
      periodCm: PRESETS[0].periodCm,
      B0_T: PRESETS[0].B0_T,
      periods: PRESETS[0].periods,
      gammaTheta: PRESETS[0].gammaTheta,
      presetKey: PRESETS[0].key,
    };

    let running = true;
    let dirty = true;
    let cachedTraj = null;
    let cachedSpec = null;
    let hover = null;
    let raf = 0;
    const t0 = performance.now();

    const onMove = e => {
      const r = overlay.getBoundingClientRect();
      hover = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => { hover = null; };
    overlay.addEventListener('mousemove', onMove);
    overlay.addEventListener('mouseleave', onLeave);

    function recompute() {
      // Visually integrate up to 14 core periods for crisp trajectory display while using full N_u in spectrum
      const visPeriods = Math.min(14, Math.max(6, Math.round(state.periods / 6)));
      cachedTraj = integrateTrajectory({
        energyGeV: state.energyGeV,
        periodCm: state.periodCm,
        B0_T: state.B0_T,
        periods: visPeriods,
        stepsPerPeriod: 28,
      });
      cachedTraj.visPeriods = visPeriods;
      cachedSpec = computeSpectrum({
        energyGeV: state.energyGeV,
        periodCm: state.periodCm,
        B0_T: state.B0_T,
        periods: state.periods,
        gammaTheta: state.gammaTheta,
      });
      dirty = false;
    }

    // Controls: presets + sliders
    const presetBtns = {};
    const sliderRefs = {};
    const markPreset = key => {
      for (const [k, b] of Object.entries(presetBtns)) {
        b.style.background = k === key ? '#1d2c44' : '';
        b.style.borderColor = k === key ? '#73dcff' : '';
      }
    };
    const syncSlider = (ref, val, digits = 2) => {
      if (!ref) return;
      ref.value = val;
      if (ref.nextElementSibling) ref.nextElementSibling.textContent = Number(val).toFixed(digits);
    };

    button(controlsEl, '⏯ pause/run', () => { running = !running; });
    for (const pr of PRESETS) {
      presetBtns[pr.key] = button(controlsEl, pr.label, () => {
        state.energyGeV = pr.energyGeV;
        state.periodCm = pr.periodCm;
        state.B0_T = pr.B0_T;
        state.periods = pr.periods;
        state.gammaTheta = pr.gammaTheta;
        state.presetKey = pr.key;
        syncSlider(sliderRefs.W, state.energyGeV, 2);
        syncSlider(sliderRefs.B0, state.B0_T, 3);
        syncSlider(sliderRefs.lu, state.periodCm, 2);
        syncSlider(sliderRefs.Nu, state.periods, 0);
        syncSlider(sliderRefs.gth, state.gammaTheta, 2);
        markPreset(pr.key);
        dirty = true;
      });
    }

    sliderRefs.W = slider(controlsEl, 'W (GeV)', 0.25, 6.0, 0.01, state.energyGeV, v => {
      state.energyGeV = v; state.presetKey = ''; markPreset(''); dirty = true;
    });
    sliderRefs.B0 = slider(controlsEl, 'B₀ (T)', 0.15, 2.0, 0.005, state.B0_T, v => {
      state.B0_T = v; state.presetKey = ''; markPreset(''); dirty = true;
    });
    sliderRefs.lu = slider(controlsEl, 'λᵤ (cm)', 0.8, 6.0, 0.1, state.periodCm, v => {
      state.periodCm = v; state.presetKey = ''; markPreset(''); dirty = true;
    });
    sliderRefs.Nu = slider(controlsEl, 'Nᵤ periods', 20, 200, 5, state.periods, v => {
      state.periods = Math.round(v); state.presetKey = ''; markPreset(''); dirty = true;
    });
    sliderRefs.gth = slider(controlsEl, 'obs angle γθ', 0.0, 2.5, 0.05, state.gammaTheta, v => {
      state.gammaTheta = v; state.presetKey = ''; markPreset(''); dirty = true;
    });
    markPreset(state.presetKey);
    legend(controlsEl, [
      ['e⁻ trajectory', '#73f2ff'],
      ['1/γ X-ray cone', '#ae6bff'],
      ['observer axis', '#59ebae'],
    ]);

    function drawOverlay(cssW, cssH, dpr) {
      if (overlay.width !== Math.round(cssW * dpr) || overlay.height !== Math.round(cssH * dpr)) {
        overlay.width = Math.round(cssW * dpr);
        overlay.height = Math.round(cssH * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      const tr = cachedTraj;
      const sp = cachedSpec;
      const regime = sp.K <= 1.5 ? 'Undulator regime (K ≲ 1: coherent Nᵤ interference)'
        : sp.K <= 3.5 ? 'Transition regime (strong harmonics 1, 3, 5…)'
        : 'Wiggler regime (K ≫ 1: sweeping lighthouse comb → E_c)';

      // Upper stage annotations
      ctx.fillStyle = 'rgba(9, 12, 19, 0.86)';
      ctx.strokeStyle = '#263042';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(12, 10, Math.min(cssW - 24, 650), 40, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e2e8f4';
      ctx.font = '600 11.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      const e1 = sp.fundamentalAtAngle.photonKeV;
      const lam1 = sp.fundamentalAtAngle.wavelengthNm;
      const eStr = e1 >= 0.95 ? `${e1.toFixed(2)} keV` : `${Math.round(e1 * 1000)} eV`;
      ctx.fillText(
        `K = ${sp.K.toFixed(2)}  ·  γ = ${Math.round(sp.gamma).toLocaleString()}  ·  E₁(θ) = ${eStr} (λ₁ = ${fmtVal(lam1)} nm)  ·  E_c = ${fmtVal(sp.criticalKeV)} keV`,
        20,
        26
      );
      ctx.fillStyle = '#8fa0bd';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(
        `${regime}  ·  excursion ±${fmtVal(tr.maxExcursionUm)} µm  ·  max angle θ_max = ${fmtVal(tr.maxAngleMrad)} mrad vs 1/γ = ${fmtVal(tr.coneHalfAngleMrad)} mrad  ·  P_spont = ${fmtVal(sp.powerKwPerAmp)} kW/A`,
        20,
        42
      );

      // Detector label
      const stageH = cssH * 0.55;
      ctx.fillStyle = '#59ebae';
      ctx.font = '10.5px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`observer γθ = ${state.gammaTheta.toFixed(2)}`, cssW - 14, 22);
      ctx.textAlign = 'left';

      // Bottom 3 diagnostic panels (occupying y in [stageH + 4, cssH - 8])
      const topY = stageH + 4;
      const availH = Math.max(120, cssH - topY - 8);
      const gap = 8;
      const padX = 10;
      const panelW = (cssW - padX * 2 - gap * 2) / 3;

      const panels = [
        {
          title: '1. RK4 Trajectory x(z) & Field B_y',
          unit: `±${fmtVal(tr.maxExcursionUm)} µm`,
          color: '#73f2ff',
          xMin: 0,
          xMax: tr.zCm[tr.zCm.length - 1],
          xUnit: 'cm',
          yMin: -Math.max(0.5, tr.maxExcursionUm * 1.28),
          yMax: Math.max(0.5, tr.maxExcursionUm * 1.28),
          note: 'dashed: B_y(z)',
          drawCustom(pL, pT, pW, pH, xToPx, yToPx) {
            // Dashed B_y scaled
            const bScale = Math.max(0.5, tr.maxExcursionUm * 0.95) / Math.max(0.05, state.B0_T);
            ctx.strokeStyle = 'rgba(255, 154, 107, 0.42)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            for (let i = 0; i < tr.zCm.length; i++) {
              const px = xToPx(tr.zCm[i]);
              const py = yToPx(tr.byT[i] * bScale);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.strokeStyle = '#73f2ff';
            ctx.lineWidth = 1.9;
            ctx.beginPath();
            for (let i = 0; i < tr.zCm.length; i++) {
              const px = xToPx(tr.zCm[i]);
              const py = yToPx(tr.xUm[i]);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
          },
          sample(x) {
            const idx = Math.min(tr.zCm.length - 1, Math.max(0, Math.round((x / tr.zCm[tr.zCm.length - 1]) * (tr.zCm.length - 1))));
            return `z = ${x.toFixed(1)} cm → x = ${fmtVal(tr.xUm[idx])} µm, B_y = ${tr.byT[idx].toFixed(2)} T`;
          },
        },
        {
          title: '2. Beam Angle γθ_e(z) vs ±1 Cone',
          unit: 'γ·rad',
          color: '#ffb547',
          xMin: 0,
          xMax: tr.zCm[tr.zCm.length - 1],
          xUnit: 'cm',
          yMin: -Math.max(1.6, sp.K * 1.22, state.gammaTheta + 1.2),
          yMax: Math.max(1.6, sp.K * 1.22, state.gammaTheta + 1.2),
          note: 'shaded: obs ± 1/γ cone',
          drawCustom(pL, pT, pW, pH, xToPx, yToPx) {
            // Shaded [gammaTheta - 1, gammaTheta + 1] band where electron's 1/gamma cone illuminates observer
            const yTop = yToPx(state.gammaTheta + 1.0);
            const yBot = yToPx(state.gammaTheta - 1.0);
            ctx.fillStyle = 'rgba(89, 235, 174, 0.13)';
            ctx.fillRect(pL, yTop, pW, yBot - yTop);
            ctx.strokeStyle = 'rgba(89, 235, 174, 0.65)';
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(pL, yToPx(state.gammaTheta));
            ctx.lineTo(pL + pW, yToPx(state.gammaTheta));
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.strokeStyle = '#ffb547';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            for (let i = 0; i < tr.zCm.length; i++) {
              const px = xToPx(tr.zCm[i]);
              const py = yToPx(tr.thetaGamma[i]);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
          },
          sample(x) {
            const idx = Math.min(tr.zCm.length - 1, Math.max(0, Math.round((x / tr.zCm[tr.zCm.length - 1]) * (tr.zCm.length - 1))));
            const inCone = Math.abs(tr.thetaGamma[idx] - state.gammaTheta) <= 1.0 ? 'inside 1/γ cone' : 'outside cone';
            return `z = ${x.toFixed(1)} cm → γθ_e = ${tr.thetaGamma[idx].toFixed(2)} (${inCone})`;
          },
        },
        {
          title: '3. Harmonic Photon Spectrum',
          unit: 'keV',
          color: '#b684ff',
          xMin: 0,
          xMax: sp.eMaxKeV,
          xUnit: 'keV',
          yMin: 0,
          yMax: sp.peakFlux * 1.18,
          note: state.gammaTheta > 0.02 ? 'odd + off-axis even n' : 'on-axis: odd n only',
          drawCustom(pL, pT, pW, pH, xToPx, yToPx) {
            // Critical energy Ec vertical marker
            if (sp.criticalKeV <= sp.eMaxKeV) {
              const ecx = xToPx(sp.criticalKeV);
              ctx.strokeStyle = 'rgba(255, 120, 90, 0.55)';
              ctx.setLineDash([3, 3]);
              ctx.beginPath();
              ctx.moveTo(ecx, pT);
              ctx.lineTo(ecx, pT + pH);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = '#ff9a6b';
              ctx.font = '8.5px system-ui, sans-serif';
              ctx.fillText('E_c', ecx + 3, pT + 10);
            }

            // Fill under spectrum
            ctx.fillStyle = 'rgba(182, 132, 255, 0.18)';
            ctx.beginPath();
            ctx.moveTo(xToPx(sp.eKeV[0]), yToPx(0));
            for (let i = 0; i < sp.eKeV.length; i++) {
              ctx.lineTo(xToPx(sp.eKeV[i]), yToPx(sp.flux[i]));
            }
            ctx.lineTo(xToPx(sp.eKeV[sp.eKeV.length - 1]), yToPx(0));
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = '#b684ff';
            ctx.lineWidth = 1.9;
            ctx.beginPath();
            for (let i = 0; i < sp.eKeV.length; i++) {
              const px = xToPx(sp.eKeV[i]);
              const py = yToPx(sp.flux[i]);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();

            // Label visible harmonic peaks n=1..7
            ctx.fillStyle = '#dcd3ff';
            ctx.font = '8.5px ui-monospace, monospace';
            for (const h of sp.harmonics) {
              if (h.n > 9 || h.photonKeV > sp.eMaxKeV * 0.96) continue;
              if (h.brightness < sp.peakFlux * 0.06) continue;
              const hx = xToPx(h.photonKeV);
              const hy = Math.max(pT + 11, yToPx(Math.min(sp.peakFlux * 1.05, h.brightness)) - 4);
              ctx.fillText(`n=${h.n}`, hx - 8, hy);
            }
          },
          sample(x) {
            const idx = Math.min(sp.eKeV.length - 1, Math.max(0, Math.round((x / sp.eMaxKeV) * (sp.eKeV.length - 1))));
            const lam = x > 1e-4 ? HC_KEV_NM / x : Infinity;
            return `E = ${fmtVal(x)} keV (λ = ${fmtVal(lam)} nm) → F = ${fmtVal(sp.flux[idx])}`;
          },
        },
      ];

      let hoverTip = null;
      panels.forEach((p, idx) => {
        const left = padX + idx * (panelW + gap);
        const top = topY;
        const pL = left + 38;
        const pW = panelW - 48;
        const pT = top + 18;
        const pH = availH - 32;

        const isHov = hover && hover.x >= left && hover.x <= left + panelW && hover.y >= top && hover.y <= top + availH;
        ctx.fillStyle = isHov ? 'rgba(13, 17, 27, 0.96)' : 'rgba(9, 12, 19, 0.93)';
        ctx.strokeStyle = isHov ? p.color : '#1e2430';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(left + 0.5, top + 0.5, panelW - 1, availH - 1, 6);
        ctx.fill();
        ctx.stroke();

        const xToPx = x => pL + ((x - p.xMin) / (p.xMax - p.xMin)) * pW;
        const yToPx = y => pT + (1 - (y - p.yMin) / (p.yMax - p.yMin)) * pH;

        ctx.save();
        ctx.beginPath();
        ctx.rect(pL, pT, pW, pH);
        ctx.clip();

        // Zero / midline grid
        ctx.strokeStyle = 'rgba(205, 214, 244, 0.09)';
        const mids = p.yMin < 0 ? [p.yMin, 0, p.yMax] : [0, 0.5 * p.yMax, p.yMax];
        for (const gy of mids) {
          const py = yToPx(gy);
          ctx.beginPath();
          ctx.moveTo(pL, py);
          ctx.lineTo(pL + pW, py);
          ctx.stroke();
        }
        p.drawCustom(pL, pT, pW, pH, xToPx, yToPx);
        ctx.restore();

        // Titles & axes
        ctx.fillStyle = '#cdd6f4';
        ctx.font = '600 10.5px system-ui, sans-serif';
        ctx.fillText(p.title, left + 8, top + 13);
        ctx.fillStyle = '#7d879c';
        ctx.font = '9px system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(p.note, left + panelW - 8, top + 13);
        for (const gy of mids) {
          ctx.fillText(fmtVal(gy), pL - 4, yToPx(gy) + 3);
        }
        ctx.textAlign = 'center';
        for (const frac of [0, 0.5, 1]) {
          const xv = p.xMin + frac * (p.xMax - p.xMin);
          const lbl = frac === 1 ? `${fmtVal(xv)} ${p.xUnit}` : fmtVal(xv);
          ctx.fillText(lbl, xToPx(xv), top + availH - 4);
        }
        ctx.textAlign = 'left';

        if (isHov && hover.x >= pL && hover.x <= pL + pW) {
          const hx = p.xMin + ((hover.x - pL) / pW) * (p.xMax - p.xMin);
          ctx.strokeStyle = 'rgba(205, 214, 244, 0.45)';
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(hover.x, pT);
          ctx.lineTo(hover.x, pT + pH);
          ctx.stroke();
          ctx.setLineDash([]);
          hoverTip = { text: p.sample(hx), color: p.color, x: hover.x, y: hover.y };
        }
      });

      if (hoverTip) {
        ctx.font = '10.5px ui-monospace, monospace';
        const bw = ctx.measureText(hoverTip.text).width + 20;
        const bx = Math.min(cssW - bw - 6, Math.max(6, hoverTip.x + 12));
        const by = Math.max(8, hoverTip.y - 26);
        ctx.fillStyle = 'rgba(18, 23, 36, 0.96)';
        ctx.strokeStyle = hoverTip.color;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, 20, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e7edf8';
        ctx.fillText(hoverTip.text, bx + 10, by + 13.5);
      }
      ctx.restore();
    }

    let animTime = 0;
    let lastNow = performance.now();

    function frame(now) {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      if (running) animTime += dt;
      if (dirty || !cachedTraj) recompute();

      resize(gl);
      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.clientWidth || canvas.width / dpr;
      const cssH = canvas.clientHeight || canvas.height / dpr;

      const tr = cachedTraj;
      const sp = cachedSpec;
      const x0 = 0.06;
      const x1 = 0.80;
      const zMax = tr.zCm[tr.zCm.length - 1];
      const ampScale = 0.13 * Math.min(1.0, Math.max(0.28, sp.K / 2.6));
      const yScale = tr.maxExcursionUm > 0 ? ampScale / tr.maxExcursionUm : 0;

      // Bunch position along trajectory
      const prog = ((animTime * 0.24) % 1.0 + 1.0) % 1.0;
      const bIdx = Math.min(tr.zCm.length - 1, Math.floor(prog * (tr.zCm.length - 1)));
      const bunchX = x0 + (tr.zCm[bIdx] / zMax) * (x1 - x0);
      const bunchStageY = 0.5 + tr.xUm[bIdx] * yScale;
      // Slope in upper-stage coordinates from gamma*theta:
      // Compare theta_e / (1/gamma) = tr.thetaGamma[bIdx] against visual 1/gamma cone ratio
      const coneVisRatio = 0.12 / Math.max(1.0, Math.sqrt(sp.K));
      const bunchSlope = tr.thetaGamma[bIdx] * coneVisRatio;
      const obsShift = Math.min(0.34, state.gammaTheta * coneVisRatio * (0.94 - 0.43));

      bg.draw(progGL => {
        gl.uniform1f(gl.getUniformLocation(progGL, 'uTime'), (now - t0) / 1000);
        gl.uniform1f(gl.getUniformLocation(progGL, 'uPeriods'), tr.visPeriods + 2);
        gl.uniform1f(gl.getUniformLocation(progGL, 'uBnorm'), (state.B0_T - 0.15) / 1.85);
        gl.uniform1f(gl.getUniformLocation(progGL, 'uConeRatio'), coneVisRatio);
        gl.uniform1f(gl.getUniformLocation(progGL, 'uObsShift'), obsShift);
        gl.uniform1f(gl.getUniformLocation(progGL, 'uBunchX'), bunchX);
        gl.uniform1f(gl.getUniformLocation(progGL, 'uBunchY'), bunchStageY);
        gl.uniform1f(gl.getUniformLocation(progGL, 'uBunchSlope'), bunchSlope);
      });

      // Draw exact RK4 electron trajectory polyline & observer sightline in WebGL normalized [0,1]x[0,1] coords
      const toScreenY = stageY => 0.45 + 0.55 * stageY;
      const trajPts = new Float32Array((tr.zCm.length + 2) * 2);
      trajPts[0] = 0.01;
      trajPts[1] = toScreenY(0.5);
      for (let i = 0; i < tr.zCm.length; i++) {
        trajPts[(i + 1) * 2] = x0 + (tr.zCm[i] / zMax) * (x1 - x0);
        trajPts[(i + 1) * 2 + 1] = toScreenY(0.5 + tr.xUm[i] * yScale);
      }
      trajPts[(tr.zCm.length + 1) * 2] = 0.85;
      trajPts[(tr.zCm.length + 1) * 2 + 1] = toScreenY(0.5 + tr.xUm[tr.zCm.length - 1] * yScale);
      lines.draw(trajPts, [0.45, 0.95, 1.0, 0.92]);

      const obsPts = new Float32Array([0.43, toScreenY(0.5), 0.94, toScreenY(0.5 + obsShift)]);
      lines.draw(obsPts, [0.35, 0.92, 0.68, 0.72]);

      drawOverlay(cssW, cssH, dpr);
      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    return {
      dispose() {
        cancelAnimationFrame(raf);
        overlay.removeEventListener('mousemove', onMove);
        overlay.removeEventListener('mouseleave', onLeave);
        overlay.remove();
      },
    };
  },
};
