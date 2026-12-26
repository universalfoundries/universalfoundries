// Universal Foundries modifications to Amir Hirsch's beamline (see NOTICE).
// No DOM or WebGL here. See physics/README.md for sources and assumptions.

export const ME_GEV = 0.00051099895069;
const HC_KEV_NM = 1.239841984332;
const PERIOD_CM = 1;
export const DEFAULT_BEAM = Object.freeze({ density: 1.2, a0: 2.6, inj: 1, K: 1.2 });

// One scene unit inside a plasma stage represents one cm.
export const STAGE1 = { z0: -4.85, z1: -2.35 };
export const STAGE2 = { z0: -1.78, z1: 0.58 };

export function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

// On-axis fundamental. Total electron energy, planar peak K (not rms K).
export function planarResonance(energyGeV, periodCm, K) {
  if (![energyGeV, periodCm, K].every(Number.isFinite)
      || energyGeV <= ME_GEV || periodCm <= 0 || K < 0) {
    throw new RangeError('Expected relativistic energy in GeV, positive period in cm and nonnegative K');
  }
  const gamma = energyGeV / ME_GEV;
  const wavelengthNm = periodCm * 1e7 * (1 + K * K / 2) / (2 * gamma * gamma);
  return { gamma, wavelengthNm, photonKeV: HC_KEV_NM / wavelengthNm };
}

// J0(x) - J1(x). Combine both Taylor series, x = K²/(4+2K²) < 1/2.
function planarCoupling(K) {
  const halfX = K * K / (8 + 4 * K * K);
  let term = 1, sum = 1 - halfX;
  for (let j = 1; j <= 8; j++) {
    term *= -((halfX / j) ** 2);
    sum += term * (1 - halfX / (j + 1));
  }
  return sum;
}

// Ming Xie, PAC95, Eqs. (1)–(7). Round matched beam, steady single-pass
// SASE. spread is rms ΔE/E as a fraction. Lg is for power, not field.
export function singlePassFEL({ energyGeV, periodCm, K, peakKA, emitUm, betaM, spread }) {
  const { gamma, wavelengthNm } = planarResonance(energyGeV, periodCm, K);
  if (![K, peakKA, emitUm, betaM].every(x => Number.isFinite(x) && x > 0)
      || !Number.isFinite(spread) || spread < 0 || spread >= 1) {
    throw new RangeError('Expected positive K, current, emittance, beta and fractional spread in [0, 1)');
  }
  const period = periodCm / 100;
  const lambda = wavelengthNm * 1e-9;
  const epsilon = emitUm * 1e-6 / gamma;
  const sigma = Math.sqrt(betaM * epsilon);
  const aw = K / Math.SQRT2 * planarCoupling(K);
  const rho = Math.cbrt(peakKA / 17.045 * (period * aw / (2 * Math.PI * sigma)) ** 2) / (2 * gamma);
  const gain1dM = period / (4 * Math.PI * Math.sqrt(3) * rho);
  const spreadRatio = spread / rho;
  // Our conservative display guard. The fit is not evidence for lasing
  // once the slice spread spans the FEL bandwidth.
  if (spreadRatio >= 1) return { rho, spreadRatio, gain1dM };

  const d = gain1dM * lambda / (4 * Math.PI * sigma ** 2);
  const e = gain1dM / betaM * (4 * Math.PI * epsilon / lambda);
  const y = 4 * Math.PI * gain1dM / period * spread;
  const penalty = 1 + 0.45 * d ** 0.57 + 0.55 * e ** 1.6 + 3 * y ** 2
    + 0.35 * e ** 2.9 * y ** 2.4 + 51 * d ** 0.95 * y ** 3
    + 5.4 * d ** 0.7 * e ** 1.9 + 1140 * d ** 2.2 * e ** 2.9 * y ** 3.2;
  const gainM = gain1dM * penalty;
  const satGW = 1.6 * rho * energyGeV * peakKA * 1000 / penalty ** 2;
  // Coupled noise power α Pn. GeV per electron × elementary charge gives GJ.
  const seedGW = rho ** 2 * 299792458 * energyGeV * 1.602176634e-19 / lambda / 9;
  const saturationM = gainM * Math.log(satGW / seedGW);
  return { rho, spreadRatio, gain1dM, gainM, satGW, seedGW, saturationM };
}

export function stageGain(lengthCm, { Ld, Eacc }) {
  // Integrate the tour's cosine field over at most one accelerating and
  // one decelerating half-cycle. GV/m × m gives GeV per electron.
  if (lengthCm <= 0 || lengthCm >= 2 * Ld) return 0;
  const scale = 2 * Ld / Math.PI;
  return Eacc * 0.01 * scale * Math.sin(lengthCm / scale);
}

// Estimates inherited from the tour. Density is in 10^18 cm^-3, fields in
// GV/m, Ld in cm, Q in pC, sigT in fs, emit in µm, spread in percent.
function wakefieldBeam(n, a0, inj) {
  const E0 = 96 * Math.sqrt(n);
  const Eacc = 0.55 * Math.sqrt(a0) * E0;
  const Ld = 2.6 * (1.2 / n) ** 1.5 * Math.sqrt(a0 / 2.6);
  const kp = 8.2 * Math.sqrt(n); // exaggerated plasma wavelength for drawing
  const Q = Math.max(1, 40 * inj * Math.max(0.05, a0 - 1.3) ** 1.5);
  const sigT = 3.4 / Math.sqrt(inj) * (1.2 / n) ** 0.25;
  const pedestal = clamp(0.05 + 0.10 * (a0 - 2.4) + 0.22 * (1 - inj), 0.01, 0.55);
  const pedestalF = pedestal * 0.12;
  const spread = ped => clamp(0.2 + 0.006 * Q + 2.0 * ped, 0.15, 5);
  const emit = 0.25 + 0.28 * a0 / inj;
  const mismatch = clamp(0.08 + 0.3 * (2 - inj) * 0.5 + 0.06 * (a0 - 2), 0.05, 0.6);
  const Wf = 0.02
    + stageGain(STAGE1.z1 - STAGE1.z0, { Ld, Eacc })
    + stageGain(STAGE2.z1 - STAGE2.z0, { Ld, Eacc });

  // CPA illustration. A 1 nJ seed stretched to 0.5 ns and compressed to 30 fs.
  const PcompTW = 15 * a0 * a0;
  const pulseJ = PcompTW * 0.03;
  const chainLogW = [3.3e4, 2, pulseJ / 0.5e-9, PcompTW * 1e12].map(Math.log10);
  return {
    E0, Eacc, Ld, kp, Q, sigT, pedestal, pedestalF, emit, mismatch, Wf,
    sigDelta: spread(pedestal), sigDeltaF: spread(pedestalF), betaM: 5,
    PcompTW, pulseJ, chainLogW,
  };
}

const ALTERNATIVES = {
  erl: { Wf: 3, Q: 60, sigT: 15, emit: 0.6, sigDelta: 0.05, pedestal: 0.012, Eacc: 0.025 },
  ring: { Wf: 0.4, Q: 40, sigT: 30, emit: 0.8, sigDelta: 0.1, pedestal: 0.02, Eacc: 0.02 },
};

export function derive(settings = {}, machine = 'wf') {
  const { density: n, a0, inj, K } = { ...DEFAULT_BEAM, ...settings };
  if (!['wf', 'erl', 'ring'].includes(machine)) throw new RangeError('Unknown accelerator');
  if (![n, a0, inj, K].every(x => Number.isFinite(x) && x > 0)) {
    throw new RangeError('Expected positive beamline settings');
  }
  const alt = ALTERNATIVES[machine];
  const beam = alt ? {
    ...alt, kp: 6, betaM: 3.5, pedestalF: alt.pedestal * 0.6, sigDeltaF: alt.sigDelta,
  } : wakefieldBeam(n, a0, inj);
  const Ipk = beam.Q / (Math.sqrt(2 * Math.PI) * beam.sigT); // pC/fs = kA
  const { gamma, wavelengthNm, photonKeV } = planarResonance(beam.Wf, PERIOD_CM, K);
  // A pre-bunched storage ring does not follow single-pass SASE scaling.
  const fel = machine === 'ring' ? null : singlePassFEL({
    energyGeV: beam.Wf, periodCm: PERIOD_CM, K, peakKA: Ipk,
    emitUm: beam.emit, betaM: beam.betaM, spread: beam.sigDeltaF / 100,
  });
  return {
    ...beam, n, a0, inj, K, Ipk, gamma, wavelengthNm, Eph: photonKeV, fel, periodCm: PERIOD_CM,
    erl: machine === 'erl', ring: machine === 'ring',
  };
}
