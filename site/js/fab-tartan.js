// SPDX-License-Identifier: Apache-2.0
// The die-size (tartan) and carrier-board drawings below the fab tour.

import { FAB_TOUR_DATA } from "./fab-tour-data.js";

const SVG_NS = "http://www.w3.org/2000/svg";

// ============================================================================
// Interactive Tartan Straight-Scribe Reticle & 0.1" COB Castellated Visualizer
// ============================================================================
export function initTartanAndCobVisualizer(initParams, jumpToStationFn) {
  const tc = FAB_TOUR_DATA.tartan_and_cob;
  if (!tc) return;
  const retSvg = document.getElementById("tartan-reticle-svg");
  const cobSvg = document.getElementById("cob-carrier-svg");
  if (!retSvg || !cobSvg) return;

  const initialPreset = tc.presets.find((p) => p.id === initParams.presetId) || tc.presets[0];
  const initialTier = tc.cell_tiers.find((t) => t.id === initParams.tierId) || tc.cell_tiers[2]; // default showcase: quad or clicked cell

  const vizState = {
    presetId: initialPreset.id,
    splitCols: new Set(initialPreset.split_cols),
    splitRows: new Set(initialPreset.split_rows),
    selectedTierId: initParams.tierId ? initialTier.id : "half",
    peelEpoxy: false,
  };

  // Preset buttons
  const presetBar = document.getElementById("tartan-preset-bar");
  function renderPresetButtons() {
    if (!presetBar) return;
    presetBar.innerHTML = "";
    tc.presets.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `t-btn ${vizState.presetId === p.id ? "active" : ""}`;
      btn.textContent = p.label.split(" (")[0];
      btn.title = p.label;
      btn.addEventListener("click", () => {
        vizState.presetId = p.id;
        vizState.splitCols = new Set(p.split_cols);
        vizState.splitRows = new Set(p.split_rows);
        renderTartanReticle();
        renderPresetButtons();
      });
      presetBar.appendChild(btn);
    });
  }

  function renderTartanReticle() {
    retSvg.innerHTML = "";
    const [COLS, ROWS] = tc.reticle_grid; // 7 x 9
    const padL = 54;
    const padT = 46;
    const cellW = 56;
    const cellH = 44;
    const gridW = COLS * cellW;
    const gridH = ROWS * cellH;

    // Outer quartz/chrome reticle border
    const frame = document.createElementNS(SVG_NS, "rect");
    frame.setAttribute("x", String(padL - 8));
    frame.setAttribute("y", String(padT - 8));
    frame.setAttribute("width", String(gridW + 16));
    frame.setAttribute("height", String(gridH + 16));
    frame.setAttribute("fill", "rgba(15, 23, 42, 0.32)");
    frame.setAttribute("stroke", "#475569");
    frame.setAttribute("stroke-width", "1.6");
    retSvg.appendChild(frame);

    // Clickable Column Split Headers (C1..C7)
    for (let c = 0; c < COLS; c++) {
      const isSplit = vizState.splitCols.has(c);
      const gx = padL + c * cellW;
      const g = document.createElementNS(SVG_NS, "g");
      g.style.cursor = "pointer";

      const pill = document.createElementNS(SVG_NS, "rect");
      pill.setAttribute("x", String(gx + 3));
      pill.setAttribute("y", "8");
      pill.setAttribute("width", String(cellW - 6));
      pill.setAttribute("height", "24");
      pill.setAttribute("fill", isSplit ? "rgba(167, 139, 250, 0.25)" : "rgba(148, 163, 184, 0.14)");
      pill.setAttribute("stroke", isSplit ? "#a78bfa" : "#64748b");
      pill.setAttribute("stroke-width", isSplit ? "1.8" : "1");
      g.appendChild(pill);

      const lbl = document.createElementNS(SVG_NS, "text");
      lbl.setAttribute("x", String(gx + cellW / 2));
      lbl.setAttribute("y", "24");
      lbl.setAttribute("text-anchor", "middle");
      lbl.setAttribute("fill", "currentColor");
      lbl.setAttribute("font-family", "IBM Plex Mono, monospace");
      lbl.setAttribute("font-size", "10.5");
      lbl.setAttribute("font-weight", "700");
      lbl.textContent = isSplit ? `C${c + 1} · ÷2` : `C${c + 1} · 1×`;
      g.appendChild(lbl);

      g.addEventListener("click", () => {
        if (vizState.splitCols.has(c)) vizState.splitCols.delete(c);
        else vizState.splitCols.add(c);
        vizState.presetId = "custom";
        renderTartanReticle();
        renderPresetButtons();
      });
      retSvg.appendChild(g);
    }

    // Clickable Row Split Headers (R1..R9)
    for (let r = 0; r < ROWS; r++) {
      const isSplit = vizState.splitRows.has(r);
      const gy = padT + r * cellH;
      const g = document.createElementNS(SVG_NS, "g");
      g.style.cursor = "pointer";

      const pill = document.createElementNS(SVG_NS, "rect");
      pill.setAttribute("x", "4");
      pill.setAttribute("y", String(gy + 3));
      pill.setAttribute("width", "42");
      pill.setAttribute("height", String(cellH - 6));
      pill.setAttribute("fill", isSplit ? "rgba(167, 139, 250, 0.25)" : "rgba(148, 163, 184, 0.14)");
      pill.setAttribute("stroke", isSplit ? "#a78bfa" : "#64748b");
      pill.setAttribute("stroke-width", isSplit ? "1.8" : "1");
      g.appendChild(pill);

      const lbl = document.createElementNS(SVG_NS, "text");
      lbl.setAttribute("x", "25");
      lbl.setAttribute("y", String(gy + cellH / 2 + 4));
      lbl.setAttribute("text-anchor", "middle");
      lbl.setAttribute("fill", "currentColor");
      lbl.setAttribute("font-family", "IBM Plex Mono, monospace");
      lbl.setAttribute("font-size", "10");
      lbl.setAttribute("font-weight", "700");
      lbl.textContent = isSplit ? `R${r + 1}÷2` : `R${r + 1}`;
      g.appendChild(lbl);

      g.addEventListener("click", () => {
        if (vizState.splitRows.has(r)) vizState.splitRows.delete(r);
        else vizState.splitRows.add(r);
        vizState.presetId = "custom";
        renderTartanReticle();
        renderPresetButtons();
      });
      retSvg.appendChild(g);
    }

    // Populate sub-tiles across the 7 x 9 tartan grid
    let fullCount = 0;
    let halfCount = 0;
    let quadCount = 0;
    let tileIdx = 0;
    const pcmCoords = new Set(["0,0", "3,4", "6,8"]);

    for (let r = 0; r < ROWS; r++) {
      const rSub = vizState.splitRows.has(r) ? 2 : 1;
      for (let c = 0; c < COLS; c++) {
        const cSub = vizState.splitCols.has(c) ? 2 : 1;
        const subW = cellW / cSub;
        const subH = cellH / rSub;

        let tierId = "full";
        if (cSub === 2 && rSub === 2) {
          tierId = "quad";
          quadCount += 4;
        } else if (cSub === 2 || rSub === 2) {
          tierId = "half";
          halfCount += 2;
        } else {
          fullCount += 1;
        }

        for (let sr = 0; sr < rSub; sr++) {
          for (let sc = 0; sc < cSub; sc++) {
            tileIdx++;
            const x = padL + c * cellW + sc * subW + 2.4;
            const y = padT + r * cellH + sr * subH + 2.4;
            const w = Math.max(4, subW - 4.8);
            const h = Math.max(4, subH - 4.8);

            const isPcm = sr === 0 && sc === 0 && pcmCoords.has(`${c},${r}`);
            const isOpenFill = !isPcm && tileIdx % 9 === 0;
            const isOpcFill = isOpenFill && tileIdx % 18 === 0;

            let fill = "#38bdf8";
            if (isPcm) fill = "#f97316";
            else if (isOpenFill) fill = "#34d399";
            else if (tierId === "half") fill = "#a78bfa";
            else if (tierId === "quad") fill = "#fbbf24";

            const isActiveTier = vizState.selectedTierId === tierId;
            const rect = document.createElementNS(SVG_NS, "rect");
            rect.setAttribute("x", String(x));
            rect.setAttribute("y", String(y));
            rect.setAttribute("width", String(w));
            rect.setAttribute("height", String(h));
            rect.setAttribute("fill", fill);
            rect.setAttribute("fill-opacity", isActiveTier ? "0.46" : "0.24");
            rect.setAttribute("stroke", fill);
            rect.setAttribute("stroke-width", isActiveTier ? "1.7" : "1.0");
            rect.style.cursor = "pointer";
            rect.addEventListener("click", () => {
              vizState.selectedTierId = tierId;
              renderTartanReticle();
              renderCobCarrier();
            });
            retSvg.appendChild(rect);

            if (w >= 26 && h >= 18) {
              const t = document.createElementNS(SVG_NS, "text");
              t.setAttribute("x", String(x + w / 2));
              t.setAttribute("y", String(y + h / 2 + 3.5));
              t.setAttribute("text-anchor", "middle");
              t.setAttribute("fill", "currentColor");
              t.setAttribute("font-family", "IBM Plex Mono, monospace");
              t.setAttribute("font-size", tierId === "full" ? "9.5" : "8.4");
              t.setAttribute("font-weight", "600");
              t.style.pointerEvents = "none";
              t.textContent = isPcm ? "PCM" : isOpcFill ? "OPC" : isOpenFill ? "OPEN" : tierId.toUpperCase();
              retSvg.appendChild(t);
            }
          }
        }
      }
    }

    // Draw continuous EDGE-TO-EDGE straight diamond-saw kerf lines extending beyond all 4 reticle walls!
    const vertCuts = [];
    for (let c = 0; c <= COLS; c++) {
      vertCuts.push({ x: padL + c * cellW, half: false });
      if (c < COLS && vizState.splitCols.has(c)) {
        vertCuts.push({ x: padL + c * cellW + cellW / 2, half: true });
      }
    }
    const horizCuts = [];
    for (let r = 0; r <= ROWS; r++) {
      horizCuts.push({ y: padT + r * cellH, half: false });
      if (r < ROWS && vizState.splitRows.has(r)) {
        horizCuts.push({ y: padT + r * cellH + cellH / 2, half: true });
      }
    }

    vertCuts.forEach((vc) => {
      const ln = document.createElementNS(SVG_NS, "line");
      ln.setAttribute("x1", String(vc.x));
      ln.setAttribute("y1", String(padT - 12));
      ln.setAttribute("x2", String(vc.x));
      ln.setAttribute("y2", String(padT + gridH + 12));
      ln.setAttribute("stroke", vc.half ? "#f43f5e" : "#38bdf8");
      ln.setAttribute("stroke-width", vc.half ? "1.5" : "1.1");
      ln.setAttribute("stroke-dasharray", vc.half ? "4 2" : "2 2");
      ln.setAttribute("opacity", "0.85");
      ln.style.pointerEvents = "none";
      retSvg.appendChild(ln);
    });

    horizCuts.forEach((hc) => {
      const ln = document.createElementNS(SVG_NS, "line");
      ln.setAttribute("x1", String(padL - 10));
      ln.setAttribute("y1", String(hc.y));
      ln.setAttribute("x2", String(padL + gridW + 12));
      ln.setAttribute("y2", String(hc.y));
      ln.setAttribute("stroke", hc.half ? "#f43f5e" : "#38bdf8");
      ln.setAttribute("stroke-width", hc.half ? "1.5" : "1.1");
      ln.setAttribute("stroke-dasharray", hc.half ? "4 2" : "2 2");
      ln.setAttribute("opacity", "0.85");
      ln.style.pointerEvents = "none";
      retSvg.appendChild(ln);
    });

    // Bottom caption inside SVG (compact width so 462 px viewBox never clips)
    const cap = document.createElementNS(SVG_NS, "text");
    cap.setAttribute("x", String(padL + gridW / 2));
    cap.setAttribute("y", String(padT + gridH + 27));
    cap.setAttribute("text-anchor", "middle");
    cap.setAttribute("fill", "currentColor");
    cap.setAttribute("opacity", "0.84");
    cap.setAttribute("font-family", "IBM Plex Mono, monospace");
    cap.setAttribute("font-size", "9.6");
    cap.textContent = `25×33 mm Reticle · ${vertCuts.length}V + ${horizCuts.length}H Straight Cuts · 0 Stop-Cuts`;
    retSvg.appendChild(cap);

    // Update KPI readouts & preset note
    const totalSlots = fullCount + halfCount + quadCount;
    const { wafers, shots } = FAB_TOUR_DATA.plan.run;
    const rawDies = totalSlots * shots;
    const activePreset = tc.presets.find((p) => p.id === vizState.presetId);
    const noteEl = document.getElementById("tartan-preset-note");
    if (noteEl) {
      noteEl.textContent = activePreset
        ? activePreset.note
        : `Custom Tartan Split (${vizState.splitCols.size} halved cols, ${vizState.splitRows.size} halved rows): every 80 µm diamond-saw pass still runs straight edge-to-edge across the entire 200 mm wafer with zero stop-cuts.`;
    }

    const kpiEl = document.getElementById("tartan-kpi-strip");
    if (kpiEl) {
      kpiEl.innerHTML = `
        <div class="spec-cell"><span>Slots / Reticle</span><strong>${totalSlots} independent tiles</strong></div>
        <div class="spec-cell"><span>Full / Half / Quad Mix</span><strong>${fullCount}F · ${halfCount}H · ${quadCount}Q</strong></div>
        <div class="spec-cell"><span>Diamond Saw Passes</span><strong>${vertCuts.length}V + ${horizCuts.length}H (0 stop-cuts)</strong></div>
        <div class="spec-cell"><span>One ${wafers}-Wafer Run</span><strong>${rawDies.toLocaleString()} raw dies (${shots} a slot)</strong></div>
      `;
    }
  }

  // Right SVG: 21 x 51 mm 40-pin 0.1" COB Castellated Carrier Module
  const cobTierBar = document.getElementById("cob-tier-bar");
  const peelBtn = document.getElementById("btn-cob-cutaway");

  function renderCobCarrier() {
    const tier = tc.cell_tiers.find((t) => t.id === vizState.selectedTierId) || tc.cell_tiers[0];
    if (cobTierBar) {
      cobTierBar.innerHTML = "";
      tc.cell_tiers.forEach((t) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `t-btn ${t.id === tier.id ? "active" : ""}`;
        b.textContent = `${t.name} (${t.die_mm[0].toFixed(2)}×${t.die_mm[1].toFixed(2)} mm)`;
        b.addEventListener("click", () => {
          vizState.selectedTierId = t.id;
          renderTartanReticle();
          renderCobCarrier();
        });
        cobTierBar.appendChild(b);
      });
    }
    if (peelBtn) {
      peelBtn.classList.toggle("toggle-on", vizState.peelEpoxy);
      peelBtn.textContent = vizState.peelEpoxy ? "Glob-Top: Cutaway" : "Peel Glob-Top";
    }

    cobSvg.innerHTML = "";
    // ViewBox 0 0 520 260 — PCB drawn horizontally: 440 px = 51 mm, 182 px = 21 mm (~8.63 px/mm)
    const pcbX = 40;
    const pcbY = 34;
    const pcbW = 440;
    const pcbH = 182;
    const cx = pcbX + pcbW / 2 + 12;
    const cy = pcbY + pcbH / 2;

    // PCB FR-4 body
    const board = document.createElementNS(SVG_NS, "rect");
    board.setAttribute("x", String(pcbX));
    board.setAttribute("y", String(pcbY));
    board.setAttribute("width", String(pcbW));
    board.setAttribute("height", String(pcbH));
    board.setAttribute("rx", "4");
    board.setAttribute("fill", "#064e3b");
    board.setAttribute("stroke", "#10b981");
    board.setAttribute("stroke-width", "2");
    cobSvg.appendChild(board);

    // 40 gold 0.1" (2.54 mm) castellated half-holes + breadboard header holes (20 top, 20 bottom)
    for (let i = 0; i < 20; i++) {
      const px = pcbX + 19 + i * 21.1;
      for (const isTop of [true, false]) {
        const edgeY = isTop ? pcbY : pcbY + pcbH;
        const holeY = isTop ? pcbY + 13 : pcbY + pcbH - 13;

        // Castellated edge gold pad
        const cast = document.createElementNS(SVG_NS, "rect");
        cast.setAttribute("x", String(px - 5.5));
        cast.setAttribute("y", String(isTop ? edgeY - 1 : edgeY - 6));
        cast.setAttribute("width", "11");
        cast.setAttribute("height", "7");
        cast.setAttribute("fill", "#fbbf24");
        cobSvg.appendChild(cast);

        // Through-hole gold ring for 0.1" header pins
        const ring = document.createElementNS(SVG_NS, "circle");
        ring.setAttribute("cx", String(px));
        ring.setAttribute("cy", String(holeY));
        ring.setAttribute("r", "5.2");
        ring.setAttribute("fill", "#022c22");
        ring.setAttribute("stroke", "#fbbf24");
        ring.setAttribute("stroke-width", "2.2");
        cobSvg.appendChild(ring);
      }
    }

    // Onboard support components on left side of carrier (SPI Flash, MEMS Osc, LDO/Caps, QR Genealogy, ESD arrays)
    const parts = [
      { x: pcbX + 20, y: cy - 42, w: 38, h: 28, lbl: "QSPI", sub: "FLASH", col: "#1e293b" },
      { x: pcbX + 20, y: cy + 12, w: 38, h: 26, lbl: "MEMS", sub: "CLK", col: "#1e293b" },
      { x: pcbX + 70, y: cy - 42, w: 30, h: 80, lbl: "SYS", sub: "ESD", col: "#334155" },
      { x: pcbX + pcbW - 68, y: cy - 42, w: 30, h: 80, lbl: "SYS", sub: "ESD", col: "#334155" },
      { x: pcbX + pcbW - 32, y: cy - 16, w: 24, h: 24, lbl: "QR", sub: "", col: "#f8fafc" },
    ];
    parts.forEach((pt) => {
      const r = document.createElementNS(SVG_NS, "rect");
      r.setAttribute("x", String(pt.x));
      r.setAttribute("y", String(pt.y));
      r.setAttribute("width", String(pt.w));
      r.setAttribute("height", String(pt.h));
      r.setAttribute("fill", pt.col);
      r.setAttribute("stroke", "#94a3b8");
      r.setAttribute("stroke-width", "1.1");
      cobSvg.appendChild(r);

      const t = document.createElementNS(SVG_NS, "text");
      t.setAttribute("x", String(pt.x + pt.w / 2));
      t.setAttribute("y", String(pt.y + pt.h / 2 + (pt.sub ? -1 : 3)));
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("fill", pt.col === "#f8fafc" ? "#0f172a" : "#e2e8f0");
      t.setAttribute("font-family", "IBM Plex Mono, monospace");
      t.setAttribute("font-size", "8.8");
      t.setAttribute("font-weight", "700");
      t.textContent = pt.lbl;
      cobSvg.appendChild(t);

      if (pt.sub) {
        const s = document.createElementNS(SVG_NS, "text");
        s.setAttribute("x", String(pt.x + pt.w / 2));
        s.setAttribute("y", String(pt.y + pt.h / 2 + 10));
        s.setAttribute("text-anchor", "middle");
        s.setAttribute("fill", "#34d399");
        s.setAttribute("font-family", "IBM Plex Mono, monospace");
        s.setAttribute("font-size", "8.2");
        s.textContent = pt.sub;
        cobSvg.appendChild(s);
      }
    });

    // Central COB Die Cavity & Universal Gold Bond-Finger Ring (magnified 1.9x for clear bond-wire inspection)
    const cavSize = 114;
    const cav = document.createElementNS(SVG_NS, "rect");
    cav.setAttribute("x", String(cx - cavSize / 2));
    cav.setAttribute("y", String(cy - cavSize / 2));
    cav.setAttribute("width", String(cavSize));
    cav.setAttribute("height", String(cavSize));
    cav.setAttribute("rx", "8");
    cav.setAttribute("fill", "#042f2e");
    cav.setAttribute("stroke", "#34d399");
    cav.setAttribute("stroke-width", "1.3");
    cobSvg.appendChild(cav);

    // Silicon Die scaled faithfully by tier_mm (3.48 -> 62 px, 1.70 -> 31 px)
    const scalePx = 17.8;
    const dieW = tier.die_mm[1] * scalePx; // horizontal display for half cell (3.48 x 1.70) or square
    const dieH = tier.die_mm[0] * scalePx;
    const dieColor = tier.id === "full" ? "#38bdf8" : tier.id === "half" ? "#a78bfa" : "#fbbf24";

    // 40 PCB wire-bond fingers + gold wires fanning in to the silicon die padring!
    const fingersPerSide = 10;
    for (let side = 0; side < 4; side++) {
      for (let k = 0; k < fingersPerSide; k++) {
        const frac = (k + 0.5) / fingersPerSide - 0.5;
        let fx = cx;
        let fy = cy;
        let dx = cx;
        let dy = cy;
        const ringHalf = 48;
        if (side === 0) {
          fx = cx + frac * 84;
          fy = cy - ringHalf;
          dx = cx + frac * (dieW - 6);
          dy = cy - dieH / 2 + 3;
        } else if (side === 1) {
          fx = cx + ringHalf;
          fy = cy + frac * 84;
          dx = cx + dieW / 2 - 3;
          dy = cy + frac * (dieH - 6);
        } else if (side === 2) {
          fx = cx + frac * 84;
          fy = cy + ringHalf;
          dx = cx + frac * (dieW - 6);
          dy = cy + dieH / 2 - 3;
        } else {
          fx = cx - ringHalf;
          fy = cy + frac * 84;
          dx = cx - dieW / 2 + 3;
          dy = cy + frac * (dieH - 6);
        }

        const finger = document.createElementNS(SVG_NS, "circle");
        finger.setAttribute("cx", String(fx));
        finger.setAttribute("cy", String(fy));
        finger.setAttribute("r", "2.1");
        finger.setAttribute("fill", "#fbbf24");
        cobSvg.appendChild(finger);

        const wire = document.createElementNS(SVG_NS, "line");
        wire.setAttribute("x1", String(dx));
        wire.setAttribute("y1", String(dy));
        wire.setAttribute("x2", String(fx));
        wire.setAttribute("y2", String(fy));
        wire.setAttribute("stroke", "#fcd34d");
        wire.setAttribute("stroke-width", "1.15");
        cobSvg.appendChild(wire);
      }
    }

    // Silicon Die + Slim Padring Core rectangle
    const dieRect = document.createElementNS(SVG_NS, "rect");
    dieRect.setAttribute("x", String(cx - dieW / 2));
    dieRect.setAttribute("y", String(cy - dieH / 2));
    dieRect.setAttribute("width", String(dieW));
    dieRect.setAttribute("height", String(dieH));
    dieRect.setAttribute("fill", "#0f172a");
    dieRect.setAttribute("stroke", dieColor);
    dieRect.setAttribute("stroke-width", "2");
    cobSvg.appendChild(dieRect);

    const dieTxt = document.createElementNS(SVG_NS, "text");
    dieTxt.setAttribute("x", String(cx));
    dieTxt.setAttribute("y", String(cy + 3.5));
    dieTxt.setAttribute("text-anchor", "middle");
    dieTxt.setAttribute("fill", dieColor);
    dieTxt.setAttribute("font-family", "IBM Plex Mono, monospace");
    dieTxt.setAttribute("font-size", tier.id === "quad" ? "8.5" : "9.5");
    dieTxt.setAttribute("font-weight", "700");
    dieTxt.textContent = tier.id.toUpperCase();
    cobSvg.appendChild(dieTxt);

    // Liquid Glob-Top Epoxy Dome (translucent dark cover unless cutaway is toggled)
    const dome = document.createElementNS(SVG_NS, "circle");
    dome.setAttribute("cx", String(cx));
    dome.setAttribute("cy", String(cy));
    dome.setAttribute("r", "54");
    dome.setAttribute("fill", "#090d16");
    dome.setAttribute("fill-opacity", vizState.peelEpoxy ? "0.06" : "0.48");
    dome.setAttribute("stroke", vizState.peelEpoxy ? "#38bdf8" : "#94a3b8");
    dome.setAttribute("stroke-width", "1.6");
    dome.setAttribute("stroke-dasharray", vizState.peelEpoxy ? "5 3" : "none");
    cobSvg.appendChild(dome);

    // Dimension callout below PCB (compact width so 520 px viewBox never clips)
    const dim = document.createElementNS(SVG_NS, "text");
    dim.setAttribute("x", "260");
    dim.setAttribute("y", "242");
    dim.setAttribute("text-anchor", "middle");
    dim.setAttribute("fill", "currentColor");
    dim.setAttribute("opacity", "0.84");
    dim.setAttribute("font-family", "IBM Plex Mono, monospace");
    dim.setAttribute("font-size", "9.6");
    dim.textContent = `21×51 mm 40-Pin 0.1" COB Module · ${tier.name} (${tier.die_mm[0].toFixed(2)}×${tier.die_mm[1].toFixed(2)} mm) · ${tier.pad_pitch_40_um} µm Pitch`;
    cobSvg.appendChild(dim);

    // Update COB Spec Grid
    const specEl = document.getElementById("cob-spec-grid");
    if (specEl) {
      specEl.innerHTML = `
        <div class="spec-cell"><span>Die &amp; Reticle Capacity</span><strong>${tier.die_mm[0].toFixed(2)} × ${tier.die_mm[1].toFixed(2)} mm · ${tier.projects_per_reticle}/reticle</strong></div>
        <div class="spec-cell"><span>Core Area (Std → Carrier ESD)</span><strong>${tier.core_area_std_ring_mm2.toFixed(2)} → ${tier.core_area_slim_ring_mm2.toFixed(2)} mm²</strong></div>
        <div class="spec-cell"><span>KGD Yield (Bring-Up → Mature)</span><strong>${tier.yield_bringup_pct}% → ${tier.yield_mature_pct}%</strong></div>
        <div class="spec-cell"><span>Direct COB Cost (100 / 1,000)</span><strong>$${tier.direct_cost_100_modules_usd.toFixed(2)} / $${tier.direct_cost_1000_modules_usd.toFixed(2)}</strong></div>
      `;
    }
  }

  peelBtn?.addEventListener("click", () => {
    vizState.peelEpoxy = !vizState.peelEpoxy;
    renderCobCarrier();
  });
  document.getElementById("btn-jump-tartan-saw")?.addEventListener("click", () => {
    jumpToStationFn("bay-7", "subtile-saw");
  });
  document.getElementById("btn-jump-cob-bay")?.addEventListener("click", () => {
    jumpToStationFn("bay-8", "cob-die-bonder");
  });

  renderPresetButtons();
  renderTartanReticle();
  renderCobCarrier();
}
