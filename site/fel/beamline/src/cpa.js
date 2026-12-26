// Universal Foundries modifications to Amir Hirsch's beamline (see NOTICE).
import { getGL, resize, lineDrawer, quadDrawer, slider, button, legend } from './glutil.js';

// Chirped-Pulse Amplification (Strickland & Mourou 1985):
//   1. Exact Treacy (1969, IEEE J. Quantum Electron. QE-5, 454) diffraction-grating
//      group-delay dispersion (GDD phi_2) and third-order dispersion (TOD phi_3).
//   2. Exact Frantz-Nodvik (1963, J. Appl. Phys. 34, 2346) saturated pulse
//      amplification with spectral gain narrowing and nonlinear B-integral
//      self-focusing / damage check (stretched vs. direct unstretched counterfactual).
//   3. Live radix-2 complex FFT spectral-phase recompression showing how sub-millimetre
//      compressor grating mismatch (Delta L) or uncompensated TOD degrades femtosecond
//      peak terawatts and relativistic wakefield driver strength a_0.

const C_NM_FS = 299.792458; // speed of light [nm / fs]
const LN2 = Math.LN2;

// In-place radix-2 Cooley-Tukey complex FFT (invert=false: forward, invert=true: 1/N inverse).
export function fft1d(re, im, invert = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let tmp = re[i]; re[i] = re[j]; re[j] = tmp;
      tmp = im[i]; im[i] = im[j]; im[j] = tmp;
    }
  }
  const sign = invert ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const ang = (sign * 2 * Math.PI) / len;
    const wLenRe = Math.cos(ang);
    const wLenIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      for (let j = 0; j < half; j++) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + half] * wRe - im[i + j + half] * wIm;
        const vIm = re[i + j + half] * wIm + im[i + j + half] * wRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + half] = uRe - vRe;
        im[i + j + half] = uIm - vIm;
        const nwRe = wRe * wLenRe - wIm * wLenIm;
        wIm = wRe * wLenIm + wIm * wLenRe;
        wRe = nwRe;
      }
    }
  }
  if (invert) {
    for (let i = 0; i < n; i++) {
      re[i] /= n;
      im[i] /= n;
    }
  }
}

// Treacy grating-pair compressor dispersion (double-pass by default: passes = 2).
// Returns { thetaDiffDeg, gddFs2, todFs3 } where gddFs2 < 0 and todFs3 > 0 for a Treacy compressor.
export function treacyDispersion({
  wavelengthNm = 800,
  grooveLinesPerMm = 1480,
  incidenceDeg = 46.0,
  separationMm = 320,
  passes = 2,
} = {}) {
  const dNm = 1e6 / grooveLinesPerMm; // groove period [nm]
  const sinIn = Math.sin((incidenceDeg * Math.PI) / 180);
  const sinDiff = Math.min(0.985, Math.max(-0.985, wavelengthNm / dNm - sinIn));
  const cosDiff = Math.sqrt(1 - sinDiff * sinDiff);
  const lgNm = separationMm * 1e6;
  const nPasses = passes / 2; // 1 double-pass = standard Treacy factor of 1 in -(lambda^3 L_g) / (pi c^2 d^2 cos^3 theta_d) * 2?
  // Note: Single pass between a parallel grating pair of perpendicular separation L_perp gives
  // phi_2^(1-pass) = - lambda^3 L_perp / (2 pi c^2 d^2 cos^3 theta_d); double-pass (passes=2) multiplies by 2:
  const gddFs2 =
    -nPasses *
    ((wavelengthNm * wavelengthNm * wavelengthNm * lgNm) /
      (Math.PI * C_NM_FS * C_NM_FS * dNm * dNm * cosDiff * cosDiff * cosDiff));
  const todOverGdd =
    -((3 * wavelengthNm) / (2 * Math.PI * C_NM_FS * cosDiff * cosDiff)) *
    (cosDiff * cosDiff + (wavelengthNm / dNm) * sinDiff);
  const todFs3 = todOverGdd * gddFs2;
  return {
    thetaDiffDeg: (Math.asin(sinDiff) * 180) / Math.PI,
    gddFs2,
    todFs3,
  };
}

// Frantz-Nodvik saturated amplification + spectral gain narrowing + nonlinear B-integral.
export function frantzNodvikAmplify({
  seedEnergyJ = 2e-9,
  smallSignalGainDb = 100,      // 100 dB -> G0 = 10^10
  satFluenceJcm2 = 0.9,         // Ti:Sapphire ~0.9 J/cm^2; Yb:YAG ~9.0 J/cm^2
  beamDiameterCm = 5.0,         // final power-amp beam diameter [cm]
  wavelengthNm = 800,
  seedFwhmFs = 28,
  gainBandwidthNm = 180,        // Ti:Sapphire ~180 nm; Yb:YAG ~9 nm
  crystalLengthCm = 2.5,
  n2Cm2PerW = 3.0e-16,          // Sapphire n2 ~ 3e-16 cm^2/W
  stretchedFwhmPs = 260,
  compressorThroughput = 0.72,
} = {}) {
  const areaCm2 = Math.PI * 0.25 * beamDiameterCm * beamDiameterCm;
  const fIn = seedEnergyJ / areaCm2;
  const x = fIn / satFluenceJcm2;
  const lnG0 = (smallSignalGainDb / 10) * Math.LN10;

  // Numerically stable evaluation of F_out = F_sat * ln(1 + G0 * (exp(x) - 1)) across x in [10^-14, 10]:
  const expm1X = Math.expm1(x);
  const logTerm = Math.log(Math.max(1e-300, expm1X)) + lnG0;
  const lnInner = logTerm > 35 ? logTerm + Math.exp(-logTerm) : Math.log1p(Math.exp(logTerm));
  const fOut = satFluenceJcm2 * lnInner;
  const ampEnergyJ = fOut * areaCm2;
  const compressedEnergyJ = ampEnergyJ * compressorThroughput;
  const effectiveGain = ampEnergyJ / seedEnergyJ;

  // Transform-limited Gaussian bandwidth: Delta_nu * tau = 2*ln(2)/pi = 0.44127
  const seedBandwidthNm = ((2 * LN2) / Math.PI) * ((wavelengthNm * wavelengthNm) / (C_NM_FS * seedFwhmFs));
  // Gain narrowing of Gaussian spectrum through effective log gain ln(G_eff):
  const lnGeff = Math.max(0, Math.log(Math.max(1, effectiveGain)));
  const narrowedBandwidthNm =
    seedBandwidthNm / Math.sqrt(1 + lnGeff * Math.pow(seedBandwidthNm / gainBandwidthNm, 2));
  const gainNarrowedTlFwhmFs =
    ((2 * LN2) / Math.PI) * ((wavelengthNm * wavelengthNm) / (C_NM_FS * narrowedBandwidthNm));

  // B-integral = (2*pi / lambda) * n2 * I_eff * L_eff (approximating exponential gain profile L_eff ≈ L / ln(G_stage) ~ 0.35 L)
  const lEffCm = 0.35 * crystalLengthCm;
  const k0Cm = (2 * Math.PI) / (wavelengthNm * 1e-7);
  const iPeakStretchedWcm2 = fOut / (stretchedFwhmPs * 1e-12 * 1.0645);
  const iPeakUnstretchedWcm2 = fOut / (gainNarrowedTlFwhmFs * 1e-15 * 1.0645);
  const bIntegralStretchedRad = k0Cm * n2Cm2PerW * iPeakStretchedWcm2 * lEffCm;
  const bIntegralUnstretchedRad = k0Cm * n2Cm2PerW * iPeakUnstretchedWcm2 * lEffCm;

  return {
    areaCm2,
    inputFluenceJcm2: fIn,
    outputFluenceJcm2: fOut,
    saturationRatio: fOut / satFluenceJcm2,
    ampEnergyJ,
    compressedEnergyJ,
    effectiveGain,
    seedBandwidthNm,
    narrowedBandwidthNm,
    gainNarrowedTlFwhmFs,
    bIntegralStretchedRad,
    bIntegralUnstretchedRad,
  };
}

// Measure FWHM of a non-negative intensity profile y(t) sampled on uniform spacing dt.
function measureFwhm(y, dt) {
  let peak = 0;
  let iPeak = 0;
  for (let i = 0; i < y.length; i++) {
    if (y[i] > peak) { peak = y[i]; iPeak = i; }
  }
  if (peak <= 0) return 0;
  const half = 0.5 * peak;
  let iLeft = iPeak;
  while (iLeft > 0 && y[iLeft] > half) iLeft--;
  const fracL = y[iLeft + 1] > y[iLeft] ? (half - y[iLeft]) / (y[iLeft + 1] - y[iLeft]) : 0;
  const tLeft = (iLeft + fracL) * dt;

  let iRight = iPeak;
  while (iRight < y.length - 1 && y[iRight] > half) iRight++;
  const fracR = y[iRight - 1] > y[iRight] ? (y[iRight - 1] - half) / (y[iRight - 1] - y[iRight]) : 0;
  const tRight = (iRight - 1 + fracR) * dt;
  return Math.max(dt, tRight - tLeft);
}

// Full 4-stage CPA simulation with live 512-point FFT pulse recompression.
export function simulateCPAChain({
  preset = 'tisa100tw',
  wavelengthNm = 800,
  seedFwhmFs = 28,
  seedEnergyJ = 2e-9,
  grooveLinesPerMm = 1480,
  incidenceDeg = 46.0,
  stretcherSepMm = 320,
  mismatchMm = 0.0,             // compressor grating separation mismatch Delta L [mm]
  compensateTod = true,         // Martinez stretcher matched angle cancels TOD; residual ~8% if misaligned
  smallSignalGainDb = 100,
  satFluenceJcm2 = 0.9,
  gainBandwidthNm = 180,
  beamDiameterCm = 5.0,
  crystalLengthCm = 2.5,
  repRateHz = 10,
  wallPlugEff = 0.0012,
} = {}) {
  const strDisp = treacyDispersion({
    wavelengthNm,
    grooveLinesPerMm,
    incidenceDeg,
    separationMm: stretcherSepMm,
  });
  // Matched Martinez stretcher provides positive GDD = -gdd_Treacy(L_str)
  const gddStretchFs2 = Math.abs(strDisp.gddFs2);
  // Gaussian pulse stretch factor: tau_str = tau_0 * sqrt(1 + (4 ln2 * phi_2 / tau_0^2)^2)
  const stretchRatio = Math.hypot(1, (4 * LN2 * gddStretchFs2) / (seedFwhmFs * seedFwhmFs));
  const stretchedFwhmPs = (seedFwhmFs * stretchRatio) / 1000;

  const amp = frantzNodvikAmplify({
    seedEnergyJ,
    smallSignalGainDb,
    satFluenceJcm2,
    beamDiameterCm,
    wavelengthNm,
    seedFwhmFs,
    gainBandwidthNm,
    crystalLengthCm,
    stretchedFwhmPs,
  });

  const compDisp = treacyDispersion({
    wavelengthNm,
    grooveLinesPerMm,
    incidenceDeg,
    separationMm: Math.max(10, stretcherSepMm + mismatchMm),
  });
  const residualGddFs2 = gddStretchFs2 + compDisp.gddFs2; // 0 when mismatchMm == 0
  // When TOD is matched (matched Martinez/Öffner stretcher + Dazzler AOPDF), residual TOD vanishes at Delta L = 0;
  // toggling TOD match off leaves ~12% uncompensated grating TOD to demonstrate asymmetric Airy satellite wings.
  const residualTodFs3 = (compensateTod ? 0.0 : 0.12) * compDisp.todFs3 + (mismatchMm / Math.max(50, stretcherSepMm)) * compDisp.todFs3;

  // 512-point complex FFT recompression in the pulse frame
  const N = 512;
  const tlFs = amp.gainNarrowedTlFwhmFs;
  // Adaptive time window wide enough to hold broadened pulse without spectral aliasing
  const estBroadFs = Math.hypot(tlFs, (4 * LN2 * Math.abs(residualGddFs2)) / tlFs);
  const tSpanFs = Math.max(tlFs * 18, Math.min(tlFs * 90, estBroadFs * 7.5));
  const dtFs = tSpanFs / N;
  const dOmega = (2 * Math.PI) / tSpanFs; // [rad / fs]

  // Spectral electric-field sigma_omega for Gaussian intensity FWHM tau_tl:
  // I(t) = exp(-4 ln2 t^2 / tau^2) <=> |E(w)|^2 = exp(-tau^2 w^2 / (4 ln2)) => E(w) = exp(-tau^2 w^2 / (8 ln2))
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  const reIdeal = new Float64Array(N);
  const imIdeal = new Float64Array(N);

  for (let k = 0; k < N; k++) {
    const m = k < N / 2 ? k : k - N;
    const w = m * dOmega;
    const env = Math.exp(-(tlFs * tlFs * w * w) / (8 * LN2));
    const phase = 0.5 * residualGddFs2 * w * w + (1 / 6) * residualTodFs3 * w * w * w;
    // Shift by pi*m so t = 0 lands at index N/2
    const shift = m * Math.PI;
    re[k] = env * Math.cos(phase - shift);
    im[k] = env * Math.sin(phase - shift);
    reIdeal[k] = env * Math.cos(-shift);
    imIdeal[k] = env * Math.sin(-shift);
  }
  fft1d(re, im, true);
  fft1d(reIdeal, imIdeal, true);

  const tFs = new Float64Array(N);
  const powerTW = new Float64Array(N);
  const idealTW = new Float64Array(N);

  let sumActual = 0;
  let sumIdeal = 0;
  for (let i = 0; i < N; i++) {
    tFs[i] = (i - N / 2) * dtFs;
    const mag2 = re[i] * re[i] + im[i] * im[i];
    const id2 = reIdeal[i] * reIdeal[i] + imIdeal[i] * imIdeal[i];
    powerTW[i] = mag2;
    idealTW[i] = id2;
    sumActual += mag2;
    sumIdeal += id2;
  }

  // Normalize area int P(t) dt = compressedEnergyJ => P [TW] = E[J] / (dt[fs] * 1e-15 * 1e12) = E[J] * 1000 / (sum * dtFs)
  const normActual = (amp.compressedEnergyJ * 1000) / (sumActual * dtFs);
  const normIdeal = (amp.compressedEnergyJ * 1000) / (sumIdeal * dtFs);
  let peakTW = 0;
  let idealPeakTW = 0;
  for (let i = 0; i < N; i++) {
    powerTW[i] *= normActual;
    idealTW[i] *= normIdeal;
    if (powerTW[i] > peakTW) peakTW = powerTW[i];
    if (idealTW[i] > idealPeakTW) idealPeakTW = idealTW[i];
  }

  const compressedFwhmFs = measureFwhm(powerTW, dtFs);
  const strehlRatio = idealPeakTW > 0 ? peakTW / idealPeakTW : 1;

  // Relativistic wakefield vector potential a_0 when focused to w0 = 18 um spot (I [W/cm^2] = 2 P / (pi w0^2)):
  // a_0 = 0.855e-9 * lambda[um] * sqrt(I [W/cm^2])
  const w0Cm = 18e-4;
  const focusedIntensityWcm2 = (2 * peakTW * 1e12) / (Math.PI * w0Cm * w0Cm);
  const wakefieldA0 = 0.855e-9 * (wavelengthNm / 1000) * Math.sqrt(focusedIntensityWcm2);

  // Power across the 4 CPA stages [W]
  const pOscW = seedEnergyJ / (seedFwhmFs * 1e-15 * 1.0645);
  const pStrW = seedEnergyJ / (stretchedFwhmPs * 1e-12 * 1.0645);
  const pAmpW = amp.ampEnergyJ / (stretchedFwhmPs * 1e-12 * 1.0645);
  const pCompW = peakTW * 1e12;

  const avgOpticalPowerW = amp.compressedEnergyJ * repRateHz;
  const wallPlugPowerKw = avgOpticalPowerW / Math.max(1e-5, wallPlugEff) / 1000;

  return {
    preset,
    wavelengthNm,
    seedFwhmFs,
    gddStretchFs2,
    stretchRatio,
    stretchedFwhmPs,
    residualGddFs2,
    residualTodFs3,
    amp,
    tFs,
    powerTW,
    idealTW,
    peakTW,
    idealPeakTW,
    compressedFwhmFs,
    strehlRatio,
    wakefieldA0,
    stageLog10W: [Math.log10(pOscW), Math.log10(pStrW), Math.log10(pAmpW), Math.log10(pCompW)],
    avgOpticalPowerW,
    wallPlugPowerKw,
    repRateHz,
    wallPlugEff,
  };
}

const PRESETS = [
  {
    key: 'tisa100tw',
    label: 'Ti:Sa 100 TW (LWFA)',
    wavelengthNm: 800,
    seedFwhmFs: 28,
    grooveLinesPerMm: 1480,
    incidenceDeg: 46.0,
    stretcherSepMm: 320,
    smallSignalGainDb: 100,
    satFluenceJcm2: 0.9,
    gainBandwidthNm: 180,
    beamDiameterCm: 5.0,
    mismatchMm: 0.0,
    compensateTod: true,
    repRateHz: 10,
    wallPlugEff: 0.0012,
  },
  {
    key: 'tisa1pw',
    label: 'Ti:Sa 1 PW (BELLA)',
    wavelengthNm: 800,
    seedFwhmFs: 24,
    grooveLinesPerMm: 1480,
    incidenceDeg: 46.0,
    stretcherSepMm: 420,
    smallSignalGainDb: 108,
    satFluenceJcm2: 0.9,
    gainBandwidthNm: 180,
    beamDiameterCm: 14.0,
    mismatchMm: 0.0,
    compensateTod: true,
    repRateHz: 1,
    wallPlugEff: 0.0008,
  },
  {
    key: 'ybyag1khz',
    label: 'Yb:YAG 1 kHz (High-Eff)',
    wavelengthNm: 1030,
    seedFwhmFs: 180,
    grooveLinesPerMm: 1740,
    incidenceDeg: 63.0,
    stretcherSepMm: 480,
    smallSignalGainDb: 92,
    satFluenceJcm2: 9.0,
    gainBandwidthNm: 9.0,
    beamDiameterCm: 1.6,
    mismatchMm: 0.0,
    compensateTod: true,
    repRateHz: 1000,
    wallPlugEff: 0.14,
  },
];

function fmt(v) {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  if (a >= 100) return v.toFixed(0);
  if (a >= 10) return v.toFixed(1);
  if (a >= 1) return v.toFixed(2);
  return v.toFixed(3);
}

export default {
  id: 'cpa',
  title: '4. CPA laser',
  tag: 'Treacy gratings · Frantz–Nodvik · FFT',
  subtitle: 'Chirped-pulse amplification (Strickland & Mourou 1985): stretch a femtosecond seed ~10,000× so B-integral stays below crystal breakup, saturate a Frantz–Nodvik amplifier (with real gain narrowing), and recompress via 512-point FFT. Detune compressor grating spacing ΔL by even 0.5 mm to watch residual GDD/TOD collapse terawatt peak power — and compare 10 Hz Ti:Sapphire (~0.1% wall-plug) with 1 kHz diode-pumped Yb:YAG (~14% wall-plug, but gain-narrowed to ~470 fs).',

  create(canvas, controlsEl) {
    const gl = getGL(canvas);
    const lines = lineDrawer(gl);
    const bg = quadDrawer(gl, `#version 300 es
      precision highp float;
      in vec2 uv; out vec4 frag;
      uniform float uTime, uStretchVis, uAmpNorm, uBwarn, uCompSharp;
      void main() {
        vec3 col = vec3(0.038, 0.046, 0.075);
        if (uv.y < 0.45) {
          frag = vec4(vec3(0.030, 0.037, 0.060), 1.0);
          return;
        }
        float sy = (uv.y - 0.45) / 0.55;
        float grid = step(0.985, fract(uv.x * 16.0)) + step(0.985, fract(sy * 8.0));
        col += grid * 0.014;

        // Four optical station boxes along the CPA table:
        // [0.05..0.18] Oscillator, [0.24..0.44] Stretcher, [0.50..0.68] Amplifier Crystal, [0.74..0.94] Compressor
        vec4 boxes[4];
        boxes[0] = vec4(0.05, 0.18, 0.22, 0.78);
        boxes[1] = vec4(0.24, 0.44, 0.16, 0.84);
        boxes[2] = vec4(0.50, 0.68, 0.20, 0.80);
        boxes[3] = vec4(0.74, 0.94, 0.16, 0.84);

        for (int i = 0; i < 4; i++) {
          vec4 b = boxes[i];
          if (uv.x >= b.x && uv.x <= b.y && sy >= b.z && sy <= b.w) {
            vec3 bCol = i == 2
              ? mix(vec3(0.16, 0.09, 0.16), vec3(0.52, 0.14, 0.18), clamp(uAmpNorm, 0.0, 1.0))
              : vec3(0.07, 0.095, 0.15);
            if (i == 2 && uBwarn > 1.0) {
              bCol += 0.25 * (0.5 + 0.5 * sin(uTime * 9.0)) * vec3(1.0, 0.25, 0.1);
            }
            col = mix(col, bCol, 0.82);
          }
        }

        // Grating pair bars inside Stretcher (i=1) and Compressor (i=3)
        float g1 = exp(-pow((uv.x - 0.28) / 0.006, 2.0) - pow((sy - 0.64) / 0.15, 2.0));
        float g2 = exp(-pow((uv.x - 0.40) / 0.006, 2.0) - pow((sy - 0.36) / 0.15, 2.0));
        float g3 = exp(-pow((uv.x - 0.78) / 0.006, 2.0) - pow((sy - 0.64) / 0.15, 2.0));
        float g4 = exp(-pow((uv.x - 0.90) / 0.006, 2.0) - pow((sy - 0.36) / 0.15, 2.0));
        col += (g1 + g2 + g3 + g4) * vec3(0.32, 0.62, 0.86) * 0.65;

        // Animated pulse packet traveling across x in [0.04, 0.97]
        float px = fract(uTime * 0.18) * 0.94 + 0.03;
        // Width & chirp evolve by stage: narrow in osc, wide up-chirped in stretcher & amp, razor-sharp after compressor
        float sigmaX = px < 0.24 ? 0.012
          : px < 0.74 ? mix(0.014, 0.068 * uStretchVis, smoothstep(0.24, 0.42, px))
          : mix(0.068 * uStretchVis, 0.009 + 0.035 * (1.0 - uCompSharp), smoothstep(0.74, 0.92, px));
        float ampH = px < 0.50 ? 0.09
          : px < 0.74 ? mix(0.09, 0.24, smoothstep(0.50, 0.68, px))
          : mix(0.24, 0.34 * (0.35 + 0.65 * uCompSharp), smoothstep(0.74, 0.92, px));

        float dx = (uv.x - px) / sigmaX;
        float env = exp(-0.5 * dx * dx);
        // Up-chirp color: leading edge (+dx) red, trailing edge (-dx) blue while stretched
        float isChirped = smoothstep(0.24, 0.38, px) * (1.0 - smoothstep(0.78, 0.92, px));
        float freq = 38.0 + isChirped * 18.0 * (-dx);
        float carrier = 0.5 + 0.5 * cos(dx * freq * sigmaX * 12.0);
        float waveY = 0.5 + env * (carrier - 0.5) * 2.0 * ampH;
        float trace = exp(-pow((sy - waveY) / 0.012, 2.0)) * step(abs(dx), 3.3);

        vec3 rainbow = mix(vec3(0.32, 0.58, 1.0), vec3(1.0, 0.30, 0.22), clamp(0.5 + 0.32 * dx, 0.0, 1.0));
        vec3 pulseCol = mix(vec3(1.0, 0.86, 0.58), rainbow, isChirped);
        col += trace * pulseCol * 0.95 + env * exp(-pow((sy - 0.5) / (ampH + 0.04), 2.0)) * pulseCol * 0.18;

        frag = vec4(col, 1.0);
      }`);

    const overlay = document.createElement('canvas');
    Object.assign(overlay.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'auto',
    });
    canvas.parentElement.appendChild(overlay);
    const ctx = overlay.getContext('2d');

    const state = { ...PRESETS[0] };
    let running = true;
    let dirty = true;
    let sim = null;
    let hover = null;
    let raf = 0;

    const onMove = e => {
      const r = overlay.getBoundingClientRect();
      hover = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => { hover = null; };
    overlay.addEventListener('mousemove', onMove);
    overlay.addEventListener('mouseleave', onLeave);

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
        Object.assign(state, pr);
        syncSlider(sliderRefs.tau, state.seedFwhmFs, 0);
        syncSlider(sliderRefs.lg, state.stretcherSepMm, 0);
        syncSlider(sliderRefs.gain, state.smallSignalGainDb, 0);
        syncSlider(sliderRefs.mis, state.mismatchMm, 2);
        todBtn.textContent = `TOD match: ${state.compensateTod ? 'on' : 'off'}`;
        markPreset(pr.key);
        dirty = true;
      });
    }

    sliderRefs.tau = slider(controlsEl, 'seed τ₀ (fs)', 18, 220, 2, state.seedFwhmFs, v => {
      state.seedFwhmFs = v; state.key = ''; markPreset(''); dirty = true;
    });
    sliderRefs.lg = slider(controlsEl, 'grating L (mm)', 120, 600, 10, state.stretcherSepMm, v => {
      state.stretcherSepMm = v; state.key = ''; markPreset(''); dirty = true;
    });
    sliderRefs.gain = slider(controlsEl, 'small-sig gain (dB)', 70, 112, 1, state.smallSignalGainDb, v => {
      state.smallSignalGainDb = v; state.key = ''; markPreset(''); dirty = true;
    });
    sliderRefs.mis = slider(controlsEl, 'comp ΔL mismatch (mm)', -1.5, 1.5, 0.05, state.mismatchMm, v => {
      state.mismatchMm = v; dirty = true;
    });
    const todBtn = button(controlsEl, 'TOD match: on', () => {
      state.compensateTod = !state.compensateTod;
      todBtn.textContent = `TOD match: ${state.compensateTod ? 'on' : 'off'}`;
      dirty = true;
    });
    markPreset(state.key);
    legend(controlsEl, [
      ['compressed P(t)', '#ff785a'],
      ['transform limit', '#7d879c'],
      ['chirp λ(t)', '#73f2ff'],
    ]);

    function drawOverlay(cssW, cssH, dpr) {
      if (overlay.width !== Math.round(cssW * dpr) || overlay.height !== Math.round(cssH * dpr)) {
        overlay.width = Math.round(cssW * dpr);
        overlay.height = Math.round(cssH * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      const s = sim;
      const bSafe = s.amp.bIntegralStretchedRad <= 1.2;

      // Top summary readout card
      ctx.fillStyle = 'rgba(9, 12, 19, 0.88)';
      ctx.strokeStyle = bSafe ? '#263042' : '#e05534';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(12, 10, Math.min(cssW - 24, 710), 40, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e2e8f4';
      ctx.font = '600 11.5px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(
        `E_out = ${fmt(s.amp.compressedEnergyJ)} J  ·  τ_str = ${fmt(s.stretchedFwhmPs)} ps (${Math.round(s.stretchRatio).toLocaleString()}×)  ·  τ_comp = ${fmt(s.compressedFwhmFs)} fs  ·  P_peak = ${fmt(s.peakTW)} TW  ·  a₀ = ${s.wakefieldA0.toFixed(2)}`,
        20,
        26
      );
      ctx.fillStyle = bSafe ? '#8fa0bd' : '#ff9a6b';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(
        `B-integral: ${s.amp.bIntegralStretchedRad.toFixed(2)} rad (${bSafe ? 'safe' : '⚠ breakup >1 rad!'}; without CPA: ${Math.round(s.amp.bIntegralUnstretchedRad).toLocaleString()} rad)  ·  Δλ: ${s.amp.seedBandwidthNm.toFixed(1)}→${s.amp.narrowedBandwidthNm.toFixed(1)} nm  ·  Fab avg: ${fmt(s.avgOpticalPowerW)} W @ ${s.repRateHz} Hz (${fmt(s.wallPlugPowerKw)} kW wall-plug)`,
        20,
        42
      );

      // Station labels inside upper WebGL stage
      const stageH = cssH * 0.55;
      const stations = [
        [0.115, '1. Seed Oscillator', `${s.seedFwhmFs.toFixed(0)} fs · 2 nJ`],
        [0.34, '2. Grating Stretcher', `+${(s.gddStretchFs2 / 1e6).toFixed(2)} ps² GDD`],
        [0.59, '3. Saturated Amplifier', `${fmt(s.amp.ampEnergyJ)} J · F/F_sat=${s.amp.saturationRatio.toFixed(2)}`],
        [0.84, '4. Treacy Compressor', `ΔL = ${state.mismatchMm >= 0 ? '+' : ''}${state.mismatchMm.toFixed(2)} mm`],
      ];
      ctx.textAlign = 'center';
      for (const [xf, title, sub] of stations) {
        ctx.fillStyle = '#cdd6f4';
        ctx.font = '600 10.5px system-ui, sans-serif';
        ctx.fillText(title, xf * cssW, stageH - 22);
        ctx.fillStyle = '#7d879c';
        ctx.font = '9.5px ui-monospace, monospace';
        ctx.fillText(sub, xf * cssW, stageH - 9);
      }
      ctx.textAlign = 'left';

      // Bottom 3 diagnostic panels
      const topY = stageH + 4;
      const availH = Math.max(120, cssH - topY - 8);
      const gap = 8;
      const padX = 10;
      const panelW = (cssW - padX * 2 - gap * 2) / 3;

      const tWin = Math.min(s.tFs[s.tFs.length - 1], Math.max(s.amp.gainNarrowedTlFwhmFs * 5.5, s.compressedFwhmFs * 2.8));
      const pMaxTW = Math.max(0.05, s.idealPeakTW * 1.15);
      const halfStrPs = Math.max(5, s.stretchedFwhmPs * 1.4);

      const panels = [
        {
          title: '1. Compressed Pulse P(t) [FFT]',
          note: `Strehl ${(s.strehlRatio * 100).toFixed(0)}% (dashed: TL)`,
          color: '#ff785a',
          xMin: -tWin,
          xMax: tWin,
          xUnit: 'fs',
          yMin: 0,
          yMax: pMaxTW,
          drawCustom(pL, pT, pW, pH, xToPx, yToPx) {
            ctx.strokeStyle = 'rgba(205, 214, 244, 0.42)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            let started = false;
            for (let i = 0; i < s.tFs.length; i++) {
              if (s.tFs[i] < -tWin || s.tFs[i] > tWin) continue;
              const px = xToPx(s.tFs[i]);
              const py = yToPx(s.idealTW[i]);
              if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = 'rgba(255, 120, 90, 0.17)';
            ctx.beginPath();
            started = false;
            let firstX = pL;
            let lastX = pL + pW;
            for (let i = 0; i < s.tFs.length; i++) {
              if (s.tFs[i] < -tWin || s.tFs[i] > tWin) continue;
              const px = xToPx(s.tFs[i]);
              const py = yToPx(s.powerTW[i]);
              if (!started) { firstX = px; ctx.moveTo(px, yToPx(0)); ctx.lineTo(px, py); started = true; }
              else ctx.lineTo(px, py);
              lastX = px;
            }
            ctx.lineTo(lastX, yToPx(0));
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = '#ff785a';
            ctx.lineWidth = 1.9;
            ctx.beginPath();
            started = false;
            for (let i = 0; i < s.tFs.length; i++) {
              if (s.tFs[i] < -tWin || s.tFs[i] > tWin) continue;
              const px = xToPx(s.tFs[i]);
              const py = yToPx(s.powerTW[i]);
              if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
            }
            ctx.stroke();
          },
          sample(x) {
            const dt = s.tFs[1] - s.tFs[0];
            const idx = Math.min(s.tFs.length - 1, Math.max(0, Math.round((x - s.tFs[0]) / dt)));
            return `t = ${x.toFixed(0)} fs → P = ${fmt(s.powerTW[idx])} TW (TL: ${fmt(s.idealTW[idx])} TW)`;
          },
        },
        {
          title: '2. Stretched Chirp λ(t) & Envelope',
          note: `Δλ = ${s.amp.narrowedBandwidthNm.toFixed(1)} nm`,
          color: '#73f2ff',
          xMin: -halfStrPs,
          xMax: halfStrPs,
          xUnit: 'ps',
          yMin: s.wavelengthNm - Math.max(12, s.amp.seedBandwidthNm * 1.15),
          yMax: s.wavelengthNm + Math.max(12, s.amp.seedBandwidthNm * 1.15),
          drawCustom(pL, pT, pW, pH, xToPx, yToPx) {
            // Dashed Gaussian stretched intensity envelope mapped onto y range
            ctx.strokeStyle = 'rgba(255, 181, 71, 0.45)';
            ctx.lineWidth = 1.3;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            const Np = 100;
            for (let i = 0; i <= Np; i++) {
              const tp = -halfStrPs + (i / Np) * 2 * halfStrPs;
              const env = Math.exp((-4 * LN2 * tp * tp) / (s.stretchedFwhmPs * s.stretchedFwhmPs));
              const yVal = this.yMin + (0.08 + 0.84 * env) * (this.yMax - this.yMin);
              const px = xToPx(tp);
              const py = yToPx(yVal);
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.setLineDash([]);

            // Instantaneous wavelength lambda(t) across stretched pulse (positive GDD -> red leads at t < 0, blue trails at t > 0)
            ctx.strokeStyle = '#73f2ff';
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            const slopeNmPerPs = -s.amp.narrowedBandwidthNm / Math.max(1, s.stretchedFwhmPs);
            for (let i = 0; i <= Np; i++) {
              const tp = -halfStrPs + (i / Np) * 2 * halfStrPs;
              const lam = s.wavelengthNm + slopeNmPerPs * tp;
              const px = xToPx(tp);
              const py = yToPx(Math.min(this.yMax, Math.max(this.yMin, lam)));
              if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
          },
          sample(x) {
            const slopeNmPerPs = -s.amp.narrowedBandwidthNm / Math.max(1, s.stretchedFwhmPs);
            const lam = s.wavelengthNm + slopeNmPerPs * x;
            return `t = ${x.toFixed(0)} ps → λ(t) ≈ ${lam.toFixed(1)} nm`;
          },
        },
        {
          title: '3. Peak Power Across CPA Chain',
          note: 'log₁₀(Watts)',
          color: '#8fe388',
          xMin: -0.25,
          xMax: 3.25,
          xUnit: '',
          xLabels: ['osc', 'stretch', 'amp', 'comp'],
          yMin: 0,
          yMax: 16.5,
          drawCustom(pL, pT, pW, pH, xToPx, yToPx) {
            // Crystal breakup ceiling guide line (~11.5 log10 W stretched limit)
            const yLim = yToPx(11.3);
            ctx.strokeStyle = 'rgba(224, 85, 52, 0.45)';
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(pL, yLim);
            ctx.lineTo(pL + pW, yLim);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#ff9a6b';
            ctx.font = '8.5px system-ui, sans-serif';
            ctx.fillText('amp B-limit', pL + 4, yLim - 3);

            ctx.strokeStyle = '#8fe388';
            ctx.lineWidth = 2.1;
            ctx.beginPath();
            for (let k = 0; k < 4; k++) {
              const px = xToPx(k);
              const py = yToPx(Math.max(0, s.stageLog10W[k]));
              if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
            for (let k = 0; k < 4; k++) {
              const px = xToPx(k);
              const py = yToPx(Math.max(0, s.stageLog10W[k]));
              ctx.fillStyle = '#8fe388';
              ctx.beginPath();
              ctx.arc(px, py, 3.3, 0, Math.PI * 2);
              ctx.fill();
            }
          },
          sample(x) {
            const k = Math.min(3, Math.max(0, Math.round(x)));
            const names = ['Oscillator', 'Stretcher', 'Amplifier', 'Compressor'];
            return `${names[k]}: 10^${s.stageLog10W[k].toFixed(2)} W`;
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

        ctx.strokeStyle = 'rgba(205, 214, 244, 0.09)';
        const mids = [p.yMin, 0.5 * (p.yMin + p.yMax), p.yMax];
        for (const gy of mids) {
          const py = yToPx(gy);
          ctx.beginPath();
          ctx.moveTo(pL, py);
          ctx.lineTo(pL + pW, py);
          ctx.stroke();
        }
        p.drawCustom(pL, pT, pW, pH, xToPx, yToPx);
        ctx.restore();

        ctx.fillStyle = '#cdd6f4';
        ctx.font = '600 10.5px system-ui, sans-serif';
        ctx.fillText(p.title, left + 8, top + 13);
        ctx.fillStyle = '#7d879c';
        ctx.font = '9px system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(p.note, left + panelW - 8, top + 13);
        for (const gy of mids) {
          ctx.fillText(fmt(gy), pL - 4, yToPx(gy) + 3);
        }
        ctx.textAlign = 'center';
        if (p.xLabels) {
          for (let k = 0; k < p.xLabels.length; k++) {
            ctx.fillText(p.xLabels[k], xToPx(k), top + availH - 4);
          }
        } else {
          for (const frac of [0, 0.5, 1]) {
            const xv = p.xMin + frac * (p.xMax - p.xMin);
            const lbl = frac === 1 ? `${fmt(xv)} ${p.xUnit}` : fmt(xv);
            ctx.fillText(lbl, xToPx(xv), top + availH - 4);
          }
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
      if (dirty || !sim) {
        sim = simulateCPAChain(state);
        dirty = false;
      }

      resize(gl);
      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.clientWidth || canvas.width / dpr;
      const cssH = canvas.clientHeight || canvas.height / dpr;

      const stretchVis = Math.min(1.4, Math.max(0.55, Math.log10(Math.max(10, sim.stretchRatio)) / 4.0));
      const ampNorm = Math.min(1.0, sim.amp.saturationRatio / 2.2);

      bg.draw(progGL => {
        gl.uniform1f(gl.getUniformLocation(progGL, 'uTime'), animTime);
        gl.uniform1f(gl.getUniformLocation(progGL, 'uStretchVis'), stretchVis);
        gl.uniform1f(gl.getUniformLocation(progGL, 'uAmpNorm'), ampNorm);
        gl.uniform1f(gl.getUniformLocation(progGL, 'uBwarn'), sim.amp.bIntegralStretchedRad / 1.2);
        gl.uniform1f(gl.getUniformLocation(progGL, 'uCompSharp'), sim.strehlRatio);
      });

      // Optical beam rail & stretcher/compressor zig-zag beam path
      const toScreenY = sy => 0.45 + 0.55 * sy;
      const beamPath = new Float32Array([
        0.04, toScreenY(0.50),
        0.25, toScreenY(0.50),
        0.28, toScreenY(0.64),
        0.40, toScreenY(0.36),
        0.43, toScreenY(0.50),
        0.75, toScreenY(0.50),
        0.78, toScreenY(0.64),
        0.90, toScreenY(0.36),
        0.93, toScreenY(0.50),
        0.98, toScreenY(0.50),
      ]);
      lines.draw(beamPath, [1.0, 0.55, 0.35, 0.42]);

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
