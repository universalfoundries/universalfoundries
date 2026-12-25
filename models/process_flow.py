#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Our draft 180 nm-class process flow, compared with SKY130, GF180MCU and Berkeley's 0.35 um baseline.

Counts exposures, mask plates and visits to each tool group, for the main flow and for optional modules.
The tool plans and budgets still use process_flow_first_draft.json, which has more steps, until the sharing in
the new draft is proven. used_tool_fab_assumptions.json must match its visit counts (test_process_flow.py checks).
--write refreshes the tables in docs/process-flow.md.
"""

from __future__ import annotations

import json
import sys
from collections import Counter
from pathlib import Path
from typing import Any

DEFAULT_PATH = Path(__file__).with_name("process_flow.json")
FIRST_PATH = Path(__file__).with_name("process_flow_first_draft.json")
DOC_PATH = Path(__file__).resolve().parent.parent / "docs" / "process-flow.md"
BEGIN, END = "<!-- BEGIN GENERATED FLOW -->", "<!-- END GENERATED FLOW -->"
STATUSES = ("kept", "changed", "new")


def load(path: Path = DEFAULT_PATH) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def tool_visits(flow: dict[str, Any], with_options: bool = False) -> Counter[str]:
    steps = flow["steps"] + [s for o in flow["optional"] if with_options for s in o["steps"]]
    return Counter(t for s in steps for t in s["tools"])


def exposures(steps: list[dict[str, Any]]) -> int:
    return sum(s.get("mask", False) for s in steps)


def plates(steps: list[dict[str, Any]]) -> int:
    """Mask plates to make. A plate used for two exposures counts once."""
    return len({s.get("plate", s["id"]) for s in steps if s.get("mask")})


def modules(flow: dict[str, Any]) -> list[str]:
    return list(dict.fromkeys(s["module"] for s in flow["steps"]))


def links(flow: dict[str, Any], numbers: list[int]) -> str:
    base = flow["_meta"]["sources"]["sky130"]["pages"]
    ref = flow["sky130_steps"]
    return ", ".join(f"[{n} {ref[str(n)]['code']}]({base}{ref[str(n)]['page']}.html)" for n in numbers) or "–"


def title(module: dict[str, Any]) -> str:
    return module["name"] if module.get("fallback") else "Optional: " + module["name"]


def with_fallbacks(flow: dict[str, Any]) -> dict[str, Any]:
    """The flow with every fallback module put back, in case sharing masks does not work for 5 to 10 V."""
    steps = [dict(s) for s in flow["steps"]]
    for o in flow["optional"]:
        if o.get("fallback"):
            at = next(i for i, s in enumerate(steps) if s["id"] == o["before"])
            steps[at:at] = o["steps"]
            for s in steps:
                if s["id"] in o.get("own_plates", ()):
                    s.pop("plate", None)
    return {**flow, "steps": steps}


def step_table(flow: dict[str, Any], steps: list[dict[str, Any]]) -> list[str]:
    lines = ["| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |", "|---|---|---|---|---|---|---|"]
    for s in steps:
        name = f"**{s['name']}**" if s.get("mask") else s["name"]
        berkeley = ", ".join(map(str, s.get("berkeley", []))) or "–"
        lines.append(f"| `{s['id']}` | {name} | {s['status']} | {links(flow, s['sky130'])} | {s.get('gf180', '–')} | {berkeley} | {s.get('note', '')} |")
    return [*lines, ""]


def markdown(flow: dict[str, Any]) -> str:
    lines = []
    for module in modules(flow):
        lines += [f"### {module}", "", *step_table(flow, [s for s in flow["steps"] if s["module"] == module])]
    for o in flow["optional"]:
        lines += [f"### {title(o)}", "", f"{o['why']}.", "", *step_table(flow, o["steps"])]
    lines += ["### SKY130 steps we leave out", "", "| What | Steps | Why |", "|---|---|---|"]
    lines += [f"| {x['what']} | {links(flow, x['sky130'])} | {x['why']} |" for x in flow["left_out"]]
    lines += ["", "### GF180MCU masks we leave out", "", "| Mask | Purpose | Why |", "|---|---|---|"]
    lines += [f"| {k} | {flow['gf180_masks'][k]} | {why} |" for k, why in flow["gf180_not_used"].items()]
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
    volts = ", ".join(f"{v:g}" for v in flow["assumptions"]["volts"])
    print(f"=== Draft 180 nm-Class Process Flow: {volts} V Transistors ===")
    print(f"{len(steps)} steps, {exposures(steps)} exposures, {plates(steps)} mask plates")
    safe = with_fallbacks(flow)["steps"]
    print(f"With every fallback mask: {len(safe)} steps, {exposures(safe)} exposures, {plates(safe)} mask plates")
    old = load(FIRST_PATH)["steps"]
    print(f"First draft, still used for tools and budgets: {len(old)} steps, {exposures(old)} exposures, {plates(old)} mask plates")
    print("Against SKY130: " + ", ".join(f"{status[s]} {s}" for s in STATUSES) + f"; {left_out} of its {len(flow['sky130_steps'])} steps left out\n")
    print(f"{'Module':<46}{'Steps':>6}{'Exposures':>11}{'Tool visits':>13}")
    groups = [(m, [s for s in steps if s["module"] == m]) for m in modules(flow)]
    groups += [(title(o), o["steps"]) for o in flow["optional"]]
    for name, mine in groups:
        print(f"{name:<46}{len(mine):>6}{exposures(mine):>11}{sum(len(s['tools']) for s in mine):>13}")
    base, full = tool_visits(flow), tool_visits(flow, with_options=True)
    print(f"\n{'Visits to each tool, per wafer':<34}{'Main':>6}{'All options':>13}")
    for tool, visits in base.most_common():
        print(f"{tool:<34}{visits:>6}{full[tool]:>13}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
