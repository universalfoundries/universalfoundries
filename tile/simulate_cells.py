#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Simulate the array's inverter and flip-flop with GF180MCU's public transistor models.

Needs ngspice, and the public repositories listed in tile/README.md. The flip-flop is the published
circuit with every transistor changed to the array's one size. Wiring is not included.
"""

from __future__ import annotations

import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from array_sizes import GATE, WN, WP

LIB = "gf180mcu_fd_sc_mcu7t5v0"
CORNERS = {"typical": (25, 3.3), "ss": (125, 3.0), "ff": (-40, 3.6)}
STAGES = 11
WANT = (0, 1, 1, 0, 1, 0)  # the output at each reading, if data moves only on rising clock edges


def cell(root: Path, name: str, array: bool) -> str:
    text = (root / f"sc7/cells/{name.rsplit('_', 1)[0]}/{LIB}__{name}.cdl").read_text()
    out = []
    for line in text.splitlines():
        w = line.split()
        if line.startswith(".SUBCKT"):
            out.append(".subckt cut " + " ".join(w[2:]))
        elif line.startswith("M"):
            k = "p" if "pfet" in line else "n"
            size = f"{k}mos_3p3 w={WP if k == 'p' else WN}u l={GATE}u" if array else f"{k}mos_6p0 {w[6]} {w[7]}"
            out.append(f"X{w[0]} {' '.join(w[1:5])} {size}")
    return "\n".join([*out, ".ends", ""])


def run(root: Path, corner: str, body: str) -> dict[str, float]:
    temp, volts = CORNERS[corner]
    models = root / "pr/models/ngspice"
    deck = f"* {corner}\n.include {models}/design.ngspice\n.lib {models}/sm141064.ngspice {corner}\n.temp {temp}\nVd vdd 0 {volts}\n{body}.end\n"
    with tempfile.TemporaryDirectory() as d:
        path = Path(d) / "deck.sp"
        path.write_text(deck)
        log = subprocess.run(["ngspice", "-b", str(path)], capture_output=True, text=True, timeout=90).stdout
    return {k: float(v) for k, v in re.findall(r"^(\w+)\s+=\s+([-+.\de]+)", log, flags=re.M)}


def inverter_delay_ps(root: Path, corner: str, array: bool) -> float:
    """Delay of an inverter driving four like itself, from a ring of them."""
    v = CORNERS[corner][1]
    ring = "".join(f"Xa{i} n{i} n{(i + 1) % STAGES} vdd vdd 0 0 cut\n" + "".join(f"Xl{i}_{j} n{i} d{i}_{j} vdd vdd 0 0 cut\n" for j in range(3)) for i in range(STAGES))
    got = run(root, corner, cell(root, "inv_1", array) + ring + f".ic v(n0)=0\n.tran 10p 40n uic\n.measure tran per trig v(n0) val={v / 2} rise=3 targ v(n0) val={v / 2} rise=4\n")
    return got["per"] / (2 * STAGES) * 1e12


def flip_flop(root: Path, corner: str) -> tuple[bool, float]:
    v = CORNERS[corner][1]
    times = (14, 24, 33, 39, 49, 59)
    body = cell(root, "dffq_1", True) + f"""Vc clk 0 pulse(0 {v} 5n 0.1n 0.1n 4.9n 10n)
Vx d 0 pwl(0 0 12n 0 12.1n {v} 32n {v} 32.1n 0 42n 0 42.1n {v} 47n {v} 47.1n 0)
Xf d clk q vdd vdd 0 0 cut
Cl q 0 20f
.tran 10p 70n
""" + "".join(f".measure tran q{i} find v(q) at={t}n\n" for i, t in enumerate(times)) + f".measure tran tcq trig v(clk) val={v / 2} rise=2 targ v(q) val={v / 2} rise=1\n"
    got = run(root, corner, body)
    return all(abs(got[f"q{i}"] - w * v) < 0.05 * v for i, w in enumerate(WANT)), got["tcq"] * 1e12


def main() -> int:
    root = Path(sys.argv[1]).resolve()
    with ThreadPoolExecutor(6) as pool:
        jobs = {c: (pool.submit(inverter_delay_ps, root, c, True), pool.submit(inverter_delay_ps, root, c, False), pool.submit(flip_flop, root, c)) for c in CORNERS}
    good = True
    for c, (array, published, flop) in jobs.items():
        works, delay = flop.result()
        good &= works
        print(f"{c:<8} inverter {array.result():.0f} ps, published cell {published.result():.0f} ps; flip-flop {'works' if works else 'FAILS'}, clock to output {delay:.0f} ps")
    return int(not good)


if __name__ == "__main__":
    sys.exit(main())
