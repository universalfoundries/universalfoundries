// SPDX-License-Identifier: Apache-2.0
// The interactive 3D fab tour: scene, controls, map and side panel.
// Numbers come from fab-plan.js, words from fab-tour-data.js, positions from fab-layout.js and shapes from fab-equipment.js.
// Nothing in this file should need editing when the plan changes.

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  MaterialBank, addSensorAndSafetyRig, buildCleanroomHumanoid, buildEquipmentMesh, fitToSize, buildOperatorWithCart, makeBannerSprite,
} from "./fab-equipment.js";
import { FLOORPLAN, SIDES, fitView, spread, stopView, toolView } from "./fab-layout.js";
import { initTartanAndCobVisualizer } from "./fab-tartan.js";
import { FAB_TOUR_DATA, LAYOUT, buildChallengeIssueUrl, formatUsdRange } from "./fab-tour-data.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const PLAN = FAB_TOUR_DATA.plan;
const W = PLAN.words;
const { plant, inner, wall, views } = LAYOUT;
const middle = ([a, b]) => (a + b) / 2;
const thousands = (x) => (Math.round(x / 100) * 100).toLocaleString();

const BAY_SUBLABELS = {
  "bay-store": "N2 & Cold Vaults",
  "bay-0": `${W["usd:Mask shop"]} Mask Shop`,
  "bay-8": "0.1\" COB ($5–15M)",
  "bay-recv": "Dock & Airlock",
  "bay-7": "KGD & Tartan Saw",
  "bay-ship": "Dry-Pack & Ship",
};

function getBaySublabel(bay) {
  if (bay.toolCount) return `${bay.toolCount} of ${PLAN.tools} Tools`;
  return BAY_SUBLABELS[bay.id] || "Co-Located Wing";
}

function parseInitialParams() {
  const q = new URLSearchParams(window.location.search);
  const hasExplicitBayOrTool = Boolean(q.get("bay") || q.get("tool"));
  const hasExplicitStop = Boolean(q.get("stop"));
  let tourMode = "shuttle";
  const basement = q.get("floor")?.toUpperCase() === "B1";
  if (q.get("view") === "explore" || ((hasExplicitBayOrTool || basement) && !hasExplicitStop)) {
    tourMode = "explore";
  }
  const maxStopIdx = Math.max(0, FAB_TOUR_DATA.shuttle_stops.length - 1);
  return {
    tourMode,
    floor: q.get("floor") === "B1" || q.get("floor") === "b1" ? "B1" : "L1",
    xray: q.get("xray") === "1" || q.get("xray") === "true",
    humanoid: q.get("humanoid") === "1" || q.get("humanoid") === "true",
    compare: q.get("compare") === "1" || q.get("compare") === "true",
    stopIdx: Math.max(0, Math.min(maxStopIdx, (Number(q.get("stop")) || 1) - 1)),
    bayId: q.get("bay") || null,
    toolId: q.get("tool") || null,
    presetId: q.get("preset") || null,
    tierId: q.get("tier") || null,
  };
}

// ============================================================================
// Main Walkthrough Controller
// ============================================================================
function initFabTour() {
  const canvas = document.getElementById("fab-canvas");
  if (!canvas) return;

  const init = parseInitialParams();
  const state = {
    tourMode: init.tourMode,
    floor: init.floor,
    xray: init.xray,
    humanoid: init.humanoid,
    compare: init.compare,
    stopIdx: init.stopIdx,
    playing: false,
    playTimer: 0,
    selectedBayId: init.bayId || FAB_TOUR_DATA.shuttle_stops[init.stopIdx].bay_id,
    selectedItemId: init.toolId || null,
    selectedUnitIndex: 1,
  };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch (err) {
    console.warn("WebGL unavailable:", err);
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x070b13, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070b13, 0.36 / plant.width);

  const camera = new THREE.PerspectiveCamera(44, 1.5, 0.25, plant.width * 5);
  
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 3.2;
  controls.maxDistance = plant.width * 3;
  controls.maxPolarAngle = Math.PI * 0.492;
  controls.target.set(0, 0.5, 0);

  // Lighting
  scene.add(new THREE.AmbientLight(0xdbeafe, 0.95));
  scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.65));
  const sunKey = new THREE.DirectionalLight(0xf0f9ff, 1.75);
  sunKey.position.set(22, 42, 24);
  scene.add(sunKey);
  const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.0);
  rimLight.position.set(-30, 26, -20);
  scene.add(rimLight);
  const subfabFill = new THREE.PointLight(0xbae6fd, 2.2, plant.width, 0.8);
  subfabFill.position.set(0, -1.5, 6);
  scene.add(subfabFill);

  // Warm 580 nm yellow/amber point light illuminating Bay 2 Photolithography
  const amberLight1 = new THREE.PointLight(0xfbbf24, 3.2, 22, 1.4);
  const litho = LAYOUT.bays["bay-2"];
  amberLight1.position.set(middle(litho.x), 4.4, middle(litho.z));
  scene.add(amberLight1);

  const mats = new MaterialBank();
  const animHooks = { robots: [], boats: [], hoists: [], carousels: [], bondArms: [], reels: [] };
  const telemetryOrigins = [];
  const pickableMeshes = [];
  const instanceRegistry = new Map();

  // Floor root groups
  const l1Group = new THREE.Group();
  const b1Group = new THREE.Group();
  const xrayTelemetryGroup = new THREE.Group();
  const operatorGroup = new THREE.Group();
  const humanoidGroup = new THREE.Group();
  const compare300Group = new THREE.Group();
  scene.add(l1Group, b1Group, xrayTelemetryGroup, operatorGroup, humanoidGroup, compare300Group);

  // =========================================================================
  // 1. L1 Full-Plant Floor
  // =========================================================================
  const l1SlabMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.65,
    metalness: 0.2,
    transparent: true,
    opacity: 0.96,
  });
  const l1Slab = new THREE.Mesh(new THREE.BoxGeometry(plant.width, 0.22, plant.depth), l1SlabMat);
  l1Slab.position.y = -0.11;
  l1Group.add(l1Slab);

  const l1Grid = new THREE.GridHelper(plant.width, Math.round(plant.width / 2), 0x1e3a5f, 0x17253b);
  l1Grid.scale.z = plant.depth / plant.width;
  l1Grid.position.y = 0.01;
  l1Group.add(l1Grid);

  // Central aisle
  const aisleStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(inner.width, FLOORPLAN.aisle - 0.4),
    new THREE.MeshBasicMaterial({ color: 0x0c243d, transparent: true, opacity: 0.55 })
  );
  aisleStrip.rotation.x = -Math.PI / 2;
  aisleStrip.position.y = 0.018;
  l1Group.add(aisleStrip);

  for (const sz of [-0.5, 0.5].map((k) => k * (FLOORPLAN.aisle - 0.4))) {
    const laneLine = new THREE.Mesh(
      new THREE.PlaneGeometry(inner.width, 0.14),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
    );
    laneLine.rotation.x = -Math.PI / 2;
    laneLine.position.set(0, 0.024, sz);
    l1Group.add(laneLine);
  }

  // Service-chase bulkhead walls behind both rows
  const chaseWallMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    transparent: true,
    opacity: 0.42,
    roughness: 0.4,
  });
  for (const cz of [-wall, wall]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(inner.width, 3.4, 0.14), chaseWallMat);
    wall.position.set(0, 1.7, cz);
    l1Group.add(wall);
  }

  // Bay pads, colored perimeter lines, and overhead banners across all 12 L1 bays
  const bayMap = new Map(FAB_TOUR_DATA.bays.map((b) => [b.id, b]));
  FAB_TOUR_DATA.bays.forEach((bay) => {
    const [x0, x1] = bay.x;
    const [z0, z1] = bay.z;
    const w = x1 - x0;
    const d = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;

    const padColor = bay.lighting === "amber" ? 0x3b2606 : 0x111e33;
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.3, d - 0.3),
      new THREE.MeshBasicMaterial({ color: padColor, transparent: true, opacity: 0.7 })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(cx, 0.02, cz);
    l1Group.add(pad);

    const borderPts = [
      new THREE.Vector3(x0 + 0.15, 0.035, z0 + 0.15),
      new THREE.Vector3(x1 - 0.15, 0.035, z0 + 0.15),
      new THREE.Vector3(x1 - 0.15, 0.035, z1 - 0.15),
      new THREE.Vector3(x0 + 0.15, 0.035, z1 - 0.15),
      new THREE.Vector3(x0 + 0.15, 0.035, z0 + 0.15),
    ];
    l1Group.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(borderPts),
        new THREE.LineBasicMaterial({ color: new THREE.Color(bay.color) })
      )
    );

    const banner = makeBannerSprite(`${bay.num} · ${bay.short.toUpperCase()}`, getBaySublabel(bay), bay.color);
    banner.position.set(cx, 4.15, cz);
    l1Group.add(banner);
  });

  // Windows that pass plates from the store to the mask shop, and on to lithography
  for (const [wx, wz] of LAYOUT.windows) {
    const passWin = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 1.4, 2.2),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
    );
    passWin.position.set(wx, 1.3, wz);
    l1Group.add(passWin);
  }

  // =========================================================================
  // 2. Every tool and station, where the layout puts it. The floor under a tool shows which wafers it may touch.
  // =========================================================================
  LAYOUT.tools.forEach((t) => {
    const [px, , pz] = t.position;
    const { group: meshGroup, height } = fitToSize(buildEquipmentMesh(t.item.archetype, mats, animHooks), t);
    meshGroup.position.set(px, 0, pz);
    meshGroup.rotation.y = t.turn;

    if (t.side) {
      const mat = new THREE.Mesh(
        new THREE.PlaneGeometry(t.cell - 0.12, t.depth + 0.7),
        new THREE.MeshBasicMaterial({ color: SIDES[t.side].color, transparent: true, opacity: 0.3 })
      );
      mat.rotation.x = -Math.PI / 2;
      mat.position.set(px, 0.03, pz);
      l1Group.add(mat);
    }

    const color = new THREE.Color(bayMap.get(t.bayId).color).getHex();
    addSensorAndSafetyRig(meshGroup, mats, { ...t, height }, telemetryOrigins, { x: px, z: pz }, color);

    const meta = { ...t, itemId: t.item.id, group: meshGroup };
    meshGroup.userData = meta;
    meshGroup.traverse((child) => {
      if (child.isMesh) {
        child.userData = meta;
        pickableMeshes.push(child);
      }
    });
    if (!instanceRegistry.has(t.item.id)) instanceRegistry.set(t.item.id, []);
    instanceRegistry.get(t.item.id).push(meta);
    l1Group.add(meshGroup);
  });

  const selectionRing = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.04, 12, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  selectionRing.rotation.x = Math.PI / 2;
  selectionRing.position.y = 0.1;
  selectionRing.visible = false;
  scene.add(selectionRing);

  // =========================================================================
  // 3. Corridor Tending: Year 1 Operators vs. Year 4 Humanoids
  // =========================================================================
  const patrolMovers = [];
  const waypointsX = spread([inner.west, inner.east], 15);
  waypointsX.forEach((wx, i) => {
    const op = buildOperatorWithCart(mats);
    const dir = i % 2 === 0 ? 1 : -1;
    op.position.set(wx, 0, dir * 1.35);
    op.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    operatorGroup.add(op);

    const bot = buildCleanroomHumanoid(mats);
    bot.position.copy(op.position);
    bot.rotation.y = op.rotation.y;
    humanoidGroup.add(bot);

    patrolMovers.push({ op, bot, baseX: wx, dir, phase: i * 1.15 });
  });

  // =========================================================================
  // 4. Compare Overlay: Ghosted 300 mm Ceiling OHT Rails + High-WIP FOUP Queues
  // =========================================================================
  const ohtMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.55 });
  for (const rz of [-1.8, 1.8]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(inner.width - 2, 0.12, 0.18), ohtMat);
    rail.position.set(0, 4.85, rz);
    compare300Group.add(rail);
  }
  const ohtVehicles = [];
  const ohtX = spread([inner.west + 2, inner.east - 2], 9);
  for (let v = 0; v < ohtX.length; v++) {
    const veh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.65), ohtMat);
    const vz = v % 2 === 0 ? -1.8 : 1.8;
    veh.position.set(ohtX[v], 4.48, vz);
    compare300Group.add(veh);
    ohtVehicles.push({ mesh: veh, dir: v % 2 === 0 ? 1 : -1, phase: v * 0.1 });
  }
  FAB_TOUR_DATA.bays.forEach((bay) => {
    const cx = (bay.x[0] + bay.x[1]) / 2;
    const qz = bay.z[1] < 0 ? -2.65 : 2.65;
    for (let s = 0; s < 3; s++) {
      const stack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.45, 0.45), ohtMat);
      stack.position.set(cx - 0.7 + s * 0.7, 0.73, qz);
      compare300Group.add(stack);
    }
  });

  // =========================================================================
  // 5. B1 Sub-Fab & Facility Spine below the Waffle Slab
  // =========================================================================
  const B1_Y = LAYOUT.basement;
  const b1Floor = new THREE.Mesh(
    new THREE.BoxGeometry(plant.width, 0.25, plant.depth),
    new THREE.MeshStandardMaterial({ color: 0x090f1a, roughness: 0.75 })
  );
  b1Floor.position.y = B1_Y - 0.125;
  b1Group.add(b1Floor);

  const b1Grid = new THREE.GridHelper(plant.width, Math.round(plant.width / 2), 0x1e293b, 0x0f172a);
  b1Grid.scale.z = plant.depth / plant.width;
  b1Grid.position.y = B1_Y + 0.01;
  b1Group.add(b1Grid);

  const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  for (const cx of spread([inner.west, inner.east], 14)) {
    for (const cz of [-14.6, -1.8, 1.8, 14.6]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 5.9, 12), colMat);
      pillar.position.set(cx, B1_Y + 2.95, cz);
      b1Group.add(pillar);
    }
  }

  // Zone A: Dry & Turbo Backing Pumps + vertical forelines + MCSA sensor collars
  {
    for (const [px, pz] of LAYOUT.pumps) {
      const pump = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.1, 0.9), mats.steelShell);
      pump.position.set(px, B1_Y + 0.55, pz);
      b1Group.add(pump);

      const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.9, 10), mats.vacSteel);
      riser.position.set(px, B1_Y + 3.45, pz);
      b1Group.add(riser);

      const mcsa = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 16), mats.kgdEmerald);
      mcsa.rotation.x = Math.PI / 2;
      mcsa.position.set(px, B1_Y + 1.22, pz);
      b1Group.add(mcsa);
    }
  }

  // Zone B: Double-Contained Toxic & Bulk Gas Bunker + Hardwired SEMI S2 Safety Loop
  const { "sub-gas": gasRoom, "sub-upw-abatement": waterRoom, "sub-hvac-uns": airRoom } = LAYOUT.zones;
  const gasZ = middle(gasRoom.z) + 1;
  for (const gx of spread(gasRoom.x, 3.3)) {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.25, 1.05), mats.amberCabinet);
    cab.position.set(gx, B1_Y + 1.125, gasZ);
    b1Group.add(cab);

    const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.7, 10), mats.vacSteel);
    duct.position.set(gx, B1_Y + 4.05, gasZ);
    b1Group.add(duct);

    const s2Valve = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mats.safetyAmber);
    s2Valve.position.set(gx, B1_Y + 2.4, gasZ + 0.6);
    b1Group.add(s2Valve);
  }

  // Zone C: UPW RO/EDI Tanks, Point-of-Use Scrubbers & AWN Neutralization
  for (const tx of spread(waterRoom.x, 3.8)) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 3.4, 24), mats.magnetBlue);
    tank.position.set(tx, B1_Y + 1.7, middle(waterRoom.z));
    b1Group.add(tank);
  }

  // Zone D: Dual-Temp Chillers & On-Prem SEMI E187 Unified Namespace Server Cage
  const airX = spread(airRoom.x, 3.8);
  const airZ = middle(airRoom.z);
  for (const hx of airX.slice(0, -1)) {
    const chiller = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.85, 3.2), mats.bunkerShell);
    chiller.position.set(hx, B1_Y + 0.925, airZ);
    b1Group.add(chiller);
  }
  const unsCorePos = new THREE.Vector3(airX.at(-1), B1_Y + 2.2, airZ);
  const unsRack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 1.4), mats.darkBody);
  unsRack.position.set(airX.at(-1), B1_Y + 1.2, airZ);
  b1Group.add(unsRack);
  const unsOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.75, 1),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
  );
  unsOrb.position.copy(unsCorePos);
  b1Group.add(unsOrb);

  FAB_TOUR_DATA.subfab_zones.forEach((z) => {
    const cx = (z.x[0] + z.x[1]) / 2;
    const cz = (z.z[0] + z.z[1]) / 2;
    const sp = makeBannerSprite(z.num, z.short, z.color);
    sp.position.set(cx, B1_Y + 4.05, cz);
    b1Group.add(sp);
  });

  // =========================================================================
  // 6. X-Ray Unified Namespace Telemetry Streams (every station -> on-prem UNS core)
  // =========================================================================
  const l1UnsHub = new THREE.Vector3(0, 5.6, 0);
  const unsSkyNode = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.68, 1),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
  );
  unsSkyNode.position.copy(l1UnsHub);
  xrayTelemetryGroup.add(unsSkyNode);

  const telemetryBeads = [];
  telemetryOrigins.forEach((orig, idx) => {
    orig.rig.visible = false;
    if (idx % 2 === 0) {
      const mid = new THREE.Vector3(orig.pos.x * 0.5, 6.1, orig.pos.z * 0.5);
      const curve = new THREE.QuadraticBezierCurve3(orig.pos, mid, l1UnsHub);
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(20)),
        new THREE.LineBasicMaterial({ color: orig.color, transparent: true, opacity: 0.36 })
      );
      xrayTelemetryGroup.add(line);
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshBasicMaterial({ color: orig.color })
      );
      xrayTelemetryGroup.add(bead);
      telemetryBeads.push({ bead, curve, phase: (idx * 0.13) % 1 });
    }
  });

  // =========================================================================
  // 7. Camera Transitions, Selection, SVG Minimap & DOM Inspector Sync
  // =========================================================================
  let targetCamPos = new THREE.Vector3();
  let targetLookAt = new THREE.Vector3();
  let isTransitioning = false;

  function flyTo(view, instant = false) {
    const { pos, target } = fitView(view, camera.fov, camera.aspect);
    targetCamPos.set(...pos);
    targetLookAt.set(...target);
    if (instant) {
      camera.position.copy(targetCamPos);
      controls.target.copy(targetLookAt);
      controls.update();
      isTransitioning = false;
    } else {
      isTransitioning = true;
    }
  }

  controls.addEventListener("start", () => {
    isTransitioning = false;
  });

  function applyVisibilityStates() {
    mats.setXray(state.xray);
    xrayTelemetryGroup.visible = state.xray && state.floor === "L1";
    telemetryOrigins.forEach((o) => {
      o.rig.visible = state.xray;
    });

    operatorGroup.visible = !state.humanoid && state.floor === "L1";
    humanoidGroup.visible = state.humanoid && state.floor === "L1";
    compare300Group.visible = state.compare && state.floor === "L1";

    l1Group.visible = state.floor === "L1";
    scene.fog.density = (state.floor === "L1" ? 0.36 : 0.1) / plant.width;
    subfabFill.intensity = state.floor === "L1" ? 2.2 : 14;
    document.querySelector(".vp-legend")?.classList.toggle("off", state.floor !== "L1");
    b1Group.visible = true;
    b1Group.traverse((c) => {
      if (c.isSprite) c.visible = state.floor === "B1";
    });

    document.getElementById("btn-mode-shuttle")?.classList.toggle("active", state.tourMode === "shuttle");
    document.getElementById("btn-mode-explore")?.classList.toggle("active", state.tourMode === "explore");
    document.getElementById("btn-floor-l1")?.classList.toggle("active", state.floor === "L1");
    document.getElementById("btn-floor-b1")?.classList.toggle("active", state.floor === "B1");

    const btnX = document.getElementById("btn-toggle-xray");
    if (btnX) {
      btnX.classList.toggle("toggle-on", state.xray);
      btnX.setAttribute("aria-pressed", String(state.xray));
    }
    const btnH = document.getElementById("btn-toggle-humanoid");
    const lblH = document.getElementById("humanoid-lbl");
    if (btnH && lblH) {
      btnH.classList.toggle("toggle-on", state.humanoid);
      btnH.setAttribute("aria-pressed", String(state.humanoid));
      lblH.textContent = state.humanoid ? "Yr 4 Humanoids" : "Yr 1 Operators";
    }
    const btnC = document.getElementById("btn-toggle-compare");
    if (btnC) {
      btnC.classList.toggle("toggle-on", state.compare);
      btnC.setAttribute("aria-pressed", String(state.compare));
    }

    const shuttlePanel = document.getElementById("shuttle-panel");
    if (shuttlePanel) {
      shuttlePanel.style.display = state.tourMode === "shuttle" ? "block" : "none";
    }
    document.getElementById("insp-compare-box")?.classList.toggle("emphasized", state.compare);
  }

  function renderMinimap() {
    const svg = document.getElementById("minimap-svg");
    const mobGrid = document.getElementById("mobile-bay-grid");
    const titleEl = document.getElementById("minimap-title");
    if (!svg) return;
    svg.innerHTML = "";
    if (mobGrid) mobGrid.innerHTML = "";

    svg.setAttribute("viewBox", `0 0 ${plant.width * 10} ${plant.depth * 10}`);
    const toX = (xm) => (xm + plant.width / 2) * 10;
    const toY = (zm) => (zm + plant.depth / 2) * 10;

    if (state.floor === "L1") {
      if (titleEl) {
        titleEl.textContent = `L1 Full-Plant Map · ${Math.round(plant.width)} × ${Math.round(plant.depth)} m (~${thousands(LAYOUT.plantSqft)} sq ft Plant · ~${thousands(LAYOUT.cleanSqft)} sq ft Cleanroom) · Tap Any Bay`;
      }

      const corr = document.createElementNS(SVG_NS, "rect");
      corr.setAttribute("x", String(toX(inner.west)));
      corr.setAttribute("y", String(toY(-FLOORPLAN.aisle / 2)));
      corr.setAttribute("width", String(inner.width * 10));
      corr.setAttribute("height", String(FLOORPLAN.aisle * 10));
      corr.setAttribute("fill", "rgba(56, 189, 248, 0.08)");
      svg.appendChild(corr);

      const corrTxt = document.createElementNS(SVG_NS, "text");
      corrTxt.setAttribute("x", String(toX(0)));
      corrTxt.setAttribute("y", String(toY(0) + 5));
      corrTxt.setAttribute("text-anchor", "middle");
      corrTxt.setAttribute("fill", "currentColor");
      corrTxt.setAttribute("opacity", "0.68");
      corrTxt.setAttribute("font-size", "13.5");
      corrTxt.setAttribute("font-weight", "600");
      corrTxt.setAttribute("font-family", "IBM Plex Mono, monospace");
      corrTxt.textContent = state.humanoid
        ? `← West Receiving/Vaults · ${FLOORPLAN.aisle} m Aisle (Night-Shift Cleanroom Humanoids) · East COB/Shipping →`
        : `← West Receiving/Vaults · ${FLOORPLAN.aisle} m Aisle (Cassette Carts + AI Tablets) · East COB/Shipping →`;
      svg.appendChild(corrTxt);

      FAB_TOUR_DATA.bays.forEach((bay) => {
        const g = document.createElementNS(SVG_NS, "g");
        g.setAttribute("class", "mm-zone");
        const x = toX(bay.x[0]);
        const y = toY(bay.z[0]);
        const w = (bay.x[1] - bay.x[0]) * 10;
        const h = (bay.z[1] - bay.z[0]) * 10;
        const isSel = state.selectedBayId === bay.id;
        const subLbl = getBaySublabel(bay);

        const r = document.createElementNS(SVG_NS, "rect");
        r.setAttribute("x", String(x));
        r.setAttribute("y", String(y));
        r.setAttribute("width", String(w));
        r.setAttribute("height", String(h));
        r.setAttribute("fill", bay.color);
        r.setAttribute("fill-opacity", isSel ? "0.34" : "0.15");
        r.setAttribute("stroke", bay.color);
        r.setAttribute("stroke-width", isSel ? "3.5" : "1.6");
        g.appendChild(r);

        // 3 stacked centered lines so narrow 125 px wings never clip horizontally
        const t0 = document.createElementNS(SVG_NS, "text");
        t0.setAttribute("x", String(x + w / 2));
        t0.setAttribute("y", String(y + h / 2 - 18));
        t0.setAttribute("text-anchor", "middle");
        t0.setAttribute("fill", bay.color);
        t0.setAttribute("font-size", "12.5");
        t0.setAttribute("font-weight", "700");
        t0.setAttribute("font-family", "IBM Plex Mono, monospace");
        t0.textContent = bay.num.toUpperCase();
        g.appendChild(t0);

        const t1 = document.createElementNS(SVG_NS, "text");
        t1.setAttribute("x", String(x + w / 2));
        t1.setAttribute("y", String(y + h / 2 + 2));
        t1.setAttribute("text-anchor", "middle");
        t1.setAttribute("fill", "currentColor");
        t1.setAttribute("font-size", "11.5");
        t1.setAttribute("font-weight", "700");
        t1.setAttribute("font-family", "IBM Plex Mono, monospace");
        t1.textContent = bay.short;
        g.appendChild(t1);

        const t2 = document.createElementNS(SVG_NS, "text");
        t2.setAttribute("x", String(x + w / 2));
        t2.setAttribute("y", String(y + h / 2 + 21));
        t2.setAttribute("text-anchor", "middle");
        t2.setAttribute("fill", "currentColor");
        t2.setAttribute("opacity", "0.78");
        t2.setAttribute("font-size", "10.3");
        t2.setAttribute("font-family", "IBM Plex Mono, monospace");
        t2.textContent = subLbl;
        g.appendChild(t2);

        g.addEventListener("click", () => selectBay(bay.id, true));
        svg.appendChild(g);

        if (mobGrid) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `mob-bay-btn ${isSel ? "active" : ""}`;
          btn.style.borderLeftColor = bay.color;
          btn.innerHTML = `<strong>${bay.num} · ${bay.short}</strong><span>${subLbl}</span>`;
          btn.addEventListener("click", () => selectBay(bay.id, true));
          mobGrid.appendChild(btn);
        }
      });
    } else {
      if (titleEl) {
        titleEl.textContent = `B1 Sub-Fab & Facility Spine · ${W["usd:services"]} to Refit in an Existing Building`;
      }

      FAB_TOUR_DATA.subfab_zones.forEach((z) => {
        const g = document.createElementNS(SVG_NS, "g");
        g.setAttribute("class", "mm-zone");
        const x = toX(z.x[0]);
        const y = toY(z.z[0]);
        const w = (z.x[1] - z.x[0]) * 10;
        const h = (z.z[1] - z.z[0]) * 10;
        const isSel = state.selectedBayId === z.id;

        const r = document.createElementNS(SVG_NS, "rect");
        r.setAttribute("x", String(x));
        r.setAttribute("y", String(y));
        r.setAttribute("width", String(w));
        r.setAttribute("height", String(h));
        r.setAttribute("fill", z.color);
        r.setAttribute("fill-opacity", isSel ? "0.34" : "0.15");
        r.setAttribute("stroke", z.color);
        r.setAttribute("stroke-width", isSel ? "3.5" : "1.6");
        g.appendChild(r);

        const cost = z.capex_label.match(/\$[\d–,]+M/)[0];
        [[z.num, 13.5, -14], [z.short, 13.5, 5], [cost, 12, 24]].forEach(([text, size, dy]) => {
          const t = document.createElementNS(SVG_NS, "text");
          t.setAttribute("x", String(x + w / 2));
          t.setAttribute("y", String(y + h / 2 + dy));
          t.setAttribute("text-anchor", "middle");
          t.setAttribute("fill", "currentColor");
          t.setAttribute("font-size", String(size));
          t.setAttribute("font-weight", "700");
          t.setAttribute("font-family", "IBM Plex Mono, monospace");
          t.textContent = text;
          g.appendChild(t);
        });

        g.addEventListener("click", () => selectSubfabZone(z.id, true));
        svg.appendChild(g);

        if (mobGrid) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `mob-bay-btn ${isSel ? "active" : ""}`;
          btn.style.borderLeftColor = z.color;
          btn.innerHTML = `<strong>${z.num} · ${z.short}</strong><span>${z.capex_label}</span>`;
          btn.addEventListener("click", () => selectSubfabZone(z.id, true));
          mobGrid.appendChild(btn);
        }
      });
    }
  }

  function updateInspector() {
    const badgeEl = document.getElementById("vp-badge");
    const zoneTag = document.getElementById("insp-zone-tag");
    const countBadge = document.getElementById("insp-count-badge");
    const titleEl = document.getElementById("insp-title");
    const headEl = document.getElementById("insp-headline");
    const chipsEl = document.getElementById("insp-tool-chips");
    const specsEl = document.getElementById("insp-spec-grid");
    const sensorsEl = document.getElementById("insp-sensors");
    const notesEl = document.getElementById("insp-notes");
    const acHeadEl = document.getElementById("insp-ac-header");
    const acLimitEl = document.getElementById("insp-ac-limit");
    const acStackEl = document.getElementById("insp-ac-stack");
    const acGainEl = document.getElementById("insp-ac-gain");
    const acBoundEl = document.getElementById("insp-ac-bound");
    const stdEl = document.getElementById("insp-vs-std");
    const ufEl = document.getElementById("insp-vs-uf");
    const qEl = document.getElementById("insp-eng-question");
    const issueBtn = document.getElementById("btn-challenge-issue");

    function fillAgentBox(label, ac) {
      if (!ac) return;
      if (acHeadEl) acHeadEl.textContent = `Agent-Native Open Control · ${label}`;
      if (acLimitEl) acLimitEl.textContent = ac.legacy_limit;
      if (acStackEl) acStackEl.textContent = ac.open_stack;
      if (acGainEl) acGainEl.textContent = ac.performance_gain;
      if (acBoundEl) acBoundEl.textContent = ac.safety_bound;
    }

    if (state.floor === "B1") {
      selectionRing.visible = false;
      const z = FAB_TOUR_DATA.subfab_zones.find((s) => s.id === state.selectedBayId) || FAB_TOUR_DATA.subfab_zones[0];
      state.selectedBayId = z.id;
      if (badgeEl) badgeEl.textContent = `${z.num} · ${z.name}`;
      if (zoneTag) zoneTag.textContent = `${z.num} · Below Cleanroom Waffle Slab`;
      if (countBadge) countBadge.textContent = z.capex_label;
      if (titleEl) titleEl.textContent = z.name;
      if (headEl) headEl.textContent = z.headline;
      if (chipsEl) {
        chipsEl.innerHTML = "";
        FAB_TOUR_DATA.subfab_zones.forEach((sz) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = `tool-chip ${sz.id === z.id ? "active" : ""}`;
          b.textContent = sz.short;
          b.addEventListener("click", () => selectSubfabZone(sz.id, true));
          chipsEl.appendChild(b);
        });
      }
      if (specsEl) {
        specsEl.innerHTML = `
          <div class="spec-cell"><span>Budget Line</span><strong>${z.capex_label.split(": ")[1] || z.capex_label}</strong></div>
          <div class="spec-cell"><span>AI Cost-Cut Impact</span><strong>Physical plant (not cut by 10× AI)</strong></div>
        `;
      }
      if (sensorsEl) {
        sensorsEl.innerHTML = `<span class="sensor-tag">Clamp-on MCSA / Vibration PdM</span><span class="sensor-tag">Hardwired SEMI S2 Gas/EMO PLC</span><span class="sensor-tag">Supervisory HVAC/UPW AI (-10–15% kWh)</span>`;
      }
      if (notesEl) notesEl.textContent = z.detail;
      fillAgentBox(z.short, z.agent_control);
      if (stdEl) {
        stdEl.textContent =
          "Multi-story sub-fab sized for 30k–100k WSPM + multi-MW EUV Sn-droplet CO2 drive lasers.";
      }
      if (ufEl) {
        ufEl.textContent =
          `Services sized for ${W.runs} runs of ${W.wafers} wafers a year; refitting an existing cleanroom instead of building one saves ${W["usd:Existing cleanroom saves"]}.`;
      }
      const subQ =
        `With ${W.ai}× AI help we would have ${W.staff_ai} staff, about ${W.staff_on_site} on site at any time. What is the real EHS minimum shift crew for toxic gas cabinets, scrubbers, and UPW?`;
      if (qEl) qEl.textContent = subQ;
      if (issueBtn) {
        issueBtn.href = buildChallengeIssueUrl(z, {
          num: z.num,
          short: z.short,
          name: z.name,
          floor: "B1",
          engineer_question: subQ,
        });
      }
      renderMinimap();
      return;
    }

    const bay = bayMap.get(state.selectedBayId) || FAB_TOUR_DATA.bays[0];
    state.selectedBayId = bay.id;
    const bayItems = [
      ...FAB_TOUR_DATA.tool_groups.filter((t) => t.bay_id === bay.id),
      ...FAB_TOUR_DATA.special_cells.filter((s) => s.bay_id === bay.id),
    ];
    const activeItem = bayItems.find((i) => i.id === state.selectedItemId) || bayItems[0];
    state.selectedItemId = activeItem ? activeItem.id : null;

    const instances = activeItem ? instanceRegistry.get(activeItem.id) || [] : [];
    const chosenInst = instances[Math.min(state.selectedUnitIndex - 1, Math.max(0, instances.length - 1))];
    if (chosenInst) {
      selectionRing.position.set(chosenInst.group.position.x, 0.1, chosenInst.group.position.z);
      selectionRing.userData = chosenInst;
      selectionRing.visible = true;
    } else {
      selectionRing.visible = false;
    }

    const itemName = activeItem ? activeItem.tool || activeItem.name : bay.name;
    if (badgeEl) badgeEl.textContent = `L1 · ${bay.num} (${bay.short}) · ${itemName}`;
    if (zoneTag) zoneTag.textContent = `L1 · ${bay.num} · ${bay.iso}`;
    if (countBadge) countBadge.textContent = getBaySublabel(bay);
    if (titleEl) titleEl.textContent = bay.name;
    if (headEl) headEl.textContent = bay.headline;

    if (chipsEl) {
      chipsEl.innerHTML = "";
      bayItems.forEach((it) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `tool-chip ${it.id === state.selectedItemId ? "active" : ""}`;
        b.textContent = it.count ? `${it.tool} (×${it.count})` : it.name.split(" (")[0];
        b.addEventListener("click", () => {
          state.selectedItemId = it.id;
          state.selectedUnitIndex = 1;
          updateInspector();
          const inst = (instanceRegistry.get(it.id) || [])[0];
          if (inst) {
            flyTo(toolView(inst.position, inst.depth));
          }
        });
        chipsEl.appendChild(b);
      });
    }

    if (activeItem && activeItem.tool) {
      if (specsEl) {
        specsEl.innerHTML = `
          <div class="spec-cell"><span>Installed Count</span><strong>${activeItem.count} of ${PLAN.tools} tools${activeItem.parts.length > 1 ? `: ${activeItem.parts.map((p) => `${p.name} ${p.count}`).join(", ")}` : ""}</strong></div>
          <div class="spec-cell"><span>Visits in One ${W.volts} Run</span><strong>${activeItem.visits ? `${activeItem.visits} visits · ${activeItem.wafers_per_hour} wafers an hour` : "As needed"}</strong></div>
          <div class="spec-cell"><span>Used Unit Price</span><strong>${formatUsdRange(activeItem.price_usd)} (+ $250k–$500k install)</strong></div>
          <div class="spec-cell"><span>Open-Control Stage</span><strong>${activeItem.open_control_stage}</strong></div>
        `;
      }
      if (sensorsEl) {
        sensorsEl.innerHTML = [
          `<span class="sensor-tag">${activeItem.contamination_zone}</span>`,
          ...activeItem.sensors.map((s) => `<span class="sensor-tag">${s}</span>`),
        ].join("");
      }
      if (notesEl) notesEl.textContent = activeItem.notes;
      fillAgentBox(activeItem.tool, activeItem.agent_control);
    } else if (activeItem) {
      if (specsEl) {
        specsEl.innerHTML = `
          <div class="spec-cell"><span>Budget Mapping</span><strong>${bay.budget_note}</strong></div>
          <div class="spec-cell"><span>Plant Wing</span><strong>${bay.num} · ${bay.short}</strong></div>
        `;
      }
      if (sensorsEl) {
        sensorsEl.innerHTML = `<span class="sensor-tag">Co-located under one roof</span><span class="sensor-tag">Open Unified Namespace</span>`;
      }
      if (notesEl) notesEl.textContent = activeItem.role;
      fillAgentBox(activeItem.name.split(" (")[0], activeItem.agent_control);
    }

    if (stdEl) stdEl.textContent = bay.vs_standard.standard;
    if (ufEl) ufEl.textContent = bay.vs_standard.concept;
    if (qEl) qEl.textContent = bay.engineer_question;
    if (issueBtn) issueBtn.href = buildChallengeIssueUrl(activeItem, bay);

    renderMinimap();
  }

  function selectBay(bayId, moveCam = true, instant = false) {
    const bay = bayMap.get(bayId);
    if (!bay) return;
    state.floor = "L1";
    state.selectedBayId = bay.id;
    state.selectedItemId = null;
    state.selectedUnitIndex = 1;
    applyVisibilityStates();
    updateInspector();
    if (moveCam) flyTo(bay.view, instant);
  }

  function selectSubfabZone(zoneId, moveCam = true, instant = false) {
    const z = FAB_TOUR_DATA.subfab_zones.find((s) => s.id === zoneId) || FAB_TOUR_DATA.subfab_zones[0];
    state.floor = "B1";
    state.selectedBayId = z.id;
    applyVisibilityStates();
    updateInspector();
    if (moveCam) flyTo(z.view, instant);
  }

  function jumpToStation(bayId, itemId) {
    state.tourMode = "explore";
    state.floor = "L1";
    state.selectedBayId = bayId;
    state.selectedItemId = itemId;
    state.selectedUnitIndex = 1;
    applyVisibilityStates();
    updateInspector();
    const inst = (instanceRegistry.get(itemId) || [])[0];
    if (inst) {
      flyTo(toolView(inst.position, inst.depth));
    } else {
      selectBay(bayId, true);
    }
    document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
  }

  // Boot the Interactive Tartan Straight-Scribe & 0.1" COB Castellated Visualizer
  initTartanAndCobVisualizer(init, jumpToStation);

  // =========================================================================
  // 8. 30-Day Guided Shuttle Storyboard (12 End-to-End Stops)
  // =========================================================================
  const stepStrip = document.getElementById("shuttle-step-strip");
  if (stepStrip) {
    FAB_TOUR_DATA.shuttle_stops.forEach((st, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "step-dot";
      btn.textContent = String(st.step);
      btn.title = `${st.day}: ${st.title}`;
      btn.addEventListener("click", () => goToShuttleStop(idx));
      stepStrip.appendChild(btn);
    });
  }

  function goToShuttleStop(idx, instant = false) {
    const stops = FAB_TOUR_DATA.shuttle_stops;
    state.stopIdx = (idx + stops.length) % stops.length;
    const st = stops[state.stopIdx];
    state.floor = st.floor;
    state.selectedBayId = st.bay_id;
    state.selectedItemId = null;

    document.getElementById("shuttle-day").textContent = `Stop ${st.step} / ${stops.length} · ${st.day}`;
    document.getElementById("shuttle-layer").textContent = st.mask_layer;
    document.getElementById("shuttle-title").textContent = st.title;
    document.getElementById("shuttle-summary").textContent = st.summary;
    if (st.agent_control) {
      const sStack = document.getElementById("shuttle-ac-stack");
      const sGain = document.getElementById("shuttle-ac-gain");
      const sBound = document.getElementById("shuttle-ac-bound");
      if (sStack) sStack.textContent = st.agent_control.open_stack;
      if (sGain) sGain.textContent = st.agent_control.performance_gain;
      if (sBound) sBound.textContent = st.agent_control.safety_bound;
    }

    document.querySelectorAll(".step-dot").forEach((b, i) => {
      b.classList.toggle("active", i === state.stopIdx);
    });

    applyVisibilityStates();
    updateInspector();
    flyTo(stopView(st, LAYOUT), instant);
  }

  // =========================================================================
  // 9. Populate Full-Plant Wings Table & Wafer Tool Roster Table
  // =========================================================================
  const wingsTbody = document.getElementById("plant-wings-tbody");
  if (wingsTbody) {
    const wingRows = [
      {
        wing: "Bay R + Bay S (West Logistics)",
        scope: "Inbound Receiving Dock, IPA Wipe-Down Airlock, N2 6025 Reticle Library, 2–8 °C Cold Vault & Wafer/Spares Stocker",
        stations: "5 stations",
        budget: `$10–18M working capital + ${W["usd:First spare parts"]} first spares`,
        why: `Stores the reusable pad plate (1 of ${W.plates} a run), $0-mask graduation sets, cold CAR/epoxy & predictive tool spares`,
        onClick: () => jumpToStation("bay-store", "reticle-library"),
      },
      {
        wing: "Bay 0 (In-House Mask Shop)",
        scope: "Mycronic SLX Laser Writer, Enclosed 6025 Develop/Etch/Clean MaskTrack & KLA D2DB + AI ADC",
        stations: "3 stations",
        budget: `${W["usd:Mask shop"]} mask shop line`,
        why: `Writes the ${W.new_plates} new plates each run needs, and rewrites a bad one in about 45 minutes (outside mask shops take 3–5 weeks)`,
        onClick: () => jumpToStation("bay-0", "mask-slx"),
      },
      {
        wing: "Bays 1–6 (200 mm Wafer Core)",
        scope: FAB_TOUR_DATA.bays.filter((b) => b.toolCount).map((b) => `${b.short} (${b.toolCount})`).join(", "),
        stations: `${W.tools} tools (${W.tool_groups} groups)`,
        budget: `${W["usd:Used tools"]} to buy + ${W["usd:Refurbish"]} to refurbish + ${W["usd:Move and install"]} to install + $10–15M open control`,
        why: `At least two tools in every group that cannot be mixed, so a ${W.wafers}-wafer run seldom waits as it returns for ${W.exposures} exposures`,
        onClick: () => jumpToStation("bay-2", "krf-scanner"),
      },
      {
        wing: "Bay 7 + Bay 8 (Probe, Tartan Saw & COB)",
        scope: "Shared-Padring KGD Wafer Prober, Tartan Straight-Through Sub-Tile Saw, 0.1\" COB Wire-Bonder, Glob-Top & 40-Pin Socket/Reel",
        stations: "5 stations",
        budget: "$5–15M dedicated Test and packaging line",
        why: "Cuts mixed full/half/quad tiles with 100% straight saw passes and ships breadboard-ready 40-pin 0.1\" COB modules or reels",
        onClick: () => jumpToStation("bay-8", "cob-die-bonder"),
      },
      {
        wing: "Bay X (ESD Pack & Courier Dock)",
        scope: "Vacuum Moisture-Barrier Dry-Pack Sealer, QR Wafer-Genealogy Provenance Labeler & Daily Express Courier Dock",
        stations: "2 stations",
        budget: "Included in building shell & fulfillment ops",
        why: "Seals tubes/waffle-packs/SMT reels with QR links to open PCM silicon curves and ships <12 hr after Bay 8 test",
        onClick: () => jumpToStation("bay-ship", "esd-pack-sealer"),
      },
      {
        wing: "B1 Sub-Fab & Facility Spine",
        scope: "40+ Dry Vacuum Pumps (MCSA PdM), Toxic Gas Bunker (SEMI S2 PLC), UPW/Scrubbers, Dual-Temp Chillers & On-Prem UNS",
        stations: "4 utility zones",
        budget: `${W["usd:Cleanroom"]} cleanroom + ${W["usd:Gas and chemical systems"]} gas and chemicals + ${W["usd:Water, power and waste treatment"]} water, power and waste, to refit an existing building`,
        why: `The physical plant AI does not make free — and why refitting an existing cleanroom saves ${W["usd:Existing cleanroom saves"]}`,
        onClick: () => {
          state.tourMode = "explore";
          selectSubfabZone("sub-gas", false);
          flyTo(views.basement);
          document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
        },
      },
    ];
    wingRows.forEach((row) => {
      const tr = document.createElement("tr");
      tr.className = "clickable-tool-row";
      tr.innerHTML = `
        <td><strong>${row.wing}</strong></td>
        <td>${row.scope}</td>
        <td class="num"><strong>${row.stations}</strong></td>
        <td>${row.budget}</td>
        <td>${row.why}</td>
      `;
      tr.addEventListener("click", row.onClick);
      wingsTbody.appendChild(tr);
    });
  }

  const tbody = document.getElementById("tool-roster-tbody");
  if (tbody) {
    FAB_TOUR_DATA.tool_groups.forEach((t) => {
      const bay = bayMap.get(t.bay_id);
      const tr = document.createElement("tr");
      tr.className = "clickable-tool-row";
      tr.innerHTML = `
        <td><strong>${bay ? `${bay.num} · ${bay.short}` : t.bay_id}</strong></td>
        <td>${t.tool}</td>
        <td class="num"><strong>${t.count}</strong></td>
        <td class="num">${t.visits || "—"}</td>
        <td class="num">${t.visits ? t.wafers_per_hour : "—"}</td>
        <td class="num">${formatUsdRange(t.price_usd)}</td>
        <td>${t.contamination_zone} · <span style="color:var(--muted)">${t.open_control_stage}</span></td>
      `;
      tr.addEventListener("click", () => jumpToStation(t.bay_id, t.id));
      tbody.appendChild(tr);
    });
    const totalTr = document.createElement("tr");
    totalTr.className = "highlight";
    totalTr.innerHTML = `
      <td><strong>Bays 1–6</strong></td>
      <td><strong>Total Used 200 mm Process &amp; Metrology Tools</strong></td>
      <td class="num"><strong>${W.tools}</strong></td>
      <td class="num"><strong>${PLAN.groups.reduce((n, g) => n + g.visits, 0)}</strong></td>
      <td class="num">—</td>
      <td class="num"><strong>${W["usd:Used tools"]}</strong></td>
      <td><strong>+ Bay 0 Mask Shop (${W["usd:Mask shop"]}), Bay 7/8 Tartan+COB ($5–15M) &amp; Bay R/S/X Logistics</strong></td>
    `;
    tbody.appendChild(totalTr);
  }

  // =========================================================================
  // 9b. Populate Agent-Native Open-Control Directory (Stages, Tools, Cells/B1)
  // =========================================================================
  const acGrid = document.getElementById("ac-directory-grid");
  function renderAcDirectory(tabKey) {
    if (!acGrid) return;
    acGrid.innerHTML = "";
    let entries = [];
    if (tabKey === "stages") {
      entries = FAB_TOUR_DATA.shuttle_stops.map((st) => ({
        tag: `Stage ${String(st.step).padStart(2, "0")} · ${st.day} · ${st.mask_layer}`,
        title: st.title,
        ac: st.agent_control,
        showLimit: false,
        onInspect: () => {
          state.tourMode = "shuttle";
          state.xray = true;
          goToShuttleStop(st.step - 1);
          document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
        },
      }));
    } else if (tabKey === "tools") {
      entries = FAB_TOUR_DATA.tool_groups.map((t) => {
        const bay = bayMap.get(t.bay_id);
        return {
          tag: `${bay ? `${bay.num} (${bay.short})` : t.bay_id} · ×${t.count} of ${PLAN.tools} · ${t.open_control_stage}`,
          title: t.tool,
          ac: t.agent_control,
          showLimit: true,
          onInspect: () => {
            state.xray = true;
            jumpToStation(t.bay_id, t.id);
          },
        };
      });
    } else {
      const cellEntries = FAB_TOUR_DATA.special_cells.map((c) => {
        const bay = bayMap.get(c.bay_id);
        return {
          tag: `${bay ? `${bay.num} (${bay.short})` : c.bay_id} · ${bay ? getBaySublabel(bay) : "Plant Station"}`,
          title: c.name,
          ac: c.agent_control,
          showLimit: true,
          onInspect: () => {
            state.xray = true;
            jumpToStation(c.bay_id, c.id);
          },
        };
      });
      const subEntries = FAB_TOUR_DATA.subfab_zones.map((z) => ({
        tag: `${z.num} · ${z.capex_label}`,
        title: z.name,
        ac: z.agent_control,
        showLimit: true,
        onInspect: () => {
          state.tourMode = "explore";
          selectSubfabZone(z.id, true);
          document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
        },
      }));
      entries = [...cellEntries, ...subEntries];
    }

    entries.forEach((e) => {
      const card = document.createElement("article");
      card.className = "ac-card";
      card.innerHTML = `
        <div>
          <div class="ac-card-top"><span class="ac-card-tag"></span></div>
          <h3></h3>
          <div class="agent-box" style="margin-bottom:0;">
            ${e.showLimit ? `<div class="agent-item ac-limit"><strong>Closed Legacy Bottleneck</strong><span class="f-limit"></span></div>` : ""}
            <div class="agent-item ac-stack"><strong>Open Control &amp; Sensor Stack</strong><span class="f-stack"></span></div>
            <div class="agent-item ac-gain"><strong>How Agent Control Improves Performance</strong><span class="f-gain"></span></div>
            <div class="agent-item ac-bound"><strong>Hardwired Safety &amp; Approval Bound</strong><span class="f-bound"></span></div>
          </div>
        </div>
        <div>
          <button type="button" class="btn btn-outline btn-sm ac-jump-btn">Inspect in 3D + X-Ray ↑</button>
        </div>
      `;
      card.querySelector(".ac-card-tag").textContent = e.tag;
      card.querySelector("h3").textContent = e.title;
      if (e.showLimit) card.querySelector(".f-limit").textContent = e.ac.legacy_limit;
      card.querySelector(".f-stack").textContent = e.ac.open_stack;
      card.querySelector(".f-gain").textContent = e.ac.performance_gain;
      card.querySelector(".f-bound").textContent = e.ac.safety_bound;
      card.querySelector(".ac-jump-btn").addEventListener("click", e.onInspect);
      acGrid.appendChild(card);
    });
  }

  document.querySelectorAll("[data-ac-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-ac-tab]").forEach((b) => b.classList.toggle("active", b === btn));
      renderAcDirectory(btn.dataset.acTab);
    });
  });
  renderAcDirectory("stages");

  // =========================================================================
  // 10. Pointer Picking, UI Controls & Keyboard Navigation
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  canvas.addEventListener("pointerdown", (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener("pointerup", (e) => {
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5 || state.floor !== "L1") return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickableMeshes, false);
    if (hits.length > 0 && hits[0].object.userData?.bayId) {
      const d = hits[0].object.userData;
      state.selectedBayId = d.bayId;
      state.selectedItemId = d.itemId;
      state.selectedUnitIndex = d.unitIdx;
      updateInspector();
      flyTo(toolView(d.position, d.depth));
    }
  });

  document.getElementById("btn-mode-shuttle")?.addEventListener("click", () => {
    state.tourMode = "shuttle";
    goToShuttleStop(state.stopIdx);
  });
  document.getElementById("btn-mode-explore")?.addEventListener("click", () => {
    state.tourMode = "explore";
    state.playing = false;
    applyVisibilityStates();
    updateInspector();
  });
  document.getElementById("btn-floor-l1")?.addEventListener("click", () => {
    state.playing = false;
    selectBay(bayMap.has(state.selectedBayId) ? state.selectedBayId : "bay-2", true);
  });
  document.getElementById("btn-floor-b1")?.addEventListener("click", () => {
    state.playing = false;
    selectSubfabZone("sub-gas", false);
    flyTo(views.basement);
  });

  function toggleXray() {
    state.xray = !state.xray;
    applyVisibilityStates();
  }
  function toggleHumanoid() {
    state.humanoid = !state.humanoid;
    applyVisibilityStates();
    renderMinimap();
  }
  function toggleCompare() {
    state.compare = !state.compare;
    applyVisibilityStates();
  }

  document.getElementById("btn-toggle-xray")?.addEventListener("click", toggleXray);
  document.getElementById("btn-toggle-humanoid")?.addEventListener("click", toggleHumanoid);
  document.getElementById("btn-toggle-compare")?.addEventListener("click", toggleCompare);

  document.getElementById("btn-cam-overview")?.addEventListener("click", () => {
    if (state.floor === "L1") flyTo(views.overview);
    else flyTo(views.basement);
  });
  document.getElementById("btn-cam-corridor")?.addEventListener("click", () => {
    state.floor = "L1";
    applyVisibilityStates();
    updateInspector();
    flyTo(views.aisle);
  });

  document.getElementById("btn-prev-stop")?.addEventListener("click", () => {
    state.playing = false;
    goToShuttleStop(state.stopIdx - 1);
  });
  document.getElementById("btn-next-stop")?.addEventListener("click", () => {
    state.playing = false;
    goToShuttleStop(state.stopIdx + 1);
  });
  const playBtn = document.getElementById("btn-play-stop");
  playBtn?.addEventListener("click", () => {
    state.playing = !state.playing;
    state.playTimer = 0;
    playBtn.textContent = state.playing ? "❚❚ Pause" : "▶ Auto-Tour";
  });

  const keysDown = new Set();
  window.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === "x") toggleXray();
    else if (k === "h") toggleHumanoid();
    else if (k === "c") toggleCompare();
    else if (e.key === "ArrowRight" && state.tourMode === "shuttle") goToShuttleStop(state.stopIdx + 1);
    else if (e.key === "ArrowLeft" && state.tourMode === "shuttle") goToShuttleStop(state.stopIdx - 1);
    else if (["w", "a", "s", "d"].includes(k)) keysDown.add(k);
  });
  window.addEventListener("keyup", (e) => keysDown.delete(e.key.toLowerCase()));

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 800;
    const h = parent.clientHeight || 540;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener("resize", resize);

  // Initial state boot (snap camera immediately so frame 1 is fully framed)
  applyVisibilityStates();
  if (init.bayId) {
    if (init.floor === "B1") selectSubfabZone(init.bayId, true, true);
    else selectBay(init.bayId, true, true);
    if (init.toolId) {
      state.selectedItemId = init.toolId;
      updateInspector();
      const inst = (instanceRegistry.get(init.toolId) || [])[0];
      if (inst) {
        flyTo(toolView(inst.position, inst.depth), true);
      }
    }
  } else if (state.floor === "B1") {
    selectSubfabZone("sub-gas", false, true);
    flyTo(views.basement, true);
  } else if (state.tourMode === "shuttle") {
    goToShuttleStop(state.stopIdx, true);
  } else {
    selectBay("bay-2", false, true);
    flyTo(views.overview, true);
  }

  // =========================================================================
  // 11. Animation Loop
  // =========================================================================
  const clock = new THREE.Clock();
  const fwd = new THREE.Vector3();
  const right = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);
    const t = clock.elapsedTime;

    if (state.playing && state.tourMode === "shuttle") {
      state.playTimer += dt;
      if (state.playTimer > 5.5) {
        state.playTimer = 0;
        goToShuttleStop(state.stopIdx + 1);
      }
    }

    if (keysDown.size > 0) {
      isTransitioning = false;
      camera.getWorldDirection(fwd);
      fwd.y = 0;
      fwd.normalize();
      right.crossVectors(fwd, camera.up).normalize();
      const speed = 18 * dt;
      if (keysDown.has("w")) {
        camera.position.addScaledVector(fwd, speed);
        controls.target.addScaledVector(fwd, speed);
      }
      if (keysDown.has("s")) {
        camera.position.addScaledVector(fwd, -speed);
        controls.target.addScaledVector(fwd, -speed);
      }
      if (keysDown.has("d")) {
        camera.position.addScaledVector(right, speed);
        controls.target.addScaledVector(right, speed);
      }
      if (keysDown.has("a")) {
        camera.position.addScaledVector(right, -speed);
        controls.target.addScaledVector(right, -speed);
      }
    } else if (isTransitioning) {
      camera.position.lerp(targetCamPos, 0.08);
      controls.target.lerp(targetLookAt, 0.08);
      if (camera.position.distanceTo(targetCamPos) < 0.06) {
        isTransitioning = false;
      }
    }

    animHooks.robots.forEach((r, i) => {
      r.rotation.y = Math.sin(t * 1.1 + i) * 1.8;
    });
    animHooks.boats.forEach((b, i) => {
      b.position.y = 1.05 + Math.sin(t * 0.6 + i) * 0.25;
    });
    animHooks.hoists.forEach((h, i) => {
      h.position.x = Math.sin(t * 0.7 + i * 1.2) * 0.65;
      h.position.y = Math.abs(Math.cos(t * 1.4 + i)) * 0.14;
    });
    animHooks.carousels.forEach((c) => {
      c.rotation.y = t * 1.4;
    });
    animHooks.bondArms.forEach((a, i) => {
      a.position.x = -0.15 + Math.sin(t * 3.5 + i) * 0.22;
    });
    animHooks.reels.forEach((r) => {
      r.rotation.z = -t * 1.8;
    });

    patrolMovers.forEach((m) => {
      const dx = Math.sin(t * 0.35 + m.phase) * 4.5 * m.dir;
      m.op.position.x = m.baseX + dx;
      m.bot.position.x = m.baseX + dx;
      const heading = Math.cos(t * 0.35 + m.phase) * m.dir >= 0 ? Math.PI / 2 : -Math.PI / 2;
      m.op.rotation.y = heading;
      m.bot.rotation.y = heading;
    });

    if (compare300Group.visible) {
      ohtVehicles.forEach((v) => {
        const u = ((t * 0.05 + v.phase) % 1) * 2 - 1;
        v.mesh.position.x = u * (inner.width / 2 - 3) * v.dir;
      });
    }

    if (xrayTelemetryGroup.visible) {
      unsSkyNode.rotation.y = t * 0.8;
      telemetryBeads.forEach((b) => {
        const u = (t * 0.38 + b.phase) % 1;
        b.bead.position.copy(b.curve.getPoint(u));
      });
    }
    unsOrb.rotation.y = -t * 0.7;

    if (selectionRing.visible) {
      const s = 1 + Math.sin(t * 3.4) * 0.05;
      const { width, depth } = selectionRing.userData;
      selectionRing.scale.set((width / 2 + 0.5) * s, (depth / 2 + 0.5) * s, 1);
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}

document.addEventListener("DOMContentLoaded", initFabTour);
