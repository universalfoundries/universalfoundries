#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Write the plan that the 3D fab tour draws.

To redraw the tour for a new plan, change PLAN below (or the models it calls) and run this with --write.
It updates site/js/fab-plan.js, every <span data-plan="..."> in site/fab-tour.html, and the tables in
docs/fab-walkthrough.md. The tour then sizes its own rooms and building from the tool counts
(site/js/fab-layout.js), so no positions need editing. Without --write it only checks that all three are current.
The words come from site/js/fab-tour-data.js, where {placeholders} stand for numbers from the plan.
"""

from __future__ import annotations

import hashlib
import json
import math
import re
import sys
from pathlib import Path
from typing import Any

from fab_line_sim import results, route
from fab_optimizer import by_tool, load, runs_a_year, with_tools
from fab_staffing import load_staffing
from fast_fab import OUTSIDE, QUICK, SPARE, change, cheapest, line_for, slot_cost, tools_in
from process_flow import exposures, plates
from process_flow import load as load_flow
from safer_fab import SPARES, money, safer
from used_tool_fab import fab_parts
from voltage_menu import kept, options

SITE = Path(__file__).resolve().parent.parent / "site"
PLAN_PATH, PAGE_PATH, DATA_PATH = SITE / "js" / "fab-plan.js", SITE / "fab-tour.html", SITE / "js" / "fab-tour-data.js"
DOC_PATH = SITE.parent / "docs" / "fab-walkthrough.md"
SIZES = json.loads((Path(__file__).resolve().parent / "tool_sizes.json").read_text(encoding="utf-8"))["tools"]
# "tools_for" is the run size that set the tool counts: express runs, back within 30 days for nine in ten
PLAN = {"wafers": 10, "express": 5, "tools_for": 5, "runs": 360, "voltages": QUICK, "extra_tools": ("Tungsten deposition", "Overlay metrology")}
SERVICES = ("Gas and chemical systems", "Cleanroom", "Water, power and waste treatment", "Building")
PHYSICAL = ("Used tools", "Refurbish", "Move and install", "First spare parts", *SERVICES, "Site, design and permits")
CASSETTE = 25  # wafer slots in one carrier
START = OUTSIDE["checks"] + OUTSIDE["first_plate"]  # days until wafers start
SHOTS = 26  # exposure fields on a 200 mm wafer, docs/cost-per-die.md
# The last step before each stop on the tour: wells, gate, transistors and contacts, then wiring
MILESTONES = {"wells": "GATE", "gate": "NLDD", "transistors": "M1DEP", "wiring": None}


def chosen() -> dict[str, int]:
    """The 85 tools in docs/small-fab-evidence.md, by group."""
    c = change(PLAN["tools_for"], PLAN["runs"], True, True)
    small = cheapest({"plan": (c, PLAN["voltages"])})["plan"][0]
    out = {**small, SPARE: small[SPARE] + 1}
    for pool in PLAN["extra_tools"]:
        out[pool] += 1
    return out


def side_of(pool: str, mine: list[int], first_metal: int) -> str:
    """Which wafers a tool may touch: clean before any metal, metal after it, or shared if it sees both."""
    if not mine:
        return "shared"
    if "before metal" in pool or max(mine) < first_metal:
        return "clean"
    return "metal" if "after metal" in pool or min(mine) >= first_metal else "shared"


def progress(steps: list[dict[str, Any]], pools: dict[str, int], case: dict[str, Any]) -> tuple[dict[str, float], dict[str, dict[str, Any]]]:
    """Days for a run, and the average day it reaches each milestone. Both come from the same simulated runs."""
    todo = {"all": (pools, case), **{k: (pools, {**case, "from_step": step}) for k, step in MILESTONES.items() if step}}
    got = results(todo, reps=16, years=1.5)
    total, was, out = got["all"]["mean"], 0, {}
    for name, before in MILESTONES.items():
        at = next((i for i, s in enumerate(steps) if s["id"] == before), len(steps))
        rest = got[name]["mean"] if before else sum(OUTSIDE.values())
        out[name] = {"day": round(START + total - rest), "from": was + 1, "exposures": exposures(steps[:at])}
        was = out[name]["exposures"]
    return got["all"], out


def build() -> dict[str, Any]:
    opt, cfg, _ = load()
    pools = chosen()
    flow = load_flow()
    skip = options(flow)[PLAN["voltages"]]
    steps = kept(flow, skip)
    c = {**safer(PLAN["runs"], pools, SPARES, size=PLAN["wafers"]), "redraft": True}
    days, stops = progress(steps, pools, {**c, "menu": [(1, tuple(skip))]})
    line = line_for({**change(PLAN["wafers"], PLAN["runs"], True, True), "redraft": True, "skip": set(skip)})
    visits = {p: 0 for p in pools}
    for pool, _, _ in route(line):
        visits[pool] += 1
    order = {s["id"]: i for i, s in enumerate(flow["steps"])}
    first_metal = next(i for i, s in enumerate(flow["steps"]) if "Metal deposition" in s["tools"])
    used: dict[str, list[int]] = {p: [] for p in pools}
    for pool, _, step in route(line_for({**change(PLAN["wafers"], PLAN["runs"], True, True), "redraft": True})):
        if step:
            used[pool].append(order[step])
    groups = []
    for t in cfg["tools"]:
        mine = [p for p in pools if line.tool_of[p] == t["tool"]]
        count = by_tool(line, pools)[t["tool"]]
        parts = [{"name": p.split(": ")[-1] if ": " in p else p.split(", ")[-1] if ", " in p else p, "count": pools[p],
                  "side": side_of(p, used[p], first_metal)} for p in mine]
        groups.append({"tool": t["tool"], "count": count, "visits": sum(visits[p] for p in mine),
                       "sampled": any(line.sampled[p] < 1 for p in mine), "wafers_per_hour": t["wafers_per_hour"], "price_usd": t["price_usd"], "size": SIZES[t["tool"]],
                       "parts": parts or [{"name": t["tool"], "count": count, "side": "shared"}]})
    cost = money(pools, PLAN["runs"], PLAN["wafers"])
    sized = with_tools(cfg, by_tool(line, pools), line.grows)
    new = plates(steps) - opt["goal"]["plates_kept_between_runs"]
    out = START + days["mean"] - sum(OUTSIDE.values())
    crew = cost["staff"][0]
    return {
        "tools": tools_in(line, pools), "groups": groups,
        "run": {"wafers": PLAN["wafers"], "cassettes": -(-PLAN["wafers"] // CASSETTE), "a_year": PLAN["runs"], "shots": PLAN["wafers"] * SHOTS,
                "voltages": PLAN["voltages"].removesuffix(" only"), "good_chips": slot_cost(PLAN["wafers"], new, 0.7)[1]},
        "flow": {"steps": len(steps), "exposures": exposures(steps), "plates": plates(steps), "new_plates": new},
        "writer_runs_a_year": round(runs_a_year(opt, new)),
        "days": {"average": round(days["mean"]), "nine_in_ten": round(days["p90"]), "wafers_start": START, "line_out": round(out),
                 "tested": round(out + OUTSIDE["test"] + OUTSIDE["dice"]), "stops": stops},
        "staff": {"today": round(crew), "with_ai": round(crew / cfg["ai"]["speedup"]), "ai_speedup": cfg["ai"]["speedup"],
                  "with_ai_on_site": round(crew / cfg["ai"]["speedup"] / load_staffing()["people_per_post"]["value"][1])},
        "usd": {**{k: [round(x, -4) for x in v] for k, v in fab_parts(sized, "existing_cleanroom").items()},
                "Mask shop": cfg["other_capital_usd"]["Mask shop"], "Existing cleanroom saves": [round(x, -4) for x in cost["existing cleanroom saves"]], "To open": [round(x, -4) for x in cost["open"]],
                "To open, with AI": [round(x, -4) for x in cost["open, AI"]]},
        "clean_sqft": [round(x, -2) for x in sized["cleanroom"]["square_feet"]],
    }


def usd(pair: list[float]) -> str:
    return "–".join(f"{x / 1e6:,.0f}" for x in pair).join(("$", "M"))


def words(p: dict[str, Any]) -> dict[str, str]:
    """Text for the {placeholders} in fab-tour-data.js and the data-plan spans in fab-tour.html."""
    flat = {"tools": p["tools"], "wafers": p["run"]["wafers"], "runs": p["run"]["a_year"], "shots": p["run"]["shots"], "volts": p["run"]["voltages"],
            "good_chips": p["run"]["good_chips"], **p["flow"], "writer_runs": p["writer_runs_a_year"], "avg_days": p["days"]["average"],
            "p90_days": p["days"]["nine_in_ten"], "line_out": p["days"]["line_out"], "tested": p["days"]["tested"], "staff": p["staff"]["today"],
            "staff_ai": p["staff"]["with_ai"], "staff_on_site": p["staff"]["with_ai_on_site"], "ai": p["staff"]["ai_speedup"],
            "tool_groups": len(p["groups"]), "wafers_a_year": f"{p['run']['wafers'] * p['run']['a_year']:,}"}
    flat["clean_sqft"] = "–".join(f"{x:,.0f}" for x in p["clean_sqft"])
    flat |= {f"day_{k}": v["day"] for k, v in p["days"]["stops"].items()} | {f"exp_{k}": v["exposures"] for k, v in p["days"]["stops"].items()}
    flat |= {f"n:{g['tool']}": g["count"] for g in p["groups"]} | {f"v:{g['tool']}": g["visits"] for g in p["groups"]}
    flat |= {f"usd:{k}": usd(v) for k, v in p["usd"].items()}
    for name, keys in {"plant": PHYSICAL, "services": SERVICES}.items():
        flat[f"usd:{name}"] = usd([sum(p["usd"][k][i] for k in keys) for i in (0, 1)])
    flat |= {f"from_{k}": v["from"] for k, v in p["days"]["stops"].items()} | {"day_start": math.ceil(p["days"]["wafers_start"])}
    flat |= {f"parts:{g['tool']}": " · ".join(f"{x['name']} {x['count']}" for x in g["parts"]) for g in p["groups"] if len(g["parts"]) > 1}
    return {k: str(v) for k, v in flat.items()}


def script(p: dict[str, Any]) -> str:
    body = json.dumps({**p, "words": words(p)}, indent=2, ensure_ascii=False)
    return ("// SPDX-License-Identifier: Apache-2.0\n// Generated by models/fab_tour_plan.py --write. Do not edit by hand.\n"
            f"export const FAB_PLAN = {body};\n")


def saved() -> dict[str, Any]:
    text = PLAN_PATH.read_text(encoding="utf-8")
    return json.loads(text[text.index("{"):text.rindex(";")])


def page(text: str, p: dict[str, Any]) -> str:
    """Fill in the numbers, and mark the scripts with a hash so that browsers never mix old and new ones."""
    w = words(p)
    code = script(p) + "".join(x.read_text(encoding="utf-8") for x in sorted(PLAN_PATH.parent.glob("fab-*.js")) if x != PLAN_PATH)
    text = re.sub(r"(fab-[\w-]+\.js\?v=)\w+", rf"\g<1>{hashlib.sha256(code.encode()).hexdigest()[:10]}", text)
    return re.sub(r'(<span data-plan="([^"]+)">)[^<]*(</span>)', lambda m: m[1] + w[m[2]] + m[3], text)


def tour_words(w: dict[str, str]) -> dict[str, Any]:
    """The tour's text, with the plan's numbers filled in."""
    raw = DATA_PATH.read_text(encoding="utf-8")
    body = re.search(r"/\* BEGIN_FAB_TOUR_DATA_JSON \*/\s*(\{.*?\})\s*/\* END_FAB_TOUR_DATA_JSON \*/", raw, re.S)
    if not body:
        raise ValueError(f"No data block in {DATA_PATH}")

    def fill(x: Any) -> Any:
        if isinstance(x, dict):
            return {k: fill(v) for k, v in x.items()}
        if isinstance(x, list):
            return [fill(v) for v in x]
        return re.sub(r"\{([^{}]+)\}", lambda m: w[m[1]], x) if isinstance(x, str) else x

    return fill(json.loads(body[1]))


def table(head: list[str], rows: list[list[str]]) -> str:
    return "\n".join("| " + " | ".join(str(c).replace("|", "/") for c in r) + " |" for r in (head, ["---"] * len(head), *rows))


def tables(p: dict[str, Any]) -> dict[str, str]:
    """The tables in docs/fab-walkthrough.md."""
    d, groups = tour_words(words(p)), {g["tool"]: g for g in p["groups"]}
    held = {b["id"]: [t for t in d["tool_groups"] if t["bay_id"] == b["id"]] for b in d["bays"]}
    cells = {b["id"]: [s for s in d["special_cells"] if s["bay_id"] == b["id"]] for b in d["bays"]}

    def tool(name: str) -> str:
        g = groups[name]
        split = f" ({', '.join(f'{x['count']} {x['name']}' for x in g['parts'])})" if len(g["parts"]) > 1 else ""
        return f"**{g['count']}** {name}{split}"

    def control(name: str, x: dict[str, Any]) -> list[str]:
        a = x["agent_control"]
        return [f"**{name}**", a["legacy_limit"], a["open_stack"], a["performance_gain"]]

    bays = []
    for b in d["bays"]:
        n = sum(groups[t["tool"]]["count"] for t in held[b["id"]])
        what = [tool(t["tool"]) for t in held[b["id"]]] + [s["name"] for s in cells[b["id"]]]
        bays.append([f"**{b['num']}**: {b['name']}", "<br>".join(what), f"{n} of {p['tools']} tools" if n else b["budget_note"], b["headline"]])
    stops = [[f"**{s['step']}**", s["day"], s["mask_layer"], f"**{s['title']}.** {s['summary']}"] for s in d["shuttle_stops"]]
    stages = [[f"**{s['step']}. {s['title']}**", *(s["agent_control"][k] for k in ("open_stack", "performance_gain", "safety_bound"))]
              for s in d["shuttle_stops"]]
    tools = [control(f"{t['tool']} ({groups[t['tool']]['count']})", t) for t in d["tool_groups"]]
    tools += [control(s["name"], s) for s in d["special_cells"]] + [control(z["name"], z) for z in d["subfab_zones"]]
    how = {"listed": "Seller's listing", "similar": "Listing for a similar machine", "guess": "**Our guess**"}
    sizes = [[name, f"{x['width_m']:.1f} × {x['depth_m']:.1f} m", how[x["basis"]], f"[{x['machine']}]({x['source']})" if x["source"] else x["machine"]]
             for name, x in SIZES.items()]
    ask = [[f"**{b['num']}**: {b['short']}", b["engineer_question"]] for b in d["bays"]]
    return {"questions": table(["Bay", "Question"], ask),
            "bays": table(["Bay", "What is in it", "Share of the plan", "What it does"], bays),
            "stops": table(["Stop", "When", "Exposures", "What happens"], stops),
            "sizes": table(["Tool", "Width × depth", "How we know", "Machine"], sizes),
            "stages": table(["Stop", "Open tools and agents", "What improves", "Hard limit"], stages),
            "instruments": table(["Tool or station", "Limit of closed controls", "Open controls and sensors", "What improves"], tools)}


def doc(text: str, p: dict[str, Any]) -> str:
    made = tables(p)
    text = re.sub(r"(<!-- tour:(\w+) -->\n).*?(<!-- /tour -->)", lambda m: m[1] + made[m[2]] + "\n" + m[3], text, flags=re.S)
    w = words(p)
    return re.sub(r"(<!--n ([^>]+?)-->)[^<]*(<!--/n-->)", lambda m: m[1] + w[m[2]] + m[3], text)


def files(p: dict[str, Any]) -> dict[Path, str]:
    """What each generated file should hold."""
    return {PLAN_PATH: script(p), PAGE_PATH: page(PAGE_PATH.read_text(encoding="utf-8"), p),
            DOC_PATH: doc(DOC_PATH.read_text(encoding="utf-8"), p)}


def main() -> int:
    p = build()
    want = files(p)
    if "--write" in sys.argv[1:]:
        for path, text in want.items():
            path.write_text(text, encoding="utf-8")
        print(f"Wrote {', '.join(x.name for x in want)}: {p['tools']} tools, {p['days']}")
        return 0
    old = [x.name for x, text in want.items() if x.read_text(encoding="utf-8") != text]
    print(f"Out of date: {', '.join(old)}. Run: python3 models/fab_tour_plan.py --write" if old else "The tour matches the plan")
    return 1 if old else 0


if __name__ == "__main__":
    raise SystemExit(main())
