// SPDX-License-Identifier: Apache-2.0
// Theme manager & floating switcher for comparing visual concepts across all pages.

const THEMES = [
  { id: "litho-editorial", label: "01 · Litho Editorial (Paper + Orange)" },
  { id: "yellow-room", label: "02 · Yellow Room (589nm Amber Dark)" },
  { id: "swiss-fab", label: "03 · Swiss Blueprint (White + Cobalt)" },
  { id: "bare-silicon", label: "04 · Bare Silicon (Titanium + Dark Bar)" },
  { id: "midnight-terminal", label: "05 · Silicon Terminal (Obsidian Dark)" },
  { id: "original", label: "00 · Original (Dark Navy)" },
];

const VALID = new Set(THEMES.map((t) => t.id));
const STORAGE_KEY = "uf-theme";
const DEFAULT_THEME = "litho-editorial";

function resolveInitialTheme() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get("theme");
  if (q && VALID.has(q)) return q;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && VALID.has(saved)) return saved;
  } catch (_) {}
  return DEFAULT_THEME;
}

function applyTheme(themeId, persist = true) {
  const id = VALID.has(themeId) ? themeId : DEFAULT_THEME;
  document.documentElement.setAttribute("data-theme", id);
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch (_) {}
  }
  const sel = document.getElementById("uf-theme-select");
  if (sel && sel.value !== id) sel.value = id;
}

// Apply immediately on module evaluation to avoid flash
applyTheme(resolveInitialTheme(), false);

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  if (params.get("nothemedock") === "1") return;

  const dock = document.createElement("div");
  dock.className = "theme-dock";
  dock.setAttribute("role", "region");
  dock.setAttribute("aria-label", "Theme switcher");

  const lbl = document.createElement("label");
  lbl.setAttribute("for", "uf-theme-select");
  lbl.textContent = "Theme";

  const sel = document.createElement("select");
  sel.id = "uf-theme-select";
  for (const t of THEMES) {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = t.label;
    sel.appendChild(opt);
  }
  sel.value = document.documentElement.getAttribute("data-theme") || DEFAULT_THEME;
  sel.addEventListener("change", () => {
    applyTheme(sel.value, true);
    const url = new URL(window.location.href);
    url.searchParams.set("theme", sel.value);
    history.replaceState(null, "", url.toString());
  });

  dock.append(lbl, sel);
  document.body.appendChild(dock);
});
