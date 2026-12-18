// SPDX-License-Identifier: Apache-2.0
// Swiss Fab Blueprint light/dark mode manager (defaults to OS prefers-color-scheme).

const STORAGE_KEY = "uf-color-mode";
const mql = window.matchMedia("(prefers-color-scheme: dark)");

function getSystemMode() {
  return mql.matches ? "dark" : "light";
}

function resolveMode() {
  const q = new URLSearchParams(window.location.search).get("mode");
  if (q === "light" || q === "dark") return q;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch (_) {}
  return getSystemMode();
}

function applyMode(mode, persist = false) {
  const m = mode === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-mode", m);
  document.documentElement.style.colorScheme = m;
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, m);
    } catch (_) {}
  }
  const btn = document.getElementById("mode-switch");
  if (btn) {
    const next = m === "dark" ? "light" : "dark";
    btn.setAttribute("aria-label", `Switch to ${next} mode`);
    btn.setAttribute("title", `Switch to ${next} mode`);
    btn.setAttribute("aria-pressed", String(m === "dark"));
  }
}

// Apply immediately on evaluation to prevent flash of wrong mode
applyMode(resolveMode(), false);

// Track OS light/dark changes automatically unless user explicitly chose a mode
mql.addEventListener("change", (e) => {
  try {
    if (localStorage.getItem(STORAGE_KEY)) return;
  } catch (_) {}
  applyMode(e.matches ? "dark" : "light", false);
});

document.addEventListener("DOMContentLoaded", () => {
  applyMode(document.documentElement.getAttribute("data-mode") || resolveMode(), false);

  const btn = document.getElementById("mode-switch");
  if (btn) {
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-mode") === "dark" ? "dark" : "light";
      applyMode(current === "dark" ? "light" : "dark", true);
    });
  }
});
