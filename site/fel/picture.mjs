// SPDX-License-Identifier: Apache-2.0
// Fixed false-color scale. Never renormalize an underexposed image.
const stops = [
  [6, 10, 26], [23, 18, 52], [77, 37, 113], [160, 54, 118],
  [227, 87, 87], [255, 154, 55], [255, 214, 92], [255, 248, 176]
];
const ramp = Array.from({length: 1024}, (_, i) => {
  const t = i / 1023 * (stops.length - 1);
  const left = Math.min(Math.floor(t), stops.length - 2);
  return stops[left].map((v, k) => Math.round(v + (t - left) * (stops[left+1][k] - v)));
});

export function lightPixels(intensity, line) {
  const data = new Uint8ClampedArray(intensity.length * 4);
  for (let i = 0; i < intensity.length; i++) {
    const color = ramp[Math.min(1023, Math.round(intensity[i] / line * 760))];
    const p = 4 * i;
    data[p] = color[0]; data[p+1] = color[1]; data[p+2] = color[2]; data[p+3] = 255;
  }
  return data;
}

export function gridPixels(grid, view) {
  const off = [7, 20, 30], on = [111, 223, 213];
  const colors = {
    target: [off, on],
    mask: [[15, 38, 48], [138, 212, 204]],
    cells: [off, [255, 206, 114], off, [255, 206, 114]],
    errors: [off, [255, 198, 101], [255, 101, 120], [88, 122, 139]]
  }[view];
  const data = new Uint8ClampedArray(grid.length * 4);
  for (let i = 0; i < grid.length; i++) {
    data.set(colors[grid[i]], i * 4);
    data[i * 4 + 3] = 255;
  }
  return data;
}
