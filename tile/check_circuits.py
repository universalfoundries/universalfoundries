#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Read the transistors back out of the drawn array and check what each wired gate computes."""

from __future__ import annotations

import collections
import sys

import klayout.db as kdb

from draw_array import GATE, LAYERS, WN, WP, draw

EXPECTED = {(2, "1100"): "inverter", (4, "1110"): "NAND2", (4, "1000"): "NOR2"}  # output for inputs 00, 01, 10, 11


def extract(layout: kdb.Layout, top: kdb.Cell) -> list[tuple[str, str, str, str, float, float]]:
    """Type, source, gate, drain, width and length of every transistor."""
    n = kdb.LayoutToNetlist(kdb.RecursiveShapeIterator(layout, top, []))
    comp, well, poly, pplus, nplus, contact, m1, via1, m2 = (
        n.make_layer(layout.layer(*LAYERS[k]), k) for k in ("comp", "nwell", "poly", "pplus", "nplus", "contact", "m1", "via1", "m2"))
    label = n.make_text_layer(layout.layer(*LAYERS["label"]), "label")
    active = {"P": comp & well & pplus, "N": (comp - well) & nplus}
    ties = {"n": comp & well & nplus, "p": (comp - well) & pplus}
    ends = {}
    for kind, area in active.items():
        gate = area & poly
        ends[kind] = area - gate
        n.register(gate, f"gate_{kind}")
        n.register(ends[kind], f"ends_{kind}")
        n.extract_devices(kdb.DeviceExtractorMOS3Transistor(kind), {"SD": ends[kind], "G": gate, "P": poly, "tS": ends[kind], "tD": ends[kind], "tG": poly})
    for name, area in ties.items():
        n.register(area, f"tie_{name}")
    for layer in (*ends.values(), *ties.values(), poly, contact, m1, via1, m2):
        n.connect(layer)
    for layer in (*ends.values(), *ties.values(), poly):
        n.connect(layer, contact)
    for a, b in ((contact, m1), (m1, via1), (via1, m2), (m1, label)):
        n.connect(a, b)
    n.extract_netlist()

    def net(d: kdb.Device, terminal: str) -> str:
        found = d.net_for_terminal(terminal)
        return found.expanded_name() if found else ""

    return [(d.device_class().name, net(d, "S"), net(d, "G"), net(d, "D"), round(d.parameter("W"), 3), round(d.parameter("L"), 3))
            for d in n.netlist().circuit_by_name(top.name).each_device()]


def reach(start: str, devices: list, kind: str, on: set[str]) -> set[str]:
    """Nets joined to start through switched-on transistors of one type."""
    seen = {start}
    for _ in devices:
        for k, s, g, d, *_ in devices:
            if k == kind and g in on and (s in seen) != (d in seen):
                seen |= {s, d}
    return seen


def main() -> int:
    devices = extract(*draw())
    assert {(k, w, x) for k, _, _, _, w, x in devices} == {("N", WN, GATE), ("P", WP, GATE)}, "wrong transistor sizes"
    found: collections.Counter[str] = collections.Counter()
    for y in sorted({v for d in devices for v in (d[1], d[3]) if v.startswith("Y")}):
        a, b = "A" + y[1:], "B" + y[1:]
        mine = [d for d in devices if d[2] in (a, b)]
        table = ""
        for bits in ((0, 0), (0, 1), (1, 0), (1, 1)):
            high = {n for n, v in zip((a, b), bits) if v}
            low = "VSS" in reach(y, mine, "N", high)
            up = "VDD" in reach(y, mine, "P", {a, b} - high)
            table += "?" if low == up else str(int(up))
        found[EXPECTED.get((len(mine), table), f"WRONG {len(mine)} {table}")] += 1
    off = sum(d[2] == {"N": "VSS", "P": "VDD"}[d[0]] for d in devices)
    print(f"{len(devices)} transistors, {found.total()} gates: {dict(found)}; {off} spacers switched off")
    return int(any(k.startswith("WRONG") for k in found) or off != 2 * found.total())


if __name__ == "__main__":
    sys.exit(main())
