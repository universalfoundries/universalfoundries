#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Draw the ready-made transistor array in GF180MCU layers, with a few logic gates wired on top.

Everything up to the gates is the same for every design. Contacts and metals are the designer's.
Needs the klayout Python module. check_circuits.py and check_rules.sh test the result.
"""

from __future__ import annotations

import sys
from pathlib import Path

import klayout.db as kdb

from array_sizes import COLUMN, GATE, ROW, WN, WP

TAP = 0.18  # half the strip that ties the silicon to power or ground, shared with the next row
N0 = TAP + 0.32  # bottom of the N transistors
N1 = N0 + WN
P0 = N1 + 1.16  # bottom of the P transistors
P1 = P0 + WP
CUT = 0.22
NG = N1 + 0.17 + CUT / 2  # height of the N gate contacts
PG = P0 - 0.17 - CUT / 2
WELL = (N1 + P0) / 2
LANDING = 0.48  # poly pad under a gate contact, wide enough to shift the contact sideways
SHIFT = 0.06
LAYERS = {"comp": (22, 0), "nwell": (21, 0), "poly": (30, 0), "pplus": (31, 0), "nplus": (32, 0),
          "contact": (33, 0), "m1": (34, 0), "via1": (35, 0), "m2": (36, 0), "label": (34, 10)}


class Row:
    """One row of transistors. Odd rows are drawn upside down so neighbors share power strips."""

    def __init__(self, cell: kdb.Cell, layers: dict[str, int], index: int, columns: int) -> None:
        self.cell, self.layers, self.index, self.columns = cell, layers, index, columns

    def y(self, v: float) -> float:
        return self.index * ROW + (ROW - v if self.index % 2 else v)

    def box(self, layer: str, x0: float, y0: float, x1: float, y1: float) -> None:
        self.cell.shapes(self.layers[layer]).insert(kdb.DBox(x0, self.y(y0), x1, self.y(y1)))

    def base(self) -> None:
        """The part made in advance."""
        end = self.columns * COLUMN
        for lo, hi in ((-TAP, TAP), (N0, N1), (P0, P1), (ROW - TAP, ROW + TAP)):
            self.box("comp", -0.22, lo, end + 0.22, hi)
        self.box("nwell", -0.7, WELL, end + 0.7, ROW + 0.35)
        n_edge, p_edge = N0 - 0.23, P1 + 0.23  # implants must reach 0.23 past each gate (NP.5a, PP.5a)
        for layer, lo, hi in (("pplus", -n_edge, n_edge), ("nplus", n_edge, WELL), ("pplus", WELL, p_edge), ("nplus", p_edge, 2 * ROW - p_edge)):
            self.box(layer, -0.5, lo, end + 0.5, hi)
        for i in range(self.columns):
            x = self.gate_x(i)
            for lo, hi, contact in ((N0 - 0.22, NG, NG), (PG, P1 + 0.22, PG)):
                self.box("poly", x - GATE / 2, lo, x + GATE / 2, hi)
                self.box("poly", x - LANDING / 2, contact - 0.18, x + LANDING / 2, contact + 0.18)

    def gate_x(self, i: int) -> float:
        return (i + 0.5) * COLUMN

    def cut(self, x: float, y: float) -> None:
        self.box("contact", x - CUT / 2, y - CUT / 2, x + CUT / 2, y + CUT / 2)

    def wire(self, x0: float, y0: float, x1: float, y1: float, layer: str = "m1") -> None:
        """A straight wire of the smallest useful width between two points."""
        w = 0.115 if layer == "m1" else 0.14
        self.box(layer, min(x0, x1) - w, min(y0, y1) - w, max(x0, x1) + w, max(y0, y1) + w)

    def rails(self) -> None:
        for y in (0, ROW):
            self.box("m1", -0.22, y - 0.23, self.columns * COLUMN + 0.22, y + 0.23)
            if self.index == 0 or y != (ROW if self.index % 2 else 0):
                for i in range(self.columns + 1):
                    self.cut(i * COLUMN, y)

    def side(self, i: int, kind: str, to_rail: bool = False) -> None:
        """Contact the source or drain at column edge i."""
        x, lo, n = i * COLUMN, (N0 if kind == "n" else P0), (2 if kind == "n" else 3)
        first = lo + (0.07 if kind == "n" else 0.17) + CUT / 2  # keeps the metal clear of the gate contacts
        ys = [first + k * (CUT + 0.25) for k in range(n)]
        for y in ys:
            self.cut(x, y)
        ends = [ys[0] - 0.055, ys[-1] + 0.055]
        if to_rail:
            ends.append(0.0 + 0.115 if kind == "n" else ROW - 0.115)
        self.wire(x, min(ends), x, max(ends))

    def gate(self, i: int, kind: str, shift: float = 0) -> tuple[float, float]:
        x, y = self.gate_x(i) + shift, (NG if kind == "n" else PG)
        self.cut(x, y)
        self.wire(x, y - 0.055, x, y + 0.055)
        return x, y

    def both_gates(self, i: int, shift: float = 0) -> None:
        x = self.gate_x(i) + shift
        self.gate(i, "n", shift)
        self.gate(i, "p", shift)
        self.wire(x, NG, x, PG)

    def off(self, i: int) -> None:
        """Switch off column i for good, so the cells on either side are separate."""
        for kind, inside in (("n", N1 - 0.35), ("p", P0 + 0.35)):
            x, y = self.gate(i, kind, SHIFT)
            far = y + 0.17 if kind == "n" else y - 0.17
            self.box("m1", x - 0.115, min(inside, far), (i + 1) * COLUMN - 0.01, max(inside, far))
            self.side(i + 1, kind, to_rail=True)

    def via(self, x: float, y: float) -> None:
        self.box("via1", x - 0.13, y - 0.13, x + 0.13, y + 0.13)
        self.box("m1", x - 0.14, y - 0.19, x + 0.14, y + 0.19)
        self.box("m2", x - 0.14, y - 0.19, x + 0.14, y + 0.19)

    def label(self, name: str, x: float, y: float) -> None:
        self.cell.shapes(self.layers["label"]).insert(kdb.DText(name, x, self.y(y)))


def inverter(row: Row, at: int, a: str, y: str) -> int:
    row.side(at, "n", True)
    row.side(at, "p", True)
    row.both_gates(at, -SHIFT)
    row.side(at + 1, "n")
    row.side(at + 1, "p")
    row.wire((at + 1) * COLUMN, N0 + 0.3, (at + 1) * COLUMN, P1 - 0.3)
    row.off(at + 1)
    row.label(a, row.gate_x(at) - SHIFT, WELL)
    row.label(y, (at + 1) * COLUMN, N0 + 0.4)
    return at + 2


def two_input(row: Row, at: int, a: str, b: str, y: str, nand: bool) -> int:
    """NAND2, or NOR2 with the N and P sides swapped."""
    chain, pair = ("n", "p") if nand else ("p", "n")
    row.side(at, chain, True)
    row.side(at, pair, True)
    row.both_gates(at)
    row.both_gates(at + 1)
    row.side(at + 1, pair)  # output of the two side-by-side transistors
    row.side(at + 2, chain)  # end of the chain
    row.side(at + 2, pair, True)
    mid = {"n": N0 + 0.22, "p": P0 + 0.75}
    x1, x2 = (at + 1) * COLUMN, (at + 2) * COLUMN
    row.via(x1, mid[pair])
    row.via(x2, mid[chain])
    row.wire(x1, mid[pair], x2, mid[pair], "m2")
    row.wire(x2, mid[pair], x2, mid[chain], "m2")
    row.off(at + 2)
    row.label(a, row.gate_x(at), WELL)
    row.label(b, row.gate_x(at + 1), WELL)
    row.label(y, x1, mid[pair])
    return at + 3


def draw(columns: int = 48, rows: int = 8) -> tuple[kdb.Layout, kdb.Cell]:
    layout = kdb.Layout()
    layout.dbu = 0.005
    top = layout.create_cell("wiring_only_array")
    layers = {k: layout.layer(*v) for k, v in LAYERS.items()}
    for r in range(rows):
        row = Row(top, layers, r, columns)
        row.base()
        row.rails()
        row.label("VDD" if r % 2 else "VSS", 0, 0 if not r % 2 else ROW)
        row.label("VSS" if r % 2 else "VDD", 0, ROW if not r % 2 else 0)
        at, k = 1, 0
        while at + 3 < columns:
            tag = f"{r}_{k}"
            if k % 3 == 0:
                at = inverter(row, at, f"A{tag}", f"Y{tag}")
            else:
                at = two_input(row, at, f"A{tag}", f"B{tag}", f"Y{tag}", nand=k % 3 == 1)
            k += 1
    return layout, top


def main() -> int:
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("array.gds")
    layout, top = draw()
    layout.write(str(out))
    print(f"Wrote {out}: {COLUMN} x {ROW} um a column")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
