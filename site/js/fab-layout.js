// SPDX-License-Identifier: Apache-2.0
// Works out the fab tour's floor plan from the tool counts. No drawing and no page access, so it can be tested alone.
//
// To rearrange the building, edit FLOORPLAN. To change what a bay holds, edit bay_id in fab-tour-data.js.
// To change how many tools there are, edit PLAN in models/fab_tour_plan.py. Rooms, building, cameras,
// basement and map then follow. All lengths are meters. x runs west to east and z runs north to south.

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

// Drawn width of each station, in meters. These are guesses. Wafer tools use the sizes in models/tool_sizes.json instead.
const STATIONS = {
  track: 2.4, metrology_sem: 1.3, prober_parametric: 1.5, mask_writer: 2.3, tartan_saw: 1.8,
  carrier_assembly: 2.1, glob_top_line: 2.3, panel_tester_reel: 2.2, packing_station: 2.1, dock_station: 2.3, airlock_passthrough: 2.0,
  storage_vault: 2.2,
};
const STATION_DEPTH = 2.2;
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
    const width = STATIONS[item.archetype];
    if (!width) throw new Error(`No size for ${item.tool || item.name}`);
    return { width, depth: STATION_DEPTH, height: null, turned: false };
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

/** Look at a room from across the aisle, or from outside for the basement. `fit` is the width that must be in view. */
function roomView({ x, z }, floor) {
  const [cx, cz, side] = [middle(x), middle(z), middle(z) < 0 ? 1 : -1];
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

export function toolView([x, , z], depth = 2.2) {
  const back = 6.2 + depth / 2;
  return { pos: [x + 2.5, 6, z + (z < 0 ? back : -back)], target: [x, 1, z] };
}

export function layoutFab(data) {
  const F = { ...FLOORPLAN };
  const plans = Object.entries(F.rows).map(([row, ids]) => {
    const bays = ids.map((id) => {
      const columns = columnsOf(unitsIn(id, data));
      const need = columns.reduce((s, c) => s + c.width, 0) + F.toolGap;
      return { id, columns, need, width: Math.max(F.minBayWidth, need) };
    });
    return { row, bays, width: bays.reduce((s, b) => s + b.width, 0) + F.bayGap * (bays.length - 1) };
  });
  // Bays are just deep enough for the deepest pair of tools.
  F.bayDepth = F.front + F.between + F.back + Math.max(...plans.flatMap((p) => p.bays.flatMap((b) => b.columns.map((c) => c.depth))));
  const inner = Math.max(...plans.map((p) => p.width));
  const plant = { width: inner + 2 * F.endWall, depth: F.aisle + 2 * (F.bayDepth + F.chase) };
  const [west, east] = [-inner / 2, inner / 2];

  const bays = {};
  const tools = [];
  for (const { row, bays: list, width } of plans) {
    const sign = row === "north" ? -1 : 1;
    const near = F.aisle / 2;
    const far = near + F.bayDepth;
    const total = list.reduce((s, b) => s + b.width, 0);
    let x = west;
    for (const b of list) {
      const w = b.width + ((inner - width) * b.width) / total; // the shorter row spreads out to match the longer one
      const box = { x: [x, x + w], z: sign < 0 ? [-far, -near] : [near, far] };
      bays[b.id] = { ...box, row, view: roomView(box, "L1"), toolCount: 0 };
      const spare = (w - b.need) / b.columns.length;
      let cx = x + F.toolGap / 2;
      for (const c of b.columns) {
        const cell = c.width + spare;
        c.pair.forEach((u, i) => {
          const z = sign * (i === 0 ? near + F.front + u.depth / 2 : far - F.back - u.depth / 2);
          tools.push({ ...u, bayId: b.id, position: [cx + cell / 2, 0, z], turn: sign < 0 ? 0 : Math.PI, cell });
          if (u.item.tool) bays[b.id].toolCount += 1;
        });
        cx += cell;
      }
      x += w + F.bayGap;
    }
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
    plant, inner: { west, east, width: inner }, wall: near(F) + F.bayDepth + 0.2, basement: F.basement, bays, tools, zones, pumps,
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

function near(F) {
  return F.aisle / 2;
}

/** Where the camera goes for a stop on the tour: a named view, one room, or a room and the one across from it. */
export function stopView(stop, layout) {
  if (stop.view) return layout.views[stop.view];
  if (stop.floor === "B1") return (layout.zones[stop.bay_id] || { view: layout.views.basement }).view;
  if (!stop.with) return layout.bays[stop.bay_id].view;
  const [a, b] = [layout.bays[stop.bay_id], layout.bays[stop.with]];
  const x = middle([Math.min(a.x[0], b.x[0]), Math.max(a.x[1], b.x[1])]);
  return { pos: [x + 14, 17, 0.5], target: [x, 1.2, 0], fit: { width: layout.plant.depth, depth: 14 } };
}

/** Evenly spaced points that fit between two ends. */
export function spread([a, b], step) {
  const n = Math.max(1, Math.floor((b - a) / step));
  return Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (b - a)) / n);
}
