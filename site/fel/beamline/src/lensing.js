import { getGL, resize, lineDrawer, quadDrawer, slider, legend } from './glutil.js';

// Plasma channel as an x-ray lens. Electron density is low on axis and high
// off axis, so the refractive index n = sqrt(1 - ne/nc) peaks on axis and
// rays curve inward. Background shows the density field (fragment shader);
// ray paths integrate d/ds(n dr/ds) = grad(n) on the CPU.

export default {
  id: 'lensing',
  title: '3. Plasma lensing',
  tag: 'ray tracing through a plasma channel',
  subtitle: 'Parabolic plasma channel focusing an x-ray bundle — rays bend toward lower electron density (n < 1 in plasma). Purple = electron density.',

  create(canvas, controlsEl) {
    const gl = getGL(canvas);
    const lines = lineDrawer(gl);
    const bg = quadDrawer(gl, `#version 300 es
      precision highp float;
      in vec2 uv; out vec4 frag;
      uniform float uPeak, uWidth, uAspect;
      void main() {
        float r = abs(uv.y - 0.5);
        float s = clamp(r / uWidth, 0.0, 1.0);
        float ne = uPeak * s * s;
        frag = vec4(mix(vec3(0.04, 0.05, 0.09), vec3(0.55, 0.15, 0.65), ne), 1.0);
      }`);

    const params = { peak: 0.5, width: 0.18 };
    let raf = 0;

    function refractiveIndex(y) {
      const s = Math.min(Math.abs(y - 0.5) / params.width, 1.0);
      return Math.sqrt(Math.max(1e-4, 1 - params.peak * s * s));
    }

    function traceRays(aspect) {
      const NRAYS = 21, DS = 0.004, EPS = 1e-3;
      const strips = [];
      for (let i = 0; i < NRAYS; i++) {
        const y0 = 0.5 + (i / (NRAYS - 1) - 0.5) * 2.2 * params.width;
        let x = 0, y = y0, dx = 1, dy = 0;
        const pts = [0, y];
        for (let step = 0; step < 2500 && x < aspect; step++) {
          const n = refractiveIndex(y);
          const gy = (refractiveIndex(y + EPS) - refractiveIndex(y - EPS)) / (2 * EPS);
          dy += (gy / n) * DS;
          const norm = Math.hypot(dx, dy);
          dx /= norm; dy /= norm;
          x += dx * DS; y += dy * DS;
          if (step % 4 === 0) pts.push(x / aspect, y);
        }
        strips.push(new Float32Array(pts));
      }
      return strips;
    }

    function frame() {
      const aspect = resize(gl);
      bg.draw(prog => {
        gl.uniform1f(gl.getUniformLocation(prog, 'uPeak'), params.peak);
        gl.uniform1f(gl.getUniformLocation(prog, 'uWidth'), params.width);
        gl.uniform1f(gl.getUniformLocation(prog, 'uAspect'), aspect);
      });
      for (const strip of traceRays(aspect)) lines.draw(strip, [0.45, 0.95, 1.0, 0.9]);
      raf = requestAnimationFrame(frame);
    }

    slider(controlsEl, 'peak density (nₑ/n_c)', 0.05, 0.9, 0.01, params.peak, v => { params.peak = v; });
    slider(controlsEl, 'channel width', 0.05, 0.5, 0.01, params.width, v => { params.width = v; });
    legend(controlsEl, [['x-ray paths', '#73f2ff'], ['electron density', '#8c26a6']]);

    raf = requestAnimationFrame(frame);
    return { dispose: () => cancelAnimationFrame(raf) };
  },
};
