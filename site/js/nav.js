// SPDX-License-Identifier: Apache-2.0
// Shared navbar active-state, mobile drawer toggle, and clean-URL same-page anchor handler.

function normPath(pathname) {
  let p = pathname.replace(/\/index\.html$/i, "/").replace(/\.html$/i, "");
  if (p !== "/" && p.endsWith("/")) p = p.slice(0, -1);
  return p || "/";
}

function updateActiveNav() {
  const curPath = normPath(window.location.pathname);
  const curHash = window.location.hash;
  const links = Array.from(document.querySelectorAll(".nav a:not(.btn)"));

  let matched = null;
  for (const a of links) {
    const u = new URL(a.getAttribute("href"), window.location.href);
    if (normPath(u.pathname) === curPath && curHash && u.hash === curHash) {
      matched = a;
      break;
    }
  }
  if (!matched) {
    for (const a of links) {
      const u = new URL(a.getAttribute("href"), window.location.href);
      if (normPath(u.pathname) === curPath && !u.hash) {
        matched = a;
        break;
      }
    }
  }

  for (const a of links) {
    const isActive = a === matched;
    a.classList.toggle("active", isActive);
    if (isActive) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateActiveNav();
  window.addEventListener("hashchange", updateActiveNav);

  const topbar = document.querySelector(".topbar");
  const toggleBtn = document.querySelector(".nav-toggle");

  function setMenuOpen(open) {
    if (!topbar || !toggleBtn) return;
    topbar.classList.toggle("nav-open", open);
    toggleBtn.setAttribute("aria-expanded", String(open));
  }

  if (toggleBtn && topbar) {
    toggleBtn.addEventListener("click", () => {
      setMenuOpen(!topbar.classList.contains("nav-open"));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    });

    document.addEventListener("click", (e) => {
      if (topbar.classList.contains("nav-open") && !topbar.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    document.querySelectorAll(".nav a").forEach((a) => {
      a.addEventListener("click", () => setMenuOpen(false));
    });
  }

  document.querySelectorAll(".topbar a[href*='#']").forEach((a) => {
    a.addEventListener("click", (e) => {
      const u = new URL(a.getAttribute("href"), window.location.href);
      if (normPath(u.pathname) !== normPath(window.location.pathname) || !u.hash) return;
      const target = document.getElementById(u.hash.slice(1));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (window.location.hash !== u.hash) {
        history.pushState(null, "", u.hash);
      }
      updateActiveNav();
    });
  });
});
