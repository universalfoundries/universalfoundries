#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""What a menu by voltage would do to steps, mask plates and turnaround.

Each option leaves out the steps its voltages do not need. With fewer kinds of transistor, some threshold
implants can go through the well masks instead of masks of their own. Which steps can go is our judgment.
Works on both drafts of the flow. In the newer one, all PMOS share one extension, so it always stays.
"""

from __future__ import annotations

import json
from typing import Any

from chip_offers import DEFAULT_PATH as OFFER_PATH
from chip_offers import full
from fab_line_sim import results
from fab_optimizer import load, two_sets
from process_flow import exposures, plates
from turnaround_levers import TOP_WIRING, VIA_3
from turnaround_outlook import at_pace

DEEP_WELL = {"DNW", "DNWI", "DNWS"}
THICK = {"PVT", "NVT", "TKOX", "TGO", "TGOE", "HNLDD", "HNLDDI", "HNLDDS"}  # 5 to 10 V only
MIDDLE_MASKS = {"TN", "TNS", "TP", "TPS"}  # 3.3 V threshold masks; the implants can share the well masks
MIDDLE = MIDDLE_MASKS | {"TNI", "TPI", "TNOX", "NLDD", "NLDDI", "NLDDH", "NLDDS"}
PMOS_EXTENSION = {"PLDD", "PLDDI", "PLDDS"}  # 3.3 to 10 V
LOW_MASKS = {"LVNT", "LVNTS", "LVPT", "LVPTS", "LVG", "LVGE"}
PACE = 2.0  # days a mask layer, the quicker of the surveyed fabs
MIX = {"1.8 V only": 0.1, "3.3 V only": 0.3, "1.8 and 3.3 V": 0.3, "3.3 to 10 V": 0.15, "Everything": 0.15}  # our guess at demand


def options(flow: dict[str, Any]) -> dict[str, set[str]]:
    """Steps each option leaves out."""
    ids = {s["id"] for s in flow["steps"]}
    low = {i for i in ids if i.startswith("LV")}
    own = PMOS_EXTENSION if "LVPX" in ids else set()  # the first draft gives 1.8 V PMOS its own extension
    menu = {
        "1.8 V only": DEEP_WELL | THICK | MIDDLE | own | LOW_MASKS,
        "3.3 V only": DEEP_WELL | THICK | MIDDLE_MASKS | low,
        "1.8 and 3.3 V": DEEP_WELL | THICK | MIDDLE_MASKS,
        "3.3 to 10 V": low,
        "Everything": set(),
    }
    return {name: skip & ids for name, skip in menu.items()}


def three_metals(flow: dict[str, Any]) -> set[str]:
    return {s["id"] for s in flow["steps"] if s["module"] in TOP_WIRING or s["id"] in VIA_3}


def kept(flow: dict[str, Any], skip: set[str]) -> list[dict[str, Any]]:
    """The steps left. Without 1.8 V, the PMOS extension can share the P+ plate."""
    steps = [s for s in flow["steps"] if s["id"] not in skip]
    share = "LVPX" in skip
    return [{**s, "plate": "PSD"} if share and s["id"] == "PLDD" else s for s in steps]


def main() -> int:
    opt, cfg, flow = load()
    start, _ = two_sets(opt, cfg, flow)
    good = {k: opt["good_upkeep"][k] for k in ("availability", "repair_hours")}
    small = {"wspm": cfg["wspm"] / 2, "set": {"wafers_per_run": 25}}
    menu, less = options(flow), three_metals(flow)
    todo = {}
    for i, (name, skip) in enumerate(menu.items()):
        for metals, extra in ((5, set()), (3, less)):
            todo[name, metals, 50] = (start, {**good, "menu": [(1, tuple(skip | extra))]})
            todo[name, metals, 25] = (start, {**good, **small, "menu": [(1, tuple(skip | extra))]})
        shared = [(MIX[n], tuple(s)) for n, s in menu.items()]
        todo[name, "mix", 50] = (start, {**good, "menu": shared, "show": i})
        todo[name, "mix", 25] = (start, {**good, **small, "menu": shared, "show": i})
    got = results(todo)
    outside = opt["goal"]["days_outside_line"]
    ours = (got["Everything", 5, 50]["mean"] - outside) / exposures(flow["steps"])
    offers = json.loads(OFFER_PATH.read_text(encoding="utf-8"))["offers"]
    each = offers["mask_usd_per_run"] / offers["new_plates_per_run"]
    print(f"{'Option':<16}{'Metals':>7}{'Steps':>7}{'Exposures':>11}{'New plates':>12}{'Full tile, 25 wafers':>22}")
    for name, skip in menu.items():
        for metals, extra in ((5, set()), (3, less)):
            steps = kept(flow, skip | extra)
            new = plates(steps) - opt["goal"]["plates_kept_between_runs"]
            o = {**offers, "wafers_per_run": 25, "new_plates_per_run": new, "mask_usd_per_run": each * new}
            print(f"{name:<16}{metals:>7}{len(steps):>7}{exposures(steps):>11}{new:>12}{f'${full(o).direct_cost_usd:,.0f}':>22}")
    for size in (50, 25):
        print(f"\nAverage days / nine in ten back by, {size}-wafer runs, five metals (in brackets, average at {PACE} days a layer)")
        print(f"{'Option':<16}{'Whole fab on it':>20}{'All side by side':>20}{'Three metals':>20}")
        for name in menu:
            cells = []
            for kind in (5, "mix", 3):
                x = got[name, kind, size]
                cells.append(f"{x['mean']:.0f} / {x['p90']:.0f} ({at_pace(x['mean'], outside, PACE / ours):.0f})")
            print(f"{name:<16}" + "".join(f"{c:>20}" for c in cells))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
