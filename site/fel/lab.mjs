// SPDX-License-Identifier: Apache-2.0
import {assembleModel, buildOptics, measure} from "./optics.mjs";
import {gridPixels, lightPixels} from "./picture.mjs";

const el = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const viewport = el("viewport"), compare = el("compare"), play = el("play");
const passes = all("[data-pass]"), views = all("[data-view]");
const inputs = [el("gap"), el("drift"), el("dose")];
const number = n => n.toLocaleString("en-US");
let exposures = 4, view = "light", full = false, timer;
let model, latest, result, worker, propagate, busy = false;

function paint(canvas, data, width) {
  const height = data.length / (4 * width);
  if (width !== canvas.width || height !== canvas.height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext("2d");
  const pixels = ctx.createImageData(width, height);
  pixels.data.set(data);
  ctx.putImageData(pixels, 0, 0);
}

function positionDivider() {
  const split = Number(compare.value);
  // Detail shows the central 40 of the 64 columns. Clip in canvas coordinates.
  const shown = full ? split : 50 + (split - 50) / 1.6;
  viewport.style.setProperty("--split", split + "%");
  viewport.style.setProperty("--crop", (100 - shown) + "%");
  el("left-label").hidden = view === "errors" || split < 17;
  el("right-label").hidden = view === "errors" || split > 67;
  compare.setAttribute("aria-valuetext", split + "% target, " + (100 - split) + "% simulation");
}

function scaleBar() {
  const width = el("field").getBoundingClientRect().width;
  el("bar").style.width = (100 * width / (full ? 1280 : 800)) + "px";
}

const legends = {
  light: '<span>Low</span><i class="ramp"></i><span>High dose</span>',
  cells: '<span>Lit cells appear in gold</span>',
  errors: '<span class="miss">Missed wire</span> · <span class="over">Extra mark</span>'
};
function showView() {
  const errors = view === "errors";
  for (const button of views) button.setAttribute("aria-pressed", button.dataset.view === view);
  for (const id of ["divider", "compare", "target"]) el(id).hidden = errors;
  viewport.classList.toggle("full", full);
  el("image").classList.toggle("cells", view !== "light");
  el("zoom").hidden = errors;
  el("zoom").setAttribute("aria-pressed", full);
  el("zoom").querySelector("span").textContent = full ? "Detail" : "Full field";
  el("right-label").textContent = {light: "Simulated light", cells: "Cell test", errors: "Error map"}[view];
  el("legend").innerHTML = legends[view];
  el("hint").textContent = errors ? "Full field" : "Drag to compare";
  positionDivider();
  scaleBar();
  renderPicture();
}

function renderPicture() {
  if (!result) return;
  if (view === "light") {
    paint(el("image"), lightPixels(result.intensity, model.line), model.size);
  } else {
    paint(el("image"), gridPixels(result.cells, view), model.target.length);
  }
}

function showResult() {
  result = measure(model, latest.images, exposures, Number(el("dose").value));
  const {missing, extra} = result;
  el("stats").classList.toggle("bad", missing + extra > 0);
  el("wrong").textContent = number(missing + extra);
  el("missed").textContent = number(missing);
  el("extra").textContent = number(extra);
  el("loading").hidden = true;
  el("experiment").setAttribute("aria-busy", "false");
  play.disabled = false;
  renderPicture();
}

function received(data) {
  latest = data;
  busy = false;
  update();
}

function failed() {
  el("loading").textContent = "The optical data could not load. Reload the page to try again.";
  el("loading").hidden = false;
  el("experiment").setAttribute("aria-busy", "false");
  play.disabled = true;
  stop();
}

function useMainThread() {
  worker?.terminate();
  worker = undefined;
  busy = false;
  try {
    propagate = buildOptics(model);
    update();
  } catch { failed(); }
}

// Preserve the latest drag position while a worker is busy. Avoid accumulating
// requests or painting a stale field under the user's new slider values.
function update() {
  for (const button of passes) {
    const n = Number(button.dataset.pass);
    button.classList.toggle("active", n <= exposures);
    button.setAttribute("aria-pressed", n === exposures);
  }
  el("count").textContent = exposures + " of 4";
  for (const input of inputs) {
    const value = Number(input.value), min = Number(input.min), max = Number(input.max);
    const label = number(value) + (input.id === "dose" ? "%" : " nm");
    input.style.setProperty("--pct", 100 * (value - min) / (max - min) + "%");
    el(input.id + "-value").textContent = label;
    input.setAttribute("aria-valuetext", label);
  }
  if (!model || busy) return;
  const offset = Number(el("gap").value) - model.gap;
  const drift = Number(el("drift").value);
  if (latest && latest.offset === offset && latest.drift === drift) {
    showResult();
    return;
  }
  busy = true;
  el("experiment").setAttribute("aria-busy", "true");
  if (worker) worker.postMessage({offset, drift, model: latest ? undefined : model});
  else requestAnimationFrame(() => {
    try { received({offset, drift, images: propagate(offset, drift)}); }
    catch { failed(); }
  });
}

function stop() {
  clearInterval(timer);
  timer = undefined;
  play.querySelector("span").textContent = "Replay exposures";
  play.querySelector("path").setAttribute("d", "M6 4v16l14-8z");
}
play.addEventListener("click", () => {
  if (timer) return stop();
  exposures = 1;
  update();
  play.querySelector("span").textContent = "Stop replay";
  play.querySelector("path").setAttribute("d", "M5 5h14v14H5z");
  timer = setInterval(() => {
    exposures++;
    update();
    if (exposures === 4) stop();
  }, 1250);
});
for (const button of passes) button.addEventListener("click", () => {
  stop();
  exposures = Number(button.dataset.pass);
  update();
});
for (const button of views) button.addEventListener("click", () => {
  if (view === "errors" && button.dataset.view !== "errors") full = false;
  view = button.dataset.view;
  if (view === "errors") full = true;
  showView();
});
el("zoom").addEventListener("click", () => { full = !full; showView(); });
compare.addEventListener("input", positionDivider);
for (const input of inputs) input.addEventListener("input", update);

function example(which) {
  stop();
  exposures = 4;
  inputs.forEach(input => { input.value = input.defaultValue; });
  if (which === "gap") el("gap").value = "2050";
  if (which === "drift") el("drift").value = "12";
  if (which === "dose") el("dose").value = "40";
  full = Boolean(which);
  view = which ? "errors" : "light";
  compare.value = compare.defaultValue;
  showView();
  update();
}
el("reset").addEventListener("click", () => example());
for (const button of all("[data-example]")) button.addEventListener("click", () => example(button.dataset.example));
const menu = el("menu");
menu.addEventListener("click", () => menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true"));
el("links").addEventListener("click", () => menu.setAttribute("aria-expanded", "false"));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") { menu.setAttribute("aria-expanded", "false"); stop(); }
});
window.addEventListener("resize", scaleBar);
if (typeof ResizeObserver !== "undefined") new ResizeObserver(scaleBar).observe(el("field"));

async function json(path) {
  const r = await fetch(new URL(path, import.meta.url));
  if (!r.ok) throw new Error("Missing " + path);
  return r.json();
}

async function start() {
  showView();
  update();
  model = assembleModel(...await Promise.all([json("./model.json"), json("./tour/data/nano.json")]));
  paint(el("target"), gridPixels(model.target.join(""), "target"), model.target.length);
  passes.forEach((button, i) => {
    const crop = model.masks[i].slice(48, 80).map(row => row.slice(40, 88)).join("");
    paint(button.querySelector("canvas"), gridPixels(crop, "mask"), 48);
  });
  try {
    worker = new Worker(new URL("./worker.mjs", import.meta.url), {type: "module"});
    worker.onmessage = event => received(event.data);
    worker.onerror = useMainThread;
    update();
  } catch { useMainThread(); }
}
start().catch(failed);
