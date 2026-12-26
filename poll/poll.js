// SPDX-License-Identifier: Apache-2.0
import { SITE_CONFIG } from "./config.js";

const FIELD_CHECKS = [
  {
    tag: "01 · Brownfield Sites (Pocatello, ID & Eugene, OR)",
    title: "Did you work at Pocatello (Fab 10 / Fab 9) or Eugene?",
    body: "How cleanly can Fab 10's 40,000 sq ft 200 mm cleanroom and Fab 9's 7,000 sq ft probe room + assembly lab operate while ~450,000 sq ft of older halls are mothballed? Were UPW loops, chillers, and scrubbers laid up purged or shut off cold?",
    docUrl: "https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md",
    tourUrl: "./fab-tour.html?site=pocatello",
    issueTitle: "[Field Check] Pocatello / Eugene 200 mm Facility & Cold-Layup Reality",
    questions: [
      "Can Fab 10 (L1 + B1) and the clean-linked Fab 9 probe/assembly rooms run isolated from older campus buildings?",
      "What typically fails first when restarting 1990s 200 mm UPW, chillers, air handlers, and scrubbers after 1 year vs. 15+ years cold?",
      "What rough annual $/sq ft upkeep did idle wings require?",
    ],
  },
  {
    tag: "02 · Used 200 mm Uptime & Donor Carcasses",
    title: "Do unhooked donor machines cap multi-week outages?",
    body: "Our 29-day p90 simulation assumes holding 1 unhooked parts-donor carcass per standardized chassis family (PAS 5500, ACT 8, Centura, Endura, implanters, Alpha-8SE) plus shelf spares cuts 3-week outages to ~1 week.",
    docUrl: "https://github.com/universalfoundries/universalfoundries/blob/main/docs/spare-parts.md",
    issueTitle: "[Field Check] Used 200 mm Donor-Carcass Spares & Long-Outage Recovery",
    questions: [
      "Which 200 mm subassemblies still stall a tool for >2 weeks even with a donor carcass in the warehouse (e.g., Cymer laser, Zeiss lens, implanter magnet/HV supply)?",
      "How long does swapping and requalifying a donor RF matchbox, robot arm, or dry pump actually take?",
      "Which 200 mm models are easiest vs. hardest to self-maintain without OEM service contracts?",
    ],
  },
  {
    tag: "03 · Wet-Bench Split & Auxiliary Tools",
    title: "Four-way wet benches, post-AlCu solvent spray & box washers",
    body: "Stanford's nanofab separates wet cleans four ways (pre-furnace, front-end strip, salicide, post-metal), and Intel's surplus list includes post-metal-etch solvent spray, UV resist cure, and cassette washers.",
    docUrl: "https://github.com/universalfoundries/universalfoundries/blob/main/docs/equipment-gaps.md",
    issueTitle: "[Field Check] 200 mm Wet-Bench Contamination Split & Post-Metal Chlorine Corrosion",
    questions: [
      "In a 180 nm CoSi2/TiSi2 + AlCu line, is a 4-way wet-bench split mandatory, or do dedicated tanks on shared benches suffice?",
      "How fast must AlCu wafers hit DI/solvent spray (e.g., EKC265 / SST) after Cl2/BCl3 etch to prevent corrosion?",
      "Are standalone UV resist photostabilizers required before high-current S/D implants?",
    ],
  },
  {
    tag: "04 · Captive Mask Shop Without FIB Repair",
    title: "One SLX laser writer, 18 plates a day, 45-min auto-rewrite",
    body: "Instead of buying $40k–$110k mask sets externally (3–5 weeks) or maintaining a $1M FIB mask-repair tool, Bay 0 pairs a Mycronic SLX, enclosed 6025 MaskTrack, and KLA inspector with scrap-and-rewrite.",
    docUrl: "https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop.md",
    tourUrl: "./fab-tour.html?bay=bay-0",
    issueTitle: "[Field Check] Captive 180/130 nm SLX Mask Shop & Zero-Repair Auto-Rewrite",
    questions: [
      "From end-of-write on pre-coated 6025 blanks, how many hours do develop, chrome etch, strip, D2DB inspect, clean, and pellicle mount really take?",
      "What fraction of 180 nm binary plates pass defect-free on write #1 without a repair tool?",
      "Do 1 writer + 1 track + 1 inspector fit cleanly inside ~2,000 sq ft with ISO 4 mini-environments?",
    ],
  },
  {
    tag: "05 · Minimum EHS Crew & 5-Wafer Lot Overhead",
    title: "What is the real safety floor for shift staffing and 5-wafer setup?",
    body: "Even if AI automates dispatch and diagnostics 10× (189 → 19 total staff, ~4 on site per shift), toxic/pyrophoric gases (SiH4, WF6, Cl2, BCl3, dopants) and HF baths have hard human safety minimums.",
    docUrl: "https://github.com/universalfoundries/universalfoundries/blob/main/docs/engineer-questions.md",
    issueTitle: "[Field Check] 200 mm EHS Minimum Shift Crew & 5-Wafer Lot Setup Time",
    questions: [
      "What is the minimum legal and practical on-site emergency/buddy-system shift crew for a 200 mm fab with toxic gas cabinets and HF benches?",
      "Is 30 minutes per tool visit realistic for manually loading, pumping down, and checking a 5-wafer cassette?",
      "How many daily monitor/pilot wafers does a quiet 360-run/yr line actually consume?",
    ],
  },
];

function buildFieldIssueUrl(item) {
  const body = [
    `### Field Check Area`,
    `**${item.tag}** — ${item.title}`,
    ``,
    `### Questions Being Stress-Tested`,
    ...item.questions.map((q, i) => `${i + 1}. ${q}`),
    ``,
    `### Your Operating Experience / Critique`,
    `*(Rough numbers from memory are very welcome! Please share only public or general experience — no NDA, confidential broker material, or proprietary vendor data per SCOPE.md.)*`,
    ``,
  ].join("\n");
  const params = new URLSearchParams({ title: item.issueTitle, body });
  return `${SITE_CONFIG.GITHUB_NEW_ISSUE_URL}?${params.toString()}`;
}

function renderTotals(data) {
  const total = Number(data?.total) || 0;
  const totalEl = document.getElementById("poll-total-count");
  if (totalEl) totalEl.textContent = String(total);

  for (const key of ["express_5w", "standard_10w", "pilot_25w"]) {
    const n = Number(data?.speeds?.[key]) || 0;
    const pct = total > 0 ? Math.round((n * 100) / total) : 0;
    const lbl = document.getElementById(`lbl-${key}`);
    const bar = document.getElementById(`bar-${key}`);
    if (lbl) lbl.textContent = `${n} (${pct}%)`;
    if (bar) bar.style.width = `${pct}%`;
  }

  const subEl = document.getElementById("poll-sub-breakdown");
  if (subEl) {
    if (total === 0) {
      subEl.textContent = "No votes recorded yet — cast the first vote on the left.";
    } else {
      const t = data.tiles || {};
      const p = data.packages || {};
      subEl.innerHTML = [
        `Tiles: Full ${t.full || 0} · Half ${t.half || 0} · Quad ${t.quad || 0}`,
        `Delivery: 0.1" COB ${p.cob_breadboard || 0} · SMT Reel ${p.cob_reel || 0} · Bare KGD ${p.bare_kgd || 0}`,
      ].join("<br>");
    }
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const state = {
    speed_choice: "standard_10w",
    tile_tier: "full",
    package_pref: "cob_breadboard",
    segment: "maker",
  };

  document.querySelectorAll(".speed-opt").forEach((lbl) => {
    lbl.addEventListener("click", () => {
      state.speed_choice = lbl.dataset.speed;
      document.querySelectorAll(".speed-opt").forEach((el) => el.classList.toggle("selected", el === lbl));
    });
  });

  document.querySelectorAll("[data-pill-group]").forEach((grp) => {
    const key = grp.dataset.pillGroup;
    grp.querySelectorAll(".pill-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        state[key] = btn.dataset.val;
        grp.querySelectorAll(".pill-opt").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });
  });

  // Render 5 engineer & site alumni field-check cards
  const grid = document.getElementById("field-checks-grid");
  if (grid) {
    FIELD_CHECKS.forEach((item) => {
      const card = document.createElement("article");
      card.className = "check-card";
      card.innerHTML = `
        <div>
          <div class="eyebrow"><span class="tag-lbl"></span></div>
          <h3></h3>
          <p></p>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <a class="btn btn-primary btn-sm issue-link" target="_blank" rel="noopener">Answer on GitHub →</a>
          <a class="btn btn-outline btn-sm doc-link" target="_blank" rel="noopener">Read Draft</a>
          ${item.tourUrl ? `<a class="btn btn-outline btn-sm tour-link">Inspect in 3D</a>` : ""}
        </div>
      `;
      card.querySelector(".tag-lbl").textContent = item.tag;
      card.querySelector("h3").textContent = item.title;
      card.querySelector("p").textContent = item.body;
      card.querySelector(".issue-link").href = buildFieldIssueUrl(item);
      card.querySelector(".doc-link").href = item.docUrl;
      if (item.tourUrl) card.querySelector(".tour-link").href = item.tourUrl;
      grid.appendChild(card);
    });
  }

  // Load initial poll totals
  try {
    const res = await fetch("/api/poll", { headers: { Accept: "application/json" } });
    if (res.ok) renderTotals(await res.json());
    else renderTotals({ total: 0 });
  } catch {
    renderTotals({ total: 0 });
  }

  const form = document.getElementById("speed-poll-form");
  const statusEl = document.getElementById("poll-status");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!statusEl) return;
    const note = document.getElementById("poll-note")?.value.trim() || "";
    const website = document.getElementById("poll-website")?.value || "";
    statusEl.className = "form-status show info";
    statusEl.textContent = "Recording your vote…";

    try {
      const res = await fetch("/api/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...state, note, website }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
      renderTotals(data);
      statusEl.className = "form-status show ok";
      statusEl.textContent = "Vote recorded! You can update your selection anytime today from this connection.";
    } catch (err) {
      const ghParams = new URLSearchParams({
        title: `[Speed vs. Chips Poll] ${state.speed_choice} · ${state.tile_tier} · ${state.package_pref}`,
        body: `- **Run choice:** \`${state.speed_choice}\`\n- **Sub-tile:** \`${state.tile_tier}\`\n- **Delivery:** \`${state.package_pref}\`\n- **Segment:** \`${state.segment}\`\n- **Note:** ${note || "(none)"}\n`,
      });
      statusEl.className = "form-status show info";
      statusEl.innerHTML = `Live poll API unavailable in offline preview (${err.message}). <a href="${SITE_CONFIG.GITHUB_NEW_ISSUE_URL}?${ghParams}" target="_blank" rel="noopener">Submit your vote via GitHub Issue →</a>`;
    }
  });
});
