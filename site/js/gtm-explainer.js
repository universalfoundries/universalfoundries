// SPDX-License-Identifier: Apache-2.0
// Interactive Go-To-Market Production Ladder explainer for universalfoundries.org/gtm
// Mirrors models/gtm_ladder.py formulas exactly.

const CFG = {
  tilesPerReticle: 63,
  pcmTiles: 3,
  shotsPerWafer: 26,
  wafersPerCassette: 25,
  slxMaskUsd: 9200,
  waferMarginalUsd: 450,
  fabHybridFixedPerWaferUsd: 550,
  sawPerWaferUsd: 45,
  probeSetupPerLotUsd: 1800,
  probePerDieUsd: 0.08,
  qfnVolVarPerInputKgd: 0.18 + 0.35 + 0.22 + 0.30, // $1.05
  qfnLotSetupShipUsd: 500,
  packYield: 0.95,
  slxFixedPerMaskSetUsd: 13480,
};

function evaluateGtm(targetChips, rawYield, bomUsd, trickleSlotsPerShuttle, shuttlesPerWeek = 5) {
  const kgdNeeded = Math.ceil(targetChips / CFG.packYield);
  const rawPerTileCass = CFG.shotsPerWafer * CFG.wafersPerCassette; // 650
  const kgdPerTileCass = rawPerTileCass * rawYield;
  const chipsPerTileCass = kgdPerTileCass * CFG.packYield;

  // Tier 2: Trickle-Fill in unsold MPW slots ($0 marginal mask & wafer!)
  const slotsNeeded = Math.ceil(targetChips / chipsPerTileCass);
  const shuttlesNeeded = Math.ceil(slotsNeeded / Math.max(1, trickleSlotsPerShuttle));
  const weeksTrickle = shuttlesNeeded / shuttlesPerWeek + 3.7;
  const diesProbedT2 = Math.ceil(kgdNeeded / rawYield);
  const directT2 = diesProbedT2 * CFG.probePerDieUsd + kgdNeeded * CFG.qfnVolVarPerInputKgd + shuttlesNeeded * 120;
  const loadedT2 = directT2 + targetChips * 0.35;
  const priceT2 = 4.0;

  // Tier 3: Shared Production Reticle (4 grads x 15 copies)
  const grads = 4;
  const copiesEach = 15;
  const kgdPerCassT3 = copiesEach * kgdPerTileCass;
  const cassT3 = Math.max(1, Math.ceil(kgdNeeded / kgdPerCassT3));
  const wafersT3 = cassT3 * CFG.wafersPerCassette;
  const diesProbedT3 = Math.ceil(kgdNeeded / rawYield);
  const directT3 =
    CFG.slxMaskUsd / grads +
    (wafersT3 * (CFG.waferMarginalUsd + CFG.sawPerWaferUsd) + CFG.probeSetupPerLotUsd) / grads +
    diesProbedT3 * CFG.probePerDieUsd +
    kgdNeeded * CFG.qfnVolVarPerInputKgd +
    CFG.qfnLotSetupShipUsd;
  const loadedT3 =
    directT3 + CFG.slxFixedPerMaskSetUsd / grads + (wafersT3 * CFG.fabHybridFixedPerWaferUsd) / grads;
  const priceT3 = 4.5;

  // Tier 4a: Dedicated Full Reticle (63 copies, 1st run incl. masks)
  const kgdPerCassT4 = CFG.tilesPerReticle * kgdPerTileCass;
  const cassT4 = Math.max(1, Math.ceil(kgdNeeded / kgdPerCassT4));
  const wafersT4 = cassT4 * CFG.wafersPerCassette;
  const diesProbedT4 = Math.ceil(kgdNeeded / rawYield);
  const directT4a =
    CFG.slxMaskUsd +
    wafersT4 * (CFG.waferMarginalUsd + CFG.sawPerWaferUsd) +
    CFG.probeSetupPerLotUsd +
    diesProbedT4 * CFG.probePerDieUsd +
    kgdNeeded * CFG.qfnVolVarPerInputKgd +
    CFG.qfnLotSetupShipUsd;
  const loadedT4a = directT4a + CFG.slxFixedPerMaskSetUsd + wafersT4 * CFG.fabHybridFixedPerWaferUsd;
  const priceT4a = 5.5;

  // Tier 4b: Dedicated Re-Order (Full Cassette, $0 masks!)
  const fullCassChips = Math.floor(kgdPerCassT4 * CFG.packYield);
  const reorderChips = Math.max(targetChips, fullCassChips);
  const kgdReorder =
    reorderChips === fullCassChips
      ? Math.min(Math.floor(kgdPerCassT4), Math.ceil(reorderChips / CFG.packYield))
      : Math.ceil(reorderChips / CFG.packYield);
  const cassRe = reorderChips === fullCassChips ? 1 : Math.max(1, Math.ceil(kgdReorder / kgdPerCassT4));
  const wafersRe = cassRe * CFG.wafersPerCassette;
  const diesProbedRe = Math.ceil(kgdReorder / rawYield);
  const directT4b =
    wafersRe * (CFG.waferMarginalUsd + CFG.sawPerWaferUsd) +
    CFG.probeSetupPerLotUsd +
    diesProbedRe * CFG.probePerDieUsd +
    kgdReorder * CFG.qfnVolVarPerInputKgd +
    CFG.qfnLotSetupShipUsd;
  const loadedT4b = directT4b + wafersRe * CFG.fabHybridFixedPerWaferUsd;
  const priceT4b = 3.25;

  const tiers = [
    {
      key: "trickle",
      name: "Tier 2: Trickle-Fill (Unsold MPW Slots)",
      tag: "ZERO EXTRA MASKS OR WAFERS",
      chips: targetChips,
      cassettes: 0,
      turnaround: `~${Math.ceil(weeksTrickle)} wks (${shuttlesNeeded} sh)`,
      weeks: weeksTrickle,
      shuttlesNeeded,
      slotsNeeded,
      directPerChip: directT2 / targetChips,
      loadedPerChip: loadedT2 / targetChips,
      price: priceT2,
      bomPct: (priceT2 / bomUsd) * 100,
      gp: targetChips * priceT2 - directT2,
    },
    {
      key: "shared",
      name: "Tier 3: Shared Prod Reticle (4 Grads)",
      tag: "15 COPIES EACH · 1/4 MASK COST",
      chips: targetChips,
      cassettes: cassT3,
      turnaround: "~26 days (goal)",
      weeks: 3.7,
      directPerChip: directT3 / targetChips,
      loadedPerChip: loadedT3 / targetChips,
      price: priceT3,
      bomPct: (priceT3 / bomUsd) * 100,
      gp: targetChips * priceT3 - directT3,
    },
    {
      key: "dedicated1",
      name: "Tier 4a: Dedicated Reticle (1st Run)",
      tag: "ALL 63 TILES = YOUR ASIC",
      chips: targetChips,
      cassettes: cassT4,
      turnaround: "~26 days (goal)",
      weeks: 3.7,
      directPerChip: directT4a / targetChips,
      loadedPerChip: loadedT4a / targetChips,
      price: priceT4a,
      bomPct: (priceT4a / bomUsd) * 100,
      gp: targetChips * priceT4a - directT4a,
    },
    {
      key: "reorder",
      name: `Tier 4b: Re-Order Full Cass (${reorderChips.toLocaleString()})`,
      tag: "$0 NEW MASKS · REPEAT VOLUME",
      chips: reorderChips,
      cassettes: cassRe,
      turnaround: "~23 days (goal, no mask)",
      weeks: 3.3,
      directPerChip: directT4b / reorderChips,
      loadedPerChip: loadedT4b / reorderChips,
      price: priceT4b,
      bomPct: (priceT4b / bomUsd) * 100,
      gp: reorderChips * priceT4b - directT4b,
    },
  ];

  // Foundry annual P&L from dedicating 10 unsold slots/shuttle across 250 shuttles/yr
  const totalTricklePerShuttle = Math.min(14, Math.max(trickleSlotsPerShuttle, 10));
  const remRd = 21 - totalTricklePerShuttle;
  const annualTrickleChips = 250 * totalTricklePerShuttle * chipsPerTileCass;
  const annualKgd = annualTrickleChips / CFG.packYield;
  const annualDirect = (annualKgd / rawYield) * CFG.probePerDieUsd + annualKgd * CFG.qfnVolVarPerInputKgd + 250 * 300;
  const annualRev = annualTrickleChips * priceT2;
  const foundryImpact = {
    totalTricklePerShuttle,
    remRd,
    annualExpTiles: remRd * 250,
    annualTrickleChips,
    annualRev,
    annualProfit: annualRev - annualDirect,
  };

  return { tiers, foundryImpact, chipsPerTileCass };
}

function draw63TileGrid(svgEl, mode, trickleSlots) {
  const cols = 7;
  const rows = 9;
  const tile = 22;
  const gap = 3;
  const pad = 10;
  const w = cols * tile + (cols - 1) * gap + pad * 2;
  const h = rows * tile + (rows - 1) * gap + pad * 2;
  svgEl.setAttribute("viewBox", `0 0 ${w} ${h}`);

  const rects = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const x = pad + c * (tile + gap);
      const y = pad + r * (tile + gap);
      let fill = "#1e293b";
      let stroke = "#475569";

      if (mode === "trickle") {
        // 3 PCM (indices 0, 31, 62), 42 cyan MPW prototypes, trickleSlots gold GTM, rest emerald R&D
        if (idx === 0 || idx === 31 || idx === 62) {
          fill = "rgba(148,163,184,0.35)";
          stroke = "#94a3b8";
        } else {
          // map non-PCM index 0..59
          const k = idx - (idx > 0 ? 1 : 0) - (idx > 31 ? 1 : 0);
          if (k < 42) {
            fill = "rgba(56,189,248,0.38)";
            stroke = "#38bdf8";
          } else if (k < 42 + trickleSlots) {
            fill = "rgba(251,191,36,0.75)";
            stroke = "#fbbf24";
          } else {
            fill = "rgba(52,211,153,0.45)";
            stroke = "#34d399";
          }
        }
      } else if (mode === "shared") {
        // 4 graduate customers x 15 tiles each + 3 PCM
        if (idx === 0 || idx === 31 || idx === 62) {
          fill = "rgba(148,163,184,0.35)";
          stroke = "#94a3b8";
        } else {
          const k = idx - (idx > 0 ? 1 : 0) - (idx > 31 ? 1 : 0);
          const group = Math.floor(k / 15);
          const palette = [
            ["rgba(251,191,36,0.75)", "#fbbf24"],
            ["rgba(56,189,248,0.48)", "#38bdf8"],
            ["rgba(167,139,250,0.52)", "#a78bfa"],
            ["rgba(52,211,153,0.48)", "#34d399"],
          ];
          [fill, stroke] = palette[group % 4];
        }
      } else {
        // Dedicated: all 63 tiles = customer ASIC!
        fill = "rgba(251,191,36,0.72)";
        stroke = "#fbbf24";
      }

      rects.push(
        `<rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`
      );
    }
  }
  svgEl.innerHTML = `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="6" fill="#060b14" stroke="#334155" stroke-width="1.2"/>${rects.join("")}`;
}

function drawTimelineSVG(container, targetChips, trickleTier, burstTier) {
  const W = 720;
  const H = 220;
  const padL = 56;
  const padR = 24;
  const padT = 24;
  const padB = 38;
  const maxWks = Math.max(24, Math.ceil(trickleTier.weeks + 4));

  const xOf = (wk) => padL + ((W - padL - padR) * wk) / maxWks;
  const yOf = (chips) => H - padB - ((H - padT - padB) * Math.min(chips, targetChips)) / targetChips;

  // Build Trickle-Fill step polyline starting at week 3.7
  const ptsTrickle = [[0, 0], [3.7, 0]];
  const sh = trickleTier.shuttlesNeeded;
  const spanWks = Math.max(0.5, trickleTier.weeks - 3.7);
  for (let i = 1; i <= sh; i++) {
    const wk = 3.7 + (i / sh) * spanWks;
    const prevChips = ((i - 1) / sh) * targetChips;
    const nextChips = (i / sh) * targetChips;
    ptsTrickle.push([wk, prevChips], [wk, nextChips]);
  }
  ptsTrickle.push([maxWks, targetChips]);
  const trickleD = ptsTrickle.map(([w, c], i) => `${i === 0 ? "M" : "L"}${xOf(w).toFixed(1)},${yOf(c).toFixed(1)}`).join(" ");

  // Burst delivery (Tier 3 / 4a) at week 3.7 (~26 days)
  const burstD = `M${xOf(0).toFixed(1)},${yOf(0).toFixed(1)} L${xOf(3.7).toFixed(1)},${yOf(0).toFixed(1)} L${xOf(3.7).toFixed(1)},${yOf(targetChips).toFixed(1)} L${xOf(maxWks).toFixed(1)},${yOf(targetChips).toFixed(1)}`;

  // Legacy commercial ASIC (starts at week 20+)
  const legacyWk = Math.min(maxWks - 1, 20);
  const legacyD = `M${xOf(0).toFixed(1)},${yOf(0).toFixed(1)} L${xOf(legacyWk).toFixed(1)},${yOf(0).toFixed(1)} L${xOf(legacyWk).toFixed(1)},${yOf(targetChips).toFixed(1)} L${xOf(maxWks).toFixed(1)},${yOf(targetChips).toFixed(1)}`;

  // Grid ticks
  const ticks = [0, 4, 8, 12, 16, 20, 24].filter((t) => t <= maxWks);
  const xGrid = ticks
    .map(
      (t) =>
        `<line x1="${xOf(t).toFixed(1)}" y1="${padT}" x2="${xOf(t).toFixed(1)}" y2="${H - padB}" stroke="rgba(148,163,184,0.12)" />` +
        `<text x="${xOf(t).toFixed(1)}" y="${H - 14}" fill="#94a3b8" font-size="10.5" text-anchor="middle" font-family="ui-monospace,monospace">${t}w</text>`
    )
    .join("");

  container.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" aria-label="Cumulative delivery timeline">
      ${xGrid}
      <line x1="${padL}" y1="${yOf(targetChips).toFixed(1)}" x2="${W - padR}" y2="${yOf(targetChips).toFixed(1)}" stroke="rgba(148,163,184,0.2)" stroke-dasharray="3 3"/>
      <text x="${padL - 8}" y="${(yOf(targetChips) + 4).toFixed(1)}" fill="#94a3b8" font-size="10.5" text-anchor="end" font-family="ui-monospace,monospace">${(targetChips / 1000).toFixed(0)}k</text>
      <text x="${padL - 8}" y="${(yOf(0) + 4).toFixed(1)}" fill="#94a3b8" font-size="10.5" text-anchor="end" font-family="ui-monospace,monospace">0</text>
      <path d="${legacyD}" fill="none" stroke="var(--rose, #fb7185)" stroke-width="2" stroke-dasharray="5 4" opacity="0.85"/>
      <path d="${burstD}" fill="none" stroke="var(--emerald, #38bdf8)" stroke-width="2.4"/>
      <path d="${trickleD}" fill="none" stroke="var(--cyan, #fbbf24)" stroke-width="2.6"/>
      <text x="${(xOf(3.7) + 10).toFixed(1)}" y="${(padT + 12).toFixed(1)}" fill="var(--emerald, #38bdf8)" font-size="10.5" font-family="ui-monospace,monospace">Tier 3/4 Burst (~26d goal)</text>
      <text x="${(xOf(Math.min(trickleTier.weeks, maxWks - 5)) + 8).toFixed(1)}" y="${(padT + 30).toFixed(1)}" fill="var(--cyan, #fbbf24)" font-size="10.5" font-family="ui-monospace,monospace">Trickle-Fill (${Math.ceil(trickleTier.weeks)}w)</text>
      <text x="${(xOf(legacyWk) - 6).toFixed(1)}" y="${(H - padB - 8).toFixed(1)}" fill="var(--rose, #fb7185)" font-size="10.5" text-anchor="end" font-family="ui-monospace,monospace">Legacy MPW/ASIC (20+ wks)</text>
    </svg>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  const slChips = document.getElementById("sl-chips");
  const slBom = document.getElementById("sl-bom");
  const slYield = document.getElementById("sl-yield");
  const slSlots = document.getElementById("sl-slots");

  function update() {
    const chips = Number(slChips.value);
    const bom = Number(slBom.value);
    const yPct = Number(slYield.value);
    const slots = Number(slSlots.value);

    document.getElementById("out-chips").textContent = `${chips.toLocaleString()} QFN-48 chips`;
    document.getElementById("out-bom").textContent = `$${bom} product BOM`;
    document.getElementById("out-yield").textContent = `${yPct}% raw fab yield`;
    document.getElementById("out-slots").textContent = `${slots}/sh (${21 - slots} R&D)`;

    const { tiers, foundryImpact } = evaluateGtm(chips, yPct / 100, bom, slots);
    const [t2, t3, t4a, t4b] = tiers;

    // Reticles
    draw63TileGrid(document.getElementById("svg-trickle"), "trickle", slots);
    draw63TileGrid(document.getElementById("svg-shared"), "shared", slots);
    draw63TileGrid(document.getElementById("svg-dedicated"), "dedicated", slots);

    document.getElementById("sub-trickle").textContent = `$${t2.directPerChip.toFixed(2)} direct · $${t2.price.toFixed(2)} price (${t2.bomPct.toFixed(1)}% BOM) · ${t2.turnaround}`;
    document.getElementById("sub-shared").textContent = `$${t3.directPerChip.toFixed(2)} direct · $${t3.price.toFixed(2)} price (${t3.bomPct.toFixed(1)}% BOM) · ${t3.turnaround}`;
    document.getElementById("sub-dedicated").textContent = `$${t4b.directPerChip.toFixed(2)} re-order direct · $${t4b.price.toFixed(2)} price (${t4b.bomPct.toFixed(1)}% BOM) · ${t4b.turnaround}`;

    // Timeline
    drawTimelineSVG(document.getElementById("timeline-viz"), chips, t2, t3);

    // Table
    const tbody = document.getElementById("gtm-tbody");
    tbody.innerHTML = tiers
      .map(
        (t) => `
        <tr class="${t.key === "trickle" || t.key === "reorder" ? "highlight" : ""}">
          <td><strong>${t.name}</strong><div style="font-family:var(--mono);font-size:10.5px;color:var(--dim);margin-top:2px;">${t.tag}</div></td>
          <td>${t.turnaround}</td>
          <td class="num">$${t.directPerChip.toFixed(2)}</td>
          <td class="num">$${t.loadedPerChip.toFixed(2)}</td>
          <td class="num"><strong>$${t.price.toFixed(2)}</strong></td>
          <td class="num">+$${Math.round(t.gp).toLocaleString()}</td>
        </tr>`
      )
      .join("");

    // Foundry Impact KPIs
    document.getElementById("fi-chips").textContent = `${Math.round(foundryImpact.annualTrickleChips).toLocaleString()} / yr`;
    document.getElementById("fi-rev").textContent = `$${(foundryImpact.annualRev / 1e6).toFixed(2)}M / yr`;
    document.getElementById("fi-gp").textContent = `+$${(foundryImpact.annualProfit / 1e6).toFixed(2)}M / yr`;
    document.getElementById("fi-rd").textContent = `${foundryImpact.annualExpTiles.toLocaleString()} tiles / yr`;
  }

  [slChips, slBom, slYield, slSlots].forEach((el) => el?.addEventListener("input", update));

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      slChips.value = btn.dataset.chips;
      slBom.value = btn.dataset.bom;
      document.querySelectorAll(".preset-btn").forEach((b) => b.classList.toggle("active", b === btn));
      update();
    });
  });

  update();
});
