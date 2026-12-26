// SPDX-License-Identifier: Apache-2.0
// Works out the fab tour's floor plan from the tool counts — both as a compact schematic 12-bay strip and
// inside the actual 1:1 OpenStreetMap building footprints of the empty 200 mm, 180 nm campus at
// 2300 W. Buckskin Road, Pocatello, Idaho (Fab 10 + clean-linked Fab 9 + support buildings).
// No drawing and no page access, so both layouts can be tested alone. All lengths are meters.

export const FLOORPLAN = {
  rows: {
    north: ["bay-store", "bay-0", "bay-2", "bay-1", "bay-3", "bay-6", "bay-7", "bay-8"],
    south: ["bay-recv", "bay-5", "bay-4", "bay-ship"],
  },
  dirty: ["bay-recv", "bay-ship"], // docks, outside the cleanroom
  windows: [["bay-store", "bay-0"], ["bay-0", "bay-2"]], // plates pass through these walls
  aisle: 6.8,
  bayGap: 1.0,
  minBayWidth: 12.5, // room for a label on the map
  chase: 2.5, // service space behind each row
  endWall: 1.5,
  toolGap: 0.8, // service space between neighbors in a row
  front: 1.2, // from the aisle to the front row
  between: 1.8, // from the back of the front row to the back row: service space plus room to load wafers
  back: 0.3, // from the back row to its wall. The chase behind is its service space
  turnDeeperThan: 4.6, // longer tools stand along the row instead of across it
  basement: -6,
};

// Public 1:1 meter geometry for 2300 W. Buckskin Road, Pocatello, ID 83201 (42.8659° N, 112.4151° W),
// projected from OpenStreetMap building ways and rotated -26.98° so Fab 10's 85.3 m walls align with X/Z.
// Exterior walls are public OSM data; internal bay partitions are an illustrative fit (blueprints are not public).
export const POCATELLO_CAMPUS = {
  name: "2300 W. Buckskin Rd · Pocatello, Idaho (1:1 OpenStreetMap Shell)",
  campusSqft: 554000,
  acres: 31,
  mainCleanSqft: 57000,
  expansionCleanSqft: 16000,
  probeCleanSqft: 7000,
  fab10GrossSqft: 175000,
  fab10CleanSqft: 40000,
  sources: {
    osm_fab10: "https://www.openstreetmap.org/way/610295141",
    osm_fab9: "https://www.openstreetmap.org/way/610295139",
    osm_substation: "https://www.openstreetmap.org/way/591053340",
    sale_2025: "https://www.semiconductor-digest.com/la-semiconductor-launches-sale-process-for-domestic-wafer-fabrication-facility/",
    fab10_1997: "https://www.wirelessdesignonline.com/doc/ami-opens-8-inch-wafer-fab-facility-0001",
  },
  buildings: [
    {
      id: "fab10",
      osm_way: 610295141,
      name: "Fab 10 (1997 200 mm Submicron Building)",
      short: "FAB 10 · 2-LEVEL 200 MM CORE",
      note: "93,700 sq ft OSM footprint · ~175,000 sq ft across L1 + B1 · 40,000 sq ft cleanroom shell",
      height: 10.5,
      color: "#38bdf8",
      hasSubfab: true,
      pts: [
        [-40.9, -26.5], [-32.5, -26.5], [-32.4, -41.2], [-3.1, -41.2], [-3.1, -52.2], [7.7, -52.2],
        [7.7, -55.9], [28.8, -56.0], [28.8, -48.6], [32.9, -48.6], [33.0, -32.3], [41.9, -32.4],
        [42.0, 21.5], [47.6, 21.4], [47.7, 55.9], [44.1, 55.9], [44.1, 52.2], [37.6, 52.2],
        [37.6, 56.0], [-47.7, 56.0], [-47.7, 49.6], [-42.0, 49.6], [-42.0, 33.4], [-46.3, 33.4],
        [-46.3, 3.8], [-41.0, 3.8], [-40.9, -26.5],
      ],
    },
    {
      id: "fab9",
      osm_way: 610295139,
      name: "Clean-Linked Fab 9, Probe/Test, Assembly & Main Complex",
      short: "FAB 9 + PROBE / ASSEMBLY / OFFICES",
      note: "144,900 sq ft OSM footprint · clean-linked wafer rooms + 7,000 sq ft probe cleanroom + prototype assembly lab + offices/docks",
      height: 8.2,
      color: "#94a3b8",
      hasSubfab: false,
      pts: [
        [-1.3, -241.3], [57.3, -221.3], [51.4, -204.2], [58.3, -201.8], [53.3, -187.3], [59.3, -185.2],
        [55.0, -172.6], [43.1, -176.6], [39.8, -166.9], [52.7, -162.5], [41.0, -128.6], [33.2, -131.3],
        [22.7, -100.7], [13.8, -103.8], [8.7, -89.0], [14.8, -76.1], [-50.3, -45.3], [-79.9, -107.8],
        [-41.4, -126.0], [-28.3, -164.1], [-32.4, -165.5], [-25.4, -185.6], [-21.0, -184.1], [-1.3, -241.3],
      ],
    },
    {
      id: "cup_east",
      osm_way: 610295144,
      name: "Central Utility / Chiller Plant",
      short: "UTILITY PLANT (10.6k sq ft)",
      note: "10,560 sq ft OSM building east of Fab 10",
      height: 6.4,
      color: "#64748b",
      pts: [[66.3, 58.1], [73.4, 58.1], [73.4, 64.5], [81.6, 64.5], [81.3, -2.7], [66.0, -2.6], [66.3, 58.1]],
    },
    {
      id: "chem_1",
      osm_way: 610295143,
      name: "Bulk Gas & Chemical Support A",
      short: "GAS / CHEM (6.6k sq ft)",
      note: "6,610 sq ft OSM support building east of Fab 9",
      height: 5.8,
      color: "#f59e0b",
      pts: [
        [49.5, -122.0], [62.9, -117.2], [61.0, -112.2], [69.9, -109.0], [64.2, -93.2], [58.8, -95.2],
        [59.3, -96.7], [56.1, -97.9], [53.9, -91.6], [46.7, -87.4], [38.1, -90.5], [49.5, -122.0],
      ],
    },
    {
      id: "chem_2",
      osm_way: 610295142,
      name: "Bulk Gas & Waste Treatment B",
      short: "ABATEMENT / CHEM (4.5k sq ft)",
      note: "4,480 sq ft OSM support building",
      height: 5.5,
      color: "#f59e0b",
      pts: [[52.7, -127.0], [55.4, -134.6], [58.6, -133.5], [61.4, -141.4], [83.6, -133.6], [78.1, -118.0], [52.7, -127.0]],
    },
    {
      id: "north_annex",
      osm_way: 610295140,
      name: "North Campus Annex",
      short: "NORTH ANNEX (10.7k sq ft)",
      note: "10,720 sq ft OSM building north of Fab 9",
      height: 6.0,
      color: "#475569",
      pts: [[4.8, -258.3], [15.8, -291.4], [43.3, -283.0], [30.2, -248.9], [4.8, -258.3]],
    },
    {
      id: "east_support",
      osm_way: 610295145,
      name: "East Facilities Building",
      short: "EAST SUPPORT (14.5k sq ft)",
      note: "14,510 sq ft OSM campus support building",
      height: 6.2,
      color: "#475569",
      pts: [
        [146.5, -126.8], [175.7, -131.7], [183.1, -87.1], [154.5, -82.3], [151.7, -99.8],
        [149.0, -99.3], [147.3, -109.6], [149.3, -109.9], [146.5, -126.8],
      ],
    },
    {
      id: "se_warehouse",
      osm_way: 610295153,
      name: "Southeast Warehouse & Support Building",
      short: "SE WAREHOUSE (42.1k sq ft)",
      note: "42,090 sq ft OSM building (plus 57,900 sq ft way/610295149 SE, totaling 554,000+ sq ft on 31 acres)",
      height: 7.0,
      color: "#475569",
      pts: [
        [184.9, 65.0], [206.2, 60.2], [221.8, 56.7], [233.9, 110.9], [239.0, 112.7], [238.4, 118.5],
        [235.3, 118.2], [243.2, 155.1], [227.5, 158.5], [205.3, 163.2], [193.8, 109.0], [188.7, 107.5],
        [189.8, 104.1], [191.0, 100.1], [192.9, 100.7], [184.9, 65.0],
      ],
    },
  ],
  substationFeed: {
    osm_way: 591053340,
    label: "← Dual 138 kV Substation (46.4k sq ft yard, 470 m WNW)",
    anchor: [-86, -15],
  },
};

// Drawn [width_m, depth_m, height_m] of each non-wafer station. Prober, saw/mounter, wire-bonder, mask track and
// mask inspector follow public maker or auction dimensions; remaining stations are planning estimates.
// Wafer tools in Bays 1–6 use models/tool_sizes.json instead.
export const STATIONS = {
  track: [1.57, 3.54, 2.2], // TEL ACT 8 coater/developer stand-in (4semi 265102)
  metrology_sem: [1.85, 2.22, 2.95], // KLA Altair 8920 inspector stand-in (BelGaN lot 588635)
  prober_parametric: [1.2, 1.2, 1.22], // TSK UF200 200 mm prober (BelGaN lot 588823)
  mask_writer: [2.3, 2.4, 2.3], // Mycronic SLX planning estimate (chassis dimensions not public)
  tartan_saw: [2.2, 2.6, 1.85], // DISCO DFD6341 saw (1.18×1.08 m) + DFM2800 mounter (2.15×2.64 m)
  carrier_assembly: [2.0, 1.5, 1.8], // K&S 8090 wedge bonder (1.11×1.40 m, INFN PDF) + die sorter
  glob_top_line: [2.3, 1.8, 1.8], // Liquid epoxy dispenser + inline cure tunnel estimate
  panel_tester_reel: [2.2, 1.8, 1.8], // Router + 40-pin socket tester + 44 mm taper estimate
  packing_station: [2.1, 1.6, 1.6], // Vacuum dry-pack sealer + QR labeler estimate
  dock_station: [2.4, 2.2, 2.1], // Receiving / outbound courier staging bench estimate
  airlock_passthrough: [2.0, 2.2, 2.2], // Two-stage wipe-down airlock estimate
  storage_vault: [2.2, 1.8, 2.2], // N2 reticle cabinet / 2–8 °C vault / wafer stocker estimate
};
const PUMPED = new Set(["vacuum_cluster", "strip_cluster", "implanter"]); // one pump set drawn under each

// Which wafers a tool may touch. Wafers that have met metal must stay off the "clean" ones.
export const SIDES = {
  clean: { label: "Before metal", color: "#38bdf8" },
  shared: { label: "Shared", color: "#94a3b8" },
  metal: { label: "After metal", color: "#fb923c" },
};

const SQFT = 10.7639;
const middle = ([a, b]) => (a + b) / 2;

/** Floor space of a tool or station: width along the row, depth across it. */
function sizeOf(item) {
  const s = item.size;
  if (!s) {
    const dims = STATIONS[item.archetype];
    if (!dims) throw new Error(`No size for ${item.tool || item.name}`);
    const [width, depth, height] = dims;
    return { width, depth, height, turned: false };
  }
  const turned = s.depth_m > FLOORPLAN.turnDeeperThan;
  return { width: turned ? s.depth_m : s.width_m, depth: turned ? s.width_m : s.depth_m, height: s.height_m, turned };
}

/** One entry for each tool or station in a bay: clean tools first, then shared, then metal. */
function unitsIn(bayId, data) {
  const units = [];
  for (const item of [...data.tool_groups, ...data.special_cells].filter((i) => i.bay_id === bayId)) {
    const parts = item.parts || [{ name: item.name, count: 1, side: null }];
    let n = 0;
    for (const p of parts) for (let k = 0; k < p.count; k++) units.push({ item, unitIdx: ++n, part: p.name, side: p.side, ...sizeOf(item) });
  }
  const mixed = units.some((u) => u.side === "clean") && units.some((u) => u.side === "metal");
  const order = Object.keys(SIDES);
  return mixed ? units.sort((a, b) => order.indexOf(a.side) - order.indexOf(b.side)) : units;
}

/** Fill two rows column by column, so clean and metal tools end up at opposite ends of the bay. */
function columnsOf(units) {
  const cols = [];
  for (let i = 0; i < units.length; i += 2) {
    const pair = units.slice(i, i + 2);
    cols.push({ pair, width: Math.max(...pair.map((u) => u.width)) + FLOORPLAN.toolGap, depth: pair.reduce((s, u) => s + u.depth, 0) });
  }
  return cols;
}

/** Look at a room from across its aisle, or from outside for the basement. `fit` is the width that must be in view. */
function roomView({ x, z }, floor, aisleZ = 0) {
  const [cx, cz] = [middle(x), middle(z)];
  const side = cz < aisleZ ? 1 : -1;
  const fit = { width: x[1] - x[0] + 1, depth: z[1] - z[0] };
  if (floor === "B1") return { pos: [cx, -0.8, cz - side * 13], target: [cx, -5.2, cz], fit };
  return { pos: [cx, 9, cz + side * 14], target: [cx, 0.8, cz], fit };
}

/** Move the camera back along its line of sight until the view's width fits the screen. fov is in degrees, top to bottom. */
export function fitView({ pos, target, fit }, fov, aspect) {
  if (!fit) return { pos, target };
  const line = pos.map((p, i) => p - target[i]);
  const length = Math.hypot(...line);
  const need = fit.width / 2 / (Math.tan((fov * Math.PI) / 360) * aspect) + (fit.depth / 2) * (Math.hypot(line[0], line[2]) / length);
  const k = Math.max(1, need / length);
  return { pos: line.map((d, i) => target[i] + d * k), target };
}

export function toolView([x, , z], depth = 2.2, aisleZ = 0) {
  const back = 6.2 + depth / 2;
  return { pos: [x + 2.5, 6, z + (z < aisleZ ? back : -back)], target: [x, 1, z] };
}

function packBayList(ids, data, F) {
  const list = ids.map((id) => {
    const columns = columnsOf(unitsIn(id, data));
    const need = columns.reduce((s, c) => s + c.width, 0) + F.toolGap;
    return { id, columns, need, width: Math.max(F.minBayWidth, need) };
  });
  return { list, width: list.reduce((s, b) => s + b.width, 0) + F.bayGap * Math.max(0, list.length - 1) };
}

function placeBayRow({ list, width }, { xStart, targetWidth, aisleZ, sign, rowName, F, bays, tools, buildingId }) {
  const nearZ = F.aisle / 2;
  const farZ = nearZ + F.bayDepth;
  const span = Math.max(width, targetWidth);
  const total = list.reduce((s, b) => s + b.width, 0);
  const extraSpan = span - width;
  let x = xStart;
  for (const b of list) {
    const w = b.width + (total > 0 ? (extraSpan * b.width) / total : 0);
    const z0 = sign < 0 ? aisleZ - farZ : aisleZ + nearZ;
    const z1 = sign < 0 ? aisleZ - nearZ : aisleZ + farZ;
    const box = { x: [x, x + w], z: [z0, z1] };
    bays[b.id] = { ...box, row: rowName, aisleZ, buildingId, view: roomView(box, "L1", aisleZ), toolCount: 0 };
    const spare = b.columns.length > 0 ? (w - b.need) / b.columns.length : 0;
    let cx = x + F.toolGap / 2;
    for (const c of b.columns) {
      const cell = c.width + spare;
      c.pair.forEach((u, i) => {
        const z = aisleZ + sign * (i === 0 ? nearZ + F.front + u.depth / 2 : farZ - F.back - u.depth / 2);
        tools.push({ ...u, bayId: b.id, aisleZ, position: [cx + cell / 2, 0, z], turn: sign < 0 ? 0 : Math.PI, cell });
        if (u.item.tool) bays[b.id].toolCount += 1;
      });
      cx += cell;
    }
    x += w + F.bayGap;
  }
}

export function layoutFab(data) {
  const F = { ...FLOORPLAN };
  const plans = Object.entries(F.rows).map(([row, ids]) => ({ row, ...packBayList(ids, data, F) }));
  // Bays are just deep enough for the deepest pair of tools.
  F.bayDepth = F.front + F.between + F.back + Math.max(...plans.flatMap((p) => p.list.flatMap((b) => b.columns.map((c) => c.depth))));
  const inner = Math.max(...plans.map((p) => p.width));
  const plant = { width: inner + 2 * F.endWall, depth: F.aisle + 2 * (F.bayDepth + F.chase) };
  const [west, east] = [-inner / 2, inner / 2];

  const bays = {};
  const tools = [];
  for (const plan of plans) {
    placeBayRow(plan, {
      xStart: west,
      targetWidth: inner,
      aisleZ: 0,
      sign: plan.row === "north" ? -1 : 1,
      rowName: plan.row,
      F,
      bays,
      tools,
      buildingId: "schematic",
    });
  }

  // Basement: pumps sit straight under the vacuum tools, and the other services share what is left to the west.
  const pumps = tools.filter((t) => PUMPED.has(t.item.archetype)).map((t) => [t.position[0], t.position[2]]);
  const split = Math.min(...pumps.map(([x]) => x)) - 2.5;
  const south = [near(F) + 0.2, near(F) + F.bayDepth];
  const north = [-south[1], -south[0]];
  const half = (west + split) / 2;
  const zones = {
    "sub-vacuum": { x: [split + 0.5, Math.min(east, Math.max(...pumps.map(([x]) => x)) + 2.5)], z: [north[0], south[1]] },
    "sub-gas": { x: [west, split - 0.5], z: south },
    "sub-upw-abatement": { x: [west, half - 0.4], z: north },
    "sub-hvac-uns": { x: [half + 0.4, split - 0.5], z: north },
  };
  for (const z of Object.values(zones)) z.view = roomView(z, "B1");
  const pumpX = middle(zones["sub-vacuum"].x);
  zones["sub-vacuum"].view = {
    pos: [pumpX, 1, 30], target: [pumpX, -5.2, 0], fit: { width: zones["sub-vacuum"].x[1] - zones["sub-vacuum"].x[0], depth: plant.depth },
  };
  const all = { width: plant.width, depth: plant.depth };

  const area = (b) => (b.x[1] - b.x[0]) * (b.z[1] - b.z[0]);
  const clean = Object.entries(bays).filter(([id]) => !F.dirty.includes(id));
  const cleanEast = Math.max(...clean.map(([, b]) => b.x[1]));
  const cleanWest = Math.min(...clean.map(([, b]) => b.x[0]));
  return {
    mode: "schematic",
    plant, inner: { west, east, width: inner }, wall: near(F) + F.bayDepth + 0.2, basement: F.basement, bays, tools, zones, pumps,
    aisles: [{ x: [west, east], z: 0, width: inner }],
    windows: F.windows.map(([a, b]) => [(bays[a].x[1] + bays[b].x[0]) / 2, middle(bays[a].z)]),
    plantSqft: plant.width * plant.depth * SQFT,
    cleanSqft: (clean.reduce((s, [, b]) => s + area(b), 0) + (cleanEast - cleanWest) * F.aisle) * SQFT,
    views: {
      overview: { pos: [0, 52, 50], target: [0, 0, 0], fit: all },
      basement: { pos: [0, 8, 36], target: [0, -5.2, 0], fit: all },
      aisle: { pos: [west + 3, 2.3, 0.2], target: [west + inner * 0.7, 1.5, 0] },
    },
  };
}

/**
 * Lay out the same 85 wafer tools and 15 plant stations at 1:1 meter scale inside Pocatello's actual
 * OpenStreetMap buildings:
 *  - Fab 10 (way/610295141, 1997 two-level 200 mm building, 40,000 sq ft cleanroom over B1 sub-fab):
 *    holds Bay 0 (Mask Shop) + Bays 1–6 (all 85 wafer tools) across two parallel cleanroom aisles.
 *  - Clean-linked Fab 9 (way/610295139): holds Bay 7 inside the 7,000 sq ft probe & test cleanroom,
 *    Bay 8 inside the prototype assembly lab, and Bays R, S, X at the warehouse/vault docks.
 */
export function layoutPocatelloFab(data) {
  const F = { ...FLOORPLAN };
  const rowSpecs = [
    { key: "f9-north", ids: ["bay-7", "bay-8", "bay-ship"], xStart: -33.5, maxSpan: 61.0, aisleZ: -116.0, sign: -1, buildingId: "fab9" },
    { key: "f9-south", ids: ["bay-recv", "bay-store"], xStart: -49.5, maxSpan: 40.0, aisleZ: -116.0, sign: 1, buildingId: "fab9" },
    { key: "f10-1n", ids: ["bay-0", "bay-2", "bay-1", "bay-6"], xStart: -37.5, maxSpan: 76.0, aisleZ: -8.2, sign: -1, buildingId: "fab10" },
    { key: "f10-1s", ids: ["bay-3", "bay-5"], xStart: -37.5, maxSpan: 76.0, aisleZ: -8.2, sign: 1, buildingId: "fab10" },
    { key: "f10-2n", ids: ["bay-4"], xStart: -37.5, maxSpan: 54.0, aisleZ: 25.4, sign: -1, buildingId: "fab10" },
  ];
  const packed = rowSpecs.map((spec) => ({ ...spec, packed: packBayList(spec.ids, data, F) }));
  F.bayDepth = F.front + F.between + F.back + Math.max(...packed.flatMap((p) => p.packed.list.flatMap((b) => b.columns.map((c) => c.depth))));

  const bays = {};
  const tools = [];
  for (const r of packed) {
    placeBayRow(r.packed, {
      xStart: r.xStart,
      targetWidth: Math.min(r.maxSpan, Math.max(r.packed.width, r.key.startsWith("f10-1") ? 76.0 : r.maxSpan)),
      aisleZ: r.aisleZ,
      sign: r.sign,
      rowName: r.key,
      F,
      bays,
      tools,
      buildingId: r.buildingId,
    });
  }

  const aisles = [
    { id: "fab10-north-aisle", label: "Fab 10 Clean Aisle A (6.8 m · Zero OHT)", x: [-37.5, 38.5], z: -8.2, width: 76.0 },
    { id: "fab10-south-aisle", label: "Fab 10 Clean Aisle B (6.8 m · Implanters & Thin Film)", x: [-37.5, 38.5], z: 25.4, width: 76.0 },
    { id: "fab9-backend-aisle", label: "Fab 9 Probe, COB Assembly & Dock Spine", x: [-49.5, 27.5], z: -116.0, width: 77.0 },
  ];

  // Clean-link corridor (built 1997 to connect Fab 10's cleanroom directly into Fab 9) + spare/unallocated campus zones
  const shellZones = [
    {
      id: "clean-link",
      label: "1997 CLEAN-LINK",
      sub: "Fab 9 ↔ Fab 10 Bridge",
      x: [-23.0, -10.0],
      z: [-100.0, -24.0],
      color: "#38bdf8",
    },
    {
      id: "fab10-donor-reserve",
      label: "FAB 10 EXPANSION BAY",
      sub: "111-Tool / Donor Spares",
      x: [bays["bay-4"].x[1] + 1.5, 38.5],
      z: [bays["bay-4"].z[0], bays["bay-4"].z[1]],
      color: "#34d399",
    },
    {
      id: "fab10-spare-clean",
      label: "UNUSED FAB 10 CLEANROOM SHELL",
      sub: "~10k sq ft spare inside 40k sq ft Fab 10 cleanroom",
      x: [-37.5, 38.5],
      z: [25.4 + F.aisle / 2, 25.4 + F.aisle / 2 + F.bayDepth],
      color: "#34d399",
    },
    {
      id: "fab9-linked-clean",
      label: "FAB 9 CLEAN-LINKED CLEANROOM + 16k EXPANSION",
      sub: "Brings primary site cleanroom to 57,000+ sq ft (+16,000 sq ft shell)",
      x: [-28.0, 35.0],
      z: [-166.0, -138.0],
      color: "#38bdf8",
    },
    {
      id: "fab9-excess-shell",
      label: "UNALLOCATED LEGACY OFFICES & HALLS",
      sub: "Part of 554,000+ sq ft campus (~11× our floor need — upkeep & mothballing cost)",
      x: [-14.0, 48.0],
      z: [-216.0, -172.0],
      color: "#f43f5e",
    },
  ];

  // B1 Sub-fab sits beneath two-story Fab 10 ([-39, 40] x [-26, 51] = ~93,700 sq ft lower level)
  const pumps = tools.filter((t) => PUMPED.has(t.item.archetype)).map((t) => [t.position[0], t.position[2]]);
  const pumpMaxX = Math.max(...pumps.map(([x]) => x)) + 2.0;
  const pumpMinZ = Math.min(...pumps.map(([, z]) => z)) - 2.0;
  const pumpMaxZ = Math.max(...pumps.map(([, z]) => z)) + 2.0;
  const gasWest = Math.min(26.0, pumpMaxX + 1.0);
  const zones = {
    "sub-vacuum": { x: [-39.0, pumpMaxX], z: [pumpMinZ, pumpMaxZ] },
    "sub-gas": { x: [Math.max(gasWest, pumpMaxX + 0.8), 40.5], z: [-25.0, pumpMaxZ] },
    "sub-upw-abatement": { x: [-39.0, 0.0], z: [pumpMaxZ + 1.5, 50.5] },
    "sub-hvac-uns": { x: [1.0, 40.5], z: [pumpMaxZ + 1.5, 50.5] },
  };
  for (const z of Object.values(zones)) z.view = roomView(z, "B1", 12);
  zones["sub-vacuum"].view = {
    pos: [-8, 4, 48], target: [-8, -5.2, 8], fit: { width: 82, depth: 56 },
  };

  const area = (b) => (b.x[1] - b.x[0]) * (b.z[1] - b.z[0]);
  const fab10CleanBays = ["bay-0", "bay-1", "bay-2", "bay-3", "bay-4", "bay-5", "bay-6"];
  const fab10UsedSqft = (fab10CleanBays.reduce((s, id) => s + area(bays[id]), 0) + 76.0 * F.aisle * 2) * SQFT;
  const probeUsedSqft = area(bays["bay-7"]) * SQFT;

  return {
    mode: "pocatello",
    campus: POCATELLO_CAMPUS,
    plant: { width: 340, depth: 465 },
    b1Slab: { x: [-43, 44], z: [-33, 55] },
    inner: { west: -37.5, east: 38.5, width: 76.0 },
    wall: 25.4 + F.aisle / 2 + F.bayDepth + 0.2,
    basement: F.basement,
    bays,
    tools,
    zones,
    pumps,
    aisles,
    shellZones,
    windows: [[(bays["bay-0"].x[1] + bays["bay-2"].x[0]) / 2, middle(bays["bay-0"].z)]],
    plantSqft: POCATELLO_CAMPUS.campusSqft,
    cleanSqft: fab10UsedSqft + probeUsedSqft,
    fab10UsedSqft,
    probeUsedSqft,
    views: {
      overview: { pos: [18, 145, 118], target: [-4, 0, -58], fit: { width: 190, depth: 265 } },
      fab10: { pos: [0, 72, 74], target: [0, 0, 8], fit: { width: 102, depth: 116 } },
      basement: { pos: [0, 14, 72], target: [0, -5.2, 12], fit: { width: 92, depth: 90 } },
      aisle: { pos: [-34.5, 2.3, -8.0], target: [22, 1.5, -8.2] },
    },
  };
}

function near(F) {
  return F.aisle / 2;
}

/** Where the camera goes for a stop on the tour: a named view, one room, or two rooms together. */
export function stopView(stop, layout) {
  if (stop.view) return layout.views[stop.view];
  if (stop.floor === "B1") return (layout.zones[stop.bay_id] || { view: layout.views.basement }).view;
  if (!stop.with) return layout.bays[stop.bay_id].view;
  const [a, b] = [layout.bays[stop.bay_id], layout.bays[stop.with]];
  const x0 = Math.min(a.x[0], b.x[0]);
  const x1 = Math.max(a.x[1], b.x[1]);
  const z0 = Math.min(a.z[0], b.z[0]);
  const z1 = Math.max(a.z[1], b.z[1]);
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  if (Math.abs((a.aisleZ ?? 0) - (b.aisleZ ?? 0)) < 1) {
    return { pos: [cx + 14, 17, cz + 0.5], target: [cx, 1.2, cz], fit: { width: z1 - z0 + 6, depth: Math.max(14, x1 - x0) } };
  }
  return { pos: [cx + 16, 28, cz + 28], target: [cx, 1.2, cz], fit: { width: x1 - x0 + 8, depth: z1 - z0 + 8 } };
}

/** Evenly spaced points that fit between two ends. */
export function spread([a, b], step) {
  const n = Math.max(1, Math.floor((b - a) / step));
  return Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (b - a)) / n);
}
