// SPDX-License-Identifier: Apache-2.0
// The interactive 3D fab tour: scene, controls, map and side panel.
// Numbers come from fab-plan.js, words from fab-tour-data.js, positions from fab-layout.js and shapes from fab-equipment.js.
// Supports switching live between the compact schematic 12-bay strip and the 1:1 OpenStreetMap building shell
// of the empty 200 mm, 180 nm campus at 2300 W. Buckskin Rd, Pocatello, Idaho (Fab 10 + clean-linked Fab 9).

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  MaterialBank, addSensorAndSafetyRig, buildCleanroomHumanoid, buildEquipmentMesh, fitToSize, buildOperatorWithCart, makeBannerSprite,
} from "./fab-equipment.js";
import { FLOORPLAN, POCATELLO_CAMPUS, SIDES, fitView, spread, stopView, toolView } from "./fab-layout.js";
import { initTartanAndCobVisualizer } from "./fab-tartan.js";
import { FAB_TOUR_DATA, LAYOUT, POCATELLO_LAYOUT, buildChallengeIssueUrl, formatUsdRange } from "./fab-tour-data.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const PLAN = FAB_TOUR_DATA.plan;
const W = PLAN.words;
const LAYOUTS = { schematic: LAYOUT, pocatello: POCATELLO_LAYOUT };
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
    site: q.get("site")?.toLowerCase() === "pocatello" ? "pocatello" : "schematic",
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

/** Build a translucent 3D architectural building shell from a closed 2D [x, z] meter polygon. */
function addOsmBuildingMesh(group, building, isPrimaryInterior) {
  const pts = building.pts;
  const shape = new THREE.Shape();
  pts.forEach(([x, z], idx) => {
    if (idx === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });

  // Ground floor footprint pad
  const floorGeo = new THREE.ShapeGeometry(shape);
  const floorMesh = new THREE.Mesh(
    floorGeo,
    new THREE.MeshStandardMaterial({
      color: isPrimaryInterior ? 0x0d1626 : 0x152033,
      roughness: 0.72,
      metalness: 0.16,
      side: THREE.DoubleSide,
    })
  );
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = isPrimaryInterior ? -0.02 : 0.01;
  group.add(floorMesh);

  // Vertical perimeter wall quads (depthWrite=false on Fab 10 / Fab 9 so interior tools stay unobscured & pickable)
  const wallPositions = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i];
    const [x2, z2] = pts[i + 1];
    const h = building.height;
    wallPositions.push(
      x1, 0, z1, x2, 0, z2, x2, h, z2,
      x1, 0, z1, x2, h, z2, x1, h, z1
    );
  }
  const wallGeo = new THREE.BufferGeometry();
  wallGeo.setAttribute("position", new THREE.Float32BufferAttribute(wallPositions, 3));
  wallGeo.computeVertexNormals();
  const wallMesh = new THREE.Mesh(
    wallGeo,
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(building.color),
      transparent: true,
      opacity: isPrimaryInterior ? 0.11 : 0.34,
      roughness: 0.45,
      side: THREE.DoubleSide,
      depthWrite: !isPrimaryInterior,
    })
  );
  group.add(wallMesh);

  if (!isPrimaryInterior) {
    const roofMesh = new THREE.Mesh(
      floorGeo,
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        transparent: true,
        opacity: 0.52,
        roughness: 0.6,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    roofMesh.rotation.x = -Math.PI / 2;
    roofMesh.position.y = building.height;
    group.add(roofMesh);
  }

  // Crisp base and roofline perimeter outlines
  for (const [y, op] of [[0.06, 0.88], [building.height, isPrimaryInterior ? 0.62 : 0.8]]) {
    const linePts = pts.map(([x, z]) => new THREE.Vector3(x, y, z));
    group.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(linePts),
        new THREE.LineBasicMaterial({ color: new THREE.Color(building.color), transparent: true, opacity: op })
      )
    );
  }
}

// ============================================================================
// Main Walkthrough Controller
// ============================================================================
function initFabTour() {
  const canvas = document.getElementById("fab-canvas");
  if (!canvas) return;

  const init = parseInitialParams();
  const state = {
    site: init.site,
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

  const getActiveLayout = () => LAYOUTS[state.site] || LAYOUT;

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
  scene.fog = new THREE.FogExp2(0x070b13, 0.36 / LAYOUT.plant.width);

  const camera = new THREE.PerspectiveCamera(44, 1.5, 0.25, 2200);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 3.2;
  controls.maxDistance = 680;
  controls.maxPolarAngle = Math.PI * 0.492;
  controls.target.set(0, 0.5, 0);

  // Lighting
  scene.add(new THREE.AmbientLight(0xdbeafe, 0.95));
  scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.65));
  const sunKey = new THREE.DirectionalLight(0xf0f9ff, 1.75);
  sunKey.position.set(28, 62, 34);
  scene.add(sunKey);
  const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.0);
  rimLight.position.set(-40, 38, -32);
  scene.add(rimLight);
  const subfabFill = new THREE.PointLight(0xbae6fd, 2.2, 220, 0.8);
  subfabFill.position.set(0, -1.5, 6);
  scene.add(subfabFill);

  // Warm 580 nm yellow/amber point light illuminating Bay 2 Photolithography
  const amberLight1 = new THREE.PointLight(0xfbbf24, 3.2, 24, 1.4);
  scene.add(amberLight1);

  const mats = new MaterialBank();
  const animHooks = { robots: [], boats: [], hoists: [], carousels: [], bondArms: [], reels: [] };
  const pickableMeshes = [];
  const instanceRegistry = new Map();
  const bayMap = new Map(FAB_TOUR_DATA.bays.map((b) => [b.id, b]));

  // Shared 3D groups for the 100 equipment items + per-layout architectural shells
  const toolsGroup = new THREE.Group();
  const xrayHubGroup = new THREE.Group();
  scene.add(toolsGroup, xrayHubGroup);

  const l1UnsHub = new THREE.Vector3(0, 6.2, 0);
  const unsSkyNode = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.68, 1),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
  );
  unsSkyNode.position.copy(l1UnsHub);
  xrayHubGroup.add(unsSkyNode);

  // =========================================================================
  // 1. Build architectural shells for both Schematic Strip & Pocatello 1:1 Campus
  // =========================================================================
  function buildSiteShell(layout, isPocatello) {
    const l1 = new THREE.Group();
    const b1 = new THREE.Group();
    const operators = new THREE.Group();
    const humanoids = new THREE.Group();
    const compare300 = new THREE.Group();
    const xrayLines = new THREE.Group();
    const patrols = [];
    const ohtVehicles = [];

    if (!isPocatello) {
      const { plant, inner, wall } = layout;
      const l1Slab = new THREE.Mesh(
        new THREE.BoxGeometry(plant.width, 0.22, plant.depth),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.2, transparent: true, opacity: 0.96 })
      );
      l1Slab.position.y = -0.11;
      l1.add(l1Slab);

      const l1Grid = new THREE.GridHelper(plant.width, Math.round(plant.width / 2), 0x1e3a5f, 0x17253b);
      l1Grid.scale.z = plant.depth / plant.width;
      l1Grid.position.y = 0.01;
      l1.add(l1Grid);

      const chaseWallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, transparent: true, opacity: 0.42, roughness: 0.4 });
      for (const cz of [-wall, wall]) {
        const wMesh = new THREE.Mesh(new THREE.BoxGeometry(inner.width, 3.4, 0.14), chaseWallMat);
        wMesh.position.set(0, 1.7, cz);
        l1.add(wMesh);
      }
    } else {
      // Campus ground plane + 1:1 OpenStreetMap extruded footprints for 2300 W. Buckskin Rd
      const campusSlab = new THREE.Mesh(
        new THREE.BoxGeometry(480, 0.2, 560),
        new THREE.MeshStandardMaterial({ color: 0x070c16, roughness: 0.9 })
      );
      campusSlab.position.set(35, -0.25, -60);
      l1.add(campusSlab);

      const campusGrid = new THREE.GridHelper(520, 52, 0x152338, 0x0d1726);
      campusGrid.position.set(35, -0.13, -60);
      l1.add(campusGrid);

      POCATELLO_CAMPUS.buildings.forEach((b) => {
        const isInterior = b.id === "fab10" || b.id === "fab9";
        addOsmBuildingMesh(l1, b, isInterior);
      });

      // Architectural campus banners on real OSM buildings + 138 kV dual-line substation corridor
      const campusLabels = [
        { top: "FAB 10 · 1997 200 MM CORE", sub: "93.7k sq ft OSM footprint · L1 + B1 · 40k sq ft cleanroom", color: "#38bdf8", pos: [0, 12.6, 52] },
        { top: "FAB 9 · CLEAN-LINKED WING", sub: "144.9k sq ft footprint · 7k probe lab · assembly · offices", color: "#94a3b8", pos: [4, 10.6, -152] },
        { top: "CENTRAL UTILITY PLANT", sub: "10,560 sq ft OSM outbuilding (chillers / DI)", color: "#64748b", pos: [74, 8.2, 28] },
        { top: "GAS & CHEM SUPPORT", sub: "11,100 sq ft OSM gas / waste bunkers", color: "#f59e0b", pos: [62, 7.8, -114] },
        { top: "SE CAMPUS WAREHOUSE", sub: "42.1k sq ft (part of 554,000+ sq ft on 31 acres)", color: "#64748b", pos: [212, 9.2, 110] },
        { top: "← 138 kV SUBSTATION FEED", sub: "Dual 138 kV lines · 46.4k sq ft yard 470 m WNW", color: "#fbbf24", pos: [-78, 7.0, -14] },
      ];
      campusLabels.forEach((lbl) => {
        const sp = makeBannerSprite(lbl.top, lbl.sub, lbl.color);
        sp.scale.set(9.2, 2.3, 1);
        sp.position.set(...lbl.pos);
        l1.add(sp);
      });

      // Power feed line from west 138 kV substation into Fab 10 / Utility spine
      const feedLinePts = [
        new THREE.Vector3(-115, 5.2, -16),
        new THREE.Vector3(-46.3, 5.2, -12),
      ];
      l1.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(feedLinePts),
          new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.75 })
        )
      );

      // Spare cleanroom, clean-link bridge, and unallocated campus shell zones
      (layout.shellZones || []).forEach((sz) => {
        const w = sz.x[1] - sz.x[0];
        const d = sz.z[1] - sz.z[0];
        const cx = middle(sz.x);
        const cz = middle(sz.z);
        const zPad = new THREE.Mesh(
          new THREE.PlaneGeometry(w, d),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(sz.color),
            transparent: true,
            opacity: sz.id === "clean-link" ? 0.22 : 0.09,
          })
        );
        zPad.rotation.x = -Math.PI / 2;
        zPad.position.set(cx, 0.016, cz);
        l1.add(zPad);

        const pts = [
          new THREE.Vector3(sz.x[0], 0.04, sz.z[0]),
          new THREE.Vector3(sz.x[1], 0.04, sz.z[0]),
          new THREE.Vector3(sz.x[1], 0.04, sz.z[1]),
          new THREE.Vector3(sz.x[0], 0.04, sz.z[1]),
          new THREE.Vector3(sz.x[0], 0.04, sz.z[0]),
        ];
        l1.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(pts),
            new THREE.LineBasicMaterial({ color: new THREE.Color(sz.color), transparent: true, opacity: 0.65 })
          )
        );

        const sp = makeBannerSprite(sz.label, sz.sub, sz.color);
        sp.position.set(cx, 3.8, cz);
        l1.add(sp);
      });
    }

    // Aisles, operators/humanoids, and 300 mm OHT comparison rails along every active aisle
    const ohtMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.55 });
    (layout.aisles || []).forEach((aisle, aIdx) => {
      const aWidth = aisle.x[1] - aisle.x[0];
      const aCx = middle(aisle.x);
      const aisleStrip = new THREE.Mesh(
        new THREE.PlaneGeometry(aWidth, FLOORPLAN.aisle - 0.4),
        new THREE.MeshBasicMaterial({ color: 0x0c243d, transparent: true, opacity: 0.55 })
      );
      aisleStrip.rotation.x = -Math.PI / 2;
      aisleStrip.position.set(aCx, 0.018, aisle.z);
      l1.add(aisleStrip);

      for (const sz of [-0.5, 0.5].map((k) => aisle.z + k * (FLOORPLAN.aisle - 0.4))) {
        const laneLine = new THREE.Mesh(
          new THREE.PlaneGeometry(aWidth, 0.14),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
        );
        laneLine.rotation.x = -Math.PI / 2;
        laneLine.position.set(aCx, 0.024, sz);
        l1.add(laneLine);
      }

      const waypointsX = spread(aisle.x, 16);
      waypointsX.forEach((wx, i) => {
        const op = buildOperatorWithCart(mats);
        const dir = i % 2 === 0 ? 1 : -1;
        op.position.set(wx, 0, aisle.z + dir * 1.35);
        op.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        operators.add(op);

        const bot = buildCleanroomHumanoid(mats);
        bot.position.copy(op.position);
        bot.rotation.y = op.rotation.y;
        humanoids.add(bot);

        patrols.push({ op, bot, baseX: wx, minX: aisle.x[0] + 2, maxX: aisle.x[1] - 2, dir, phase: (aIdx * 3 + i) * 1.15 });
      });

      for (const rz of [aisle.z - 1.8, aisle.z + 1.8]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(aWidth - 2, 0.12, 0.18), ohtMat);
        rail.position.set(aCx, 4.85, rz);
        compare300.add(rail);
      }
      const ohtX = spread([aisle.x[0] + 2, aisle.x[1] - 2], 12);
      for (let v = 0; v < ohtX.length; v++) {
        const veh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.65), ohtMat);
        const vz = v % 2 === 0 ? aisle.z - 1.8 : aisle.z + 1.8;
        veh.position.set(ohtX[v], 4.48, vz);
        compare300.add(veh);
        ohtVehicles.push({ mesh: veh, cx: aCx, halfSpan: aWidth / 2 - 3, dir: v % 2 === 0 ? 1 : -1, phase: v * 0.13 });
      }
    });

    // Bay pads, colored borders, overhead banners, and ghosted 300 mm FOUP queues
    FAB_TOUR_DATA.bays.forEach((bayDef) => {
      const box = layout.bays[bayDef.id];
      const [x0, x1] = box.x;
      const [z0, z1] = box.z;
      const w = x1 - x0;
      const d = z1 - z0;
      const cx = (x0 + x1) / 2;
      const cz = (z0 + z1) / 2;

      const padColor = bayDef.lighting === "amber" ? 0x3b2606 : 0x111e33;
      const pad = new THREE.Mesh(
        new THREE.PlaneGeometry(w - 0.3, d - 0.3),
        new THREE.MeshBasicMaterial({ color: padColor, transparent: true, opacity: 0.72 })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(cx, 0.02, cz);
      l1.add(pad);

      const borderPts = [
        new THREE.Vector3(x0 + 0.15, 0.035, z0 + 0.15),
        new THREE.Vector3(x1 - 0.15, 0.035, z0 + 0.15),
        new THREE.Vector3(x1 - 0.15, 0.035, z1 - 0.15),
        new THREE.Vector3(x0 + 0.15, 0.035, z1 - 0.15),
        new THREE.Vector3(x0 + 0.15, 0.035, z0 + 0.15),
      ];
      l1.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(borderPts),
          new THREE.LineBasicMaterial({ color: new THREE.Color(bayDef.color) })
        )
      );

      const banner = makeBannerSprite(`${bayDef.num} · ${bayDef.short.toUpperCase()}`, getBaySublabel({ ...bayDef, ...box }), bayDef.color);
      banner.position.set(cx, 4.15, cz);
      l1.add(banner);

      const aisleZ = box.aisleZ ?? 0;
      const qz = cz < aisleZ ? aisleZ - 2.65 : aisleZ + 2.65;
      for (let s = 0; s < 3; s++) {
        const stack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.45, 0.45), ohtMat);
        stack.position.set(cx - 0.7 + s * 0.7, 0.73, qz);
        compare300.add(stack);
      }
    });

    // Reticle pass-through windows
    for (const [wx, wz] of layout.windows) {
      const passWin = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 1.4, 2.2),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
      );
      passWin.position.set(wx, 1.3, wz);
      l1.add(passWin);
    }

    // B1 Sub-Fab below L1 waffle slab (in Pocatello mode, directly under two-story Fab 10!)
    const B1_Y = layout.basement;
    const b1Box = layout.b1Slab
      ? { w: layout.b1Slab.x[1] - layout.b1Slab.x[0], d: layout.b1Slab.z[1] - layout.b1Slab.z[0], cx: middle(layout.b1Slab.x), cz: middle(layout.b1Slab.z), x: layout.b1Slab.x, z: layout.b1Slab.z }
      : { w: layout.plant.width, d: layout.plant.depth, cx: 0, cz: 0, x: [layout.inner.west, layout.inner.east], z: [-14.6, 14.6] };

    const b1Floor = new THREE.Mesh(
      new THREE.BoxGeometry(b1Box.w, 0.25, b1Box.d),
      new THREE.MeshStandardMaterial({ color: 0x090f1a, roughness: 0.75 })
    );
    b1Floor.position.set(b1Box.cx, B1_Y - 0.125, b1Box.cz);
    b1.add(b1Floor);

    const b1Grid = new THREE.GridHelper(b1Box.w, Math.round(b1Box.w / 2), 0x1e293b, 0x0f172a);
    b1Grid.scale.z = b1Box.d / b1Box.w;
    b1Grid.position.set(b1Box.cx, B1_Y + 0.01, b1Box.cz);
    b1.add(b1Grid);

    const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
    const colZs = isPocatello ? [-24, -10, 8, 24, 46] : [-14.6, -1.8, 1.8, 14.6];
    for (const cx of spread([b1Box.x[0] + 3, b1Box.x[1] - 3], 14)) {
      for (const cz of colZs) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 5.9, 12), colMat);
        pillar.position.set(cx, B1_Y + 2.95, cz);
        b1.add(pillar);
      }
    }

    for (const [px, pz] of layout.pumps) {
      const pump = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.1, 0.9), mats.steelShell);
      pump.position.set(px, B1_Y + 0.55, pz);
      b1.add(pump);

      const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.9, 10), mats.vacSteel);
      riser.position.set(px, B1_Y + 3.45, pz);
      b1.add(riser);

      const mcsa = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 16), mats.kgdEmerald);
      mcsa.rotation.x = Math.PI / 2;
      mcsa.position.set(px, B1_Y + 1.22, pz);
      b1.add(mcsa);
    }

    const { "sub-gas": gasRoom, "sub-upw-abatement": waterRoom, "sub-hvac-uns": airRoom } = layout.zones;
    const gasZ = middle(gasRoom.z);
    for (const gx of spread(gasRoom.x, 3.3)) {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.25, 1.05), mats.amberCabinet);
      cab.position.set(gx, B1_Y + 1.125, gasZ);
      b1.add(cab);

      const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.7, 10), mats.vacSteel);
      duct.position.set(gx, B1_Y + 4.05, gasZ);
      b1.add(duct);

      const s2Valve = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mats.safetyAmber);
      s2Valve.position.set(gx, B1_Y + 2.4, gasZ + 0.6);
      b1.add(s2Valve);
    }

    for (const tx of spread(waterRoom.x, 3.8)) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 3.4, 24), mats.magnetBlue);
      tank.position.set(tx, B1_Y + 1.7, middle(waterRoom.z));
      b1.add(tank);
    }

    const airX = spread(airRoom.x, 3.8);
    const airZ = middle(airRoom.z);
    for (const hx of airX.slice(0, -1)) {
      const chiller = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.85, 3.2), mats.bunkerShell);
      chiller.position.set(hx, B1_Y + 0.925, airZ);
      b1.add(chiller);
    }
    const unsCorePos = new THREE.Vector3(airX.at(-1), B1_Y + 2.2, airZ);
    const unsRack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 1.4), mats.darkBody);
    unsRack.position.set(airX.at(-1), B1_Y + 1.2, airZ);
    b1.add(unsRack);
    const unsOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.75, 1),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
    );
    unsOrb.position.copy(unsCorePos);
    b1.add(unsOrb);

    FAB_TOUR_DATA.subfab_zones.forEach((zDef) => {
      const zBox = layout.zones[zDef.id];
      const cx = (zBox.x[0] + zBox.x[1]) / 2;
      const cz = (zBox.z[0] + zBox.z[1]) / 2;
      const sp = makeBannerSprite(zDef.num, zDef.short, zDef.color);
      sp.position.set(cx, B1_Y + 4.05, cz);
      b1.add(sp);
    });

    scene.add(l1, b1, operators, humanoids, compare300, xrayLines);
    return { l1, b1, operators, humanoids, compare300, xrayLines, patrols, ohtVehicles, unsOrb, telemetryBeads: [] };
  }

  const shells = {
    schematic: buildSiteShell(LAYOUT, false),
    pocatello: buildSiteShell(POCATELLO_LAYOUT, true),
  };

  // =========================================================================
  // 2. Build all 100 equipment & station meshes once, indexed across both layouts
  // =========================================================================
  const toolKey = (t) => `${t.bayId}::${t.item.id}::${t.unitIdx}::${t.part}`;
  const pocaToolMap = new Map(POCATELLO_LAYOUT.tools.map((t) => [toolKey(t), t]));
  const telemetryOrigins = [];
  const placedTools = [];

  LAYOUT.tools.forEach((t, idx) => {
    const pt = pocaToolMap.get(toolKey(t)) || t;
    const { group: meshGroup, height } = fitToSize(buildEquipmentMesh(t.item.archetype, mats, animHooks), t);

    let sideMatMesh = null;
    if (t.side) {
      sideMatMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(t.cell - 0.12, t.depth + 0.7),
        new THREE.MeshBasicMaterial({ color: SIDES[t.side].color, transparent: true, opacity: 0.3 })
      );
      sideMatMesh.rotation.x = -Math.PI / 2;
      toolsGroup.add(sideMatMesh);
    }

    const color = new THREE.Color(bayMap.get(t.bayId).color).getHex();
    addSensorAndSafetyRig(meshGroup, mats, { ...t, height }, telemetryOrigins, { x: t.position[0], z: t.position[2] }, color);

    const meta = { ...t, itemId: t.item.id, group: meshGroup, placements: { schematic: t, pocatello: pt }, sideMatMesh, height, color };
    meshGroup.userData = meta;
    meshGroup.traverse((child) => {
      if (child.isMesh) {
        child.userData = meta;
        pickableMeshes.push(child);
      }
    });
    if (!instanceRegistry.has(t.item.id)) instanceRegistry.set(t.item.id, []);
    instanceRegistry.get(t.item.id).push(meta);
    toolsGroup.add(meshGroup);
    placedTools.push(meta);

    // Pre-build X-Ray telemetry curves for both layouts
    if (idx % 2 === 0) {
      for (const [siteKey, sitePlacement] of [["schematic", t], ["pocatello", pt]]) {
        const sh = shells[siteKey];
        const origPos = new THREE.Vector3(sitePlacement.position[0], height + 0.2, sitePlacement.position[2]);
        const mid = new THREE.Vector3(origPos.x * 0.5, siteKey === "pocatello" ? 9.5 : 6.1, origPos.z * 0.5);
        const curve = new THREE.QuadraticBezierCurve3(origPos, mid, l1UnsHub);
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(20)),
          new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.36 })
        );
        sh.xrayLines.add(line);
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color }));
        sh.xrayLines.add(bead);
        sh.telemetryBeads.push({ bead, curve, phase: (idx * 0.13) % 1 });
      }
    }
  });

  telemetryOrigins.forEach((orig) => {
    orig.rig.visible = false;
  });

  const selectionRing = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.04, 12, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  selectionRing.rotation.x = Math.PI / 2;
  selectionRing.position.y = 0.1;
  selectionRing.visible = false;
  scene.add(selectionRing);

  function syncActiveSitePositions() {
    const active = getActiveLayout();
    const litho = active.bays["bay-2"];
    amberLight1.position.set(middle(litho.x), 4.4, middle(litho.z));

    placedTools.forEach((meta) => {
      const p = meta.placements[state.site];
      meta.position = p.position;
      meta.turn = p.turn;
      meta.cell = p.cell;
      meta.aisleZ = p.aisleZ ?? 0;
      meta.group.position.set(p.position[0], 0, p.position[2]);
      meta.group.rotation.y = p.turn;
      if (meta.sideMatMesh) {
        meta.sideMatMesh.position.set(p.position[0], 0.03, p.position[2]);
      }
    });
  }

  syncActiveSitePositions();

  // =========================================================================
  // 3. Camera Transitions, Selection, SVG Minimap & DOM Inspector Sync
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
    const active = getActiveLayout();
    mats.setXray(state.xray);
    xrayHubGroup.visible = state.xray && state.floor === "L1";
    telemetryOrigins.forEach((o) => {
      o.rig.visible = state.xray;
    });

    toolsGroup.visible = state.floor === "L1";
    for (const [siteKey, sh] of Object.entries(shells)) {
      const on = siteKey === state.site;
      sh.l1.visible = on && state.floor === "L1";
      sh.b1.visible = on;
      sh.b1.traverse((c) => {
        if (c.isSprite) c.visible = on && state.floor === "B1";
      });
      sh.operators.visible = on && !state.humanoid && state.floor === "L1";
      sh.humanoids.visible = on && state.humanoid && state.floor === "L1";
      sh.compare300.visible = on && state.compare && state.floor === "L1";
      sh.xrayLines.visible = on && state.xray && state.floor === "L1";
    }

    const fogBase = state.site === "pocatello" ? 280 : active.plant.width;
    scene.fog.density = (state.floor === "L1" ? 0.34 : 0.12) / fogBase;
    subfabFill.intensity = state.floor === "L1" ? 2.2 : 14;
    document.querySelector(".vp-legend")?.classList.toggle("off", state.floor !== "L1");

    document.getElementById("btn-site-schematic")?.classList.toggle("active", state.site === "schematic");
    document.getElementById("btn-site-pocatello")?.classList.toggle("active", state.site === "pocatello");
    document.getElementById("pocatello-reality-bar")?.classList.toggle("visible", state.site === "pocatello");
    const fab10CamBtn = document.getElementById("btn-cam-fab10");
    if (fab10CamBtn) fab10CamBtn.style.display = state.site === "pocatello" ? "inline-block" : "none";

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
    const noteEl = document.getElementById("minimap-note");
    if (!svg) return;
    svg.innerHTML = "";
    if (mobGrid) mobGrid.innerHTML = "";

    const active = getActiveLayout();
    const isPoca = state.site === "pocatello";
    svg.classList.toggle("pocatello-map", isPoca);

    // Map bounds in meters
    const bounds = isPoca
      ? { minX: -88, maxX: 92, minZ: -246, maxZ: 68 }
      : { minX: -active.plant.width / 2, maxX: active.plant.width / 2, minZ: -active.plant.depth / 2, maxZ: active.plant.depth / 2 };
    const spanW = bounds.maxX - bounds.minX;
    const spanH = bounds.maxZ - bounds.minZ;
    svg.setAttribute("viewBox", `0 0 ${spanW * 10} ${spanH * 10}`);
    const toX = (xm) => (xm - bounds.minX) * 10;
    const toY = (zm) => (zm - bounds.minZ) * 10;

    if (noteEl) {
      noteEl.textContent = isPoca
        ? "1:1 OpenStreetMap outlines (2300 W. Buckskin Rd) · Internal bay walls illustrative · Tap any bay"
        : `West Receiving & Mask Shop → Wafer core (${W.exposures} exposures) → East Tartan Saw, COB & Shipping`;
    }

    if (isPoca) {
      // Draw exact OpenStreetMap building outlines on the 2D floorplan map
      POCATELLO_CAMPUS.buildings.forEach((b) => {
        if (b.pts[0][0] > bounds.maxX + 20) return;
        const poly = document.createElementNS(SVG_NS, "polygon");
        poly.setAttribute("points", b.pts.map(([px, pz]) => `${toX(px)},${toY(pz)}`).join(" "));
        poly.setAttribute("fill", b.color);
        poly.setAttribute("fill-opacity", b.id === "fab10" || b.id === "fab9" ? "0.06" : "0.14");
        poly.setAttribute("stroke", b.color);
        poly.setAttribute("stroke-width", b.id === "fab10" || b.id === "fab9" ? "3" : "1.8");
        svg.appendChild(poly);
      });

      const bldgHeaders = [
        { text: "FAB 10 (1997 200 MM · 93.7k SQ FT FOOTPRINT · L1 + B1)", x: 0, z: 51, color: "#38bdf8" },
        { text: "FAB 9 & MAIN COMPLEX (CLEAN-LINKED · 144.9k SQ FT FOOTPRINT)", x: 6, z: -227, color: "#94a3b8" },
        { text: "UTILITY PLANT", x: 74, z: 30, color: "#94a3b8" },
        { text: "GAS / CHEM", x: 64, z: -102, color: "#f59e0b" },
        { text: "← 138 kV SUBSTATION (470 m)", x: -50, z: -15, color: "#fbbf24" },
      ];
      bldgHeaders.forEach((h) => {
        const t = document.createElementNS(SVG_NS, "text");
        t.setAttribute("x", String(toX(h.x)));
        t.setAttribute("y", String(toY(h.z)));
        t.setAttribute("text-anchor", "middle");
        t.setAttribute("fill", h.color);
        t.setAttribute("font-size", "12");
        t.setAttribute("font-weight", "700");
        t.setAttribute("font-family", "IBM Plex Mono, monospace");
        t.textContent = h.text;
        svg.appendChild(t);
      });
    }

    if (state.floor === "L1") {
      if (titleEl) {
        titleEl.textContent = isPoca
          ? `Pocatello L1 Campus Map (1:1 OSM) · ~${thousands(active.fab10UsedSqft)} sq ft Used in Fab 10 + 7k Probe Lab (554k+ sq ft Campus)`
          : `L1 Full-Plant Map · ${Math.round(active.plant.width)} × ${Math.round(active.plant.depth)} m (~${thousands(active.plantSqft)} sq ft Plant · ~${thousands(active.cleanSqft)} sq ft Cleanroom) · Tap Any Bay`;
      }

      if (isPoca) {
        (active.shellZones || []).forEach((sz) => {
          const r = document.createElementNS(SVG_NS, "rect");
          const x = toX(sz.x[0]);
          const y = toY(sz.z[0]);
          const w = (sz.x[1] - sz.x[0]) * 10;
          const h = (sz.z[1] - sz.z[0]) * 10;
          r.setAttribute("x", String(x));
          r.setAttribute("y", String(y));
          r.setAttribute("width", String(w));
          r.setAttribute("height", String(h));
          r.setAttribute("fill", sz.color);
          r.setAttribute("fill-opacity", sz.id === "clean-link" ? "0.18" : "0.08");
          r.setAttribute("stroke", sz.color);
          r.setAttribute("stroke-dasharray", sz.id === "clean-link" ? "none" : "8 5");
          r.setAttribute("stroke-width", "1.6");
          svg.appendChild(r);

          const lbl = document.createElementNS(SVG_NS, "text");
          lbl.setAttribute("x", String(x + w / 2));
          lbl.setAttribute("y", String(y + h / 2 + 4));
          lbl.setAttribute("text-anchor", "middle");
          lbl.setAttribute("fill", sz.color);
          lbl.setAttribute("font-size", sz.id === "clean-link" ? "10.5" : "11.5");
          lbl.setAttribute("font-weight", "700");
          lbl.setAttribute("font-family", "IBM Plex Mono, monospace");
          lbl.textContent = sz.label;
          svg.appendChild(lbl);
        });
      }

      (active.aisles || []).forEach((aisle) => {
        const corr = document.createElementNS(SVG_NS, "rect");
        corr.setAttribute("x", String(toX(aisle.x[0])));
        corr.setAttribute("y", String(toY(aisle.z - FLOORPLAN.aisle / 2)));
        corr.setAttribute("width", String((aisle.x[1] - aisle.x[0]) * 10));
        corr.setAttribute("height", String(FLOORPLAN.aisle * 10));
        corr.setAttribute("fill", "rgba(56, 189, 248, 0.08)");
        svg.appendChild(corr);

        const corrTxt = document.createElementNS(SVG_NS, "text");
        corrTxt.setAttribute("x", String(toX(middle(aisle.x))));
        corrTxt.setAttribute("y", String(toY(aisle.z) + 4));
        corrTxt.setAttribute("text-anchor", "middle");
        corrTxt.setAttribute("fill", "currentColor");
        corrTxt.setAttribute("opacity", "0.68");
        corrTxt.setAttribute("font-size", isPoca ? "11.5" : "13.5");
        corrTxt.setAttribute("font-weight", "600");
        corrTxt.setAttribute("font-family", "IBM Plex Mono, monospace");
        corrTxt.textContent = isPoca
          ? (aisle.label || `${FLOORPLAN.aisle} m Clean Aisle`)
          : state.humanoid
            ? `← West Receiving/Vaults · ${FLOORPLAN.aisle} m Aisle (Night-Shift Cleanroom Humanoids) · East COB/Shipping →`
            : `← West Receiving/Vaults · ${FLOORPLAN.aisle} m Aisle (Cassette Carts + AI Tablets) · East COB/Shipping →`;
        svg.appendChild(corrTxt);
      });

      FAB_TOUR_DATA.bays.forEach((bayDef) => {
        const box = active.bays[bayDef.id];
        const g = document.createElementNS(SVG_NS, "g");
        g.setAttribute("class", "mm-zone");
        const x = toX(box.x[0]);
        const y = toY(box.z[0]);
        const w = (box.x[1] - box.x[0]) * 10;
        const h = (box.z[1] - box.z[0]) * 10;
        const isSel = state.selectedBayId === bayDef.id;
        const subLbl = getBaySublabel({ ...bayDef, ...box });

        const r = document.createElementNS(SVG_NS, "rect");
        r.setAttribute("x", String(x));
        r.setAttribute("y", String(y));
        r.setAttribute("width", String(w));
        r.setAttribute("height", String(h));
        r.setAttribute("fill", bayDef.color);
        r.setAttribute("fill-opacity", isSel ? "0.34" : "0.16");
        r.setAttribute("stroke", bayDef.color);
        r.setAttribute("stroke-width", isSel ? "3.5" : "1.6");
        g.appendChild(r);

        const t0 = document.createElementNS(SVG_NS, "text");
        t0.setAttribute("x", String(x + w / 2));
        t0.setAttribute("y", String(y + h / 2 - 18));
        t0.setAttribute("text-anchor", "middle");
        t0.setAttribute("fill", bayDef.color);
        t0.setAttribute("font-size", "12.5");
        t0.setAttribute("font-weight", "700");
        t0.setAttribute("font-family", "IBM Plex Mono, monospace");
        t0.textContent = bayDef.num.toUpperCase();
        g.appendChild(t0);

        const t1 = document.createElementNS(SVG_NS, "text");
        t1.setAttribute("x", String(x + w / 2));
        t1.setAttribute("y", String(y + h / 2 + 2));
        t1.setAttribute("text-anchor", "middle");
        t1.setAttribute("fill", "currentColor");
        t1.setAttribute("font-size", "11.5");
        t1.setAttribute("font-weight", "700");
        t1.setAttribute("font-family", "IBM Plex Mono, monospace");
        t1.textContent = bayDef.short;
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

        g.addEventListener("click", () => selectBay(bayDef.id, true));
        svg.appendChild(g);

        if (mobGrid) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `mob-bay-btn ${isSel ? "active" : ""}`;
          btn.style.borderLeftColor = bayDef.color;
          btn.innerHTML = `<strong>${bayDef.num} · ${bayDef.short}</strong><span>${subLbl}</span>`;
          btn.addEventListener("click", () => selectBay(bayDef.id, true));
          mobGrid.appendChild(btn);
        }
      });
    } else {
      if (titleEl) {
        titleEl.textContent = isPoca
          ? `Pocatello B1 Sub-Fab (Under Two-Story Fab 10) · ${W["usd:services"]} to Refit in an Existing Building`
          : `B1 Sub-Fab & Facility Spine · ${W["usd:services"]} to Refit in an Existing Building`;
      }

      FAB_TOUR_DATA.subfab_zones.forEach((zDef) => {
        const zBox = active.zones[zDef.id];
        const g = document.createElementNS(SVG_NS, "g");
        g.setAttribute("class", "mm-zone");
        const x = toX(zBox.x[0]);
        const y = toY(zBox.z[0]);
        const w = (zBox.x[1] - zBox.x[0]) * 10;
        const h = (zBox.z[1] - zBox.z[0]) * 10;
        const isSel = state.selectedBayId === zDef.id;

        const r = document.createElementNS(SVG_NS, "rect");
        r.setAttribute("x", String(x));
        r.setAttribute("y", String(y));
        r.setAttribute("width", String(w));
        r.setAttribute("height", String(h));
        r.setAttribute("fill", zDef.color);
        r.setAttribute("fill-opacity", isSel ? "0.34" : "0.16");
        r.setAttribute("stroke", zDef.color);
        r.setAttribute("stroke-width", isSel ? "3.5" : "1.6");
        g.appendChild(r);

        const cost = zDef.capex_label.match(/\$[\d–,]+M/)[0];
        [[zDef.num, 13.5, -14], [zDef.short, 13.5, 5], [cost, 12, 24]].forEach(([text, size, dy]) => {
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

        g.addEventListener("click", () => selectSubfabZone(zDef.id, true));
        svg.appendChild(g);

        if (mobGrid) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `mob-bay-btn ${isSel ? "active" : ""}`;
          btn.style.borderLeftColor = zDef.color;
          btn.innerHTML = `<strong>${zDef.num} · ${zDef.short}</strong><span>${zDef.capex_label}</span>`;
          btn.addEventListener("click", () => selectSubfabZone(zDef.id, true));
          mobGrid.appendChild(btn);
        }
      });
    }
  }

  function updateInspector() {
    const active = getActiveLayout();
    const isPoca = state.site === "pocatello";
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
      if (badgeEl) badgeEl.textContent = `${isPoca ? "Pocatello Fab 10 B1" : "B1"} · ${z.num} · ${z.name}`;
      if (zoneTag) zoneTag.textContent = `${z.num} · ${isPoca ? "Under Fab 10 Waffle Slab" : "Below Cleanroom Waffle Slab"}`;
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
          <div class="spec-cell"><span>AI Cost-Cut Impact</span><strong>Physical plant (not cut by AI)</strong></div>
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
        `With AI doing most desk work we would have ${W.staff_ai} staff, with ${W.repair_on_shift} repair people on every shift who also answer emergencies. What is the real EHS minimum shift crew for toxic gas cabinets, scrubbers, and UPW?`;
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
    const bayBox = active.bays[bay.id];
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
    const pocaWing = isPoca ? (bayBox.buildingId === "fab10" ? "Pocatello Fab 10 · " : "Pocatello Fab 9 · ") : "";
    if (badgeEl) badgeEl.textContent = `${pocaWing}L1 · ${bay.num} (${bay.short}) · ${itemName}`;
    if (zoneTag) zoneTag.textContent = `${pocaWing}L1 · ${bay.num} · ${bay.iso}`;
    if (countBadge) countBadge.textContent = getBaySublabel({ ...bay, ...bayBox });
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
            flyTo(toolView(inst.position, inst.depth, inst.aisleZ));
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
      const pocaRoomNote = isPoca
        ? bay.id === "bay-7"
          ? "Pocatello Fab 9 · 7,000 sq ft Probe & Test Cleanroom"
          : bay.id === "bay-8"
            ? "Pocatello Fab 9 · On-Site Prototype Assembly Lab"
            : bayBox.buildingId === "fab10"
              ? "Pocatello Fab 10 · 40,000 sq ft 200 mm Cleanroom"
              : "Pocatello Fab 9 · Clean-Linked Dock & Vault Wing"
        : `${bay.num} · ${bay.short}`;
      if (specsEl) {
        specsEl.innerHTML = `
          <div class="spec-cell"><span>Budget Mapping</span><strong>${bay.budget_note}</strong></div>
          <div class="spec-cell"><span>Plant Wing</span><strong>${pocaRoomNote}</strong></div>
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
    const active = getActiveLayout();
    state.floor = "L1";
    state.selectedBayId = bay.id;
    state.selectedItemId = null;
    state.selectedUnitIndex = 1;
    applyVisibilityStates();
    updateInspector();
    if (moveCam) flyTo(active.bays[bay.id].view, instant);
  }

  function selectSubfabZone(zoneId, moveCam = true, instant = false) {
    const z = FAB_TOUR_DATA.subfab_zones.find((s) => s.id === zoneId) || FAB_TOUR_DATA.subfab_zones[0];
    const active = getActiveLayout();
    state.floor = "B1";
    state.selectedBayId = z.id;
    applyVisibilityStates();
    updateInspector();
    if (moveCam) flyTo(active.zones[z.id].view, instant);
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
      flyTo(toolView(inst.position, inst.depth, inst.aisleZ));
    } else {
      selectBay(bayId, true);
    }
    document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
  }

  function setSiteMode(nextSite) {
    if (state.site === nextSite) return;
    state.site = nextSite;
    state.playing = false;
    syncActiveSitePositions();
    applyVisibilityStates();
    updateInspector();
    const active = getActiveLayout();
    if (state.floor === "B1") {
      flyTo(active.views.basement);
    } else if (state.tourMode === "shuttle") {
      const st = FAB_TOUR_DATA.shuttle_stops[state.stopIdx];
      flyTo(st.step === 1 || st.step === 12 ? active.views.overview : stopView(st, active));
    } else {
      flyTo(active.views.overview);
    }
  }

  // Boot the Interactive Tartan Straight-Scribe & 0.1" COB Castellated Visualizer
  initTartanAndCobVisualizer(init, jumpToStation);

  // =========================================================================
  // 4. 30-Day Guided Shuttle Storyboard (12 End-to-End Stops)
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
    const active = getActiveLayout();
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
    flyTo(stopView(st, active), instant);
  }

  // =========================================================================
  // 5. Populate Full-Plant Wings Table & Wafer Tool Roster Table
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
          flyTo(getActiveLayout().views.basement);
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
  // 5b. Populate Agent-Native Open-Control Directory (Stages, Tools, Cells/B1)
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
  // 6. Pointer Picking, UI Controls & Keyboard Navigation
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
      flyTo(toolView(d.position, d.depth, d.aisleZ));
    }
  });

  document.getElementById("btn-site-schematic")?.addEventListener("click", () => setSiteMode("schematic"));
  document.getElementById("btn-site-pocatello")?.addEventListener("click", () => setSiteMode("pocatello"));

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
    flyTo(getActiveLayout().views.basement);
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
  function togglePocatello() {
    setSiteMode(state.site === "pocatello" ? "schematic" : "pocatello");
  }

  document.getElementById("btn-toggle-xray")?.addEventListener("click", toggleXray);
  document.getElementById("btn-toggle-humanoid")?.addEventListener("click", toggleHumanoid);
  document.getElementById("btn-toggle-compare")?.addEventListener("click", toggleCompare);

  document.getElementById("btn-cam-overview")?.addEventListener("click", () => {
    const active = getActiveLayout();
    if (state.floor === "L1") flyTo(active.views.overview);
    else flyTo(active.views.basement);
  });
  document.getElementById("btn-cam-fab10")?.addEventListener("click", () => {
    state.floor = "L1";
    applyVisibilityStates();
    updateInspector();
    flyTo(POCATELLO_LAYOUT.views.fab10);
  });
  document.getElementById("btn-cam-corridor")?.addEventListener("click", () => {
    state.floor = "L1";
    applyVisibilityStates();
    updateInspector();
    flyTo(getActiveLayout().views.aisle);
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
    else if (k === "p") togglePocatello();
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
  const bootLayout = getActiveLayout();
  if (init.bayId) {
    if (init.floor === "B1") selectSubfabZone(init.bayId, true, true);
    else selectBay(init.bayId, true, true);
    if (init.toolId) {
      state.selectedItemId = init.toolId;
      updateInspector();
      const inst = (instanceRegistry.get(init.toolId) || [])[0];
      if (inst) {
        flyTo(toolView(inst.position, inst.depth, inst.aisleZ), true);
      }
    }
  } else if (state.floor === "B1") {
    selectSubfabZone("sub-gas", false, true);
    flyTo(bootLayout.views.basement, true);
  } else if (state.tourMode === "shuttle") {
    goToShuttleStop(state.stopIdx, true);
    if (state.site === "pocatello" && init.stopIdx === 0) {
      flyTo(bootLayout.views.overview, true);
    }
  } else {
    selectBay("bay-2", false, true);
    flyTo(bootLayout.views.overview, true);
  }

  // =========================================================================
  // 7. Animation Loop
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

    const activeShell = shells[state.site];
    activeShell.patrols.forEach((m) => {
      const dx = Math.sin(t * 0.35 + m.phase) * 4.5 * m.dir;
      const clampedX = Math.max(m.minX, Math.min(m.maxX, m.baseX + dx));
      m.op.position.x = clampedX;
      m.bot.position.x = clampedX;
      const heading = Math.cos(t * 0.35 + m.phase) * m.dir >= 0 ? Math.PI / 2 : -Math.PI / 2;
      m.op.rotation.y = heading;
      m.bot.rotation.y = heading;
    });

    if (activeShell.compare300.visible) {
      activeShell.ohtVehicles.forEach((v) => {
        const u = ((t * 0.05 + v.phase) % 1) * 2 - 1;
        v.mesh.position.x = v.cx + u * v.halfSpan * v.dir;
      });
    }

    if (activeShell.xrayLines.visible) {
      unsSkyNode.rotation.y = t * 0.8;
      activeShell.telemetryBeads.forEach((b) => {
        const u = (t * 0.38 + b.phase) % 1;
        b.bead.position.copy(b.curve.getPoint(u));
      });
    }
    activeShell.unsOrb.rotation.y = -t * 0.7;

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
