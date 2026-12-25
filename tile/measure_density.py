#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Measure how much area a fixed transistor array needs against GF180MCU standard cells.

Needs yosys, and copies of these public repositories side by side in one folder (see tile/README.md):
the GF180MCU 7-track cells, picorv32, serv, secworks aes and secworks sha256.

Each cell's transistors come from its published netlist. In the array every gate finger takes one
column. A column is also spent, with its gate tied off, wherever a chain of transistors has to break,
and once per cell to separate it from its neighbor.
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

LIB = "gf180mcu_fd_sc_mcu7t5v0"
CORNER = "tt_025C_3v30"
ROW_UM = 3.92  # height of the published cells
FINGER_UM = 1.12  # column pitch of the published cells: (inv_4 width - inv_1 width) / 3
SKIP = re.compile(r"^(antenna|bufz|dly|endcap|fill|hold|icgt|invz|lat|tie|sdff)")
OUT = Path(__file__).with_name("density_measured.json")

DESIGNS = {
    "SERV, a tiny RISC-V processor": (["serv/rtl/serv_*.v"], "serv_top"),
    "PicoRV32, a small RISC-V processor": (["picorv32/picorv32.v"], "picorv32"),
    "PicoRV32 without its registers": (["picorv32/picorv32.v"], "picorv32"),
    "SHA-256 hashing": (["sha256/src/rtl/*.v"], "sha256"),
    "AES encryption": (["aes/src/rtl/*.v"], "aes"),
}


def transistors(cdl: str) -> tuple[list[tuple[str, str]], list[tuple[str, str]]]:
    """Source and drain nets of each N and P transistor."""
    n, p = [], []
    for line in cdl.splitlines():
        w = line.split()
        if w and w[0].startswith("M"):
            (p if "pfet" in line else n).append((w[1], w[3]))
    return n, p


def chains(edges: list[tuple[str, str]]) -> int:
    """Fewest unbroken runs of transistors that share their sources and drains."""
    parent: dict[str, str] = {}

    def root(x: str) -> str:
        parent.setdefault(x, x)
        while parent[x] != x:
            x = parent[x]
        return x

    degree: Counter[str] = Counter()
    for a, b in edges:
        parent[root(a)] = root(b)
        degree[a] += 1
        degree[b] += 1
    odd: dict[str, int] = defaultdict(int)
    for x, d in degree.items():
        odd[root(x)] += d % 2
    return sum(max(1, k // 2) for k in odd.values())


def columns(cdl: str) -> int:
    n, p = transistors(cdl)
    return max(len(side) + chains(side) for side in (n, p))


def library(root: Path) -> tuple[str, dict[str, tuple[float, int]]]:
    """One liberty file from the per-cell files, and each cell's width and array columns."""
    head = (root / f"sc7/liberty/{LIB}__{CORNER}.lib").read_text().rstrip()
    body, cells = [head[: head.rindex("}")]], {}
    for f in sorted((root / "sc7/cells").glob(f"*/{LIB}__*__{CORNER}.lib")):
        name = f.name.split("__")[1]
        if SKIP.match(name):
            continue
        body.append(f.read_text())
        base = f.with_name(f"{LIB}__{name}")
        width = float(re.search(r"SIZE ([\d.]+) BY", base.with_suffix(".lef").read_text())[1])
        cells[name] = (width, columns(base.with_suffix(".cdl").read_text()))
    return "\n".join(body) + "\n}\n", cells


def array_library(lib: str, cells: dict[str, tuple[float, int]]) -> str:
    """The same cells, with the area each would take in the array, so synthesis chooses for the array."""
    parts = re.split(rf"(cell\({LIB}__\w+\) \{{)", lib)
    for i in range(1, len(parts), 2):
        name = re.search(r"__(\w+)\)", parts[i])[1]
        parts[i + 1] = re.sub(r"area : [\d.]+", f"area : {cells[name][1] * FINGER_UM * ROW_UM:.4f}", parts[i + 1], count=1)
    return "".join(parts)


def synthesize(root: Path, name: str, lib: Path) -> Counter[str]:
    files, top = DESIGNS[name]
    paths = " ".join(str(p) for f in files for p in sorted(root.glob(f)) if "wrapper" not in p.name)
    define, outside = "", ""
    if "without" in name:  # its registers would sit in a memory block
        define, outside = "-DPICORV32_REGS=picorv32_regs ", "; blackbox picorv32_regs"
    script = (f"read_verilog -sv {define}{paths}{outside}; synth -nofsm -flatten -top {top}; dfflibmap -liberty {lib}; "
              f"abc -liberty {lib}; opt_clean; tee -q -o {lib}.{abs(hash(name))}.json stat -json")
    # -nofsm: this version of yosys crashes extracting state machines from PicoRV32.
    subprocess.run(["yosys", "-q", "-p", script], check=True, capture_output=True)
    out = Path(f"{lib}.{abs(hash(name))}.json")
    stats = json.loads(out.read_text())["design"]["num_cells_by_type"]
    out.unlink()
    return Counter({k.split("__")[1]: v for k, v in stats.items() if k.startswith(LIB)})


def main() -> int:
    root = Path(sys.argv[1]).resolve()
    lib, cells = library(root)
    libs = {"cells": root / "cells.lib", "array": root / "array.lib"}
    libs["cells"].write_text(lib)
    libs["array"].write_text(array_library(lib, cells))
    with ThreadPoolExecutor(6) as pool:
        jobs = {(n, k): pool.submit(synthesize, root, n, f) for n in DESIGNS for k, f in libs.items()}
    got: dict[str, dict] = {}
    nand2 = cells["nand2_1"][0] * ROW_UM
    print(f"{'':<38}{'Cells':>8}{'NAND2s':>9}{'Flip-flops':>12}{'Columns':>9}{'Area against cells':>20}")
    for n in DESIGNS:
        a, b = jobs[n, "cells"].result(), jobs[n, "array"].result()
        normal = sum(cells[c][0] * ROW_UM * k for c, k in a.items())
        cols = sum(cells[c][1] * k for c, k in b.items())
        got[n] = {"cell_area_um2": round(normal), "nand2_equivalents": round(normal / nand2), "cells": b.total(),
                  "flip_flops": sum(k for c, k in b.items() if c.startswith("dff")), "array_columns": cols,
                  "area_ratio_same_row": round(cols * FINGER_UM * ROW_UM / normal, 3),
                  "used": dict(b.most_common())}
        x = got[n]
        print(f"{n:<38}{x['cells']:>8,}{x['nand2_equivalents']:>9,}{x['flip_flops']:>12,}{cols:>9,}{x['area_ratio_same_row']:>19.2f}x")
    OUT.write_text(json.dumps({"_meta": {"made_by": "tile/measure_density.py", "library": LIB, "corner": CORNER, "row_um": ROW_UM, "finger_um": FINGER_UM},
                               "columns_per_cell": {c: cells[c][1] for c in ("inv_1", "nand2_1", "nor2_1", "aoi21_1", "mux2_1", "xor2_1", "dffq_1", "dffrnq_1")},
                               "designs": got}, indent=2) + "\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
