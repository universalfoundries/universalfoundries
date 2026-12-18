// SPDX-License-Identifier: Apache-2.0
// Interactive standardized die-size & packaging trade study for universalfoundries.org/die-size.html
// Mirrors models/die_size_trade.py formulas exactly.

const CANDIDATES = [2.0, 2.5, 3.0, 3.48, 3.5, 4.0, 4.5, 5.0, 6.0];

const LITHO_FLEETS = [
  { key: "stepper", label: "22×22 mm Stepper (5×)", sub: "ASML PAS 5500/200 · Nikon 2205i", w: 22.0, h: 22.0, shots: 52 },
  { key: "nikon", label: "25×33 mm Nikon Scanner", sub: "Nikon NSR-S203 / S204 (4×)", w: 25.0, h: 33.0, shots: 28 },
  { key: "asml", label: "26×33 mm ASML/Canon", sub: "PAS 5500/700 · FPA-5000ES2 (4×)", w: 26.0, h: 33.0, shots: 26 },
];

const QFN_PACKAGES = [
  { name: "QFN-32 (5×5)", body: 5.0, pins: 32, pitch: 0.50, ep: 3.3, leadInset: 0.55, maxWb: 2.5 },
  { name: "QFN-48 (7×7)", body: 7.0, pins: 48, pitch: 0.50, ep: 5.2, leadInset: 0.55, maxWb: 2.6 },
  { name: "QFN-64 (9×9)", body: 9.0, pins: 64, pitch: 0.50, ep: 7.1, leadInset: 0.55, maxWb: 2.8 },
  { name: "QFN-88 (10×10)", body: 10.0, pins: 88, pitch: 0.40, ep: 7.5, leadInset: 0.55, maxWb: 2.9 },
];

function stapperYield(areaMm2, d0, alpha = 2.0) {
  return Math.pow(1 + ((areaMm2 / 100.0) * d0) / alpha, -alpha);
}

function packField(fw, fh, dieMm, streetMm) {
  const pitch = dieMm + streetMm;
  const nx = Math.floor(fw / pitch);
  const ny = Math.floor(fh / pitch);
  const n = nx * ny;
  const eff = ((n * dieMm * dieMm) / (fw * fh)) * 100.0;
  return { nx, ny, n, eff };
}

function cornerWirebondMm(dieMm, pkg) {
  const leadX = pkg.body / 2 - pkg.leadInset;
  const leadY = ((pkg.pins / 4 - 1) / 2) * pkg.pitch;
  const padX = Math.max(0, dieMm / 2 - 0.15);
  const padY = Math.max(0, dieMm / 2 - 0.35);
  return Math.hypot(leadX - padX, leadY - padY);
}

function selectQfn(dieMm, epClearance = 0.2) {
  for (const pkg of QFN_PACKAGES) {
    if (dieMm > pkg.ep - 2 * epClearance) continue;
    const wb = cornerWirebondMm(dieMm, pkg);
    if (wb <= pkg.maxWb) return { pkg, wb, status: "ideal" };
  }
  for (const pkg of QFN_PACKAGES) {
    if (dieMm <= pkg.ep - 2 * epClearance) {
      return { pkg, wb: cornerWirebondMm(dieMm, pkg), status: "borderline" };
    }
  }
  return { pkg: QFN_PACKAGES[QFN_PACKAGES.length - 1], wb: null, status: "oversize" };
}

function evaluateDie(dieMm, streetUm, d0) {
  const streetMm = streetUm / 1000.0;
  const gross = dieMm * dieMm;
  const border = 0.28;
  const coreSide = Math.max(0, dieMm - 2 * border);
  const core = coreSide * coreSide;
  const coreEff = (core / gross) * 100;
  const maxPads = 4 * Math.floor(coreSide / 0.1);

  const packs = {};
  for (const f of LITHO_FLEETS) {
    packs[f.key] = packField(f.w, f.h, dieMm, streetMm);
  }
  const qfn = selectQfn(dieMm);
  const y = stapperYield(gross, d0, 2.0);
  const kgdScanner = Math.round(26 * 25 * y);
  const kgdStepper = Math.round(52 * 25 * y);

  // Direct breakeven $/tile on 26x33 scanner with in-house SLX ($9.2k masks + $11.25k 25w) at 70% fill
  const alloc = Math.max(1, packs.asml.n - 2);
  const paid = Math.max(1, Math.round(alloc * 0.7));
  const exp = alloc - paid + 2;
  const direct = 9200 + 25 * 450 + 1500 + paid * 800 + exp * 300;
  const beTile = direct / paid;

  return {
    dieMm,
    streetMm,
    gross,
    core,
    coreEff,
    maxPads,
    packs,
    qfn,
    y,
    kgdScanner,
    kgdStepper,
    beTile,
    gf180GatesK: Math.round(core * 42),
    sky130GatesK: Math.round(core * 170),
    ihpSramKiB: Math.round(core * 30),
  };
}

function renderReticleSVG(container, fleet, dieMm, streetMm, pack) {
  const scale = 6.2; // px per mm
  const pad = 12;
  const fwPx = fleet.w * scale;
  const fhPx = fleet.h * scale;
  const svgW = 26 * scale + pad * 2;
  const svgH = 33 * scale + pad * 2;
  const ox = (svgW - fwPx) / 2;
  const oy = (svgH - fhPx) / 2;

  const pitch = dieMm + streetMm;
  const usedW = pack.nx * pitch * scale;
  const usedH = pack.ny * pitch * scale;
  const startX = ox + (fwPx - usedW) / 2;
  const startY = oy + (fhPx - usedH) / 2;

  const effColor = pack.eff >= 88 ? "#34d399" : pack.eff >= 80 ? "#38bdf8" : "#fb7185";
  const rects = [];
  const total = pack.nx * pack.ny;
  const paidCount = Math.round(Math.max(0, total - 2) * 0.7);
  let idx = 0;

  for (let r = 0; r < pack.ny; r++) {
    for (let c = 0; c < pack.nx; c++) {
      const x = startX + (c * pitch + streetMm / 2) * scale;
      const y = startY + (r * pitch + streetMm / 2) * scale;
      const w = dieMm * scale;
      let fill = "rgba(56,189,248,0.45)";
      let stroke = "#38bdf8";
      if (idx === 0 || idx === total - 1) {
        fill = "rgba(251,191,36,0.55)";
        stroke = "#fbbf24";
      } else if (idx - 1 >= paidCount) {
        fill = "rgba(52,211,153,0.45)";
        stroke = "#34d399";
      }
      rects.push(
        `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${w.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="0.7" rx="1"/>`
      );
      idx++;
    }
  }

  container.innerHTML = `
    <div class="reticle-head">
      <div>
        <div class="reticle-title">${fleet.label}</div>
        <div class="reticle-sub">${fleet.sub}</div>
      </div>
      <div class="reticle-stat" style="color:${effColor}">
        <strong>${pack.nx}×${pack.ny} = ${pack.n}</strong>
        <span>${pack.eff.toFixed(1)}% util</span>
      </div>
    </div>
    <svg viewBox="0 0 ${svgW.toFixed(0)} ${svgH.toFixed(0)}" class="reticle-svg" aria-label="${fleet.label} packing">
      <rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${fwPx.toFixed(1)}" height="${fhPx.toFixed(1)}"
            fill="#060b14" stroke="#475569" stroke-width="1.4" stroke-dasharray="4 3" rx="3"/>
      ${rects.join("")}
    </svg>
  `;
}

function renderQfnSVG(container, dieMm, qfnInfo) {
  const pkg = qfnInfo.pkg;
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const scale = 23.5; // px per mm (fills card cleanly up to 10mm QFN-88)

  const bodyPx = pkg.body * scale;
  const epPx = pkg.ep * scale;
  const diePx = dieMm * scale;
  const corePx = Math.max(0, dieMm - 0.56) * scale;

  const pinsPerSide = pkg.pins / 4;
  const leadW = Math.min(0.28, pkg.pitch * 0.52) * scale;
  const leadLen = 0.55 * scale;
  const leadElems = [];
  const wireElems = [];

  const wbColor =
    qfnInfo.status === "ideal" ? "#fbbf24" : qfnInfo.status === "borderline" ? "#fb923c" : "#fb7185";

  // Draw leads + representative wire bonds on all 4 edges
  for (let i = 0; i < pinsPerSide; i++) {
    const offsetMm = (i - (pinsPerSide - 1) / 2) * pkg.pitch;
    const offsetPx = offsetMm * scale;
    const padRatio = (i - (pinsPerSide - 1) / 2) / Math.max(1, (pinsPerSide - 1) / 2);
    const padOffsetPx = padRatio * Math.max(0, dieMm / 2 - 0.35) * scale;
    const dieEdgeInset = Math.max(0, dieMm / 2 - 0.15) * scale;

    // Top edge
    leadElems.push(`<rect x="${(cx + offsetPx - leadW / 2).toFixed(1)}" y="${(cy - bodyPx / 2).toFixed(1)}" width="${leadW.toFixed(1)}" height="${leadLen.toFixed(1)}" fill="#94a3b8"/>`);
    // Bottom edge
    leadElems.push(`<rect x="${(cx + offsetPx - leadW / 2).toFixed(1)}" y="${(cy + bodyPx / 2 - leadLen).toFixed(1)}" width="${leadW.toFixed(1)}" height="${leadLen.toFixed(1)}" fill="#94a3b8"/>`);
    // Left edge
    leadElems.push(`<rect x="${(cx - bodyPx / 2).toFixed(1)}" y="${(cy + offsetPx - leadW / 2).toFixed(1)}" width="${leadLen.toFixed(1)}" height="${leadW.toFixed(1)}" fill="#94a3b8"/>`);
    // Right edge
    leadElems.push(`<rect x="${(cx + bodyPx / 2 - leadLen).toFixed(1)}" y="${(cy + offsetPx - leadW / 2).toFixed(1)}" width="${leadLen.toFixed(1)}" height="${leadW.toFixed(1)}" fill="#94a3b8"/>`);

    // Wire bonds
    const lTip = bodyPx / 2 - leadLen;
    wireElems.push(`<line x1="${(cx + padOffsetPx).toFixed(1)}" y1="${(cy - dieEdgeInset).toFixed(1)}" x2="${(cx + offsetPx).toFixed(1)}" y2="${(cy - lTip).toFixed(1)}" stroke="${wbColor}" stroke-width="0.9" opacity="0.78"/>`);
    wireElems.push(`<line x1="${(cx + padOffsetPx).toFixed(1)}" y1="${(cy + dieEdgeInset).toFixed(1)}" x2="${(cx + offsetPx).toFixed(1)}" y2="${(cy + lTip).toFixed(1)}" stroke="${wbColor}" stroke-width="0.9" opacity="0.78"/>`);
    wireElems.push(`<line x1="${(cx - dieEdgeInset).toFixed(1)}" y1="${(cy + padOffsetPx).toFixed(1)}" x2="${(cx - lTip).toFixed(1)}" y2="${(cy + offsetPx).toFixed(1)}" stroke="${wbColor}" stroke-width="0.9" opacity="0.78"/>`);
    wireElems.push(`<line x1="${(cx + dieEdgeInset).toFixed(1)}" y1="${(cy + padOffsetPx).toFixed(1)}" x2="${(cx + lTip).toFixed(1)}" y2="${(cy + offsetPx).toFixed(1)}" stroke="${wbColor}" stroke-width="0.9" opacity="0.78"/>`);
  }

  const epClear = (pkg.ep - dieMm) / 2;
  const statusBadge =
    qfnInfo.status === "ideal"
      ? `<span class="badge-good">IDEAL FIT · WB ${qfnInfo.wb.toFixed(2)} mm ≤ ${pkg.maxWb} mm</span>`
      : qfnInfo.status === "borderline"
      ? `<span class="badge-warn">BORDERLINE WB · ${qfnInfo.wb.toFixed(2)} mm</span>`
      : `<span class="badge-bad">EXCEEDS STD QFN EP</span>`;

  container.innerHTML = `
    <div class="qfn-head">
      <div>
        <div class="reticle-title">${pkg.name} · ${pkg.pitch.toFixed(2)} mm lead pitch</div>
        <div class="reticle-sub">Std exposed pad ${pkg.ep.toFixed(1)}×${pkg.ep.toFixed(1)} mm · EP clearance ${epClear.toFixed(2)} mm/side</div>
      </div>
      ${statusBadge}
    </div>
    <svg viewBox="0 0 ${size} ${size}" class="qfn-svg" aria-label="${pkg.name} wire-bond diagram">
      <rect x="${(cx - bodyPx / 2).toFixed(1)}" y="${(cy - bodyPx / 2).toFixed(1)}" width="${bodyPx.toFixed(1)}" height="${bodyPx.toFixed(1)}"
            fill="#0b1220" stroke="#64748b" stroke-width="1.6" rx="5"/>
      <rect x="${(cx - epPx / 2).toFixed(1)}" y="${(cy - epPx / 2).toFixed(1)}" width="${epPx.toFixed(1)}" height="${epPx.toFixed(1)}"
            fill="#162235" stroke="#475569" stroke-width="1" stroke-dasharray="3 2" rx="2"/>
      ${leadElems.join("")}
      <rect x="${(cx - diePx / 2).toFixed(1)}" y="${(cy - diePx / 2).toFixed(1)}" width="${diePx.toFixed(1)}" height="${diePx.toFixed(1)}"
            fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="1.5" rx="1.5"/>
      <rect x="${(cx - corePx / 2).toFixed(1)}" y="${(cy - corePx / 2).toFixed(1)}" width="${corePx.toFixed(1)}" height="${corePx.toFixed(1)}"
            fill="rgba(52,211,153,0.22)" stroke="#34d399" stroke-width="0.9" stroke-dasharray="2 2"/>
      ${wireElems.join("")}
    </svg>
  `;
}

function renderComparisonTable(streetUm, d0, selectedDie) {
  const tbody = document.getElementById("trade-table-body");
  if (!tbody) return;
  tbody.innerHTML = CANDIDATES.map((d) => {
    const r = evaluateDie(d, streetUm, d0);
    const isSel = Math.abs(d - selectedDie) < 0.015;
    const isOpt = Math.abs(d - 3.48) < 0.005;
    const cls = isSel ? "row-selected" : isOpt ? "highlight" : "";
    const wbStr = r.qfn.wb ? `${r.qfn.wb.toFixed(2)} mm` : "n/a";
    return `
      <tr class="${cls}" data-die="${d}">
        <td><strong>${d.toFixed(2)} × ${d.toFixed(2)} mm</strong>${isOpt ? ' <span class="star-tag">★ OPTIMUM</span>' : ""}</td>
        <td class="num">${r.core.toFixed(2)} mm² (${r.coreEff.toFixed(0)}%)</td>
        <td class="num">${r.maxPads}</td>
        <td class="num">${r.packs.stepper.n} (${r.packs.stepper.eff.toFixed(0)}%)</td>
        <td class="num">${r.packs.nikon.n} (${r.packs.nikon.eff.toFixed(0)}%)</td>
        <td class="num">${r.packs.asml.n} (${r.packs.asml.eff.toFixed(0)}%)</td>
        <td>${r.qfn.pkg.name} · ${wbStr}</td>
        <td class="num">${(r.y * 100).toFixed(1)}%</td>
        <td class="num">${r.kgdScanner}</td>
        <td class="num">$${Math.round(r.beTile).toLocaleString()}</td>
      </tr>
    `;
  }).join("");

  tbody.querySelectorAll("tr").forEach((tr) => {
    tr.style.cursor = "pointer";
    tr.addEventListener("click", () => {
      const val = Number(tr.dataset.die);
      const sl = document.getElementById("sl-die");
      if (sl) {
        sl.value = val.toFixed(2);
        sl.dispatchEvent(new Event("input"));
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const slDie = document.getElementById("sl-die");
  const slStreet = document.getElementById("sl-street");
  const slD0 = document.getElementById("sl-d0");
  const slQty = document.getElementById("sl-qty");
  const slShuttles = document.getElementById("sl-shuttles");

  function updateCostPerDie(r) {
    if (!slQty || !slShuttles) return;
    const qty = Number(slQty.value);
    const shuttlesYr = Number(slShuttles.value);
    const pcm = r.packs.asml.n >= 50 ? 3 : 2;
    const alloc = Math.max(1, r.packs.asml.n - pcm);
    const paidTiles = Math.max(1, Math.round(alloc * 0.7));
    const expTiles = alloc - paidTiles + pcm;
    const rawYield = Math.max(0.05, r.y);

    const kgdNeeded = Math.ceil(qty / 0.95);
    const kgdPerCass = 26 * 25 * rawYield;
    const cassettes = Math.max(1, Math.ceil(kgdNeeded / kgdPerCass));
    const wafers = cassettes * 25;

    const masksMdp = (9200 + 1500) / paidTiles + 100;
    const waferFab = (wafers * 450) / paidTiles;
    const expSub = (expTiles * 250) / paidTiles;
    const rawDiesTile = wafers * 26;
    const probed = Math.min(rawDiesTile, Math.ceil(kgdNeeded / rawYield));
    const probeSaw = (1800 + wafers * 45) / paidTiles + probed * 0.08;
    const qfnPack = 165 + kgdNeeded * (0.25 + 0.55 + 0.35 + 0.65);

    const directSlot = masksMdp + waferFab + expSub + probeSaw + qfnPack;
    const annualPlates = shuttlesYr * 20;
    const maskFixedYr = annualPlates <= 1850 ? 2_700_000 : annualPlates <= 7500 ? 3_370_000 : 6_200_000;
    const annualSlots = shuttlesYr * paidTiles;
    const slotMaskFixed = maskFixedYr / annualSlots;
    const slotHybridFixed = (wafers * 550) / paidTiles;
    const slotOsFixed = 28_000_000 / annualSlots;

    const directDie = directSlot / qty;
    const hybridDie = (directSlot + slotMaskFixed + slotHybridFixed) / qty;
    const osDie = (directSlot + slotMaskFixed + slotOsFixed) / qty;

    document.getElementById("out-qty").textContent = `${qty} chips (${cassettes} cassette${cassettes > 1 ? "s" : ""} · ${wafers}w)`;
    document.getElementById("out-shuttles").textContent = `${shuttlesYr} shuttles/yr (${annualSlots.toLocaleString()} slots/yr)`;
    document.getElementById("c-direct").textContent = `$${directDie.toFixed(2)} / chip`;
    document.getElementById("c-hybrid").textContent = `$${hybridDie.toFixed(2)} / chip`;
    document.getElementById("c-os").textContent = `$${osDie.toFixed(2)} / chip`;
    document.getElementById("c-slot").textContent = `$${Math.round(directSlot).toLocaleString()} / slot`;

    const buckets = [
      { name: "Masks + MDP", val: masksMdp, color: "#38bdf8" },
      { name: `Wafer Fab (${wafers}w)`, val: waferFab, color: "#6366f1" },
      { name: "Free Exp. Met.", val: expSub, color: "#34d399" },
      { name: "Probe + Saw", val: probeSaw, color: "#a78bfa" },
      { name: "QFN-48 + Ship", val: qfnPack, color: "#fbbf24" },
    ];
    const bar = document.getElementById("cost-stacked-bar");
    const leg = document.getElementById("cost-legend");
    if (bar && leg) {
      bar.innerHTML = buckets
        .map((b) => `<div class="bar-seg" style="width:${((b.val / directSlot) * 100).toFixed(1)}%;background:${b.color};" title="${b.name}: $${Math.round(b.val)}"></div>`)
        .join("");
      leg.innerHTML = buckets
        .map(
          (b) => `
          <div class="cost-legend-item">
            <div class="lbl"><span class="swatch" style="background:${b.color}"></span>${b.name}</div>
            <strong>$${Math.round(b.val)} <span style="font-size:11px;color:var(--dim);font-weight:400">($${(b.val / qty).toFixed(2)}/d)</span></strong>
          </div>`
        )
        .join("");
    }
  }

  function updateAll() {
    const dieMm = Number(slDie.value);
    const streetUm = Number(slStreet.value);
    const d0 = Number(slD0.value);
    const r = evaluateDie(dieMm, streetUm, d0);

    document.getElementById("out-die").textContent = `${dieMm.toFixed(2)} × ${dieMm.toFixed(2)} mm`;
    document.getElementById("out-street").textContent = `${streetUm} µm (pitch ${(dieMm + streetUm / 1000).toFixed(3)} mm)`;
    document.getElementById("out-d0").textContent = `${d0.toFixed(1)} defects/cm²`;

    document.getElementById("k-core").textContent = `${r.core.toFixed(2)} mm² (${r.coreEff.toFixed(0)}%)`;
    document.getElementById("k-gates").textContent = `~${r.gf180GatesK}k GF180 · ~${(r.sky130GatesK / 1000).toFixed(2)}M SKY130`;
    document.getElementById("k-yield").textContent = `${(r.y * 100).toFixed(1)}% → ${r.kgdScanner} KGD (25w)`;
    document.getElementById("k-be").textContent = `$${Math.round(r.beTile).toLocaleString()} / tile (SLX)`;

    LITHO_FLEETS.forEach((f) => {
      const el = document.getElementById(`reticle-${f.key}`);
      if (el) renderReticleSVG(el, f, dieMm, streetUm / 1000.0, r.packs[f.key]);
    });
    const qfnEl = document.getElementById("qfn-viz");
    if (qfnEl) renderQfnSVG(qfnEl, dieMm, r.qfn);

    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.classList.toggle("active", Math.abs(Number(btn.dataset.die) - dieMm) < 0.015);
    });

    renderComparisonTable(streetUm, d0, dieMm);
    updateCostPerDie(r);
  }

  slDie?.addEventListener("input", updateAll);
  slStreet?.addEventListener("input", updateAll);
  slD0?.addEventListener("input", updateAll);
  slQty?.addEventListener("input", updateAll);
  slShuttles?.addEventListener("input", updateAll);

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      slDie.value = btn.dataset.die;
      updateAll();
    });
  });

  updateAll();
});
