#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""What fits on the wiring-only tile, and what a wiring-only run costs.

Transistor columns per design were measured by tile/measure_density.py.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

from chip_offers import DEFAULT_PATH as OFFER_PATH
from chip_offers import full, quarter
from fab_optimizer import runs_a_year, without_low_voltage
from fab_optimizer import load as load_fab
from process_flow import load as load_flow
from process_flow import FIRST_PATH, plates

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tile"))
from array_sizes import COLUMN, ROW  # noqa: E402

MEASURED_PATH = ROOT / "tile" / "density_measured.json"
FIRST_WIRING_STEP = "CESL"
FILL = 0.45  # share of columns a design can use. GF180MCU's quoted 42,000 gates per mm2 is 46% of a solid block of its NAND2s
SRAM_BLOCK_MM2 = 0.43186 * 0.48488  # GF180MCU's published 512-byte block
NAND2_COLUMNS = 3
TILES = {  # usable core in mm2 from docs/die-size-trade-study.md and docs/fab-walkthrough.md, then our split
    "Full tile": {"core": 8.53, "logic": 5.0, "sram_blocks": 8, "analog": 0.9},
    "Quarter tile": {"core": 1.30, "logic": 0.8, "sram_blocks": 1, "analog": 0.15},
}


def usable_columns(logic_mm2: float) -> float:
    return logic_mm2 * 1e6 / (COLUMN * ROW) * FILL


def wiring_offer(o: dict[str, Any], new_plates: int) -> dict[str, Any]:
    each = o["mask_usd_per_run"] / o["new_plates_per_run"]
    return {**o, "new_plates_per_run": new_plates, "mask_usd_per_run": each * new_plates}


def split(flow: dict[str, Any]) -> tuple[list, list]:
    steps = flow["steps"]
    k = [s["id"] for s in steps].index(FIRST_WIRING_STEP)
    return steps[:k], steps[k:]


def main() -> int:
    measured = json.loads(MEASURED_PATH.read_text(encoding="utf-8"))
    published = measured["_meta"]["finger_um"] * measured["_meta"]["row_um"]
    print(f"One column: {COLUMN} x {ROW} um, {COLUMN * ROW / published:.2f} of the published cells' column")
    print("=== What Fits ===")
    for name, t in TILES.items():
        cols = usable_columns(t["logic"])
        rest = t["core"] - t["logic"] - t["analog"] - t["sram_blocks"] * SRAM_BLOCK_MM2
        print(f"\n{name}: {cols / NAND2_COLUMNS:,.0f} NAND2 gates, {t['sram_blocks'] * 512:,} bytes of memory, {t['analog']} mm2 analog, {rest:.2f} mm2 power and spare")
        for d, x in measured["designs"].items():
            print(f"  {d:<38}{x['array_columns']:>9,} columns{x['array_columns'] / cols:>8.0%}")
    flow = load_flow(FIRST_PATH)
    before, after = split(flow)
    kept = load_fab()[0]["goal"]["plates_kept_between_runs"]
    new = plates(after) - kept
    base, _ = split(without_low_voltage(flow))
    print(f"\n=== The Run ===\nMade in advance: {len(base)} steps and {plates(base)} plates used again and again ({len(before)} and {plates(before)} with 1.8 V)")
    print(f"After the run closes: {len(after)} steps and {new} new plates")
    print(f"One mask writer: {runs_a_year(load_fab()[0], new):.0f} runs a year")
    o = json.loads(OFFER_PATH.read_text(encoding="utf-8"))["offers"]
    w = wiring_offer(o, new)
    print(f"\n{'Direct cost':<34}{'Full tile':>11}{'Quarter tile':>14}")
    for label, x in (("Full process, 50 wafers", o), ("Wiring only, 50 wafers", w), ("Wiring only, 25 wafers", {**w, "wafers_per_run": 25})):
        print(f"{label:<34}{f'${full(x).direct_cost_usd:,.0f}':>11}{f'${quarter(x).direct_cost_usd:,.0f}':>14}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
