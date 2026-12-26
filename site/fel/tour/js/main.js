// SPDX-License-Identifier: Apache-2.0
// Scroll position flies the camera. Each stop holds two views, and the camera drifts from one to the other.
import * as THREE from "three";
import { HERE, campus } from "./campus.js";
import { GAP, nano } from "./nano.js";
import { SIDE, cubes, printer } from "./printer.js";
import { GROUND, NIGHT, mat, solid } from "./kit.js";

const $ = (id) => document.getElementById(id), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const inHall = (x, y, z) => [HERE.x + x, y, HERE.z + z];
// from / to: [camera, target]. via: a point the camera passes on its way to the next stop. dive / rise: views on either side of a cut.
const STOPS = [
  { id: "start", place: "campus", from: [[236, 70, 112], [84, 0, 6]], to: [[206, 58, 116], [84, 0, 6]], via: [[130, 60, -60], [60, 0, -18]], tags: [["Accelerator", 0, 5, -18], ["Magnets", 0, 5, 18], ["Twelve printers", 156, 10, 18]] },
  { id: "electrons", place: "campus", from: [[52, 9, -42], [34, 1, -18]], to: [[-30, 8, -39], [-40, 1, -18]], via: [[-104, 22, 0], [-50, 2, 10]], tags: [["Superconducting cavities", -29, 4.4, -18]] },
  { id: "light", place: "campus", from: [[-32, 13, 30], [-17, 1.6, 18]], to: [[16, 12, 32], [26, 1.6, 18]], via: [[70, 26, 64], [110, 2, 18]], tags: [["Electrons weave", -10, 4.2, 18], ["Light builds up", 20, 4.2, 18]] },
  { id: "hall", place: "campus", from: [[82, 34, 76], [146, 0, 18]], to: [[104, 26, 68], [148, 2, 20]], via: [[112, 12, 58], [116, 4, 32]], tags: [["Laser light", 92, 3.6, 18], ["Opened up", 116, 9.6, 32]] },
  { id: "mirrors", place: "campus", from: [inHall(3, 5.6, 18), inHall(0, 4.7, 0)], to: [inHall(-1.6, 5, 14.6), inHall(0, 4.7, 0)], dive: [inHall(0.4, 2, 5), inHall(0, 1, 0)], tags: [["Mask", ...inHall(-0.8, 8.75, 0)], ["Wafer", ...inHall(-0.42, 1.2, 0.8)]] },
  { id: "catch", place: "cubes", rise: [[-1, 1.4, 5], [0.4, 0.5, 0]], from: [[-3, 2.6, 9], [1.6, 1.2, 0]], to: [[-46, 40, 104], [24, 17, -14]], dive: [[-50, 44, 104], [24, 15, -14]], tags: [["Best measured: 0.25 W", 0, 1.3, 0], ["Laser model · 18,600 W", SIDE / 2 + 5, SIDE + 1, -SIDE / 2]] },
  { id: "printer", place: "printer", rise: [[24, 20, 34], [0, 6, 0]], from: [[17, 13, 25], [0, 6.2, 0]], to: [[8, 9, 16], [0, 4.6, 0]], dive: [[0.6, 5.6, 2.2], [0, 4.2, 0]], tags: [["Laser", 12.2, 14, 0], ["Mask", 3.4, 4.7, 1.5], ["Wafer", -4.6, 3, 2]] },
  { id: "mask", place: "nano", dark: 1, part: "mask", rise: [[0, 32, 4], [0, 20, 0]], from: [[5, 26, 9], [0.5, 20, 0]], to: [[-1.2, 22.4, 4.4], [-0.6, 20.1, -0.6]], via: [[14, 24, 20], [0, 16, 0]], tags: [] },
  { id: "gap", place: "nano", dark: 1, part: "gap", from: [[25, 19, 28], [0, 10.4, 0]], to: [[21, 17, 25], [0, 10, 0]], dive: [[8, 9, 12], [0, 0, 0]], tags: [["Mask", 0, GAP + 1, 0], ["Wafer", 6.4, 0.3, 6.4]] },
  { id: "exposures", place: "nano", dark: 1, part: "dose", rise: [[0, 34, 10], [0, 0, 0]], from: [[0.6, 40, 26], [0.6, 0, 0.4]], to: [[0.6, 35, 29], [0.6, 0, 0.4]], dive: [[0, 40, 20], [0, 0, 0]], tags: [["Light added up", -6.9, 0.2, -6.4], ["What prints", 7.1, 0.3, -6.4]] },
  { id: "proof", place: "campus", rise: [[150, 30, 130], [60, 0, 10]], from: [[150, 80, 190], [58, 0, 6]], to: [[90, 120, 235], [58, 0, 4]], tags: [] },
];
const v3 = (a) => new THREE.Vector3(...a);
for (const s of STOPS) for (const k of ["rise", "from", "to", "via", "dive"]) if (s[k]) s[k] = s[k].map(v3);

let depthHeld = false, playing = false, seen = -1;
const sections = STOPS.map((s) => $(s.id));

/** Where the reader is, as stop number plus a fraction. */
function reading() {
  const y = scrollY;
  for (let i = 0; i < sections.length; i++) { const r = sections[i], h = r.offsetHeight, u = (y - r.offsetTop + innerHeight * 0.5) / h; if (u < 1 || i === sections.length - 1) return i + Math.min(0.999, Math.max(0, u)); }
  return 0;
}
/** Scroll height that puts a stop's card in the middle of its hold. */
const hold = (i, u = 0.42) => sections[i].offsetTop + sections[i].offsetHeight * u - innerHeight * 0.5;
const go = (i, smooth = !calm) => scrollTo({ top: Math.max(0, i === 0 ? 0 : hold(i)), behavior: smooth ? "smooth" : "instant" });

function controls() {
  const step = (d) => { stop(); go(Math.max(0, Math.min(STOPS.length - 1, Math.floor(reading()) + d))); };
  $("back").onclick = () => step(-1); $("next").onclick = () => step(1);
  $("play").onclick = () => (playing ? stop() : start()); $("play-first").onclick = start;
  for (const e of ["wheel", "touchstart"]) addEventListener(e, stop, { passive: true });
  addEventListener("keydown", (e) => {
    if (e.target.matches("input")) return;
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(e.key) || (e.key === " " && !e.target.matches("button"))) stop();
    if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1);
  });
}
let resume = 0, creep = 0;
function start() { if (reading() > STOPS.length - 0.6) scrollTo({ top: 0, behavior: "instant" }); playing = true; creep = scrollY; resume = performance.now(); mark(); }
function stop() { if (playing) { playing = false; mark(); } }
function mark() { $("play").textContent = playing ? "Pause" : "Play"; $("play").setAttribute("aria-pressed", playing); }

const ease = (k) => k * k * (3 - 2 * k), HOLD = [0.2, 0.74];
const P = new THREE.Vector3(), T = new THREE.Vector3();
/** Camera, target, place and how closed the veil is, at reading position f. */
function view(f) {
  let i = Math.min(STOPS.length - 1, Math.floor(f)), u = f - i;
  if (i === 0 && u < HOLD[0]) u = HOLD[0];
  if (u < HOLD[0]) { i -= 1; u += 1; }
  const s = STOPS[i], next = STOPS[i + 1];
  if (u <= HOLD[1] || !next) { const k = Math.min(1, (u - HOLD[0]) / (HOLD[1] - HOLD[0])); P.lerpVectors(s.from[0], s.to[0], ease(k)); T.lerpVectors(s.from[1], s.to[1], ease(k)); return { stop: s, veil: 0, held: k }; }
  const k = (u - HOLD[1]) / (1 - HOLD[1] + HOLD[0]);
  if (s.dive) { // cut
    const first = k < 0.5, q = first ? ease(k * 2) * 0.9 : 1 - ease((1 - k) * 2) * 0.9, a = first ? s.to : next.rise, b = first ? s.dive : next.from;
    P.lerpVectors(a[0], b[0], q); T.lerpVectors(a[1], b[1], q);
    return { stop: first ? s : next, veil: Math.max(0, 1 - Math.abs(k - 0.5) * 7), held: first ? 1 : 0, dark: next.dark };
  }
  const q = ease(k), m = s.via, w = 1 - q; // a smooth bend past the via point
  for (const [out, n] of [[P, 0], [T, 1]]) out.copy(s.to[n]).multiplyScalar(w * w).addScaledVector(m[n], 2 * w * q).addScaledVector(next.from[n], q * q);
  return { stop: k < 0.5 ? s : next, veil: 0, held: k < 0.5 ? 1 : 0 };
}

async function run() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  const load = async (name) => { const r = await fetch(`data/${name}.json`); if (!r.ok) throw new Error(name); return r.json(); };
  const [optics, data] = await Promise.all([load("optics"), load("nano")]);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  $("stage").prepend(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 0.1, 900), day = new THREE.Color(GROUND), night = new THREE.Color(NIGHT);
  scene.background = day.clone(); scene.fog = new THREE.Fog(day.clone(), 160, 520);
  const sun = new THREE.DirectionalLight(0xffffff, 2.3), sky = new THREE.HemisphereLight(0xffffff, 0xb9c0cc, 1.75);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.normalBias = 0.12; sun.shadow.bias = -0.0004;
  scene.add(sun, sun.target, sky);
  const ground = solid(new THREE.PlaneGeometry(2400, 2400), mat.ground, [0, -0.52, 0], false); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const places = { campus: await campus(optics), cubes: cubes(), printer: printer(), nano: nano(data) };
  for (const p of Object.values(places)) { scene.add(p.group); p.tick(0); }
  const tiny = places.nano, reach = { campus: [40, 130], cubes: [20, 60], printer: [0, 18], nano: [0, 24] };

  const holder = $("labels"), tags = STOPS.map((s) => s.tags.map(([text, ...p]) => { const e = document.createElement("span"); e.textContent = text; holder.append(e); return { e, p: v3(p) }; }));

  // the two hands-on stops
  const slider = $("depth"), say = (nm) => { slider.value = nm; $("depth-out").textContent = `${Math.round(nm / 10) * 10} nm`; tiny.fall(nm); };
  slider.oninput = () => { depthHeld = true; stop(); say(+slider.value); };
  const buttons = (box, labels, act) => labels.map((text, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.onclick = () => { stop(); act(i); }; $(box).append(b); return b; });
  const press = (all, i) => all.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  const which = buttons("which", ["1", "2", "3", "4"], (i) => { press(which, i); tiny.choose(i); });
  const words = ["one mask", "two masks", "three masks", "all four masks"];
  const count = buttons("count", ["1", "2", "3", "4"], (i) => { chosen = true; add(i); });
  let chosen = false, now = -1;
  function add(i) {
    if (now === i) return; now = i; press(count, i);
    const bad = tiny.expose(i + 1); $("wrong").textContent = bad;
    $("wrong-text").textContent = `of 4,096 spots print${bad === 1 ? "s" : ""} wrong with ${words[i]}.${bad ? ` ${bad === 1 ? "It is" : "They are"} marked in red.` : ""}`;
  }
  press(which, 0); add(0); say(0);

  function size() {
    const w = innerWidth, h = innerHeight, small = w <= 820;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2)); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = small ? 58 : 38;
    // leave room for the card: beside the subject on wide screens, below it on narrow ones
    if (small) camera.setViewOffset(w, h, 0, h * 0.27, w, h); else camera.setViewOffset(w, h, -Math.min(230, w * 0.16), 0, w, h);
    camera.updateProjectionMatrix();
    for (const s of sections) { const c = s.firstElementChild; c.style.setProperty("--top", `${Math.max(8, h - 60 - c.offsetHeight)}px`); } // cards rest above the buttons on phones
  }
  addEventListener("resize", size); size(); document.fonts?.ready.then(size);

  const spot = new THREE.Vector3(), clock = new THREE.Clock();
  let f = reading(), here = null, time = 0;
  function frame() {
    const dt = Math.min(0.05, clock.getDelta());
    if (playing) { // about eight seconds a stop, slower while holding
      const u = reading() % 1, pace = u > HOLD[0] && u < HOLD[1] ? 0.09 : 0.2;
      creep += dt * pace * sections[1].offsetHeight; scrollTo({ top: creep, behavior: "instant" });
      if (performance.now() - resume > 500 && reading() >= STOPS.length - 0.35) stop();
    }
    const goal = reading();
    f = calm ? Math.floor(goal) + 0.6 : Math.abs(goal - f) > 2.5 ? goal : f + (goal - f) * (1 - Math.exp(-dt * 6));
    if (!calm) time += dt;
    const at = view(f), s = at.stop, i = STOPS.indexOf(s);
    if (here !== s.place) {
      here = s.place; for (const k in places) places[k].group.visible = k === here;
      const [x, r] = reach[here]; sun.target.position.set(x, 0, 0); sun.position.set(x - r * 0.55, r * 1.5, r * 0.8);
      Object.assign(sun.shadow.camera, { left: -r * 1.35, right: r * 1.35, top: r, bottom: -r, near: 1, far: r * 4 }); sun.shadow.camera.updateProjectionMatrix();
      ground.visible = here !== "nano"; sky.intensity = here === "nano" ? 0.5 : 1.45; sun.intensity = here === "nano" ? 3 : 2;
      renderer.shadowMap.needsUpdate = true;
      const c = here === "nano" ? night : day; scene.background.copy(c); scene.fog.color.copy(c);
      holder.classList.toggle("dark", here === "nano");
    }
    if (here === "nano") {
      tiny.show(s.part);
      if (s.part === "gap" && !depthHeld) say(calm ? 2000 : Math.max(0, Math.min(1, (at.held - 0.08) / 0.8)) * 2000);
      if (s.part === "dose" && !chosen) add(calm ? 3 : Math.min(3, Math.floor(at.held * 4.6)));
    }
    if (i > 4 && !tiny.asked) { tiny.asked = true; tiny.choose(0); }
    places[here].tick(time);
    // narrow screens stand further back
    const back = innerWidth <= 820 ? Math.max(1, 1.02 / Math.max(0.5, camera.aspect) * 0.62) : Math.max(1, 1.5 / camera.aspect);
    camera.position.copy(P).sub(T).multiplyScalar(back).add(T); camera.lookAt(T);
    $("veil").style.opacity = at.veil; $("veil").style.background = at.dark ? "#05070d" : "#e9eaec";
    renderer.render(scene, camera);
    camera.updateMatrixWorld();
    tags.forEach((list, k) => list.forEach(({ e, p }) => {
      spot.copy(p).project(camera);
      const x = (spot.x + 1) / 2 * innerWidth, y = (1 - spot.y) / 2 * innerHeight, on = k === i && at.veil < 0.2 && spot.z < 1 && x > 40 && x < innerWidth - 40 && y > 40 && y < innerHeight;
      e.style.visibility = on ? "visible" : "hidden"; if (on) e.style.transform = `translate(${x}px,${y - 16}px) translate(-50%,-100%)`;
    }));
    const stopNow = Math.min(STOPS.length - 1, Math.floor(goal));
    if (stopNow !== seen) { seen = stopNow; $("where").textContent = `${seen + 1} of ${STOPS.length}`; $("back").disabled = !seen; $("next").disabled = seen === STOPS.length - 1; }
  }
  renderer.setAnimationLoop(frame);
  $("status").textContent = "";
  window.tour = { go, view, STOPS, tiny }; // for tests and screenshots
}

controls();
run().catch((e) => {
  console.error(e); document.body.classList.add("flat");
  $("status").textContent = "The 3D view could not start in this browser, so here is the text.";
});
