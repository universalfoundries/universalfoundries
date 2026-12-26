// SPDX-License-Identifier: Apache-2.0
import { buildOptics } from "./optics.mjs";

let propagate;
self.onmessage = ({data: {model, offset, drift}}) => {
  if (model) propagate = buildOptics(model);
  const images = propagate(offset, drift);
  self.postMessage({offset, drift, images}, images.map(image => image.buffer));
};
