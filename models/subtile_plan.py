#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""What half and quarter tiles on a chip-on-board carrier do to the plan.

The v1 plan sells one product: a 3.48 mm tile, 100 QFN-48 chips, $2,500. A second-round
reviewer argued for smaller dies, a castellated carrier module in place of the QFN, and
~1,000-part repeat orders as the real business (docs/v2-disagreement-map.md). The unit
costs of that are in cost_per_die.py. This model asks the planning questions:

1. What does each customer segment earn the foundry? Three segments: hobbyists, universities
   and clubs; startups and small businesses; and volume products (tens of thousands of units
   of a toy or consumer device).
2. Run the same five-year ramp as loading_model.py with the new product mix. Customers,
   not shuttles, are the outside quantity, so the v1 ramp is read as projects per year,
   and shuttle cadence is held (cadence is the product). What happens to revenue, to the
   cash gap against each fab fixed-cost floor, and to the wafers the fab actually runs?
3. How much more demand do smaller, cheaper slots have to bring before the plan is no
   worse off than v1?
4. Which segment carries the fixed cost, and how many customers is that?

Every price, the mix, and the reorder behaviour are assumptions for discussion.
"""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import asdict, dataclass, field, replace
from pathlib import Path
from typing import Any

from cost_per_die import CostConfig, compute_cost_per_die
from die_size_trade import evaluate_subtiles
from mpw_model import compute_geometry

DEFAULT_ASSUMPTIONS = Path(__file__).with_name("mpw_assumptions.json")
FLOORS = {
    "overseas_dedicated_mpw_fab_5k_wspm_annual_fixed_usd": "Overseas 5k",
    "us_dedicated_mpw_fab_5k_wspm_annual_fixed_usd": "US 5k",
    "us_hybrid_anchor_fab_20k_wspm_wsa_gap_target_usd": "Hybrid 20k",
}
TILES = ("full", "half", "quarter")
FRACTION = {"full": 1.0, "half": 0.5, "quarter": 0.25}


@dataclass(frozen=True)
class Segment:
    key: str
    label: str
    share_of_tapeouts: float
    tile_mix: dict[str, float]
    # Prototype tape-out: tested carrier modules.
    prototype_qty: int
    prototype_price_usd: dict[str, float]
    tapeouts_per_customer_per_year: float
    # Production: the share of this segment's tape-outs that become a product, and what a
    # product then buys each year. "slot" production rides an MPW slot (1,000-module orders);
    # "reticle" production takes many copies on a shared production reticle.
    production_share_of_tapeouts: float
    production_units_per_year: int
    production_orders_per_year: int
    production_kind: str  # "slot" or "reticle"
    production_fulfillment: str  # a cost_per_die fulfilment
    production_price_per_unit_usd: dict[str, float]


def default_segments() -> tuple[Segment, ...]:
    """Three customer segments. Every share, price and rate here is an assumption."""
    return (
        Segment(
            key="hobby",
            label="Hobbyists, universities, clubs",
            share_of_tapeouts=0.55,
            tile_mix={"full": 0.0, "half": 0.0, "quarter": 1.0},
            prototype_qty=25,
            # At direct cost: the nonprofit's access tier. Covers no fixed cost.
            prototype_price_usd={"full": 2500.0, "half": 1500.0, "quarter": 500.0},
            # They bump the version and tape out again; they almost never order volume.
            tapeouts_per_customer_per_year=3.0,
            production_share_of_tapeouts=0.01,
            production_units_per_year=1000,
            production_orders_per_year=1,
            production_kind="slot",
            production_fulfillment="cob_module",
            production_price_per_unit_usd={"full": 5.00, "half": 4.00, "quarter": 3.25},
        ),
        Segment(
            key="startup",
            label="Startups and small businesses",
            share_of_tapeouts=0.42,
            tile_mix={"full": 0.30, "half": 0.50, "quarter": 0.20},
            prototype_qty=100,
            prototype_price_usd={"full": 2500.0, "half": 1500.0, "quarter": 1000.0},
            tapeouts_per_customer_per_year=2.0,
            # 12% is what v1 assumes graduate. Hundreds to a thousand units a quarter.
            production_share_of_tapeouts=0.12,
            production_units_per_year=4000,
            production_orders_per_year=4,
            production_kind="slot",
            production_fulfillment="cob_module",
            production_price_per_unit_usd={"full": 5.00, "half": 4.00, "quarter": 3.25},
        ),
        Segment(
            key="volume",
            label="Volume products (toys, consumer)",
            share_of_tapeouts=0.03,
            tile_mix={"full": 0.0, "half": 0.50, "quarter": 0.50},
            prototype_qty=100,
            prototype_price_usd={"full": 2500.0, "half": 1500.0, "quarter": 1000.0},
            tapeouts_per_customer_per_year=2.0,
            # A few tens of thousands of units a year, as tested bare die for the customer's own
            # chip-on-board line, which is how toys are built.
            production_share_of_tapeouts=0.25,
            production_units_per_year=30000,
            production_orders_per_year=2,
            production_kind="reticle",
            production_fulfillment="bare_die",
            production_price_per_unit_usd={"full": 1.80, "half": 1.10, "quarter": 0.75},
        ),
    )


@dataclass(frozen=True)
class PlanConfig:
    segments: tuple[Segment, ...] = field(default_factory=default_segments)
    defect_density_per_cm2: float = 5.0  # early bring-up, as in the trade study
    max_paid_fill: float = 0.90  # above this, add shuttles instead of filling further
    shuttles_per_year_fixed_cost_tiers: tuple[int, float, float] = (1850, 2_700_000.0, 3_370_000.0)
    custom_plates_per_shuttle: int = 20
    production_lot_setup_and_ship_usd: float = 500.0

    def tile_mix(self) -> dict[str, float]:
        return {t: sum(s.share_of_tapeouts * s.tile_mix[t] for s in self.segments) for t in TILES}


@dataclass(frozen=True)
class SegmentEconomics:
    key: str
    label: str
    avg_tile_area: float  # full-tile equivalents per tape-out
    prototype_price_usd: float
    prototype_direct_usd: float
    prototype_variable_usd: float  # the part of direct cost that exists only because this tape-out flew
    production_price_per_unit_usd: float
    production_direct_per_unit_usd: float
    production_revenue_per_product_year_usd: float
    production_margin_per_product_year_usd: float
    production_wafers_per_product_year: float
    # Expected per tape-out, i.e. weighted by the share that reach production:
    production_revenue_per_tapeout_usd: float
    production_margin_per_tapeout_usd: float
    production_wafers_per_tapeout: float


@dataclass(frozen=True)
class PlanYear:
    year: int
    projects: float
    shuttles: int
    paid_area_fill: float
    mpw_revenue_usd: float
    reorder_revenue_usd: float
    contribution_usd: float
    wafers_per_year: float
    gap_by_floor_usd: dict[str, float]
    customers_by_segment: dict[str, float] = field(default_factory=dict)
    revenue_by_segment_usd: dict[str, float] = field(default_factory=dict)
    margin_by_segment_usd: dict[str, float] = field(default_factory=dict)  # before shuttle and fab fixed cost


@dataclass(frozen=True)
class PlanScenario:
    key: str
    label: str
    years: list[PlanYear]
    five_year_gap_usd: dict[str, float]
    breakeven_year: dict[str, int | None]


def _yields(plan: PlanConfig) -> dict[str, float]:
    return {
        s.name: (s.yield_d0_5_0 if plan.defect_density_per_cm2 == 5.0 else s.yield_d0_0_3) for s in evaluate_subtiles()
    }


def reticle_production_order(
    units: int, tile: str, raw_yield: float, fulfillment: str, plan: PlanConfig, cost: CostConfig = CostConfig()
) -> tuple[float, float]:
    """(direct cost, wafers) of a volume order built as many copies on a shared production reticle.

    The customer takes as many reticle slots as the order needs from one 25-wafer cassette and
    pays that share of the masks, wafers, saw and probe setup; other graduates take the rest
    (the reticle is assumed filled to max_paid_fill). Every die is probed.
    """
    back_end = compute_cost_per_die(1, raw_yield, 250, cost, fulfillment).units_shipped  # validates the option
    del back_end
    back_end_yield = {
        "qfn48": cost.packaging_yield,
        "bare_die": cost.bare_die_handling_yield,
        "wlcsp": cost.wlcsp_handling_yield,
        "cob_module": cost.cob_assembly_yield,
    }[fulfillment]
    per_unit = {
        "qfn48": cost.qfn_leadframe_per_die_usd
        + cost.qfn_die_attach_and_wirebond_per_die_usd
        + cost.qfn_mold_trim_mark_per_die_usd
        + cost.qfn_final_test_and_inspect_per_die_usd,
        "bare_die": cost.bare_die_pick_and_tray_per_die_usd,
        "wlcsp": cost.wlcsp_tape_reel_per_die_usd,
        "cob_module": cost.cob_module_per_unit_usd + cost.cob_module_test_per_unit_usd,
    }[fulfillment]
    kgd_needed = math.ceil(units / back_end_yield)
    good_per_copy = cost.shots_per_200mm_wafer * cost.wafers_per_cassette * raw_yield
    copies = math.ceil(kgd_needed / good_per_copy)
    slots = (cost.total_tiles_per_reticle - cost.pcm_tiles) / FRACTION[tile] * plan.max_paid_fill
    share = copies / slots  # may exceed 1: more than one cassette
    cassette = (
        cost.mask_cost_per_shuttle_usd
        + cost.intake_mdp_fixed_per_shuttle_usd
        + cost.wafers_per_cassette * (cost.wafer_marginal_cost_usd + cost.saw_dicing_per_wafer_usd)
        + cost.probe_setup_per_shuttle_usd
    )
    direct = (
        share * cassette
        + math.ceil(kgd_needed / raw_yield) * cost.probe_cost_per_die_tested_usd
        + kgd_needed * per_unit
        + plan.production_lot_setup_and_ship_usd
    )
    return direct, share * cost.wafers_per_cassette


def segment_economics(plan: PlanConfig = PlanConfig(), cost: CostConfig = CostConfig()) -> dict[str, SegmentEconomics]:
    yields = _yields(plan)
    out: dict[str, SegmentEconomics] = {}
    for seg in plan.segments:
        acc = dict.fromkeys(("area", "price", "direct", "variable", "p_price", "p_direct", "p_rev", "p_margin", "p_wafers"), 0.0)
        order_units = seg.production_units_per_year // seg.production_orders_per_year
        for t in TILES:
            w = seg.tile_mix[t]
            if w == 0.0:
                continue
            y = yields[t]
            proto = compute_cost_per_die(seg.prototype_qty, y, 250, cost, "cob_module", True, FRACTION[t])
            # Shuttle-level costs (masks, wafers, experiment metrology, saw, probe setup) are
            # counted once per shuttle in the ramp, so only the per-project part is charged here.
            variable = cost.intake_mdp_per_paid_tile_usd + proto.slot_qfn_packaging_and_ship_usd
            variable += seg.prototype_qty / cost.cob_assembly_yield / y * cost.probe_cost_per_die_tested_usd
            if seg.production_kind == "reticle":
                order_direct, order_wafers = reticle_production_order(
                    order_units, t, y, seg.production_fulfillment, plan, cost
                )
            else:
                b = compute_cost_per_die(order_units, y, 250, cost, seg.production_fulfillment, True, FRACTION[t])
                # The slot's share of the cassettes it rides on, at the model's 70% paid fill.
                order_direct, order_wafers = b.slot_direct_total_usd, b.wafers_run / b.paid_tiles_per_shuttle
            price = seg.production_price_per_unit_usd[t]
            n = seg.production_orders_per_year
            acc["area"] += w * FRACTION[t]
            acc["price"] += w * seg.prototype_price_usd[t]
            acc["direct"] += w * proto.slot_direct_total_usd
            acc["variable"] += w * variable
            acc["p_price"] += w * price
            acc["p_direct"] += w * order_direct / order_units
            acc["p_rev"] += w * price * order_units * n
            acc["p_margin"] += w * (price * order_units - order_direct) * n
            acc["p_wafers"] += w * order_wafers * n
        share = seg.production_share_of_tapeouts
        out[seg.key] = SegmentEconomics(
            key=seg.key,
            label=seg.label,
            avg_tile_area=acc["area"],
            prototype_price_usd=acc["price"],
            prototype_direct_usd=acc["direct"],
            prototype_variable_usd=acc["variable"],
            production_price_per_unit_usd=acc["p_price"],
            production_direct_per_unit_usd=acc["p_direct"],
            production_revenue_per_product_year_usd=acc["p_rev"],
            production_margin_per_product_year_usd=acc["p_margin"],
            production_wafers_per_product_year=acc["p_wafers"],
            production_revenue_per_tapeout_usd=share * acc["p_rev"],
            production_margin_per_tapeout_usd=share * acc["p_margin"],
            production_wafers_per_tapeout=share * acc["p_wafers"],
        )
    return out


def _mask_shop_fixed(shuttles: int, plan: PlanConfig) -> float:
    cap, one_shift, full_time = plan.shuttles_per_year_fixed_cost_tiers
    return full_time if shuttles * plan.custom_plates_per_shuttle > cap else one_shift


def evaluate_plan(
    data: dict[str, Any],
    demand_multiplier: float = 1.0,
    plan: PlanConfig = PlanConfig(),
    cost: CostConfig = CostConfig(),
    key: str = "subtile",
    label: str = "",
) -> PlanScenario:
    """The loading_model ramp, re-run with sub-tiles, carrier modules and three customer segments."""
    geom = compute_geometry(data["reticle_and_tile"])
    econ = data["shuttle_economics"]
    cfg = data["early_loading"]
    floors = data["fab_fixed_cost_benchmarks"]
    wafers_per_shuttle = int(data["reticle_and_tile"]["wafers_per_shuttle"])
    se = segment_economics(plan, cost)
    segs = {s.key: s for s in plan.segments}

    avg_area = sum(segs[k].share_of_tapeouts * se[k].avg_tile_area for k in se)
    per_shuttle_fixed = (
        cost.mask_cost_per_shuttle_usd
        + wafers_per_shuttle * econ["internal_marginal_wafer_cost_usd"]
        + econ["automated_tapeout_fixed_cost_per_shuttle_usd"]
        + cost.probe_setup_per_shuttle_usd
        + wafers_per_shuttle * cost.saw_dicing_per_wafer_usd
    )

    years: list[PlanYear] = []
    for i, (base_shuttles, base_fill) in enumerate(
        zip(cfg["ramp_shuttles_per_year"], cfg["ramp_organic_paid_fill_rate"], strict=True), start=1
    ):
        # v1's ramp, read as a number of paying tape-outs a year.
        projects = base_shuttles * round(geom.allocatable_tiles * base_fill) * demand_multiplier
        area_needed = projects * avg_area  # in full-tile equivalents
        shuttles = max(int(base_shuttles), math.ceil(area_needed / (geom.allocatable_tiles * plan.max_paid_fill)))
        paid_area_per_shuttle = area_needed / shuttles
        exp_area_per_shuttle = geom.total_tiles_per_reticle - paid_area_per_shuttle

        mpw_rev = prod_rev = margin = prod_wafers = 0.0
        customers: dict[str, float] = {}
        revenue: dict[str, float] = {}
        seg_margin: dict[str, float] = {}
        for k, e in se.items():
            n = projects * segs[k].share_of_tapeouts
            customers[k] = n / segs[k].tapeouts_per_customer_per_year
            revenue[k] = n * (e.prototype_price_usd + e.production_revenue_per_tapeout_usd)
            seg_margin[k] = n * (e.prototype_price_usd - e.prototype_variable_usd + e.production_margin_per_tapeout_usd)
            mpw_rev += n * e.prototype_price_usd
            prod_rev += n * e.production_revenue_per_tapeout_usd
            margin += seg_margin[k]
            prod_wafers += n * e.production_wafers_per_tapeout
        shuttle_cost = shuttles * (
            per_shuttle_fixed + exp_area_per_shuttle * econ["experiment_metrology_cost_per_exp_tile_usd"]
        ) + _mask_shop_fixed(shuttles, plan)
        contribution = margin - shuttle_cost
        years.append(
            PlanYear(
                year=i,
                projects=projects,
                shuttles=shuttles,
                paid_area_fill=paid_area_per_shuttle / geom.allocatable_tiles,
                mpw_revenue_usd=mpw_rev,
                reorder_revenue_usd=prod_rev,
                contribution_usd=contribution,
                wafers_per_year=shuttles * wafers_per_shuttle + prod_wafers,
                gap_by_floor_usd={k: max(0.0, float(floors[k]) - contribution) for k in FLOORS},
                customers_by_segment=customers,
                revenue_by_segment_usd=revenue,
                margin_by_segment_usd=seg_margin,
            )
        )
    return PlanScenario(
        key=key,
        label=label or f"Sub-tiles + carrier, demand x{demand_multiplier:g}",
        years=years,
        five_year_gap_usd={k: sum(y.gap_by_floor_usd[k] for y in years) for k in FLOORS},
        breakeven_year={k: next((y.year for y in years if y.gap_by_floor_usd[k] == 0.0), None) for k in FLOORS},
    )


def v1_baseline(data: dict[str, Any]) -> PlanScenario:
    """v1 as loading_model.py computes it, in this model's shape, for side-by-side reading."""
    from loading_model import evaluate_ramp
    from mpw_model import evaluate_scale

    years = []
    for r in evaluate_ramp(data):
        sc = evaluate_scale(data, r.shuttles_per_year, paid_fill_rate_override=r.organic_paid_fill_rate)
        years.append(
            PlanYear(
                year=r.year,
                projects=float(r.paid_tapeouts),
                shuttles=r.shuttles_per_year,
                paid_area_fill=r.organic_paid_fill_rate,
                mpw_revenue_usd=sc.mpw_revenue_usd,
                reorder_revenue_usd=sc.graduation_revenue_usd,
                contribution_usd=r.contribution_usd,
                wafers_per_year=sc.mpw_wafers_per_year + sc.graduation_wafers_per_year,
                gap_by_floor_usd=dict(r.gap_by_floor_usd),
            )
        )
    return PlanScenario(
        key="v1",
        label="v1: full tile, QFN-48, wafer graduation",
        years=years,
        five_year_gap_usd={k: sum(y.gap_by_floor_usd[k] for y in years) for k in FLOORS},
        breakeven_year={k: next((y.year for y in years if y.gap_by_floor_usd[k] == 0.0), None) for k in FLOORS},
    )


def neutral_demand_multiplier(
    data: dict[str, Any], floor_key: str, plan: PlanConfig = PlanConfig(), per_project: bool = False
) -> float:
    """Smallest demand multiplier at which the five-year gap (or gap per tape-out) is no larger than v1's."""

    def measure(s: PlanScenario) -> float:
        gap = s.five_year_gap_usd[floor_key]
        return gap / sum(y.projects for y in s.years) if per_project else gap

    target = measure(v1_baseline(data))
    lo, hi = 0.25, 64.0
    if measure(evaluate_plan(data, hi, plan)) > target:
        return math.inf
    for _ in range(40):
        mid = (lo + hi) / 2.0
        if measure(evaluate_plan(data, mid, plan)) > target:
            lo = mid
        else:
            hi = mid
    return hi


def with_segment(plan: PlanConfig, key: str, **changes: Any) -> PlanConfig:
    """A copy of the plan with one segment's fields replaced."""
    return replace(plan, segments=tuple(replace(s, **changes) if s.key == key else s for s in plan.segments))


def products_to_carry(floor_usd: float, plan: PlanConfig = PlanConfig()) -> dict[str, float]:
    """Products in production, from one segment alone, whose margin would cover a fixed-cost floor."""
    return {
        k: floor_usd / e.production_margin_per_product_year_usd for k, e in segment_economics(plan).items()
    }


def _m(x: float) -> str:
    return f"${x / 1e6:,.2f}M"


def print_report(data: dict[str, Any], plan: PlanConfig = PlanConfig()) -> None:
    se = segment_economics(plan)
    segs = {s.key: s for s in plan.segments}
    print("Universal Foundries — Sub-Tiles on a Chip-on-Board Carrier: Effect on the Plan")
    mix = ", ".join(f"{v*100:.0f}% {t}" for t, v in plan.tile_mix().items())
    print(f"Tile mix implied by the segments: {mix}. Yields at D0 = {plan.defect_density_per_cm2:g}/cm2.")
    print("Every share, price and rate below is an assumption.\n")

    print("--- 1. Three customer segments ---")
    hdr = (
        f"{'Segment':<34s}{'Tape-outs':>10s}{'Per cust/yr':>12s}{'Proto qty':>10s}{'Price':>8s}{'Direct':>8s}"
        f"{'To product':>11s}{'Units/yr':>9s}{'$/unit':>8s}{'Direct':>8s}{'Margin/yr':>11s}{'Wafers/yr':>10s}"
    )
    print(hdr)
    print("-" * len(hdr))
    for k, e in se.items():
        s = segs[k]
        print(
            f"{e.label:<34s}{s.share_of_tapeouts*100:>9.0f}%{s.tapeouts_per_customer_per_year:>12g}"
            f"{s.prototype_qty:>10d}{f'${e.prototype_price_usd:,.0f}':>8s}{f'${e.prototype_direct_usd:,.0f}':>8s}"
            f"{s.production_share_of_tapeouts*100:>10.0f}%{s.production_units_per_year:>9,d}"
            f"{f'${e.production_price_per_unit_usd:.2f}':>8s}{f'${e.production_direct_per_unit_usd:.2f}':>8s}"
            f"{f'${e.production_margin_per_product_year_usd:,.0f}':>11s}{e.production_wafers_per_product_year:>10.1f}"
        )
    print("Price/Direct are averages over the segment's tile mix. 'To product' is the share of tape-outs that")
    print("reach production; Margin/yr and Wafers/yr are per product in production.")

    scenarios = [v1_baseline(data)] + [evaluate_plan(data, m, plan) for m in (1.0, 2.0, 4.0)]
    print("\n--- 2. The five-year ramp, same shuttle cadence, by scenario ---")
    hdr2 = (
        f"{'Scenario':<42s}{'Y5 tape-outs':>13s}{'Y5 shuttles':>12s}{'Y5 fill':>9s}{'Y5 revenue':>12s}"
        f"{'Y5 contrib':>12s}{'Y5 wafers':>11s}"
    )
    print(hdr2)
    print("-" * len(hdr2))
    for s in scenarios:
        y = s.years[-1]
        print(
            f"{s.label:<42s}{y.projects:>13,.0f}{y.shuttles:>12d}{y.paid_area_fill*100:>8.0f}%"
            f"{_m(y.mpw_revenue_usd + y.reorder_revenue_usd):>12s}{_m(y.contribution_usd):>12s}"
            f"{y.wafers_per_year:>11,.0f}"
        )

    print("\n--- 3. Five-year cash gap against each fab fixed-cost floor (breakeven year) ---")
    hdr3 = f"{'Scenario':<42s}" + "".join(f"{v:>22s}" for v in FLOORS.values())
    print(hdr3)
    print("-" * len(hdr3))
    for s in scenarios:
        cells = "".join(
            f"{_m(s.five_year_gap_usd[k]) + ' (' + (f'Y{s.breakeven_year[k]}' if s.breakeven_year[k] else 'none') + ')':>22s}"
            for k in FLOORS
        )
        print(f"{s.label:<42s}{cells}")
    key0 = next(iter(FLOORS))
    print(f"Five-year gap per tape-out served ({FLOORS[key0]} floor), i.e. the subsidy each one needs:")
    for s in scenarios:
        served = sum(y.projects for y in s.years)
        print(f"  {s.label:<42s}{served:>10,.0f} tape-outs   ${s.five_year_gap_usd[key0] / served:,.0f} each")
    print("Demand multiplier at which the sub-tile plan is no worse than v1 (Overseas 5k floor):")
    print(f"  on subsidy per tape-out   {neutral_demand_multiplier(data, key0, plan, per_project=True):.1f}x the v1 tape-out count")
    print(f"  on total five-year gap    {neutral_demand_multiplier(data, key0, plan):.1f}x")

    print("\n--- 4. Who carries the fixed cost: year 5 by segment ---")
    hdr4 = f"{'Scenario / segment':<42s}{'Customers':>11s}{'Tape-outs':>11s}{'Products':>10s}{'Revenue':>11s}{'Margin':>11s}{'Share':>7s}"
    print(hdr4)
    print("-" * len(hdr4))
    for s in scenarios[1:]:
        y = s.years[-1]
        total = sum(y.margin_by_segment_usd.values())
        print(s.label)
        for k, e in se.items():
            n = y.projects * segs[k].share_of_tapeouts
            print(
                f"  {e.label:<40s}{y.customers_by_segment[k]:>11,.0f}{n:>11,.0f}"
                f"{n * segs[k].production_share_of_tapeouts:>10,.0f}{_m(y.revenue_by_segment_usd[k]):>11s}"
                f"{_m(y.margin_by_segment_usd[k]):>11s}{y.margin_by_segment_usd[k] / total * 100:>6.0f}%"
            )
    print("Margin is before shuttle costs (masks, wafers, experiment tiles), the mask shop and fab fixed cost.")

    print("\n--- 5. Sensitivities (demand needed to match v1's total five-year gap, Overseas 5k floor) ---")
    cases = [("as modelled", plan)]
    for price in (750.0, 1000.0):
        hobby = segs["hobby"]
        cases.append(
            (f"hobby quarter tile at ${price:,.0f}", with_segment(plan, "hobby", prototype_price_usd={**hobby.prototype_price_usd, "quarter": price}))
        )
    cases.append(("hobbyists tape out 6x a year (customers, not demand)", plan))
    vol = segs["volume"]
    cases.append(("volume segment 6% of tape-outs (from startups)", replace(plan, segments=tuple(
        replace(s, share_of_tapeouts={"volume": 0.06, "startup": segs["startup"].share_of_tapeouts - 0.03}.get(s.key, s.share_of_tapeouts))
        for s in plan.segments))))
    for units in (60_000, 100_000, 300_000, 1_000_000):
        cases.append((f"volume products at {units:,} units a year", with_segment(plan, "volume", production_units_per_year=units)))
    cases.append(("no volume products reach production", with_segment(plan, "volume", production_share_of_tapeouts=0.0)))
    for label, alt in cases:
        m = neutral_demand_multiplier(data, key0, alt)
        y5 = evaluate_plan(data, m, alt).years[-1]
        rate = 6.0 if "6x" in label else segs["hobby"].tapeouts_per_customer_per_year
        hobbyists = y5.projects * segs["hobby"].share_of_tapeouts / rate
        print(f"  {label:<54s}{m:>5.1f}x  {y5.projects:>8,.0f} tape-outs in Y5, {hobbyists:>7,.0f} active hobby/edu customers")

    print("\n--- 6. Products in production needed to carry a fab from one segment alone ---")
    floors = data["fab_fixed_cost_benchmarks"]
    hdr6 = f"{'Floor':<14s}{'Fixed/yr':>11s}" + "".join(f"{se[k].label[:22]:>24s}" for k in se)
    print(hdr6)
    print("-" * len(hdr6))
    for k, name in FLOORS.items():
        need = products_to_carry(float(floors[k]), plan)
        print(f"{name:<14s}{_m(float(floors[k])):>11s}" + "".join(f"{need[s]:>24,.0f}" for s in se))


def main() -> int:
    parser = argparse.ArgumentParser(description="Planning effect of sub-tiles on a chip-on-board carrier.")
    parser.add_argument("--assumptions", type=Path, default=DEFAULT_ASSUMPTIONS)
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args()
    data = json.loads(args.assumptions.read_text(encoding="utf-8"))
    if args.as_json:
        out = [asdict(v1_baseline(data))] + [asdict(evaluate_plan(data, m)) for m in (1.0, 2.0, 4.0)]
        print(json.dumps(out, indent=2))
        return 0
    print_report(data)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
