#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Our draft 180 nm process flow, compared step by step with the public SKY130 reference.

Counts masks and visits to each tool group. used_tool_fab_assumptions.json must use the same visit
counts (test_process_flow.py checks). --write refreshes the tables in docs/process-flow.md.
"""

from __future__ import annotations

import json
import sys
from collections import Counter
from pathlib import Path
from typing import Any

DEFAULT_PATH = Path(__file__).with_name("process_flow.json")
DOC_PATH = Path(__file__).resolve().parent.parent / "docs" / "process-flow.md"
BEGIN, END = "<!-- BEGIN GENERATED FLOW -->", "<!-- END GENERATED FLOW -->"
STATUSES = ("kept", "changed", "new")


def load() -> dict[str, Any]:
    return json.loads(DEFAULT_PATH.read_text(encoding="utf-8"))


def tool_visits(flow: dict[str, Any]) -> Counter[str]:
    return Counter(t for s in flow["steps"] for t in s["tools"])


def mask_count(flow: dict[str, Any]) -> int:
    return sum(s.get("mask", False) for s in flow["steps"])


def modules(flow: dict[str, Any]) -> list[str]:
    return list(dict.fromkeys(s["module"] for s in flow["steps"]))


def links(flow: dict[str, Any], numbers: list[int]) -> str:
    base = flow["_meta"]["reference"]["pages"]
    ref = flow["sky130_steps"]
    return ", ".join(f"[{n} {ref[str(n)]['code']}]({base}{ref[str(n)]['page']}.html)" for n in numbers) or "–"


def markdown(flow: dict[str, Any]) -> str:
    lines = []
    for module in modules(flow):
        lines += [f"### {module}", "", "| Step | What it does | Status | SKY130 step | Tools | Note |", "|---|---|---|---|---|---|"]
        for s in (s for s in flow["steps"] if s["module"] == module):
            name = f"**{s['name']}**" if s.get("mask") else s["name"]
            tools = ", ".join(s["tools"]) or "Electrical test"
            lines.append(f"| `{s['id']}` | {name} | {s['status']} | {links(flow, s['sky130'])} | {tools} | {s.get('note', '')} |")
        lines.append("")
    lines += ["### SKY130 steps we leave out", "", "| What | Steps | Why |", "|---|---|---|"]
    lines += [f"| {x['what']} | {links(flow, x['sky130'])} | {x['why']} |" for x in flow["left_out"]]
    return "\n".join(lines)


def with_tables(doc: str, flow: dict[str, Any]) -> str:
    head, rest = doc.split(BEGIN)
    return f"{head}{BEGIN}\n\n{markdown(flow)}\n\n{END}{rest.split(END)[1]}"


def main() -> int:
    flow = load()
    if "--write" in sys.argv[1:]:
        DOC_PATH.write_text(with_tables(DOC_PATH.read_text(encoding="utf-8"), flow), encoding="utf-8")
        print(f"Updated {DOC_PATH.name}")
        return 0
    steps = flow["steps"]
    left_out = sum(len(x["sky130"]) for x in flow["left_out"])
    status = Counter(s["status"] for s in steps)
    print("=== Draft 180 nm Process Flow, Compared with SKY130 ===")
    print(f"{len(steps)} steps, {mask_count(flow)} masks: " + ", ".join(f"{status[s]} {s}" for s in STATUSES))
    print(f"SKY130 has {len(flow['sky130_steps'])} steps; we leave out {left_out}\n")
    print(f"{'Module':<24}{'Steps':>6}{'Masks':>7}{'Kept':>6}{'Changed':>9}{'New':>5}")
    for module in modules(flow):
        mine = [s for s in steps if s["module"] == module]
        st = Counter(s["status"] for s in mine)
        print(f"{module:<24}{len(mine):>6}{sum(s.get('mask', False) for s in mine):>7}{st['kept']:>6}{st['changed']:>9}{st['new']:>5}")
    print("\nVisits to each tool group, per wafer")
    for tool, visits in tool_visits(flow).most_common():
        print(f"{tool:<34}{visits:>4}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
