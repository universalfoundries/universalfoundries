// SPDX-License-Identifier: Apache-2.0
// 3D shapes for the fab tour: materials, labels, tools, people and robots. Nothing here knows where things go.
// To add a kind of tool, add a case to buildEquipmentMesh and its footprint to FOOTPRINTS in fab-layout.js.

import * as THREE from "three";

// Shared material factory supporting live X-Ray cutaway toggle
export class MaterialBank {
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
    this.crateWood = new THREE.MeshStandardMaterial({
      color: 0xc28e5c,
      roughness: 0.65,
      metalness: 0.08,
    });
    this.epoxyBlack = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.2,
      metalness: 0.35,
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
export function makeBannerSprite(topText, subText, accentHex) {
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
  ctx.font = "700 26px 'IBM Plex Mono', monospace";
  ctx.fillText(topText, 20, 46);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "600 23px 'IBM Plex Sans', sans-serif";
  ctx.fillText(subText, 20, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(5.9, 1.48, 1);
  return sp;
}

// ============================================================================
// Distinct 200 mm Semiconductor & Full-Plant Equipment 3D Silhouette Builders
// ============================================================================
export function addLoadLockPair(group, mats, zFront, yBase = 0.72) {
  for (const side of [-0.36, 0.36]) {
    const ll = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.52), mats.steelShell);
    ll.position.set(side, yBase, zFront);
    group.add(ll);

    const cass = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 20), mats.waferSi);
    cass.position.set(side, yBase + 0.05, zFront + 0.04);
    group.add(cass);

    const valve = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.16), mats.vacSteel);
    valve.position.set(side, yBase, zFront - 0.3);
    group.add(valve);
  }
}

/** Stretch a drawing to a tool's real floor space, inside a group that keeps its own scale. */
export function fitToSize(mesh, { width, depth, height }) {
  const box = new THREE.Box3().setFromObject(mesh);
  const now = box.getSize(new THREE.Vector3());
  const mid = box.getCenter(new THREE.Vector3());
  const k = new THREE.Vector3(width / now.x, height ? height / now.y : 1, depth / now.z);
  mesh.scale.copy(k);
  mesh.position.set(-mid.x * k.x, 0, -mid.z * k.z);
  const group = new THREE.Group();
  group.add(mesh);
  return { group, height: now.y * k.y };
}

export function addSensorAndSafetyRig(group, mats, { width, depth, height }, telemetryOriginList, worldPos, colorHex) {
  const rig = new THREE.Group();
  rig.name = "xray-rig";

  const s2Ring = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.032, 10, 32),
    mats.safetyAmber
  );
  s2Ring.rotation.x = Math.PI / 2;
  s2Ring.scale.set(width / 2 + 0.3, depth / 2 + 0.3, 1);
  s2Ring.position.y = 0.06;
  rig.add(s2Ring);

  const emo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 12), mats.safetyAmber);
  emo.position.set(width * 0.4, 1.05, depth / 2 + 0.03);
  rig.add(emo);

  const gw = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), mats.sensorCyan);
  gw.position.set(0, height + 0.2, 0);
  rig.add(gw);

  group.add(rig);
  telemetryOriginList.push({
    pos: new THREE.Vector3(worldPos.x, height + 0.2, worldPos.z),
    color: colorHex,
    rig,
  });
}

export function buildEquipmentMesh(archetype, mats, animHooks) {
  const g = new THREE.Group();

  switch (archetype) {
    case "vacuum_cluster": {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.88, 0.45, 6), mats.darkBody);
      ped.position.y = 0.225;
      g.add(ped);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.68, 6), mats.steelShell);
      hub.position.y = 0.78;
      g.add(hub);

      const win = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.52, 0.04, 24),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
      );
      win.position.y = 1.13;
      g.add(win);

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

      addLoadLockPair(g, mats, 1.05, 0.74);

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

        const plasma = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.28, 16), mats.plasmaGlow);
        plasma.position.set(cx, 0.82, cz);
        g.add(plasma);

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
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.25, 2.1), mats.lightCabinet);
      body.position.y = 1.125;
      g.add(body);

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

      const beamPipe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.9), mats.vacSteel);
      beamPipe.position.set(0, 2.1, -1.15);
      g.add(beamPipe);

      const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.05), mats.amberGlass);
      win.position.set(0, 1.45, 1.06);
      g.add(win);
      break;
    }

    case "track": {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.55, 1.35), mats.ivoryPoly);
      deck.position.y = 0.775;
      g.add(deck);

      const bakeTower = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.15, 1.25), mats.steelShell);
      bakeTower.position.set(-0.72, 1.075, 0);
      g.add(bakeTower);

      for (const cx of [0.05, 0.65]) {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.22, 18), mats.vacSteel);
        cup.position.set(cx, 1.05, 0);
        g.add(cup);
      }

      for (let p = 0; p < 4; p++) {
        const port = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.28), mats.darkBody);
        port.position.set(-0.75 + p * 0.5, 0.88, 0.78);
        g.add(port);
      }
      break;
    }

    case "vertical_furnace": {
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.25, 3.15, 1.45), mats.lightCabinet);
      cabinet.position.y = 1.575;
      g.add(cabinet);

      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.55, 20), mats.quartzTube);
      tube.position.set(0, 2.18, 0.05);
      g.add(tube);

      const boat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.72, 20), mats.waferSi);
      boat.position.set(0, 0.92, 0.05);
      g.add(boat);
      animHooks.boats.push(boat);

      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.18, 0.45), mats.steelShell);
      shelf.position.set(0, 0.85, 0.88);
      g.add(shelf);
      break;
    }

    case "rtp": {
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
      const hvBox = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.85, 1.25), mats.bunkerShell);
      hvBox.position.set(-0.65, 0.925, -0.95);
      g.add(hvBox);

      const magnet = new THREE.Mesh(
        new THREE.TorusGeometry(0.75, 0.24, 12, 20, Math.PI / 2),
        mats.magnetBlue
      );
      magnet.rotation.x = Math.PI / 2;
      magnet.position.set(0.1, 1.05, -0.95);
      g.add(magnet);

      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.45, 10), mats.ionBeamMat);
      beam.rotation.x = Math.PI / 2;
      beam.position.set(0.82, 1.05, -0.15);
      g.add(beam);

      const endStation = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.65, 1.15), mats.lightCabinet);
      endStation.position.set(0.55, 0.825, 0.72);
      g.add(endStation);

      const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 20), mats.waferSi);
      disk.rotation.x = Math.PI / 2;
      disk.position.set(0.55, 1.05, 0.45);
      g.add(disk);

      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 10), mats.safetyAmber);
      beacon.position.set(-0.65, 1.98, -0.95);
      g.add(beacon);
      break;
    }

    case "wet_bench": {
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
        platen.position.set(Math.cos(a) * 0.5, 1.05, Math.sin(a) * 0.5 - 0.1);
        g.add(platen);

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

    case "tartan_saw": {
      // UV Tape Mounter & Dual-Spindle Straight-Through Tartan Wafer Dicing Saw
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.98, 1.45), mats.darkBody);
      base.position.y = 0.49;
      g.add(base);

      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.68, 1.35), mats.lightCabinet);
      hood.position.y = 1.32;
      g.add(hood);

      // Stainless 200 mm dicing ring + glowing blue UV dicing tape + silicon wafer
      const tapeRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 10, 28), mats.vacSteel);
      tapeRing.rotation.x = Math.PI / 2;
      tapeRing.position.set(0, 1.03, 0.08);
      g.add(tapeRing);

      const uvFilm = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.015, 24), mats.bathLiquid);
      uvFilm.position.set(0, 1.02, 0.08);
      g.add(uvFilm);

      const wafer = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.022, 24), mats.waferSi);
      wafer.position.set(0, 1.035, 0.08);
      g.add(wafer);

      // Dual opposing high-speed diamond dicing spindles cutting straight tartan streets
      const sawGantry = new THREE.Group();
      sawGantry.position.set(0, 1.24, 0.08);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.14, 0.16), mats.vacSteel);
      sawGantry.add(beam);
      for (const sx of [-0.2, 0.2]) {
        const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 20), mats.sensorCyan);
        blade.rotation.z = Math.PI / 2;
        blade.position.set(sx, -0.14, 0);
        sawGantry.add(blade);
      }
      g.add(sawGantry);
      animHooks.bondArms.push(sawGantry);
      break;
    }

    case "carrier_assembly": {
      // KLARF KGD Die Sorter & 0.1" Castellated COB Wire-Bonder
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.98, 1.35), mats.darkBody);
      base.position.y = 0.49;
      g.add(base);

      const waferRing = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 24), mats.waferSi);
      waferRing.position.set(-0.55, 1.02, 0.1);
      g.add(waferRing);

      for (let m = 0; m < 4; m++) {
        const carrier = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.56), mats.pcbGreen);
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

    case "glob_top_line": {
      // Liquid Glob-Top Epoxy Dam-and-Fill Dispenser + Inline Cure Tunnel
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.95, 1.25), mats.darkBody);
      frame.position.y = 0.475;
      g.add(frame);

      // Conveyor track carrying castellated carrier strips with black glob-top epoxy domes
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.62), mats.vacSteel);
      rail.position.set(0, 0.98, 0.06);
      g.add(rail);

      for (let m = 0; m < 5; m++) {
        const mx = -0.84 + m * 0.42;
        const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.52), mats.pcbGreen);
        pcb.position.set(mx, 1.03, 0.06);
        g.add(pcb);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), mats.epoxyBlack);
        dome.scale.y = 0.55;
        dome.position.set(mx, 1.06, 0.06);
        g.add(dome);
      }

      // Left side: auger syringe gantry; Right side: thermal/UV cure tunnel hood
      const syringe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.03, 0.48, 12), mats.sensorCyan);
      syringe.position.set(-0.55, 1.35, 0.06);
      g.add(syringe);
      animHooks.bondArms.push(syringe);

      const oven = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 1.05), mats.steelShell);
      oven.position.set(0.55, 1.32, 0.02);
      g.add(oven);
      const uvGlow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 0.72), mats.quartzTube);
      uvGlow.position.set(0.55, 1.16, 0.06);
      g.add(uvGlow);
      break;
    }

    case "panel_tester_reel": {
      // Castellated Panel Router + Universal 40-Pin Pogo-Socket Tester + 44 mm SMT Tape-and-Reel Spool
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.96, 1.3), mats.darkBody);
      base.position.y = 0.48;
      g.add(base);

      // Left: router enclosure; Center: 40-pin pogo socket test head; Right: vertical tape-and-reel wheel
      const routerBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.65, 0.95), mats.lightCabinet);
      routerBox.position.set(-0.66, 1.28, 0);
      g.add(routerBox);

      const socketBase = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.22, 0.56), mats.pcbGreen);
      socketBase.position.set(0.04, 1.07, 0.08);
      g.add(socketBase);
      const pogoPins = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.42), mats.goldMetal);
      pogoPins.position.set(0.04, 1.24, 0.08);
      g.add(pogoPins);

      // Rotating 44 mm SMT carrier tape-and-reel winding spool
      const reelWheel = new THREE.Group();
      reelWheel.position.set(0.76, 1.38, 0.1);
      const flangeA = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.03, 24), mats.magnetBlue);
      flangeA.rotation.x = Math.PI / 2;
      flangeA.position.z = 0.08;
      const flangeB = flangeA.clone();
      flangeB.position.z = -0.08;
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 18), mats.vacSteel);
      core.rotation.x = Math.PI / 2;
      reelWheel.add(flangeA, flangeB, core);
      g.add(reelWheel);
      animHooks.reels.push(reelWheel);
      break;
    }

    case "packing_station": {
      // Vacuum Moisture-Barrier ESD Dry-Pack Sealer & QR Provenance Labeler
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.92, 1.25), mats.steelShell);
      bench.position.y = 0.46;
      g.add(bench);

      // Acrylic vacuum-sealer chamber on left
      const vacChamber = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.38, 0.85), mats.amberGlass);
      vacChamber.position.set(-0.48, 1.11, 0.02);
      g.add(vacChamber);

      // Foil MBB dry-packs + breadboard tubes + QR label printer on right
      for (let p = 0; p < 3; p++) {
        const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.44), mats.vacSteel);
        pouch.position.set(0.2 + p * 0.28, 0.96, 0.12);
        g.add(pouch);
      }
      const printer = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.46), mats.darkBody);
      printer.position.set(0.62, 1.13, -0.28);
      g.add(printer);
      const qrScan = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), mats.kgdEmerald);
      qrScan.position.set(0.35, 1.48, 0.12);
      g.add(qrScan);
      break;
    }

    case "dock_station": {
      // Roll-Up Loading Dock Portal + Palletized Wafer/Blank/Courier Crates + Optical COA/Waybill Gate
      const pad = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 1.75), mats.bunkerShell);
      pad.position.y = 0.07;
      g.add(pad);

      // Dock portal frame + partially raised ribbed door
      for (const px of [-1.02, 1.02]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.22), mats.darkBody);
        post.position.set(px, 1.175, -0.72);
        g.add(post);

        const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.85, 12), mats.safetyAmber);
        bollard.position.set(px * 0.92, 0.425, 0.68);
        g.add(bollard);
      }
      const header = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.36, 0.28), mats.steelShell);
      header.position.set(0, 2.25, -0.72);
      g.add(header);
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.78, 0.08), mats.lightCabinet);
      shutter.position.set(0, 1.75, -0.72);
      g.add(shutter);

      // Wooden/ESD pallets & sealed wafer/blank/parcel boxes
      for (const cx of [-0.46, 0.46]) {
        const pallet = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.92), mats.crateWood);
        pallet.position.set(cx, 0.2, 0.05);
        g.add(pallet);
        const crate = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.64, 0.78), cx < 0 ? mats.crateWood : mats.ivoryPoly);
        crate.position.set(cx, 0.58, 0.05);
        g.add(crate);
      }

      // Barcode / COA / export-waybill overhead scan arch
      const scanBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.12), mats.sensorCyan);
      scanBar.position.set(0, 1.85, 0.32);
      g.add(scanBar);
      break;
    }

    case "airlock_passthrough": {
      // Two-Stage HEPA Laminar-Flow Wipe-Down & Interlocked Material Pass-Through Airlock
      const tunnel = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.05, 1.65), mats.lightCabinet);
      tunnel.position.y = 1.025;
      g.add(tunnel);

      const hepaTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.32, 1.55), mats.steelShell);
      hepaTop.position.y = 2.21;
      g.add(hepaTop);

      // Front and rear interlocked blue/amber windows
      for (const dz of [-0.84, 0.84]) {
        const doorGlass = new THREE.Mesh(
          new THREE.BoxGeometry(1.25, 1.15, 0.05),
          dz > 0 ? mats.bathLiquid : mats.amberGlass
        );
        doorGlass.position.set(0, 1.18, dz);
        g.add(doorGlass);
      }

      // Stainless inner roller table + wiped cleanroom pouches inside
      const roller = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 1.35), mats.vacSteel);
      roller.position.set(0, 0.86, 0);
      g.add(roller);
      const cleanBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.46), mats.goldMetal);
      cleanBox.position.set(0, 1.07, 0);
      g.add(cleanBox);
      break;
    }

    case "storage_vault": {
      // Tall N2-Purged 6025 Reticle Library / 2–8 °C Cold Vault / 200 mm Wafer Stocker
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.38, 1.32), mats.steelShell);
      cabinet.position.y = 1.19;
      g.add(cabinet);

      // 3 vertical glazed bay columns showing stacked reticle SMIF pods & wafer boxes inside
      for (const vx of [-0.66, 0, 0.66]) {
        const glass = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.72, 0.05), mats.bathLiquid);
        glass.position.set(vx, 1.24, 0.67);
        g.add(glass);

        for (let shelf = 0; shelf < 4; shelf++) {
          const pod = new THREE.Mesh(
            new THREE.BoxGeometry(0.36, 0.16, 0.46),
            shelf % 2 === 0 ? mats.sensorCyan : mats.goldMetal
          );
          pod.position.set(vx, 0.62 + shelf * 0.42, 0.12);
          g.add(pod);
        }
      }

      // N2 purge header manifold on top
      const n2Header = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.05, 12), mats.vacSteel);
      n2Header.rotation.z = Math.PI / 2;
      n2Header.position.set(0, 2.48, -0.2);
      g.add(n2Header);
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
export function buildOperatorWithCart(mats) {
  const g = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.6, roughness: 0.2 });

  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.82, 12), suitMat);
  legs.position.set(0, 0.41, -0.45);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.68, 12), suitMat);
  torso.position.set(0, 1.12, -0.45);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 14), suitMat);
  hood.position.set(0, 1.62, -0.45);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.08), visorMat);
  visor.position.set(0, 1.62, -0.29);
  g.add(legs, torso, hood, visor);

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
  for (const cx of [-0.19, 0.19]) {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.32), mats.goldMetal);
    pod.position.set(cx, 1.02, 0.42);
    g.add(pod);
  }
  const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.03), mats.sensorCyan);
  tablet.rotation.x = -0.55;
  tablet.position.set(0, 1.16, -0.08);
  g.add(tablet);

  return g;
}

export function buildCleanroomHumanoid(mats) {
  const g = new THREE.Group();
  const shroudMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.2, roughness: 0.3 });
  const jointMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.25 });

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
