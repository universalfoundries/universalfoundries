#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Custom silicon versus off-the-shelf parts, from the customer's side of the table.

Each customer segment has an alternative to taping out: build the product from catalogue
chips. This model prices both builds for a few archetype products and reports where a
custom chip wins on total build cost, and what chip price it has to hit to win.

Two assumptions set the frame (docs/build-cost-comparison.md):

1. Design engineering costs the customer almost nothing, because AI-assisted design does
   the work from a library of free, silicon-tested IP blocks. `engineering_usd` is 0 by
   default and is there to be raised.
2. A custom chip therefore has to win by simplifying the rest of the build: fewer parts,
   fewer solder joints, a smaller board, fewer part numbers to buy, no programming step.

Catalogue prices marked `checked=True` were looked up on distributor listings in December
2026 (see the doc for links); the rest are placeholders. Archetype part lists are
illustrative, not teardowns.
"""

from __future__ import annotations

import argparse
import json
from collections import defaultdict
from dataclasses import asdict, dataclass, field

from cost_per_die import CostConfig, compute_cost_per_die
from die_size_trade import evaluate_subtiles
from subtile_plan import FRACTION, PlanConfig, default_segments, reticle_production_order


@dataclass(frozen=True)
class Part:
    name: str
    unit_usd: float
    joints: int
    support_passives: int = 0  # decoupling, pull-ups, crystal load caps the part drags in
    block: str = ""  # the free IP block that replaces it on a custom chip, if any
    checked: bool = False


@dataclass(frozen=True)
class BuildRates:
    """What the rest of the build costs, at the scale the segment buys at."""

    passive_usd: float
    passive_joints: int
    pcb_usd_per_cm2: float
    assembly_usd_per_joint: float
    per_part_number_per_order_usd: float  # feeder loading / kitting / purchasing, per order
    orders_per_year: int
    programming_usd_per_unit: float  # flashing and functional test of a programmable part


# JLCPCB lists about $0.0016 a joint and $1.5-$3 per extended part per order (checked).
SMALL_BATCH = BuildRates(0.004, 2, 0.050, 0.0016, 3.00, 4, 0.10)
VOLUME = BuildRates(0.002, 2, 0.012, 0.0008, 3.00, 2, 0.02)
BENCH = BuildRates(0.0, 0, 0.0, 0.0, 0.0, 1, 0.0)  # a dev board on a breadboard: nothing is assembled


@dataclass(frozen=True)
class Archetype:
    key: str
    label: str
    segment: str  # a subtile_plan segment key
    units_per_year: int
    product_life_years: float
    rates: BuildRates
    cots_parts: tuple[Part, ...]
    cots_pcb_cm2: float
    # Custom build: the chip, plus whatever catalogue parts are still needed around it.
    tile: str
    delivered_as: str  # "cob_module" or "bare_die"
    custom_parts: tuple[Part, ...]
    custom_pcb_cm2: float
    prototype_spins: int = 3
    engineering_usd: float = 0.0  # assumed done by AI from the free IP library
    die_attach_usd: float = 0.0  # customer-side chip-on-board bond and glob-top, for bare die
    prototype_only: bool = False  # the prototype order is the whole purchase; no production chip


@dataclass(frozen=True)
class BuildCost:
    parts_usd: float
    passives_usd: float
    pcb_usd: float
    assembly_usd: float
    part_number_overhead_usd: float
    programming_usd: float
    part_numbers: int
    placements: int
    joints: int

    @property
    def total_usd(self) -> float:
        return (
            self.parts_usd
            + self.passives_usd
            + self.pcb_usd
            + self.assembly_usd
            + self.part_number_overhead_usd
            + self.programming_usd
        )


@dataclass(frozen=True)
class Comparison:
    key: str
    label: str
    segment: str
    units_per_year: int
    cots: BuildCost
    cots_total_usd: float
    custom_rest_of_build: BuildCost
    custom_rest_usd: float
    chip_price_usd: float
    chip_direct_usd: float
    nre_per_unit_usd: float
    custom_total_usd: float
    saving_usd: float
    saving_pct: float
    breakeven_chip_price_usd: float  # the most the chip can cost and still tie
    wins_at_price: bool
    wins_at_direct_cost: bool
    parts_removed: int
    joints_removed: int
    blocks: tuple[str, ...]


def _build(parts: tuple[Part, ...], pcb_cm2: float, units_per_year: int, r: BuildRates, programmed: bool) -> BuildCost:
    passives = sum(p.support_passives for p in parts)
    joints = sum(p.joints for p in parts) + passives * r.passive_joints
    # Passives are assumed to share a handful of values already on the line.
    part_numbers = len(parts) + (min(passives, 6) if passives else 0)
    return BuildCost(
        parts_usd=sum(p.unit_usd for p in parts),
        passives_usd=passives * r.passive_usd,
        pcb_usd=pcb_cm2 * r.pcb_usd_per_cm2,
        assembly_usd=joints * r.assembly_usd_per_joint,
        part_number_overhead_usd=part_numbers * r.per_part_number_per_order_usd * r.orders_per_year / units_per_year,
        programming_usd=r.programming_usd_per_unit if programmed else 0.0,
        part_numbers=part_numbers,
        placements=len(parts) + passives,
        joints=joints,
    )


def chip_price_and_cost(a: Archetype, plan: PlanConfig = PlanConfig(), cost: CostConfig = CostConfig()) -> tuple[float, float]:
    """(our price, our direct cost) per chip for this archetype, from the planning model's segments."""
    seg = {s.key: s for s in plan.segments}[a.segment]
    yields = {s.name: s.yield_d0_5_0 for s in evaluate_subtiles()}
    order = max(1, a.units_per_year // seg.production_orders_per_year)
    if seg.production_kind == "reticle":
        direct, _ = reticle_production_order(order, a.tile, yields[a.tile], a.delivered_as, plan, cost)
    else:
        direct = compute_cost_per_die(
            order, yields[a.tile], 250, cost, a.delivered_as, True, FRACTION[a.tile]
        ).slot_direct_total_usd
    return seg.production_price_per_unit_usd[a.tile], direct / order


def compare(a: Archetype, plan: PlanConfig = PlanConfig()) -> Comparison:
    seg = {s.key: s for s in plan.segments}[a.segment]
    cots = _build(a.cots_parts, a.cots_pcb_cm2, a.units_per_year, a.rates, programmed=True)
    # The custom chip boots from mask ROM or carrier flash loaded at the fab: no customer programming step.
    rest = _build(a.custom_parts, a.custom_pcb_cm2, a.units_per_year, a.rates, programmed=False)
    rest_usd = rest.total_usd + a.die_attach_usd
    price, direct = (0.0, 0.0) if a.prototype_only else chip_price_and_cost(a, plan)
    lifetime_units = a.units_per_year * a.product_life_years
    nre = (a.prototype_spins * seg.prototype_price_usd[a.tile] + a.engineering_usd) / lifetime_units
    custom_total = price + rest_usd + nre
    saving = cots.total_usd - custom_total
    return Comparison(
        key=a.key,
        label=a.label,
        segment=a.segment,
        units_per_year=a.units_per_year,
        cots=cots,
        cots_total_usd=cots.total_usd,
        custom_rest_of_build=rest,
        custom_rest_usd=rest_usd,
        chip_price_usd=price,
        chip_direct_usd=direct,
        nre_per_unit_usd=nre,
        custom_total_usd=custom_total,
        saving_usd=saving,
        saving_pct=saving / cots.total_usd * 100.0,
        breakeven_chip_price_usd=cots.total_usd - rest_usd - nre,
        wins_at_price=saving > 0,
        wins_at_direct_cost=cots.total_usd - rest_usd - nre > direct,
        parts_removed=cots.placements - rest.placements,
        joints_removed=cots.joints - rest.joints,
        blocks=tuple(sorted({p.block for p in a.cots_parts if p.block})),
    )


def default_archetypes() -> tuple[Archetype, ...]:
    connector = Part("connector / battery clip", 0.10, 4)
    return (
        Archetype(
            key="class_project",
            label="Class or club project (one-off)",
            segment="hobby",
            units_per_year=25,
            product_life_years=1,
            rates=BENCH,
            # The alternative is a dev board on a breadboard; nothing is assembled.
            cots_parts=(Part("microcontroller dev board", 4.00, 0, checked=True),),
            cots_pcb_cm2=0.0,
            tile="quarter",
            delivered_as="cob_module",
            custom_parts=(),
            custom_pcb_cm2=0.0,
            prototype_spins=1,
            prototype_only=True,
        ),
        Archetype(
            key="sensor_instrument",
            label="Sensor instrument (mixed-signal)",
            segment="startup",
            units_per_year=4000,
            product_life_years=3,
            rates=SMALL_BATCH,
            cots_parts=(
                Part("32-bit microcontroller", 0.90, 32, 5, "RISC-V core + SRAM + ROM/flash interface"),
                Part("16-24 bit ADC", 2.80, 16, 4, "sigma-delta / SAR ADC"),
                Part("instrumentation amplifier", 1.20, 8, 4, "programmable-gain front end"),
                Part("voltage reference", 0.50, 3, 2, "bandgap reference"),
                Part("LDO regulator", 0.12, 5, 2, "LDO + power-on reset"),
                Part("crystal", 0.12, 2, 2, "trimmed RC oscillator"),
                Part("LED / relay driver", 0.35, 8, 2, "high-current output drivers"),
                Part("USB-serial bridge", 0.45, 16, 3, "USB full-speed PHY"),
                connector,
            ),
            cots_pcb_cm2=20.0,
            tile="half",
            delivered_as="cob_module",
            custom_parts=(connector, Part("input protection / filter", 0.05, 4, 4)),
            custom_pcb_cm2=12.0,
        ),
        Archetype(
            key="fpga_product",
            label="Product that ships an FPGA today",
            segment="startup",
            units_per_year=4000,
            product_life_years=3,
            rates=SMALL_BATCH,
            cots_parts=(
                Part("iCE40UP5K-class FPGA", 6.50, 48, 10, "customer logic as standard cells", checked=True),
                Part("configuration flash", 0.30, 8, 1, "mask ROM / carrier flash"),
                Part("oscillator", 0.25, 4, 1, "trimmed RC oscillator"),
                Part("core + I/O regulators (2)", 0.25, 10, 4, "LDO + power-on reset"),
                connector,
            ),
            cots_pcb_cm2=12.0,
            tile="half",
            delivered_as="cob_module",
            custom_parts=(connector,),
            custom_pcb_cm2=10.0,
        ),
        Archetype(
            key="simple_toy",
            label="Light-and-sound toy",
            segment="volume",
            units_per_year=300_000,
            product_life_years=2,
            rates=VOLUME,
            cots_parts=(
                Part("8-bit microcontroller", 0.03, 6, 1, "small controller + mask ROM", checked=True),
                Part("audio amplifier", 0.07, 8, 3, "class-D speaker driver"),
                Part("LED drive transistors (4)", 0.02, 12, 4, "high-current output drivers"),
                connector,
            ),
            cots_pcb_cm2=8.0,
            tile="quarter",
            delivered_as="bare_die",
            custom_parts=(connector, Part("supply decoupling", 0.0, 0, 2)),
            custom_pcb_cm2=5.0,
            die_attach_usd=0.04,
        ),
        Archetype(
            key="consumer_sensor",
            label="Consumer sensor device (scale, thermometer)",
            segment="volume",
            units_per_year=300_000,
            product_life_years=2,
            rates=VOLUME,
            cots_parts=(
                Part("32-bit microcontroller", 0.13, 20, 3, "RISC-V core + SRAM + ROM/flash interface", checked=True),
                Part("bridge / sensor ADC", 0.22, 16, 4, "sigma-delta / SAR ADC"),
                Part("LCD segment driver", 0.12, 48, 2, "LCD segment driver"),
                Part("LDO regulator", 0.03, 3, 2, "LDO + power-on reset"),
                Part("capacitive touch controller", 0.08, 8, 2, "capacitive touch sensing"),
                connector,
            ),
            cots_pcb_cm2=12.0,
            tile="quarter",
            delivered_as="bare_die",
            custom_parts=(connector, Part("supply decoupling", 0.0, 0, 3)),
            custom_pcb_cm2=8.0,
            die_attach_usd=0.06,
        ),
    )


def block_priorities(archetypes: tuple[Archetype, ...]) -> list[tuple[str, int, float, int]]:
    """IP blocks ranked by how much catalogue cost they remove per unit across the archetypes."""
    used: dict[str, list[tuple[float, int]]] = defaultdict(list)
    for a in archetypes:
        per_block: dict[str, tuple[float, int]] = defaultdict(lambda: (0.0, 0))
        for p in a.cots_parts:
            if p.block:
                usd, n = per_block[p.block]
                per_block[p.block] = (usd + p.unit_usd + p.support_passives * a.rates.passive_usd, n + 1 + p.support_passives)
        for block, v in per_block.items():
            used[block].append(v)
    rows = [(b, len(v), sum(x[0] for x in v), sum(x[1] for x in v)) for b, v in used.items()]
    return sorted(rows, key=lambda r: (-r[1], -r[2]))


def print_report(archetypes: tuple[Archetype, ...] = default_archetypes()) -> None:
    results = [compare(a) for a in archetypes]
    print("Universal Foundries — Custom Chip vs. Off-the-Shelf Build, by Customer")
    print("Design engineering is assumed to cost the customer nothing (AI + free tested IP). Part lists are illustrative.\n")

    print("--- 1. Total build cost per unit ---")
    hdr = (
        f"{'Product':<44s}{'Units/yr':>9s}{'Catalogue':>11s}{'Custom':>9s}{'Saving':>9s}{'':>6s}"
        f"{'Parts':>10s}{'Joints':>12s}"
    )
    print(hdr)
    print("-" * len(hdr))
    for c in results:
        print(
            f"{c.label:<44s}{c.units_per_year:>9,d}{f'${c.cots_total_usd:,.2f}':>11s}{f'${c.custom_total_usd:,.2f}':>9s}"
            f"{f'${c.saving_usd:+,.2f}':>9s}{f'{c.saving_pct:+.0f}%':>6s}"
            f"{f'{c.cots.placements} -> {c.custom_rest_of_build.placements + 1}':>10s}"
            f"{f'{c.cots.joints} -> {c.custom_rest_of_build.joints}':>12s}"
        )
    print("Custom = our chip at its modelled price + what is still on the board + prototype spins spread over the product's life.")

    print("\n--- 2. Where the catalogue build's cost sits, and what the custom build leaves ---")
    hdr2 = f"{'Product':<44s}{'ICs':>8s}{'Passives':>10s}{'Board':>8s}{'Assembly':>10s}{'Part nos':>10s}{'Program':>9s}{'| Rest of custom':>18s}"
    print(hdr2)
    print("-" * len(hdr2))
    for c in results:
        b = c.cots
        print(
            f"{c.label:<44s}{f'${b.parts_usd:.2f}':>8s}{f'${b.passives_usd:.2f}':>10s}{f'${b.pcb_usd:.2f}':>8s}"
            f"{f'${b.assembly_usd:.2f}':>10s}{f'${b.part_number_overhead_usd:.2f}':>10s}{f'${b.programming_usd:.2f}':>9s}"
            f"{f'${c.custom_rest_usd:.2f}':>18s}"
        )

    print("\n--- 3. The chip price that wins ---")
    hdr3 = f"{'Product':<44s}{'Must be under':>14s}{'Our price':>11s}{'Our direct':>12s}{'Spins/unit':>12s}{'Verdict':>30s}"
    print(hdr3)
    print("-" * len(hdr3))
    for c in results:
        verdict = (
            "not a cost decision"
            if c.chip_price_usd == 0.0
            else "wins at our price"
            if c.wins_at_price
            else "wins only near direct cost" if c.wins_at_direct_cost else "loses on cost"
        )
        print(
            f"{c.label:<44s}{f'${c.breakeven_chip_price_usd:,.2f}':>14s}{f'${c.chip_price_usd:,.2f}':>11s}"
            f"{f'${c.chip_direct_usd:,.2f}':>12s}{f'${c.nre_per_unit_usd:,.3f}':>12s}{verdict:>30s}"
        )

    print("\n--- 4. Which free IP blocks remove the most from catalogue builds ---")
    hdr4 = f"{'IP block':<44s}{'Products':>9s}{'$ removed':>11s}{'Parts removed':>15s}"
    print(hdr4)
    print("-" * len(hdr4))
    for block, n, usd, parts in block_priorities(archetypes):
        print(f"{block:<44s}{n:>9d}{f'${usd:,.2f}':>11s}{parts:>15d}")
    print("$ and parts removed are summed over one unit of each product that uses the block.")


def main() -> int:
    parser = argparse.ArgumentParser(description="Custom chip vs. off-the-shelf build cost, by customer archetype.")
    parser.add_argument("--json", action="store_true", dest="as_json")
    args = parser.parse_args()
    if args.as_json:
        print(json.dumps([asdict(compare(a)) for a in default_archetypes()], indent=2))
        return 0
    print_report()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
