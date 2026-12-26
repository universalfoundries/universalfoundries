// SPDX-License-Identifier: Apache-2.0
// Scalar angular-spectrum propagation, with the same sign, grid and slice
// convention as lensless/thick.py. Lengths are in nm. Fields are interleaved
// (real, imaginary) pairs in row-major order. No browser APIs needed here.
function transform2D(n) {
  const stride = 2 * n;
  const reverse = new Uint32Array(n);
  const cos = new Float64Array(n / 2), sin = new Float64Array(n / 2);
  for (let i = 0; i < n; i++) reverse[i] = (reverse[i >> 1] >> 1) | ((i & 1) * n / 2);
  for (let i = 0; i < n / 2; i++) {
    cos[i] = Math.cos(2 * Math.PI * i / n);
    sin[i] = Math.sin(2 * Math.PI * i / n);
  }

  function rows(a, sign) {
    for (let start = 0; start < a.length; start += stride) {
      for (let j = 0; j < n; j++) {
        if (j >= reverse[j]) continue;
        const l = start + j * 2, r = start + reverse[j] * 2;
        const x = a[l], y = a[l+1];
        a[l] = a[r]; a[l+1] = a[r+1]; a[r] = x; a[r+1] = y;
      }
      // Iterative radix-2 butterfly. 'width' is in complex samples.
      for (let width = 2; width <= n; width *= 2) {
        const step = n / width;
        for (let pos = start; pos < start + stride; pos += 2 * width) {
          for (let l = pos, k = 0; l < pos + width; l += 2, k += step) {
            const r = l + width;
            const x = a[r] * cos[k] - sign * a[r+1] * sin[k];
            const y = a[r+1] * cos[k] + sign * a[r] * sin[k];
            a[r] = a[l] - x; a[r+1] = a[l+1] - y;
            a[l] += x; a[l+1] += y;
          }
        }
      }
    }
  }

  function transpose(a) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < i; j++) {
        const l = i * stride + 2 * j, r = j * stride + 2 * i;
        const x = a[l], y = a[l+1];
        a[l] = a[r]; a[l+1] = a[r+1]; a[r] = x; a[r+1] = y;
      }
    }
  }

  return (a, inverse = false) => {
    const sign = inverse ? 1 : -1;
    rows(a, sign);
    transpose(a);
    rows(a, sign);
    transpose(a);
    if (inverse) for (let i = 0; i < a.length; i++) a[i] /= n * n;
  };
}

export function buildOptics(model) {
  const {size: n, wave, step, height, slices, coefficient, masks} = model;
  const transform = transform2D(n);
  const field = new Float64Array(2 * n * n);
  const orders = [];
  const frequency = i => (i < n / 2 ? i : i - n) / (n * step);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const fx = frequency(x);
      const inside = 1 / (wave * wave) - fx ** 2 - frequency(y) ** 2;
      // Only propagating orders survive the vacuum step in this model.
      if (inside > 0) orders.push({
        at: 2 * (n * y + x),
        kz: 2 * Math.PI * (Math.sqrt(inside) - 1 / wave),
        kx: 2 * Math.PI * fx
      });
    }
  }
  const slice = orders.map(({kz}) => [Math.cos(kz * height / slices), Math.sin(kz * height / slices)]);

  function exitSpectrum(mask) {
    const pixel = n / mask.length;
    const blocked = [];
    field.fill(0);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const i = (y * n + x) * 2;
        field[i] = 1;
        if (mask[Math.floor(y / pixel)][Math.floor(x / pixel)] === "0") blocked.push(i);
      }
    }
    const [re, im] = coefficient;
    const spectrum = new Float64Array(2 * orders.length);
    for (let z = 0; z < slices; z++) {
      for (const i of blocked) {
        const x = field[i], y = field[i+1];
        field[i] = x * re - y * im;
        field[i+1] = x * im + y * re;
      }
      transform(field);
      for (let j = 0; j < orders.length; j++) {
        const i = orders[j].at, c = slice[j][0], s = slice[j][1];
        spectrum[2*j] = field[i] * c - field[i+1] * s;
        spectrum[2*j+1] = field[i] * s + field[i+1] * c;
      }
      if (z === slices - 1) break;
      field.fill(0);
      for (let j = 0; j < orders.length; j++) {
        const i = orders[j].at;
        field[i] = spectrum[2*j]; field[i+1] = spectrum[2*j+1];
      }
      transform(field, true);
    }
    return spectrum;
  }

  // Cache the mask calculation. Gap and lateral displacement then cost just
  // one inverse transform per mask. Dose/sequence changes need no FFT.
  const spectra = masks.map(exitSpectrum);
  return function propagate(offset, drift) {
    return spectra.map((spectrum, pass) => {
      const dx = drift * pass / (masks.length - 1);
      field.fill(0);
      for (let j = 0; j < orders.length; j++) {
        const {at, kz, kx} = orders[j];
        const angle = kz * (model.gap + offset) - kx * dx;
        const c = Math.cos(angle), s = Math.sin(angle);
        field[at] = spectrum[2*j] * c - spectrum[2*j+1] * s;
        field[at+1] = spectrum[2*j] * s + spectrum[2*j+1] * c;
      }
      transform(field, true);
      const image = new Float32Array(n * n);
      for (let i = 0; i < image.length; i++) image[i] = field[2*i] ** 2 + field[2*i+1] ** 2;
      return image;
    });
  };
}

// Four separate flashes add intensity, never complex amplitude. Use the
// nominal four-pass threshold for every control setting, even a single pass.
export function measure(model, images, exposures, dose) {
  const {target, size, threshold} = model;
  const intensity = new Float32Array(size * size);
  for (let i = 0; i < exposures; i++) {
    const image = images[i];
    for (let p = 0; p < image.length; p++) intensity[p] += image[p];
  }
  const scale = dose / 100;
  for (let p = 0; p < intensity.length; p++) intensity[p] *= scale;
  const side = target.length, pitch = size / side, start = pitch / 4;
  const cells = new Uint8Array(side * side);
  let missing = 0, extra = 0, weakest = Infinity, brightest = 0;
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      let sum = 0;
      for (let j = start; j < pitch - start; j++) {
        const row = (y * pitch + j) * size + x * pitch;
        for (let i = start; i < pitch - start; i++) sum += intensity[row + i];
      }
      const center = sum / (pitch / 2) ** 2;
      const wanted = target[y][x] === "1", lit = center >= threshold;
      if (wanted) weakest = Math.min(weakest, center);
      else brightest = Math.max(brightest, center);
      if (wanted && !lit) missing++;
      if (!wanted && lit) extra++;
      // bit 1 is the target, bit 0 is the thresholded result
      cells[y * side + x] = 2 * Number(wanted) + Number(lit);
    }
  }
  return {intensity, cells, missing, extra, weakest, brightest};
}

// The tour owns the optimized mask bits. Keep the lab and tour on the same design.
export function assembleModel(calibration, design) {
  const {size, step, gap, height, wave} = calibration;
  if (size * step !== design.window_nm || gap !== design.gap_nm ||
      height !== design.height_nm || wave !== design.wave_nm ||
      design.open.length !== 4 || design.want.length !== 64 ||
      design.open.some(mask => mask.length !== 128)) {
    throw new Error("The tour masks and exposure lab need matching calibration.");
  }
  return {...calibration, target: design.want, masks: design.open};
}
