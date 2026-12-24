// SPDX-License-Identifier: Apache-2.0
// Interactive 5-stage Three.js Reticle-to-KGD 3D explainer for universalfoundries.org.
// Live unit-economics HUD mirrors models/mpw_model.py + models/mpw_assumptions.json.

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const STAGES = [
  {
    id: 0,
    tag: "Stage 01 · Standardized-Tile Reticle",
    title: "Standardized Tiles — Unsold Slots Train Mask OPC, PDKs & Free IP",
    body: "A single 6025 photomask packs 63 standardized 3.48 mm tiles (7 × 9) — or up to 252 tartan sub-tiles — on a clockwork cadence. Paid customer tiles glow cyan; every unsold ramp-up slot automatically fills in emerald with agent-designed mask-optimization (OPC/ILT) gauges, SPICE sweeps, and free silicon-proven open IP blocks.",
    agent: "Open-PDK CI/CD (KLayout/OASIS) + differentiable OPC/ILT (calibrated on live stepper CD-SEM contours at $0 extra raster SLX write time) cuts weeks of manual CAD/mask review to <48 hrs.",
    camPos: [0.0, 3.6, 5.2],
    camTarget: [0.0, 1.35, 0.0],
  },
  {
    id: 1,
    tag: "Stage 02 · Full 25-Wafer Cassette",
    title: "One Full 25-Wafer Cassette = 650 Raw Dies per Tile",
    body: "200 mm furnaces and wet benches are built around 25-wafer cassettes. Running one full cassette per shuttle avoids dummy-wafer waste and prints 650 raw dies per customer tile — while photomasks (not silicon wafers) drive shuttle cost.",
    agent: "Open SEMI T7 OCR wafer genealogy + event-driven RL Q-time dispatcher guides operator tablets (and Year 4 night-shift humanoids) across bays with zero $20–50M ceiling OHT.",
    camPos: [4.6, 3.1, 4.9],
    camTarget: [0.0, 0.1, 0.0],
  },
  {
    id: 2,
    tag: "Stage 03 · Lean Heterogeneous Fab + AI Control Plane",
    title: "Donated Legacy Tools Unified by Streaming Sensor Telemetry",
    body: "Skip $20M–$50M of rigid OHT cassette rails. Mismatched donated 200 mm tools stream OES plasma, RF V/I, and pump-vibration data into one Unified Namespace — while a hardwired SEMI S2 safety interlock ring stays air-gapped from AI software.",
    agent: "Open secsgem / SEMI E179 gateways + 20–50 Hz OES/RF/RGA DAQ match mismatched chambers, cut send-ahead pilot wafers & metrology queues via GAT Virtual Metrology, and catch pump/arc faults early.",
    camPos: [-5.2, 4.4, 5.6],
    camTarget: [0.0, 0.4, 0.0],
  },
  {
    id: 3,
    tag: "Stage 04 · Automated Wafer Probe & KGD Sorting",
    title: "Live at 20%–50% Raw Yield, Ship 100% Tested Known Good Dies",
    body: "Because every tile shares a standard padring & BIST harness, one automated wafer prober tests every design on the 63-tile reticle and picks only verified emerald Known Good Dies into customer waffle trays. Drag the Yield slider below to see the surplus live.",
    agent: "Open Stage 3 FPGA/SCPI shared-padring prober + OASIS tartan saw compiler + KLARF-driven KGD wire-bonder zero out per-project test/assembly NRE and avoid packaging dead dies.",
    camPos: [3.2, 4.2, 4.8],
    camTarget: [0.9, 0.1, 0.0],
  },
  {
    id: 4,
    tag: "Stage 05 · Self-Improving Open Foundry Flywheel",
    title: "Defect Maps & Telemetry Feed the Next Shuttle's Experiments",
    body: "Every die failure, CD-SEM contour, and stepper/chamber drift trace flows back into the AI planner to design the next shuttle's emerald tiles — tightening in-house mask OPC/ILT, SPICE accuracy, and yield over time while publishing open recipes and free silicon-proven IP blocks.",
    agent: "Closed-loop stepper-to-mask OPC/ILT + public Parquet/KLARF/STDF wafer-genealogy lets internal and external AI agents widen 180 nm process windows and push existing KrF tools toward 130 nm.",
    camPos: [0.0, 3.2, 6.8],
    camTarget: [0.0, 0.85, 0.0],
  },
];

// Deterministic hash for stable spatial die map when dragging the yield slider
function dieHash(ix, iz) {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

// Mirrors models/mpw_model.py + models/mpw_assumptions.json exactly
function computeMpwMetrics(paidFillPct, yieldPct, maskMode) {
  const allocatable = 60; // 7 x 9 = 63 tiles of 3.48 x 3.48 mm, less 3 PCM
  const pcm = 3;
  const wafers = 25;
  const shots = 26;
  const tilePrice = 2500;
  const waferCost = wafers * 450; // $11,250
  const maskCost = maskMode === "slx" ? 9200 : 75000;

  const paidTiles = Math.round(allocatable * (paidFillPct / 100));
  const expTiles = allocatable - paidTiles + pcm;
  const shuttleRev = paidTiles * tilePrice;
  const tapeoutBackend = 1500 + paidTiles * (100 + 440);
  const expMetrology = expTiles * 250;
  const totalDirect = maskCost + waferCost + tapeoutBackend + expMetrology;
  const contrib = shuttleRev - totalDirect;
  const marginPct = shuttleRev > 0 ? (contrib / shuttleRev) * 100 : 0;
  const goodDiesPerTile = Math.round(shots * wafers * (yieldPct / 100));
  const freeRdShadow = expTiles * 2000;

    const leadDays = maskMode === "slx" ? 2 : 21;
    const totalTatDays = 1 + leadDays + 18 + 5; // 1d MDP + masks + 18d hot-lot fab + 5d KGD probe/pack
    return {
      paidTiles,
      expTiles,
      shuttleRev,
      contrib,
      marginPct,
      goodDiesPerTile,
      freeRdShadow,
      surplusVs50: goodDiesPerTile / 50,
      leadDays,
      totalTatDays,
    };
}

function fmtUsd(v) {
  const sign = v < 0 ? "-" : "";
  const a = Math.abs(v);
  if (a >= 1_000_000) return `${sign}$${(a / 1_000_000).toFixed(2)}M`;
  return `${sign}$${Math.round(a).toLocaleString()}`;
}

export function initExplainer() {
  const canvas = document.getElementById("scene-canvas");
  if (!canvas) return;

  const state = {
    stage: 0,
    paidFillPct: 70,
    yieldPct: 35,
    maskMode: "slx",
  };

  // --- Renderer & Scene ---
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    console.warn("WebGL unavailable:", err);
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, 1.4, 0.1, 100);
  camera.position.set(...STAGES[0].camPos);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 2.6;
  controls.maxDistance = 12.5;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.target.set(...STAGES[0].camTarget);

  // --- Lighting ---
  scene.add(new THREE.AmbientLight(0x94a3b8, 0.75));

  const keyLight = new THREE.DirectionalLight(0x7dd3fc, 2.2);
  keyLight.position.set(5, 8, 5);
  scene.add(keyLight);

  const warmRim = new THREE.DirectionalLight(0xfbbf24, 1.35);
  warmRim.position.set(-6, 5, -4);
  scene.add(warmRim);

  const emBounce = new THREE.PointLight(0x34d399, 1.6, 14);
  emBounce.position.set(0, 2.2, 2.2);
  scene.add(emBounce);

  // Subtle cleanroom reference grid
  const grid = new THREE.GridHelper(16, 32, 0x1e293b, 0x0f172a);
  grid.position.y = -1.55;
  scene.add(grid);

  // =========================================================================
  // 1. 200 mm Iridescent Silicon Wafer + Live Yield Die Map
  // =========================================================================
  const waferGroup = new THREE.Group();
  scene.add(waferGroup);

  const waferRadius = 2.25;
  const waferBase = new THREE.Mesh(
    new THREE.CylinderGeometry(waferRadius, waferRadius, 0.07, 72),
    new THREE.MeshPhysicalMaterial({
      color: 0x0f1c2e,
      metalness: 0.85,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      iridescence: 0.85,
      iridescenceIOR: 1.45,
    })
  );
  waferGroup.add(waferBase);

  // Subtle rim ring
  const waferRim = new THREE.Mesh(
    new THREE.TorusGeometry(waferRadius, 0.018, 12, 72),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 })
  );
  waferRim.rotation.x = Math.PI / 2;
  waferRim.position.y = 0.036;
  waferGroup.add(waferRim);

  // Populate circular 200 mm wafer with micro-dies for live KGD yield map
  const dieCoords = [];
  const step = 0.24;
  for (let gx = -8; gx <= 8; gx++) {
    for (let gz = -8; gz <= 8; gz++) {
      const x = gx * step;
      const z = gz * step;
      if (Math.hypot(x, z) <= waferRadius - 0.22) {
        dieCoords.push({ x, z, h: dieHash(gx, gz) });
      }
    }
  }

  const dieGeo = new THREE.BoxGeometry(0.185, 0.025, 0.185);
  const dieMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.35,
    roughness: 0.3,
  });
  const dieMesh = new THREE.InstancedMesh(dieGeo, dieMat, dieCoords.length);
  dieMesh.position.y = 0.048;
  const dummy = new THREE.Object3D();
  dieCoords.forEach((d, i) => {
    dummy.position.set(d.x, 0, d.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    dieMesh.setMatrixAt(i, dummy.matrix);
  });
  dieMesh.instanceMatrix.needsUpdate = true;
  waferGroup.add(dieMesh);

  // =========================================================================
  // 2. Floating 6025 Chrome-on-Quartz Reticle (7x9 = 63 Standardized 3.48 mm Tiles)
  // =========================================================================
  const reticleGroup = new THREE.Group();
  reticleGroup.position.set(0, 1.75, 0);
  scene.add(reticleGroup);

  const quartzPlate = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 0.08, 2.95),
    new THREE.MeshPhysicalMaterial({
      color: 0x0c192b,
      metalness: 0.1,
      roughness: 0.08,
      transmission: 0.55,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
    })
  );
  reticleGroup.add(quartzPlate);

  const reticleBorder = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.67, 0.09, 2.97)),
    new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 })
  );
  reticleGroup.add(reticleBorder);

  const reticleTiles = [];
  const cols = 7;
  const rows = 9;
  const tilePitch = 0.31;
  const pcmIdx = [0, 31, 62]; // two corners + centre
  const tileGeo = new THREE.BoxGeometry(0.26, 0.03, 0.26);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const mat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.45,
        metalness: 0.4,
        roughness: 0.25,
      });
      const tile = new THREE.Mesh(tileGeo, mat);
      tile.position.set((c - (cols - 1) / 2) * tilePitch, 0.055, (r - (rows - 1) / 2) * tilePitch);
      reticleGroup.add(tile);
      reticleTiles.push({ mesh: tile, mat, idx });
    }
  }

  // Exposure cone between reticle and wafer (Stages 0 & 1)
  const exposureCone = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 0.42, 1.65, 4, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  exposureCone.rotation.y = Math.PI / 4;
  exposureCone.position.set(0, 0.88, 0);
  scene.add(exposureCone);

  // =========================================================================
  // 3. Stage 2: 25-Wafer Cleanroom Cassette
  // =========================================================================
  const cassetteGroup = new THREE.Group();
  cassetteGroup.position.set(0, -0.35, 0);
  cassetteGroup.visible = false;
  scene.add(cassetteGroup);

  const cassWaferGeo = new THREE.CylinderGeometry(1.45, 1.45, 0.028, 48);
  const cassWaferMat = new THREE.MeshPhysicalMaterial({
    color: 0x162a45,
    metalness: 0.85,
    roughness: 0.22,
    iridescence: 0.65,
  });
  for (let w = 0; w < 25; w++) {
    const wMesh = new THREE.Mesh(cassWaferGeo, cassWaferMat);
    wMesh.position.y = (w - 12) * 0.085;
    cassetteGroup.add(wMesh);
  }
  const cassShell = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(3.25, 2.42, 3.25)),
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
  );
  cassetteGroup.add(cassShell);

  // =========================================================================
  // 4. Stage 3: Heterogeneous Donated Tool Bay + Telemetry + Safety Ring
  // =========================================================================
  const fabBayGroup = new THREE.Group();
  fabBayGroup.visible = false;
  scene.add(fabBayGroup);

  const toolSpecs = [
    { pos: [-2.8, -0.55, -1.8], size: [1.3, 1.9, 1.2], color: 0x38bdf8 }, // Litho / Stepper
    { pos: [2.8, -0.7, -1.7], size: [1.6, 1.6, 1.1], color: 0x34d399 },   // Plasma Etch (OES + RF)
    { pos: [-2.7, -0.6, 1.9], size: [1.1, 1.8, 1.5], color: 0xfbbf24 },   // Furnace / CVD
    { pos: [2.7, -0.8, 1.8], size: [1.4, 1.4, 1.3], color: 0xa78bfa },    // Metrology / Pump PdM
  ];

  const telemetryPackets = [];
  toolSpecs.forEach((spec) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(...spec.size),
      new THREE.MeshStandardMaterial({
        color: 0x111c2e,
        metalness: 0.5,
        roughness: 0.4,
      })
    );
    box.position.set(...spec.pos);
    fabBayGroup.add(box);

    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(...spec.size)),
      new THREE.LineBasicMaterial({ color: spec.color, transparent: true, opacity: 0.85 })
    );
    edges.position.copy(box.position);
    fabBayGroup.add(edges);

    // Telemetry arc to central AI Unified Namespace core
    const start = new THREE.Vector3(spec.pos[0], spec.pos[1] + spec.size[1] * 0.5, spec.pos[2]);
    const mid = new THREE.Vector3(spec.pos[0] * 0.45, 2.15, spec.pos[2] * 0.45);
    const end = new THREE.Vector3(0, 1.55, 0);
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(28));
    const arcLine = new THREE.Line(
      arcGeo,
      new THREE.LineBasicMaterial({ color: spec.color, transparent: true, opacity: 0.5 })
    );
    fabBayGroup.add(arcLine);

    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 12, 12),
      new THREE.MeshBasicMaterial({ color: spec.color })
    );
    fabBayGroup.add(bead);
    telemetryPackets.push({ bead, curve, phase: Math.random() });
  });

  // Central AI Unified Namespace core + hardwired amber SEMI S2 safety interlock ring
  const unsCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 1),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.7,
      wireframe: true,
    })
  );
  unsCore.position.set(0, 1.55, 0);
  fabBayGroup.add(unsCore);

  const safetyRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.045, 16, 64),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.65,
      metalness: 0.7,
      roughness: 0.25,
    })
  );
  safetyRing.rotation.x = Math.PI / 2;
  safetyRing.position.set(0, 0.45, 0);
  fabBayGroup.add(safetyRing);

  // =========================================================================
  // 5. Stage 4: Automated Probe Bridge + Customer KGD Waffle Pack
  // =========================================================================
  const kgdGroup = new THREE.Group();
  kgdGroup.visible = false;
  scene.add(kgdGroup);

  const probeHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.55, 6),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.6,
      metalness: 0.8,
      roughness: 0.2,
    })
  );
  probeHead.rotation.x = Math.PI;
  probeHead.position.set(0, 0.6, 0);
  kgdGroup.add(probeHead);

  // Customer KGD waffle tray to the right of the wafer
  const trayGroup = new THREE.Group();
  trayGroup.position.set(3.25, 0.25, 0);
  kgdGroup.add(trayGroup);

  const trayBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.1, 1.45),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4, roughness: 0.4 })
  );
  trayGroup.add(trayBase);
  trayGroup.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.47, 0.12, 1.47)),
      new THREE.LineBasicMaterial({ color: 0x34d399 })
    )
  );

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const kDie = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.04, 0.18),
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x10b981,
          emissiveIntensity: 0.5,
        })
      );
      kDie.position.set((c - 2) * 0.25, 0.075, (r - 2) * 0.25);
      trayGroup.add(kDie);
    }
  }

  // Animated picked KGD die arcing from wafer -> customer tray
  const pickArc = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.4, 0.1, 0.2),
    new THREE.Vector3(1.85, 1.65, 0.1),
    new THREE.Vector3(3.25, 0.35, 0.0)
  );
  kgdGroup.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pickArc.getPoints(32)),
      new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.65 })
    )
  );
  const flyingDie = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.05, 0.2),
    new THREE.MeshBasicMaterial({ color: 0x6ee7b7 })
  );
  kgdGroup.add(flyingDie);

  // =========================================================================
  // 6. Stage 5: Self-Improving Flywheel Feedback Loops
  // =========================================================================
  const flywheelGroup = new THREE.Group();
  flywheelGroup.visible = false;
  scene.add(flywheelGroup);

  const flywheelBeads = [];
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rOuter = 2.65;
    const p0 = new THREE.Vector3(Math.cos(angle) * 1.4, 0.08, Math.sin(angle) * 1.4);
    const p1 = new THREE.Vector3(Math.cos(angle) * rOuter, 1.0, Math.sin(angle) * rOuter);
    const p2 = new THREE.Vector3(Math.cos(angle) * 0.9, 1.75, Math.sin(angle) * 0.9);
    const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
    flywheelGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)),
        new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.7 })
      )
    );
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x6ee7b7 })
    );
    flywheelGroup.add(bead);
    flywheelBeads.push({ bead, curve, phase: i * 0.25 });
  }

  // =========================================================================
  // Reactive Visual + HUD Updates
  // =========================================================================
  const colPaid = new THREE.Color(0x38bdf8);
  const colExp = new THREE.Color(0x34d399);
  const colPcm = new THREE.Color(0xfbbf24);
  const colGoodDie = new THREE.Color(0x34d399);
  const colFailDie = new THREE.Color(0x1e293b);

  function updateVisualsFromSliders() {
    const m = computeMpwMetrics(state.paidFillPct, state.yieldPct, state.maskMode);

    // Update reticle tiles: 3 PCM tiles (gold), next paidTiles = Customer (cyan), rest = Experiment (emerald)
    reticleTiles.forEach(({ mat, idx }) => {
      if (pcmIdx.includes(idx)) {
        mat.color.copy(colPcm);
        mat.emissive.setHex(0xd97706);
        mat.emissiveIntensity = 0.55;
      } else {
        const slotIndex = idx - pcmIdx.filter((p) => p < idx).length; // 0..59
        if (slotIndex < m.paidTiles) {
          mat.color.copy(colPaid);
          mat.emissive.setHex(0x0284c7);
          mat.emissiveIntensity = 0.45;
        } else {
          mat.color.copy(colExp);
          mat.emissive.setHex(0x059669);
          mat.emissiveIntensity = 0.72;
        }
      }
    });

    // Update wafer KGD die map
    const yieldThreshold = state.yieldPct / 100;
    dieCoords.forEach((d, i) => {
      dieMesh.setColorAt(i, d.h < yieldThreshold ? colGoodDie : colFailDie);
    });
    if (dieMesh.instanceColor) dieMesh.instanceColor.needsUpdate = true;

    // Update HUD DOM
    const el = (id) => document.getElementById(id);
    if (el("fill-readout")) el("fill-readout").textContent = `${state.paidFillPct}% (${m.paidTiles} paid · ${m.expTiles} exp)`;
    if (el("yield-readout")) el("yield-readout").textContent = `${state.yieldPct}% raw yield`;
    if (el("kpi-tat")) {
      el("kpi-tat").textContent =
        m.totalTatDays < 30 ? `~${m.totalTatDays} days (<1 mo)` : `~${m.totalTatDays} days`;
      el("kpi-tat").className = `kpi-val ${m.totalTatDays < 30 ? "good" : "warn"}`;
    }
    if (el("kpi-kgd")) {
      el("kpi-kgd").textContent = `${m.goodDiesPerTile.toLocaleString()} dies (${m.surplusVs50.toFixed(1)}×)`;
      el("kpi-kgd").className = `kpi-val ${m.goodDiesPerTile >= 50 ? "good" : "warn"}`;
    }
    if (el("kpi-margin")) {
      el("kpi-margin").textContent = `${m.marginPct.toFixed(1)}% (${fmtUsd(m.contrib)})`;
      el("kpi-margin").className = `kpi-val ${m.contrib >= 0 ? "accent" : "warn"}`;
    }
    if (el("kpi-rd")) {
      el("kpi-rd").textContent = `${fmtUsd(m.freeRdShadow)} / shuttle`;
    }
  }

  let targetCamPos = new THREE.Vector3(...STAGES[0].camPos);
  let targetLookAt = new THREE.Vector3(...STAGES[0].camTarget);
  let isTransitioning = false;

  function setStage(idx) {
    state.stage = (idx + STAGES.length) % STAGES.length;
    const s = STAGES[state.stage];

    targetCamPos.set(...s.camPos);
    targetLookAt.set(...s.camTarget);
    isTransitioning = true;

    // Toggle stage assemblies
    reticleGroup.visible = state.stage === 0 || state.stage === 4;
    exposureCone.visible = state.stage === 0;
    waferGroup.visible = state.stage !== 1;
    cassetteGroup.visible = state.stage === 1;
    fabBayGroup.visible = state.stage === 2;
    kgdGroup.visible = state.stage === 3;
    flywheelGroup.visible = state.stage === 4;

    // Update UI text & active pills
    const tagEl = document.getElementById("stage-tag");
    const titleEl = document.getElementById("stage-title");
    const bodyEl = document.getElementById("stage-body");
    const agentEl = document.getElementById("stage-agent");
    const badgeEl = document.getElementById("viewport-badge-text");
    if (tagEl) tagEl.textContent = s.tag;
    if (titleEl) titleEl.textContent = s.title;
    if (bodyEl) bodyEl.textContent = s.body;
    if (agentEl) agentEl.textContent = s.agent;
    if (badgeEl) badgeEl.textContent = s.tag;

    document.querySelectorAll(".stage-pill").forEach((btn, i) => {
      btn.classList.toggle("active", i === state.stage);
    });
  }

  // Stop auto-lerp as soon as user manually drags the 3D scene
  controls.addEventListener("start", () => {
    isTransitioning = false;
  });

  // Bind UI controls
  document.querySelectorAll(".stage-pill").forEach((btn) => {
    btn.addEventListener("click", () => setStage(Number(btn.dataset.stage)));
  });
  document.getElementById("btn-prev-stage")?.addEventListener("click", () => setStage(state.stage - 1));
  document.getElementById("btn-next-stage")?.addEventListener("click", () => setStage(state.stage + 1));

  document.getElementById("slider-fill")?.addEventListener("input", (e) => {
    state.paidFillPct = Number(e.target.value);
    updateVisualsFromSliders();
  });
  document.getElementById("slider-yield")?.addEventListener("input", (e) => {
    state.yieldPct = Number(e.target.value);
    updateVisualsFromSliders();
  });
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.maskMode = btn.dataset.mode;
      document.querySelectorAll(".mode-btn").forEach((b) =>
        b.classList.toggle("active", b.dataset.mode === state.maskMode)
      );
      updateVisualsFromSliders();
    });
  });

  window.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
    if (e.key === "ArrowRight") setStage(state.stage + 1);
    if (e.key === "ArrowLeft") setStage(state.stage - 1);
  });

  // Responsive sizing
  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 720;
    const h = parent.clientHeight || 530;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener("resize", resize);

  // Initial sync
  updateVisualsFromSliders();
  setStage(0);

  // --- Animation Loop ---
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (isTransitioning) {
      camera.position.lerp(targetCamPos, 0.065);
      controls.target.lerp(targetLookAt, 0.065);
      if (camera.position.distanceTo(targetCamPos) < 0.025) {
        isTransitioning = false;
      }
    }

    // Gentle idle motion
    waferGroup.rotation.y = t * 0.14;
    if (reticleGroup.visible) {
      reticleGroup.position.y = 1.75 + Math.sin(t * 1.4) * 0.06;
      reticleGroup.rotation.y = Math.sin(t * 0.35) * 0.18;
    }
    if (cassetteGroup.visible) {
      cassetteGroup.rotation.y = t * 0.22;
    }
    if (fabBayGroup.visible) {
      unsCore.rotation.y = t * 0.9;
      unsCore.rotation.x = t * 0.45;
      safetyRing.rotation.z = -t * 0.3;
      telemetryPackets.forEach((p) => {
        const u = (t * 0.45 + p.phase) % 1;
        p.bead.position.copy(p.curve.getPoint(u));
      });
    }
    if (kgdGroup.visible) {
      probeHead.position.x = Math.cos(t * 1.5) * 1.1;
      probeHead.position.z = Math.sin(t * 1.1) * 1.1;
      probeHead.position.y = 0.52 + Math.sin(t * 6.0) * 0.05;
      const u = (t * 0.55) % 1;
      flyingDie.position.copy(pickArc.getPoint(u));
      flyingDie.rotation.y = t * 2.4;
    }
    if (flywheelGroup.visible) {
      flywheelBeads.forEach((b) => {
        const u = (t * 0.4 + b.phase) % 1;
        b.bead.position.copy(b.curve.getPoint(u));
      });
    }

    controls.update();
    renderer.render(scene, camera);
  }
  animate();
}
