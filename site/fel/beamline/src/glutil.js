export function getGL(canvas) {
  const gl = canvas.getContext('webgl2');
  if (!gl) throw new Error('WebGL2 not available');
  return gl;
}

export function program(gl, vsSrc, fsSrc) {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const pr = gl.createProgram();
  gl.attachShader(pr, compile(gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  return pr;
}

export function resize(gl) {
  const c = gl.canvas;
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  gl.viewport(0, 0, w, h);
  return w / h;
}

// Draws 2D polylines in [0,1]x[0,1] normalized space.
export function lineDrawer(gl) {
  const vs = `#version 300 es
  layout(location = 0) in vec2 p;
  void main() { gl_Position = vec4(p * 2.0 - 1.0, 0, 1); }`;
  const fs = `#version 300 es
  precision highp float;
  uniform vec4 uColor; out vec4 frag;
  void main() { frag = uColor; }`;
  const prog = program(gl, vs, fs);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const colorLoc = gl.getUniformLocation(prog, 'uColor');
  return {
    draw(points, color) {
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, points, gl.DYNAMIC_DRAW);
      gl.uniform4fv(colorLoc, color);
      gl.drawArrays(gl.LINE_STRIP, 0, points.length / 2);
    },
  };
}

// Fullscreen quad with a caller-supplied fragment shader.
export function quadDrawer(gl, fsSrc) {
  const vs = `#version 300 es
  layout(location = 0) in vec2 p; out vec2 uv;
  void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0, 1); }`;
  const prog = program(gl, vs, fsSrc);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return {
    prog,
    draw(setUniforms) {
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      setUniforms?.(prog);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

export function slider(controlsEl, label, min, max, step, value, onInput) {
  const wrap = document.createElement('label');
  const out = document.createElement('output');
  out.textContent = Number(value).toFixed(2);
  const input = document.createElement('input');
  Object.assign(input, { type: 'range', min, max, step, value });
  input.addEventListener('input', () => {
    out.textContent = Number(input.value).toFixed(2);
    onInput(parseFloat(input.value));
  });
  wrap.append(label + ' ', input, out);
  controlsEl.appendChild(wrap);
  return input;
}

export function button(controlsEl, label, onClick) {
  const b = document.createElement('button');
  b.textContent = label;
  b.addEventListener('click', onClick);
  controlsEl.appendChild(b);
  return b;
}

export function legend(controlsEl, entries) {
  for (const [name, css] of entries) {
    const span = document.createElement('span');
    span.className = 'legend';
    span.innerHTML = `<i style="background:${css}"></i>${name}`;
    controlsEl.appendChild(span);
  }
}
