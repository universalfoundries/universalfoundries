// SPDX-License-Identifier: Apache-2.0
// Interactive 3D walkthrough of Universal Foundries' 1,500 WSPM, 200 mm, 180 nm open concept fab.
// Builds all 82 used 200 mm process/metrology tools + Bay 0 Captive Mask Cell + Bay 7 KGD/Carrier Cell
// + B1 Sub-Fab Utilities with distinct, physically grounded 200 mm equipment silhouettes.

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { FAB_TOUR_DATA, buildChallengeIssueUrl, formatUsdRange } from "./fab-tour-data.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function parseInitialParams() {
  const q = new URLSearchParams(window.location.search);
  const hasExplicitBayOrTool = Boolean(q.get("bay") || q.get("tool"));
  const hasExplicitStop = Boolean(q.get("stop"));
  let tourMode = "shuttle";
  if (q.get("view") === "explore" || (hasExplicitBayOrTool && !hasExplicitStop)) {
    tourMode = "explore";
  }
  return {
    tourMode,
    floor: q.get("floor") === "B1" || q.get("floor") === "b1" ? "B1" : "L1",
    xray: q.get("xray") === "1" || q.get("xray") === "true",
    humanoid: q.get("humanoid") === "1" || q.get("humanoid") === "true",
    compare: q.get("compare") === "1" || q.get("compare") === "true",
    stopIdx: Math.max(0, Math.min(9, (Number(q.get("stop")) || 1) - 1)),
    bayId: q.get("bay") || null,
    toolId: q.get("tool") || null,
  };
}

// Shared material factory supporting live X-Ray cutaway toggle
class MaterialBank {
  constructor() {
    this.shellMats = [];
    this.darkBody = this.makeShell(0x2b3b52, 0.42, 0.34);
    this.lightCabinet = this.makeShell(0xdbe4ef, 0.22, 0.38);
    this.ivoryPoly = this.makeShell(0xeef2f6, 0.08, 0.3);
    this.amberCabinet = this.makeShell(0xea8a1a, 0.32, 0.32);
    this.steelShell = this.makeShell(0x7689a3, 0.68, 0.26);
    this.bunkerShell = this.makeShell(0x475b75, 0.46, 0.4);

    // Internal components (stay solid and vivid when X-Ray peels outer shells)
    this.vacSteel = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 });
    this.waferSi = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.88,
      roughness: 0.16,
      iridescence: 0.9,
      iridescenceIOR: 1.45,
    });
    this.plasmaGlow = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.95,
      transparent: true,
      opacity: 0.82,
    });
    this.ionBeamMat = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.85 });
    this.quartzTube = new THREE.MeshPhysicalMaterial({
      color: 0xfb923c,
      emissive: 0xea580c,
      emissiveIntensity: 0.55,
      roughness: 0.15,
      transparent: true,
      opacity: 0.78,
    });
    this.amberGlass = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.55,
    });
    this.bathLiquid = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.72,
    });
    this.pcbGreen = new THREE.MeshStandardMaterial({
      color: 0x059669,
      emissive: 0x047857,
      emissiveIntensity: 0.35,
      roughness: 0.35,
    });
    this.goldMetal = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.45,
      metalness: 0.75,
      roughness: 0.25,
    });
    this.safetyAmber = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9,
    });
    this.sensorCyan = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    this.kgdEmerald = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    this.magnetBlue = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.6, roughness: 0.3 });
  }

  makeShell(hex, metalness, roughness) {
    const m = new THREE.MeshStandardMaterial({
      color: hex,
      metalness,
      roughness,
      transparent: false,
      opacity: 1.0,
    });
    this.shellMats.push(m);
    return m;
  }

  setXray(on) {
    this.shellMats.forEach((m) => {
      m.transparent = on;
      m.opacity = on ? 0.17 : 1.0;
      m.depthWrite = !on;
      m.needsUpdate = true;
    });
  }
}

// Procedural label sprite for clear architectural bay headers in 3D
function makeBannerSprite(topText, subText, accentHex) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(7, 12, 22, 0.9)";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, c.width - 6, c.height - 6);
  ctx.fillStyle = accentHex;
  ctx.font = "700 28px 'IBM Plex Mono', monospace";
  ctx.fillText(topText, 22, 46);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "600 24px 'IBM Plex Sans', sans-serif";
  ctx.fillText(subText, 22, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(6.2, 1.55, 1);
  return sp;
}

// ============================================================================
// Distinct 200 mm Semiconductor Equipment 3D Silhouette Builders
// ============================================================================
function addLoadLockPair(group, mats, zFront, yBase = 0.72) {
  for (const side of [-0.36, 0.36]) {
    // Atmospheric-to-vacuum cassette load-lock chamber + isolation slit valve
    const ll = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.52), mats.steelShell);
    ll.position.set(side, yBase, zFront);
    group.add(ll);

    // 25-wafer 200 mm cassette visible inside load lock
    const cass = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 20), mats.waferSi);
    cass.position.set(side, yBase + 0.05, zFront + 0.04);
    group.add(cass);

    // Slit-valve collar joining load lock to central vacuum transfer hub
    const valve = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.16), mats.vacSteel);
    valve.position.set(side, yBase, zFront - 0.3);
    group.add(valve);
  }
}

function addSensorAndSafetyRig(group, mats, radius, telemetryOriginList, worldPos, colorHex) {
  const rig = new THREE.Group();
  rig.name = "xray-rig";

  // Hardwired SEMI S2 amber hardware safety interlock loop at floor perimeter (air-gapped from AI)
  const s2Ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.032, 10, 32),
    mats.safetyAmber
  );
  s2Ring.rotation.x = Math.PI / 2;
  s2Ring.position.y = 0.06;
  rig.add(s2Ring);

  // EMO mushroom post
  const emo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 12), mats.safetyAmber);
  emo.position.set(radius * 0.72, 1.05, radius * 0.62);
  rig.add(emo);

  // Aftermarket OES / RF V-I / RGA / SECS-GEM edge gateway node
  const gw = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), mats.sensorCyan);
  gw.position.set(0, 2.05, 0);
  rig.add(gw);

  group.add(rig);
  telemetryOriginList.push({
    pos: new THREE.Vector3(worldPos.x, 2.05, worldPos.z),
    color: colorHex,
    rig,
  });
}

function buildEquipmentMesh(archetype, mats, animHooks) {
  const g = new THREE.Group();

  switch (archetype) {
    case "vacuum_cluster": {
      // Authentic 200 mm Centura/Endura/P5000 multi-chamber vacuum cluster:
      // Dual cassette load locks -> central hexagonal vacuum transfer hub w/ articulated robot -> 3 process chambers
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.88, 0.45, 6), mats.darkBody);
      ped.position.y = 0.225;
      g.add(ped);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.68, 6), mats.steelShell);
      hub.position.y = 0.78;
      g.add(hub);

      // Top quartz inspection window into vacuum transfer chamber
      const win = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.52, 0.04, 24),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
      );
      win.position.y = 1.13;
      g.add(win);

      // Articulated vacuum transfer robot + 200 mm wafer inside central hub
      const robotPivot = new THREE.Group();
      robotPivot.position.set(0, 0.82, 0);
      const hubCore = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.38, 16), mats.vacSteel);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.62), mats.vacSteel);
      arm.position.set(0, 0.14, -0.24);
      const wafer = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.018, 24), mats.waferSi);
      wafer.position.set(0, 0.17, -0.46);
      robotPivot.add(hubCore, arm, wafer);
      g.add(robotPivot);
      animHooks.robots.push(robotPivot);

      // Dual front cassette load locks
      addLoadLockPair(g, mats, 1.05, 0.74);

      // 3 radial bolt-on ICP / PVD / PECVD vacuum process chambers (left, back, right)
      const angles = [-Math.PI / 2, Math.PI, Math.PI / 2];
      angles.forEach((ang, idx) => {
        const cx = Math.sin(ang) * 1.24;
        const cz = Math.cos(ang) * 1.24;
        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.24), mats.vacSteel);
        slit.position.set(Math.sin(ang) * 0.88, 0.78, Math.cos(ang) * 0.88);
        slit.rotation.y = ang;
        g.add(slit);

        const chShell = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.82, 16), mats.lightCabinet);
        chShell.position.set(cx, 0.78, cz);
        g.add(chShell);

        // Internal plasma glow + wafer chuck (revealed in X-Ray)
        const plasma = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.28, 16), mats.plasmaGlow);
        plasma.position.set(cx, 0.82, cz);
        g.add(plasma);

        // Upper RF matchbox + OES fiber tap
        const rfBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.32), mats.vacSteel);
        rfBox.position.set(cx, 1.34, cz);
        g.add(rfBox);
        if (idx === 1) {
          const oesProbe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 8), mats.sensorCyan);
          oesProbe.rotation.z = Math.PI / 2;
          oesProbe.position.set(cx + 0.48, 0.9, cz);
          g.add(oesProbe);
        }
      });

      // Foreline pipe dropping down through waffle slab to B1 dry pump
      const foreline = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.2, 10), mats.vacSteel);
      foreline.position.set(0, -0.35, -0.75);
      g.add(foreline);
      break;
    }

    case "strip_cluster": {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 1.5), mats.lightCabinet);
      base.position.y = 0.525;
      g.add(base);
      addLoadLockPair(g, mats, 0.92, 0.65);
      for (const sx of [-0.36, 0.36]) {
        const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.48, 16), mats.plasmaGlow);
        dome.position.set(sx, 1.28, -0.2);
        g.add(dome);
      }
      break;
    }

    case "scanner_track": {
      // 200 mm Full-Field KrF / i-line Step-and-Scan System
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.25, 2.1), mats.lightCabinet);
      body.position.y = 1.125;
      g.add(body);

      // Internal granite frame, projection reduction lens column, reticle stage & exposure cone
      const granite = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.25, 1.5), mats.vacSteel);
      granite.position.y = 0.58;
      g.add(granite);

      const lensCol = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 1.15, 20), mats.magnetBlue);
      lensCol.position.set(0, 1.38, 0.1);
      g.add(lensCol);

      const reticle = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.55), mats.sensorCyan);
      reticle.position.set(0, 2.02, 0.1);
      g.add(reticle);

      const wafer = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 24), mats.waferSi);
      wafer.position.set(0, 0.73, 0.1);
      g.add(wafer);

      // Excimer laser light-pipe entering from rear service chase
      const beamPipe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.9), mats.vacSteel);
      beamPipe.position.set(0, 2.1, -1.15);
      g.add(beamPipe);

      // Amber UV-blocking operator window on front
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.05), mats.amberGlass);
      win.position.set(0, 1.45, 1.06);
      g.add(win);
      break;
    }

    case "track": {
      // Multi-module Coat & Develop Track (spin cups + stacked PEB hotplate tower + 4 cassette ports)
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.55, 1.35), mats.ivoryPoly);
      deck.position.y = 0.775;
      g.add(deck);

      // Stacked bake/chill hotplate tower
      const bakeTower = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.15, 1.25), mats.steelShell);
      bakeTower.position.set(-0.72, 1.075, 0);
      g.add(bakeTower);

      // Internal spin-coater bowls & wafer shuttle
      for (const cx of [0.05, 0.65]) {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.22, 18), mats.vacSteel);
        cup.position.set(cx, 1.05, 0);
        g.add(cup);
      }

      // 4 front 200 mm cassette ports
      for (let p = 0; p < 4; p++) {
        const port = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.28), mats.darkBody);
        port.position.set(-0.75 + p * 0.5, 0.88, 0.78);
        g.add(port);
      }
      break;
    }

    case "vertical_furnace": {
      // Tall 200 mm Vertical Quartz Furnace Tower + Bottom Boat Elevator
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.25, 3.15, 1.45), mats.lightCabinet);
      cabinet.position.y = 1.575;
      g.add(cabinet);

      // Glowing vertical 3-zone quartz reaction tube inside upper furnace
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.55, 20), mats.quartzTube);
      tube.position.set(0, 2.18, 0.05);
      g.add(tube);

      // Bottom quartz boat elevator holding 50-wafer stack
      const boat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.72, 20), mats.waferSi);
      boat.position.set(0, 0.92, 0.05);
      g.add(boat);
      animHooks.boats.push(boat);

      // Front SMIF / 25-wafer cassette load shelf
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.18, 0.45), mats.steelShell);
      shelf.position.set(0, 0.85, 0.88);
      g.add(shelf);
      break;
    }

    case "rtp": {
      // Rapid Thermal Processor: load lock + golden tungsten-halogen lamp chamber + pyrometer
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.45, 1.55), mats.steelShell);
      chassis.position.y = 0.725;
      g.add(chassis);
      const lampCore = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.32, 20), mats.goldMetal);
      lampCore.position.set(0, 1.05, -0.15);
      g.add(lampCore);
      addLoadLockPair(g, mats, 0.9, 0.68);
      break;
    }

    case "implanter": {
      // Authentic 200 mm Ion Implanter: HV Source -> 90-deg Curved Analyzer Magnet -> Beamline -> Wafer Endstation
      const hvBox = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.85, 1.25), mats.bunkerShell);
      hvBox.position.set(-0.65, 0.925, -0.95);
      g.add(hvBox);

      // 90-degree sector mass-analyzing magnet housing
      const magnet = new THREE.Mesh(
        new THREE.TorusGeometry(0.75, 0.24, 12, 20, Math.PI / 2),
        mats.magnetBlue
      );
      magnet.rotation.x = Math.PI / 2;
      magnet.position.set(0.1, 1.05, -0.95);
      g.add(magnet);

      // Glowing violet ion beam inside beamline (vivid in X-Ray!)
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.45, 10), mats.ionBeamMat);
      beam.rotation.x = Math.PI / 2;
      beam.position.set(0.82, 1.05, -0.15);
      g.add(beam);

      // Acceleration column + front load-locked wafer endstation
      const endStation = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.65, 1.15), mats.lightCabinet);
      endStation.position.set(0.55, 0.825, 0.72);
      g.add(endStation);

      const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 20), mats.waferSi);
      disk.rotation.x = Math.PI / 2;
      disk.position.set(0.55, 1.05, 0.45);
      g.add(disk);

      // HV radiation safety beacon
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 10), mats.safetyAmber);
      beacon.position.set(-0.65, 1.98, -0.95);
      g.add(beacon);
      break;
    }

    case "wet_bench": {
      // Exhausted Polypropylene Wet Bench + 5 Chemical/DI Baths + Automated Cassette Hoist
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.0, 1.25), mats.ivoryPoly);
      bench.position.y = 0.5;
      g.add(bench);

      const hood = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.05, 0.42), mats.ivoryPoly);
      hood.position.set(0, 1.52, -0.41);
      g.add(hood);

      const plenum = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.26, 1.22), mats.ivoryPoly);
      plenum.position.set(0, 2.12, 0);
      g.add(plenum);

      for (let b = 0; b < 5; b++) {
        const bath = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.58), mats.bathLiquid);
        bath.position.set(-0.84 + b * 0.42, 1.02, 0.12);
        g.add(bath);
      }

      // Robotic cassette hoist dipping a 25-wafer cassette
      const hoist = new THREE.Group();
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.14), mats.vacSteel);
      arm.position.set(0, 1.48, -0.1);
      const cass = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.28), mats.goldMetal);
      cass.position.set(0, 1.18, 0.14);
      hoist.add(arm, cass);
      g.add(hoist);
      animHooks.hoists.push(hoist);
      break;
    }

    case "cmp": {
      // 3-Platen Rotary 200 mm CMP Polisher
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.02, 1.85), mats.steelShell);
      table.position.y = 0.51;
      g.add(table);

      const carousel = new THREE.Group();
      carousel.position.set(0, 1.06, -0.1);
      const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.12, 3), mats.vacSteel);
      bridge.position.y = 0.28;
      carousel.add(bridge);
      for (let p = 0; p < 3; p++) {
        const a = (p / 3) * Math.PI * 2;
        const platen = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.06, 24), mats.magnetBlue);
        platen.position.set(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5);
        g.add(platen);
        platen.position.y = 1.05;
        platen.position.z -= 0.1;

        const head = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 16), mats.goldMetal);
        head.position.set(Math.cos(a) * 0.42, 0.12, Math.sin(a) * 0.42);
        carousel.add(head);
      }
      g.add(carousel);
      animHooks.carousels.push(carousel);
      break;
    }

    case "metrology_sem":
    case "metrology_optical": {
      const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.05, 1.25), mats.lightCabinet);
      consoleBox.position.y = 0.525;
      g.add(consoleBox);

      if (archetype === "metrology_sem") {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.95, 18), mats.vacSteel);
        col.position.set(-0.15, 1.5, -0.1);
        g.add(col);
      } else {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.06, 10, 20, Math.PI), mats.magnetBlue);
        arch.position.set(0, 1.08, -0.05);
        g.add(arch);
      }

      const wafer = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 20), mats.waferSi);
      wafer.position.set(0, 1.07, 0.15);
      g.add(wafer);
      break;
    }

    case "prober_parametric": {
      // Shared-Padring 200 mm Wafer Prober + Docked Test Head
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 1.45), mats.darkBody);
      body.position.y = 0.5;
      g.add(body);

      const chuck = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 24), mats.goldMetal);
      chuck.position.set(0, 1.05, 0.05);
      g.add(chuck);

      const kgdMap = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 24), mats.kgdEmerald);
      kgdMap.position.set(0, 1.1, 0.05);
      g.add(kgdMap);

      const testHead = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.32, 0.85), mats.steelShell);
      testHead.position.set(0, 1.48, -0.1);
      g.add(testHead);
      break;
    }

    case "sorter_scrubber": {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.35, 1.15), mats.ivoryPoly);
      box.position.y = 0.675;
      g.add(box);
      for (const sx of [-0.32, 0.32]) {
        const port = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.26), mats.darkBody);
        port.position.set(sx, 0.86, 0.65);
        g.add(port);
      }
      break;
    }

    case "mask_writer": {
      // Mycronic SLX Solid-State Laser Pattern Generator
      const isoEnclosure = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.05, 1.9), mats.lightCabinet);
      isoEnclosure.position.y = 1.025;
      g.add(isoEnclosure);

      const granite = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.32, 1.35), mats.vacSteel);
      granite.position.y = 0.72;
      g.add(granite);

      const plate6025 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.56), mats.sensorCyan);
      plate6025.position.set(0, 0.92, 0.05);
      g.add(plate6025);

      const laserHead = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.75, 16), mats.magnetBlue);
      laserHead.position.set(0, 1.42, 0.05);
      g.add(laserHead);
      break;
    }

    case "carrier_assembly": {
      // Automated KGD Die Sorter + 0.1" Castellated Carrier Wire-Bonder
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.98, 1.35), mats.darkBody);
      base.position.y = 0.49;
      g.add(base);

      // Source KGD wafer ring on left -> green 0.1" castellated carrier PCB strip on right
      const waferRing = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 24), mats.waferSi);
      waferRing.position.set(-0.55, 1.02, 0.1);
      g.add(waferRing);

      for (let m = 0; m < 4; m++) {
        const carrier = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.52), mats.pcbGreen);
        carrier.position.set(0.15 + m * 0.28, 1.02, 0.1);
        g.add(carrier);
        const die = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.1), mats.goldMetal);
        die.position.set(0.15 + m * 0.28, 1.055, 0.1);
        g.add(die);
      }

      const bondArm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.16), mats.sensorCyan);
      bondArm.position.set(-0.1, 1.34, 0.1);
      g.add(bondArm);
      animHooks.bondArms.push(bondArm);
      break;
    }

    default: {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 1.2), mats.lightCabinet);
      box.position.y = 0.7;
      g.add(box);
    }
  }

  return g;
}

// Operator + AI Dispatch Tablet Cart (Years 1–3) vs. Cleanroom Humanoid (Years 3–5)
function buildOperatorWithCart(mats) {
  const g = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.6, roughness: 0.2 });

  // Cleanroom bunny-suited operator
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.82, 12), suitMat);
  legs.position.set(0, 0.41, -0.45);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.68, 12), suitMat);
  torso.position.set(0, 1.12, -0.45);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 14), suitMat);
  hood.position.set(0, 1.62, -0.45);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.08), visorMat);
  visor.position.set(0, 1.62, -0.29);
  g.add(legs, torso, hood, visor);

  // Ergonomic stainless 2-cassette (50-wafer) shuttle cart + glowing AI dispatch tablet
  const cartDeck = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.96), mats.vacSteel);
  cartDeck.position.set(0, 0.82, 0.35);
  g.add(cartDeck);
  for (const lx of [-0.32, 0.32]) {
    for (const lz of [-0.08, 0.78]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.82, 8), mats.vacSteel);
      leg.position.set(lx, 0.41, lz);
      g.add(leg);
    }
  }
  // Two 25-wafer SMIF/cassettes (50 wafers per shuttle)
  for (const cx of [-0.19, 0.19]) {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.32), mats.goldMetal);
    pod.position.set(cx, 1.02, 0.42);
    g.add(pod);
  }
  // Glowing cyan AI dispatch tablet angled toward operator
  const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.03), mats.sensorCyan);
  tablet.rotation.x = -0.55;
  tablet.position.set(0, 1.16, -0.08);
  g.add(tablet);

  return g;
}

function buildCleanroomHumanoid(mats) {
  const g = new THREE.Group();
  const shroudMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.2, roughness: 0.3 });
  const jointMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.25 });

  // Cleanroom-shrouded bimanual mobile manipulator / humanoid carrying a 25-wafer cassette
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.32, 16), jointMat);
  base.position.y = 0.16;
  const gaiterLegs = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.65, 14), shroudMat);
  gaiterLegs.position.y = 0.64;
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.28), shroudMat);
  chest.position.y = 1.24;
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.22, 16), jointMat);
  head.position.y = 1.66;
  const lidarRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 20), mats.kgdEmerald);
  lidarRing.rotation.x = Math.PI / 2;
  lidarRing.position.y = 1.7;
  g.add(base, gaiterLegs, chest, head, lidarRing);

  // Dual sealed bimanual arms holding a 25-wafer SMIF pod
  for (const sx of [-0.28, 0.28]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.48), jointMat);
    arm.position.set(sx, 1.18, 0.24);
    g.add(arm);
  }
  const pod = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.34), mats.goldMetal);
  pod.position.set(0, 1.18, 0.46);
  g.add(pod);

  return g;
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
  scene.fog = new THREE.FogExp2(0x070b13, 0.0065);

  const camera = new THREE.PerspectiveCamera(44, 1.5, 0.25, 240);
  camera.position.set(0, 26, 30);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 3.2;
  controls.maxDistance = 78;
  controls.maxPolarAngle = Math.PI * 0.492;
  controls.target.set(0, 0.5, 0);

  // Lighting
  scene.add(new THREE.AmbientLight(0xdbeafe, 0.95));
  scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.65));
  const sunKey = new THREE.DirectionalLight(0xf0f9ff, 1.75);
  sunKey.position.set(18, 36, 20);
  scene.add(sunKey);
  const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.0);
  rimLight.position.set(-24, 22, -18);
  scene.add(rimLight);
  const subfabFill = new THREE.PointLight(0xbae6fd, 2.2, 75, 0.8);
  subfabFill.position.set(0, -1.5, 6);
  scene.add(subfabFill);

  // Warm 580 nm yellow/amber point lights specifically illuminating Bay 2 Photolithography
  const amberLight1 = new THREE.PointLight(0xfbbf24, 3.2, 22, 1.4);
  amberLight1.position.set(-10.2, 4.4, -9.5);
  scene.add(amberLight1);

  const mats = new MaterialBank();
  const animHooks = { robots: [], boats: [], hoists: [], carousels: [], bondArms: [] };
  const telemetryOrigins = [];
  const pickableMeshes = [];
  const instanceRegistry = new Map(); // itemId -> Array<{ group, bayId, item, unitIdx }>

  // Floor root groups
  const l1Group = new THREE.Group();
  const b1Group = new THREE.Group();
  const xrayTelemetryGroup = new THREE.Group();
  const operatorGroup = new THREE.Group();
  const humanoidGroup = new THREE.Group();
  const compare300Group = new THREE.Group();
  scene.add(l1Group, b1Group, xrayTelemetryGroup, operatorGroup, humanoidGroup, compare300Group);

  // =========================================================================
  // 1. L1 Cleanroom Floor (76 x 36 m = 29,450 sq ft Bay-and-Chase)
  // =========================================================================
  const l1SlabMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.65,
    metalness: 0.2,
    transparent: true,
    opacity: 0.96,
  });
  const l1Slab = new THREE.Mesh(new THREE.BoxGeometry(76, 0.22, 36), l1SlabMat);
  l1Slab.position.y = -0.11;
  l1Group.add(l1Slab);

  const l1Grid = new THREE.GridHelper(76, 38, 0x1e3a5f, 0x17253b);
  l1Grid.scale.z = 36 / 76;
  l1Grid.position.y = 0.01;
  l1Group.add(l1Grid);

  // Central 6.4 m Human-Ergonomic / Humanoid Spine Corridor (z = -3.2 .. +3.2)
  const aisleStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(74, 6.2),
    new THREE.MeshBasicMaterial({ color: 0x0c243d, transparent: true, opacity: 0.55 })
  );
  aisleStrip.rotation.x = -Math.PI / 2;
  aisleStrip.position.y = 0.018;
  l1Group.add(aisleStrip);

  for (const sz of [-3.1, 3.1]) {
    const laneLine = new THREE.Mesh(
      new THREE.PlaneGeometry(74, 0.14),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
    );
    laneLine.rotation.x = -Math.PI / 2;
    laneLine.position.set(0, 0.024, sz);
    l1Group.add(laneLine);
  }

  // Service-chase bulkhead walls along z = +-15.6 m (ISO 6–7 rear maintenance chases)
  const chaseWallMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    transparent: true,
    opacity: 0.42,
    roughness: 0.4,
  });
  for (const cz of [-15.7, 15.7]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(74, 3.4, 0.14), chaseWallMat);
    wall.position.set(0, 1.7, cz);
    l1Group.add(wall);
  }

  // Bay pads, glass partitions, overhead banners, and Bay 0 -> Bay 2 reticle pass-through window
  const bayMap = new Map(FAB_TOUR_DATA.bays.map((b) => [b.id, b]));
  FAB_TOUR_DATA.bays.forEach((bay) => {
    const [x0, x1] = bay.bounds.x;
    const [z0, z1] = bay.bounds.z;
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

    const banner = makeBannerSprite(`${bay.num} · ${bay.short.toUpperCase()}`, bay.tool_count_in_82 ? `${bay.tool_count_in_82} of 82 Tools` : "Co-Located Cell", bay.color);
    banner.position.set(cx, 4.15, cz);
    l1Group.add(banner);
  });

  // Reticle pass-through window between Bay 0 (Mask Cell) and Bay 2 (Amber Litho)
  const passWin = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.4, 2.2),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
  );
  passWin.position.set(-20.0, 1.3, -9.5);
  l1Group.add(passWin);

  // =========================================================================
  // 2. Place All 82 Used 200 mm Tools + Bay 0 Mask Cell + Bay 7 KGD/Carrier Cell
  // =========================================================================
  function placeBayItems(bay, items) {
    const [x0, x1] = bay.bounds.x;
    const [z0, z1] = bay.bounds.z;
    const isNorth = z1 < 0;

    // Expand items into individual physical units
    const units = [];
    items.forEach((item) => {
      const n = item.count || 1;
      for (let u = 1; u <= n; u++) {
        units.push({ item, unitIdx: u, totalInGroup: n });
      }
    });

    const cols = Math.ceil(units.length / 2);
    const xSpan = x1 - x0 - 2.6;
    const dx = cols > 1 ? xSpan / (cols - 1) : 0;
    const rowZ = isNorth ? [z1 - 2.4, z0 + 2.7] : [z0 + 2.4, z1 - 2.7];

    units.forEach((u, idx) => {
      const row = idx < cols ? 0 : 1;
      const col = idx < cols ? idx : idx - cols;
      const px = cols > 1 ? x0 + 1.3 + col * dx : (x0 + x1) / 2;
      const pz = rowZ[row];

      const meshGroup = buildEquipmentMesh(u.item.archetype, mats, animHooks);
      meshGroup.position.set(px, 0, pz);
      // Face load locks toward the central aisle / bay aisle
      meshGroup.rotation.y = isNorth ? 0 : Math.PI;

      // Special inline scanner-to-track bridge visual in Bay 2
      if (bay.id === "bay-2" && u.item.id === "coat-develop-track") {
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 2.2), mats.amberGlass);
        bridge.position.set(0, 1.05, 1.65);
        meshGroup.add(bridge);
      }

      addSensorAndSafetyRig(
        meshGroup,
        mats,
        1.18,
        telemetryOrigins,
        { x: px, z: pz },
        new THREE.Color(bay.color).getHex()
      );

      const meta = {
        bayId: bay.id,
        itemId: u.item.id,
        item: u.item,
        unitIdx: u.unitIdx,
        group: meshGroup,
      };
      meshGroup.userData = meta;
      meshGroup.traverse((child) => {
        if (child.isMesh) {
          child.userData = meta;
          pickableMeshes.push(child);
        }
      });

      if (!instanceRegistry.has(u.item.id)) instanceRegistry.set(u.item.id, []);
      instanceRegistry.get(u.item.id).push(meta);
      l1Group.add(meshGroup);
    });
  }

  FAB_TOUR_DATA.bays.forEach((bay) => {
    const groups = FAB_TOUR_DATA.tool_groups.filter((t) => t.bay_id === bay.id);
    const specials = FAB_TOUR_DATA.special_cells.filter((s) => s.bay_id === bay.id);
    placeBayItems(bay, [...groups, ...specials]);
  });

  // Selection highlight beacon ring
  const selectionRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.075, 12, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  selectionRing.rotation.x = Math.PI / 2;
  selectionRing.position.y = 0.1;
  selectionRing.visible = false;
  scene.add(selectionRing);

  // =========================================================================
  // 3. Corridor Tending: Year 1 Operators + AI Tablets vs. Year 4 Humanoids
  // =========================================================================
  const patrolMovers = [];
  const waypointsX = [-29, -15, -2, 12, 26];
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

    patrolMovers.push({ op, bot, baseX: wx, dir, phase: i * 1.3 });
  });

  // =========================================================================
  // 4. Compare Overlay: Ghosted 300 mm Ceiling OHT Rails + High-WIP FOUP Queues
  // =========================================================================
  const ohtMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.55 });
  for (const rz of [-1.8, 1.8]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(72, 0.12, 0.18), ohtMat);
    rail.position.set(0, 4.85, rz);
    compare300Group.add(rail);
  }
  const ohtVehicles = [];
  for (let v = 0; v < 8; v++) {
    const veh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.65), ohtMat);
    const vz = v % 2 === 0 ? -1.8 : 1.8;
    veh.position.set(-30 + v * 8.5, 4.48, vz);
    compare300Group.add(veh);
    ohtVehicles.push({ mesh: veh, dir: v % 2 === 0 ? 1 : -1, phase: v * 0.125 });
  }
  // Ghosted high-WIP FOUP queue stacks blocking every bay entrance at 95% utilization
  FAB_TOUR_DATA.bays.forEach((bay) => {
    const cx = (bay.bounds.x[0] + bay.bounds.x[1]) / 2;
    const qz = bay.bounds.z[1] < 0 ? -2.65 : 2.65;
    for (let s = 0; s < 3; s++) {
      const stack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.45, 0.45), ohtMat);
      stack.position.set(cx - 0.7 + s * 0.7, 0.73, qz);
      compare300Group.add(stack);
    }
  });

  // =========================================================================
  // 5. B1 Sub-Fab & Facility Spine (y = -6.0 m below Waffle Slab)
  // =========================================================================
  const B1_Y = -6.0;
  const b1Floor = new THREE.Mesh(
    new THREE.BoxGeometry(76, 0.25, 36),
    new THREE.MeshStandardMaterial({ color: 0x090f1a, roughness: 0.75 })
  );
  b1Floor.position.y = B1_Y - 0.125;
  b1Group.add(b1Floor);

  const b1Grid = new THREE.GridHelper(76, 38, 0x1e293b, 0x0f172a);
  b1Grid.scale.z = 36 / 76;
  b1Grid.position.y = B1_Y + 0.01;
  b1Group.add(b1Grid);

  // Structural waffle-slab support columns
  const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  for (let cx = -32; cx <= 32; cx += 16) {
    for (const cz of [-14, -4, 4, 14]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 5.9, 12), colMat);
      pillar.position.set(cx, B1_Y + 2.95, cz);
      b1Group.add(pillar);
    }
  }

  // Zone A: 36 Dry & Turbo Backing Pumps + vertical forelines + MCSA sensor collars
  for (let px = 3; px <= 33; px += 5) {
    for (const pz of [-11, -6.5, 6.5, 11]) {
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
  for (let gx = -33; gx <= -3; gx += 3.3) {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.25, 1.05), mats.amberCabinet);
    cab.position.set(gx, B1_Y + 1.125, 10.5);
    b1Group.add(cab);

    const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.7, 10), mats.vacSteel);
    duct.position.set(gx, B1_Y + 4.05, 10.5);
    b1Group.add(duct);

    const s2Valve = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mats.safetyAmber);
    s2Valve.position.set(gx, B1_Y + 2.4, 11.1);
    b1Group.add(s2Valve);
  }

  // Zone C: UPW RO/EDI Tanks, Point-of-Use Scrubbers & AWN Neutralization
  for (let tx = -33; tx <= -21; tx += 4) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 3.4, 24), mats.magnetBlue);
    tank.position.set(tx, B1_Y + 1.7, -9.8);
    b1Group.add(tank);
  }

  // Zone D: Dual-Temp Chillers & On-Prem SEMI E187 Unified Namespace Server Cage
  for (let hx = -15.5; hx <= -8.5; hx += 3.5) {
    const chiller = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.85, 3.2), mats.bunkerShell);
    chiller.position.set(hx, B1_Y + 0.925, -9.8);
    b1Group.add(chiller);
  }
  const unsCorePos = new THREE.Vector3(-3.2, B1_Y + 2.2, -9.8);
  const unsRack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 1.4), mats.darkBody);
  unsRack.position.set(-3.2, B1_Y + 1.2, -9.8);
  b1Group.add(unsRack);
  const unsOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.75, 1),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
  );
  unsOrb.position.copy(unsCorePos);
  b1Group.add(unsOrb);

  FAB_TOUR_DATA.subfab_zones.forEach((z) => {
    const cx = (z.bounds.x[0] + z.bounds.x[1]) / 2;
    const cz = (z.bounds.z[0] + z.bounds.z[1]) / 2;
    const sp = makeBannerSprite(z.num, z.short, z.color);
    sp.position.set(cx, B1_Y + 4.05, cz);
    b1Group.add(sp);
  });

  // =========================================================================
  // 6. X-Ray Unified Namespace Telemetry Streams (All 88 Tools -> On-Prem UNS Core)
  // =========================================================================
  const l1UnsHub = new THREE.Vector3(0, 5.4, 0);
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
      const mid = new THREE.Vector3(orig.pos.x * 0.5, 5.9, orig.pos.z * 0.5);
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

  function flyTo(posArr, targetArr, instant = false) {
    targetCamPos.set(...posArr);
    targetLookAt.set(...targetArr);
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

    // When inspecting B1 Sub-Fab, dim/fade L1 slab so B1 below is 100% clear
    l1Group.visible = state.floor === "L1";
    b1Group.visible = true;
    b1Group.traverse((c) => {
      if (c.isSprite) c.visible = state.floor === "B1";
    });

    // Toolbar button states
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

    const toX = (xm) => (xm + 38) * 10;
    const toY = (zm) => (zm + 18) * 10;

    if (state.floor === "L1") {
      if (titleEl) titleEl.textContent = "L1 Floorplan · 76 × 36 m (~29,450 sq ft Bay-and-Chase) · Tap Any Bay to Jump";
      // Central corridor
      const corr = document.createElementNS(SVG_NS, "rect");
      corr.setAttribute("x", "10");
      corr.setAttribute("y", String(toY(-3.2)));
      corr.setAttribute("width", "740");
      corr.setAttribute("height", "64");
      corr.setAttribute("fill", "rgba(56, 189, 248, 0.08)");
      svg.appendChild(corr);

      const corrTxt = document.createElementNS(SVG_NS, "text");
      corrTxt.setAttribute("x", "380");
      corrTxt.setAttribute("y", "185");
      corrTxt.setAttribute("text-anchor", "middle");
      corrTxt.setAttribute("fill", "currentColor");
      corrTxt.setAttribute("opacity", "0.65");
      corrTxt.setAttribute("font-size", "14");
      corrTxt.setAttribute("font-weight", "600");
      corrTxt.setAttribute("font-family", "IBM Plex Mono, monospace");
      corrTxt.textContent = state.humanoid
        ? "6.4 m Spine Corridor · Night-Shift Cleanroom Humanoids (Zero OHT)"
        : "6.4 m Spine Corridor · 50w Cassette Carts + AI Tablets (Zero OHT)";
      svg.appendChild(corrTxt);

      FAB_TOUR_DATA.bays.forEach((bay) => {
        const g = document.createElementNS(SVG_NS, "g");
        g.setAttribute("class", "mm-zone");
        const x = toX(bay.bounds.x[0]);
        const y = toY(bay.bounds.z[0]);
        const w = (bay.bounds.x[1] - bay.bounds.x[0]) * 10;
        const h = (bay.bounds.z[1] - bay.bounds.z[0]) * 10;
        const isSel = state.selectedBayId === bay.id;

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

        const t1 = document.createElementNS(SVG_NS, "text");
        t1.setAttribute("x", String(x + w / 2));
        t1.setAttribute("y", String(y + h / 2 - 5));
        t1.setAttribute("text-anchor", "middle");
        t1.setAttribute("fill", "currentColor");
        t1.setAttribute("font-size", "13.2");
        t1.setAttribute("font-weight", "700");
        t1.setAttribute("font-family", "IBM Plex Mono, monospace");
        t1.textContent = `${bay.num} · ${bay.short}`;
        g.appendChild(t1);

        const t2 = document.createElementNS(SVG_NS, "text");
        t2.setAttribute("x", String(x + w / 2));
        t2.setAttribute("y", String(y + h / 2 + 14));
        t2.setAttribute("text-anchor", "middle");
        t2.setAttribute("fill", "currentColor");
        t2.setAttribute("opacity", "0.8");
        t2.setAttribute("font-size", "11.5");
        t2.setAttribute("font-family", "IBM Plex Mono, monospace");
        t2.textContent = bay.tool_count_in_82 ? `${bay.tool_count_in_82} tools` : "Co-located cell";
        g.appendChild(t2);

        g.addEventListener("click", () => selectBay(bay.id, true));
        svg.appendChild(g);

        if (mobGrid) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `mob-bay-btn ${isSel ? "active" : ""}`;
          btn.style.borderLeftColor = bay.color;
          btn.innerHTML = `<strong>${bay.num} · ${bay.short}</strong><span>${bay.tool_count_in_82 ? `${bay.tool_count_in_82} of 82 tools` : "Co-located cell"}</span>`;
          btn.addEventListener("click", () => selectBay(bay.id, true));
          mobGrid.appendChild(btn);
        }
      });
    } else {
      if (titleEl) titleEl.textContent = "B1 Sub-Fab & Facility Spine · $77–218M Physical Infrastructure ('Things AI Doesn't Cut')";
      FAB_TOUR_DATA.subfab_zones.forEach((z) => {
        const g = document.createElementNS(SVG_NS, "g");
        g.setAttribute("class", "mm-zone");
        const x = toX(z.bounds.x[0]);
        const y = toY(z.bounds.z[0]);
        const w = (z.bounds.x[1] - z.bounds.x[0]) * 10;
        const h = (z.bounds.z[1] - z.bounds.z[0]) * 10;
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

        const t1 = document.createElementNS(SVG_NS, "text");
        t1.setAttribute("x", String(x + w / 2));
        t1.setAttribute("y", String(y + h / 2 - 4));
        t1.setAttribute("text-anchor", "middle");
        t1.setAttribute("fill", "currentColor");
        t1.setAttribute("font-size", "15.5");
        t1.setAttribute("font-weight", "700");
        t1.setAttribute("font-family", "IBM Plex Mono, monospace");
        t1.textContent = `${z.num} · ${z.short}`;
        g.appendChild(t1);

        const t2 = document.createElementNS(SVG_NS, "text");
        t2.setAttribute("x", String(x + w / 2));
        t2.setAttribute("y", String(y + h / 2 + 16));
        t2.setAttribute("text-anchor", "middle");
        t2.setAttribute("fill", "currentColor");
        t2.setAttribute("opacity", "0.8");
        t2.setAttribute("font-size", "13");
        t2.setAttribute("font-family", "IBM Plex Mono, monospace");
        t2.textContent = z.capex_label;
        g.appendChild(t2);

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
      if (sensorsEl) sensorsEl.innerHTML = `<span class="sensor-tag">Clamp-on MCSA / Vibration PdM</span><span class="sensor-tag">Hardwired SEMI S2 Gas/EMO PLC</span><span class="sensor-tag">Supervisory HVAC/UPW AI (-10–15% kWh)</span>`;
      if (notesEl) notesEl.textContent = z.detail;
      fillAgentBox(z.short, z.agent_control);
      if (stdEl) stdEl.textContent = "Multi-story sub-fab sized for 30k–100k WSPM + multi-MW EUV Sn-droplet CO2 drive lasers.";
      if (ufEl) ufEl.textContent = "Right-sized 1,500 WSPM utility spine; retrofitting an existing cleanroom shell cuts cleanroom/utility/building CapEx ~65–75%.";
      const subQ = "In our 10× AI scenario (27 total staff = ~5–6 crew on site per shift 24/7), what is the real EHS minimum shift crew for toxic gas cabinets, scrubbers, and UPW?";
      if (qEl) qEl.textContent = subQ;
      if (issueBtn) issueBtn.href = buildChallengeIssueUrl(z, { num: z.num, short: z.short, name: z.name, floor: "B1", tool_count_in_82: "Sub-Fab", engineer_question: subQ });
      renderMinimap();
      return;
    }

    const bay = bayMap.get(state.selectedBayId) || FAB_TOUR_DATA.bays[0];
    state.selectedBayId = bay.id;
    const bayItems = [
      ...FAB_TOUR_DATA.tool_groups.filter((t) => t.bay_id === bay.id),
      ...FAB_TOUR_DATA.special_cells.filter((s) => s.bay_id === bay.id),
    ];
    let activeItem = bayItems.find((i) => i.id === state.selectedItemId) || bayItems[0];
    state.selectedItemId = activeItem ? activeItem.id : null;

    // Position 3D selection ring on chosen tool instance
    const instances = activeItem ? instanceRegistry.get(activeItem.id) || [] : [];
    const chosenInst = instances[Math.min(state.selectedUnitIndex - 1, Math.max(0, instances.length - 1))];
    if (chosenInst) {
      selectionRing.position.set(chosenInst.group.position.x, 0.1, chosenInst.group.position.z);
      selectionRing.visible = true;
    } else {
      selectionRing.visible = false;
    }

    const itemName = activeItem ? activeItem.tool || activeItem.name : bay.name;
    if (badgeEl) badgeEl.textContent = `L1 · ${bay.num} (${bay.short}) · ${itemName}`;
    if (zoneTag) zoneTag.textContent = `L1 · ${bay.num} · ${bay.iso}`;
    if (countBadge) countBadge.textContent = bay.tool_count_in_82 ? `${bay.tool_count_in_82} of 82 Tools` : "Co-Located Cell";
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
            const p = inst.group.position;
            const zOff = p.z < 0 ? 7.5 : -7.5;
            flyTo([p.x + 2.5, 6.2, p.z + zOff], [p.x, 1.0, p.z]);
          }
        });
        chipsEl.appendChild(b);
      });
    }

    if (activeItem && activeItem.tool) {
      if (specsEl) {
        specsEl.innerHTML = `
          <div class="spec-cell"><span>Installed Count</span><strong>${activeItem.count} of 82 tools (min ${activeItem.min})</strong></div>
          <div class="spec-cell"><span>180 nm Process Load</span><strong>${activeItem.steps ? `${activeItem.steps} steps · ${activeItem.wafers_per_hour} WPH` : "Every shuttle / inline"}</strong></div>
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
          <div class="spec-cell"><span>Capital Line</span><strong>${bay.budget_note}</strong></div>
          <div class="spec-cell"><span>Turnaround Role</span><strong>Eliminates multi-week external vendor queue</strong></div>
        `;
      }
      if (sensorsEl) sensorsEl.innerHTML = `<span class="sensor-tag">Co-located under one roof</span><span class="sensor-tag">Open-PDK CI/CD integrated</span>`;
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
    if (moveCam) flyTo(bay.cam.pos, bay.cam.target, instant);
  }

  function selectSubfabZone(zoneId, moveCam = true, instant = false) {
    const z = FAB_TOUR_DATA.subfab_zones.find((s) => s.id === zoneId) || FAB_TOUR_DATA.subfab_zones[0];
    state.floor = "B1";
    state.selectedBayId = z.id;
    applyVisibilityStates();
    updateInspector();
    if (moveCam) flyTo(z.cam.pos, z.cam.target, instant);
  }

  // =========================================================================
  // 8. 30-Day Guided Shuttle Storyboard (10 Stops)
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
    flyTo(st.cam.pos, st.cam.target, instant);
  }

  // =========================================================================
  // 9. Populate 82-Tool Roster Table
  // =========================================================================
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
        <td class="num">${t.steps || "—"}</td>
        <td class="num">${t.steps ? t.wafers_per_hour : "—"}</td>
        <td class="num">${formatUsdRange(t.price_usd)}</td>
        <td>${t.contamination_zone} · <span style="color:var(--muted)">${t.open_control_stage}</span></td>
      `;
      tr.addEventListener("click", () => {
        state.tourMode = "explore";
        state.floor = "L1";
        state.selectedBayId = t.bay_id;
        state.selectedItemId = t.id;
        state.selectedUnitIndex = 1;
        applyVisibilityStates();
        updateInspector();
        const inst = (instanceRegistry.get(t.id) || [])[0];
        if (inst) {
          const p = inst.group.position;
          flyTo([p.x + 2.8, 6.5, p.z + (p.z < 0 ? 7.8 : -7.8)], [p.x, 1.0, p.z]);
        }
        document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
      });
      tbody.appendChild(tr);
    });
    const totalTr = document.createElement("tr");
    totalTr.className = "highlight";
    totalTr.innerHTML = `
      <td><strong>Bays 1–6</strong></td>
      <td><strong>Total Used 200 mm Process &amp; Metrology Tools</strong></td>
      <td class="num"><strong>82</strong></td>
      <td class="num"><strong>227</strong></td>
      <td class="num"><strong>55% share</strong></td>
      <td class="num"><strong>$9.8M–$31.7M</strong></td>
      <td><strong>+ Bay 0 Mask Cell ($12–25M) &amp; Bay 7 KGD/Carrier Cell</strong></td>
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
          tag: `${bay ? `${bay.num} (${bay.short})` : t.bay_id} · ×${t.count} of 82 · ${t.open_control_stage}`,
          title: t.tool,
          ac: t.agent_control,
          showLimit: true,
          onInspect: () => {
            state.tourMode = "explore";
            state.floor = "L1";
            state.xray = true;
            state.selectedBayId = t.bay_id;
            state.selectedItemId = t.id;
            state.selectedUnitIndex = 1;
            applyVisibilityStates();
            updateInspector();
            const inst = (instanceRegistry.get(t.id) || [])[0];
            if (inst) {
              const p = inst.group.position;
              flyTo([p.x + 2.6, 6.0, p.z + (p.z < 0 ? 7.2 : -7.2)], [p.x, 1.0, p.z]);
            }
            document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
          },
        };
      });
    } else {
      const cellEntries = FAB_TOUR_DATA.special_cells.map((c) => {
        const bay = bayMap.get(c.bay_id);
        return {
          tag: `${bay ? `${bay.num} (${bay.short})` : c.bay_id} · Co-Located Cell`,
          title: c.name,
          ac: c.agent_control,
          showLimit: true,
          onInspect: () => {
            state.tourMode = "explore";
            state.floor = "L1";
            state.xray = true;
            state.selectedBayId = c.bay_id;
            state.selectedItemId = c.id;
            state.selectedUnitIndex = 1;
            applyVisibilityStates();
            updateInspector();
            const inst = (instanceRegistry.get(c.id) || [])[0];
            if (inst) {
              const p = inst.group.position;
              flyTo([p.x + 2.6, 6.0, p.z + (p.z < 0 ? 7.2 : -7.2)], [p.x, 1.0, p.z]);
            }
            document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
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
      const p = d.group.position;
      flyTo([p.x + 2.4, 5.8, p.z + (p.z < 0 ? 7.2 : -7.2)], [p.x, 1.0, p.z]);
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
    flyTo([0, 3.2, 28.0], [0, -5.2, 0]);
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
    if (state.floor === "L1") flyTo([0, 31, 31], [0, 0, 0]);
    else flyTo([0, 3.5, 29], [0, -5.2, 0]);
  });
  document.getElementById("btn-cam-corridor")?.addEventListener("click", () => {
    state.floor = "L1";
    applyVisibilityStates();
    updateInspector();
    flyTo([-33, 2.3, 0.2], [10, 1.5, 0]);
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
        const p = inst.group.position;
        flyTo([p.x + 2.5, 5.6, p.z + (p.z < 0 ? 6.8 : -6.8)], [p.x, 1.0, p.z], true);
      }
    }
  } else if (state.floor === "B1") {
    selectSubfabZone("sub-gas", false, true);
    flyTo([0, 3.2, 28.0], [0, -5.2, 0], true);
  } else if (state.tourMode === "shuttle") {
    goToShuttleStop(state.stopIdx, true);
  } else {
    selectBay("bay-2", false, true);
    flyTo([0, 29, 30], [0, 0, 0], true);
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
      const speed = 16 * dt;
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

    // Subtle equipment & corridor animations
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
      a.position.x = -0.15 + Math.sin(t * 3.5 + i) * 0.25;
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
        const u = ((t * 0.06 + v.phase) % 1) * 2 - 1;
        v.mesh.position.x = u * 34 * v.dir;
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
      selectionRing.scale.set(s, s, 1);
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}

document.addEventListener("DOMContentLoaded", initFabTour);
