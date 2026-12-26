// SPDX-License-Identifier: Apache-2.0
// Inside the printer: the mask, the light below it and what prints. All of it is data from build_data.py.
// One model unit is 100 nm.
import * as THREE from "three";
import { swarm } from "./kit.js";

export const W = 12.8, GAP = 20;
const ramp = `vec3 ramp(float v){ vec3 a=vec3(.012,.022,.06), b=vec3(0.,.2,1.), c=vec3(1.); v=clamp(v,0.,1.); return v<.5 ? mix(a,b,v*2.) : mix(b,c,(v-.5)*2.); }`;

async function pixels(url) {
  const i = new Image(); i.src = url; await i.decode();
  const c = document.createElement("canvas"); c.width = i.width; c.height = i.height;
  const q = c.getContext("2d", { willReadFrequently: true }); q.drawImage(i, 0, 0);
  const d = q.getImageData(0, 0, i.width, i.height).data, out = new Uint8Array(i.width * i.height);
  for (let k = 0; k < out.length; k++) out[k] = d[4 * k];
  return { w: i.width, h: i.height, out };
}

export function nano(data) {
  const g = new THREE.Group(), top = new THREE.Group(), column = new THREE.Group(), dose = new THREE.Group();
  g.add(top, column, dose);

  // mask: 10 nm blocks of ruthenium under a thin sheet
  const n = data.open[0].length, cell = W / n, most = Math.max(...data.open.map((m) => m.join("").split("0").length - 1));
  const metal = swarm(new THREE.BoxGeometry(cell * 0.97, data.height_nm / 100, cell * 0.97), new THREE.MeshStandardMaterial({ color: 0xc9d2e4, roughness: 0.38, metalness: 0.35 }), most);
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(W, 0.12, W), new THREE.MeshBasicMaterial({ color: 0x6f8fff, transparent: true, opacity: 0.1, depthWrite: false }));
  sheet.position.y = GAP + data.height_nm / 100 + 0.06;
  top.add(metal, sheet);
  const o = new THREE.Object3D();
  function lay(m) {
    let k = 0;
    data.open[m].forEach((row, z) => { for (let x = 0; x < n; x++) if (row[x] === "0") { o.position.set((x + 0.5) * cell - W / 2, GAP + data.height_nm / 200, (z + 0.5) * cell - W / 2); o.updateMatrix(); metal.setMatrixAt(k++, o.matrix); } });
    metal.count = k; metal.instanceMatrix.needsUpdate = true;
  }

  // light: a sheet that falls, with two walls showing the way it came
  const uni = { map: { value: null }, front: { value: GAP } }, volume = {};
  const light = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: uni, side: THREE.DoubleSide,
    vertexShader: `out vec3 p; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float; precision highp sampler3D; uniform sampler3D map; uniform float front; in vec3 p; out vec4 c; ${ramp}
      void main(){ if(p.y<front-.02) discard; float d=(${GAP}.-p.y)/${GAP}.; float v=texture(map,vec3(p.xz/${W}+.5,(clamp(d,0.,1.)*${data.depths - 1}.+.5)/${data.depths}.)).r; c=vec4(pow(ramp(v*1.05),vec3(1./1.6)),1.); }`,
  });
  const side = new THREE.PlaneGeometry(W, GAP), a = new THREE.Mesh(side, light), b = new THREE.Mesh(side, light), falling = new THREE.Mesh(new THREE.PlaneGeometry(W, W), light);
  a.position.set(0, GAP / 2, -W / 2); b.position.set(-W / 2, GAP / 2, 0); b.rotation.y = Math.PI / 2; falling.rotation.x = -Math.PI / 2;
  const base = new THREE.Mesh(new THREE.BoxGeometry(W * 1.15, 0.5, W * 1.15), new THREE.MeshStandardMaterial({ color: 0x39425a, roughness: 0.5 })); base.position.y = -0.4;
  column.add(a, b, falling, base); column.visible = false;
  let wanted = 0;
  async function volumeOf(m) {
    if (!volume[m]) volume[m] = pixels(`data/gap${m + 1}.png`).then(({ w, out }) => {
      const s = w / data.across, v = new Uint8Array(s * s * data.depths);
      for (let d = 0; d < data.depths; d++) for (let y = 0; y < s; y++) { const from = (Math.floor(d / data.across) * s + y) * w + (d % data.across) * s; v.set(out.subarray(from, from + s), (d * s + y) * s); }
      const t = new THREE.Data3DTexture(v, s, s, data.depths);
      t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
      return t;
    });
    return volume[m];
  }

  // exposures added up, and what prints
  const parts = new THREE.Vector4(1, 0, 0, 0), strip = new THREE.TextureLoader().load("data/dose.png");
  strip.minFilter = strip.magFilter = THREE.LinearFilter; strip.generateMipmaps = false;
  const sum = new THREE.Mesh(new THREE.PlaneGeometry(W, W), new THREE.ShaderMaterial({
    uniforms: { map: { value: strip }, parts: { value: parts } },
    vertexShader: `varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D map; uniform vec4 parts; varying vec2 q; ${ramp}
      float s(float i){ return texture2D(map,vec2((clamp(q.x,.002,.998)+i)/4.,q.y)).r*255./150.; }
      void main(){ float v=parts.x*s(0.)+parts.y*s(1.)+parts.z*s(2.)+parts.w*s(3.); gl_FragColor=vec4(pow(ramp(v*.8/dot(parts,vec4(1.))*4.*mix(.55,1.,(dot(parts,vec4(1.))-1.)/3.)),vec3(1./1.6)),1.); }`,
  }));
  sum.rotation.x = -Math.PI / 2; sum.position.set(-6.9, 0, 0);
  const c = data.want.length, want = data.want.join(""), wires = swarm(new THREE.BoxGeometry(W / c, 1, W / c), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), c * c);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(W, 0.2, W), new THREE.MeshStandardMaterial({ color: 0x2a3350, roughness: 0.7 })); plate.position.set(7.1, -0.1, 0);
  dose.add(sum, wires, plate); dose.visible = false;

  function expose(count) {
    const total = new Float32Array(c * c);
    for (let m = 0; m < count; m++) data.cells[m].forEach((v, i) => { total[i] += v; });
    let best = 1e9, cut = 0; // the best dose for this many masks
    for (let x = 0; x < 2000; x++) { let bad = 0; for (let i = 0; i < total.length; i++) if ((want[i] === "1") !== (total[i] >= x)) bad++; if (bad < best) { best = bad; cut = x; } }
    const last = 2000; let end = cut; // sit in the middle of the range that works equally well
    for (let x = cut; x < last; x++) { let bad = 0; for (let i = 0; i < total.length; i++) if ((want[i] === "1") !== (total[i] >= x)) bad++; if (bad > best) break; end = x; }
    cut = (cut + end) / 2;
    const ok = new THREE.Color(0xdfe6f5), bad = new THREE.Color(0xff3b14);
    for (let i = 0; i < total.length; i++) {
      const on = total[i] >= cut, wrong = on !== (want[i] === "1"), h = on ? 0.32 : wrong ? 0.06 : 0.0001;
      o.position.set((i % c + 0.5) * W / c - W / 2 + 7.1, h / 2, (Math.floor(i / c) + 0.5) * W / c - W / 2); if (h < 0.01) o.position.y = -0.1; // hide empty cells inside the plate
      o.scale.set(1, h, 1); o.updateMatrix();
      wires.setMatrixAt(i, o.matrix); wires.setColorAt(i, wrong ? bad : ok);
    }
    o.scale.setScalar(1); wires.instanceMatrix.needsUpdate = wires.instanceColor.needsUpdate = true;
    parts.set(+(count > 0), +(count > 1), +(count > 2), +(count > 3));
    return best;
  }
  lay(0);
  return {
    group: g, expose, falling,
    async choose(m) { wanted = m; const t = await volumeOf(m); if (wanted !== m) return false; lay(m); uni.map.value = t; return true; },
    fall(nm) { falling.position.y = GAP * (1 - nm / data.gap_nm); uni.front.value = falling.position.y; },
    show(part) { top.visible = part !== "dose"; column.visible = part === "gap" && !!uni.map.value; dose.visible = part === "dose"; },
    tick() {},
  };
}
