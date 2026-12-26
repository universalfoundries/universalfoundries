# Operating & Business Models

> **Status: Draft / Exploratory (Recalibrated December 2026 against public SEC/exchange filings).** Default values in [`assumptions.json`](assumptions.json) are grounded in [`docs/economics-benchmarks.md`](../docs/economics-benchmarks.md) and [`docs/fab-deals-and-targets.md`](../docs/fab-deals-and-targets.md), and remain transparent starting hypotheses for open critique — not quotes, budgets, or commitments.

## Models Included

### 1. Fab-Level Capacity Archetypes (`foundry_model.py` + `assumptions.json`)
Evaluates three capacity archetypes on a consistent annual accounting basis:

1. **Hosted / Partner-Lab Shared Runs (`hosted_shuttle`)**
   - No fab ownership; pools multiple teams onto shared process-variation reticles at partner prototyping labs/shuttles.
   - Tests the workflow, data schema, and independent replication at ~$1.6M/year scale.
2. **US / Western Acquired 200 mm Legacy Fab (`acquired_200mm_fab`, 20k WSPM)**
   - Acquires an operating ~130–180 nm planar CMOS/BCD 200 mm line with existing staff (600 FTEs @ $135k loaded), anchor commercial wafer contracts ($1,050/w ASP), and an ATS/NRE process-development tier ($20M/yr), reserving 15% of active capacity for open process experiments.
   - Grounded in SkyWater Fab 25 (FY25 10-K), Polar Semiconductor (MN), X-FAB, and Tower benchmarks.
3. **Overseas Sovereign-Backed 200 mm Fab (`sovereign_public_fab`, 30k WSPM)**
   - Models an overseas government-backed 30k WSPM 200 mm facility (baseline calibrated to SE Asia / X-FAB Kuching / SilTerra / VIS cost levels, with regional sensitivity sweeps for Taiwan, Japan, and Western Europe) where public grants cover 80% of upfront capex and provide a multi-year operating subsidy, enabling a 40% open-research capacity share.

### 2. Standardized-Tile MPW ("JLCPCB of Semiconductors") Model (`mpw_model.py` + `mpw_assumptions.json`)
Models reticle tile geometry, three photomask strategies (external full set vs. external 4× MLM, which fits about 14 tiles, vs. captive in-house laser mask writer), the zero-idle-silicon self-improvement flywheel (unsold tiles → foundry experiments), and scale-up ramps from 12 to 500 shuttles/year including small-batch graduation reorders. See [`docs/mpw-business-model.md`](../docs/mpw-business-model.md).

### 3. Standardized Die-Size & Packaging Trade Study (`die_size_trade.py`)
Evaluates 2.0–6.0 mm square die candidates across 22×22 steppers, 25×33 Nikon scanners, and 26×33 ASML/Canon scanners (with 80 µm saw street), JEDEC QFN-32/48/64/88 exposed-pad & wire-bond geometry, Stapper Negative Binomial yield, and 25-wafer KGD economics. See [`docs/die-size-trade-study.md`](../docs/die-size-trade-study.md).

### 4. Complete End-to-End Cost per Delivered QFN-48 Die (`cost_per_die.py`)
Models every cost bucket from GDS intake through captive SLX masks, 25-wafer cassette processing, universal KGD probing, mechanical blade dicing, zero-NRE QFN-48 packaging/final test, and fixed fab/mask-shop allocations across order qty, raw yield, and shuttle cadence. Section 5 of the report prices a 1,000-chip order as QFN-48, bare die or WLCSP, with and without foundry test (bare-die and WLCSP inputs are placeholders). See [`docs/cost-per-die.md`](../docs/cost-per-die.md).

### 5. Go-To-Market Small-Volume Production Ladder (`gtm_ladder.py`)
Models the transition from $20–$35/chip prototyping to **$3–$5/chip small-volume production** (benchmarked on a 10,000-unit drone maker at a $100 BOM) via Trickle-Fill in unsold MPW shuttle slots, 4-customer shared production reticles, and dedicated 63-tile full-cassette re-orders. See [`docs/gtm-production-ladder.md`](../docs/gtm-production-ladder.md).

### 6. Early-Loading Gap & Member Commitments (`loading_model.py`)
Runs an illustrative five-year shuttle ramp through `mpw_model.py`, measures the cash gap against three fab fixed-cost floors, and sizes the founding-member minimum-purchase commitments that would cover it (per member, and as a share of fab capacity). Inputs live under `early_loading` in [`mpw_assumptions.json`](mpw_assumptions.json). See [`docs/ownership-and-early-loading.md`](../docs/ownership-and-early-loading.md).

### 7. Sub-Tiles on a Carrier Module (`subtile_plan.py`)
Re-runs the early-loading ramp with half and quarter tiles on a chip-on-board carrier and three customer segments (hobbyists/universities/clubs, startups and small businesses, volume products) in place of v1's single customer and wafer graduation. Reports revenue, contribution, wafers and the five-year gap by demand multiplier, margin by segment, and the multiplier at which the proposal is no worse than v1. Sub-tile geometry is in `die_size_trade.py`; unit costs are section 6 of `cost_per_die.py`. See [`docs/subtile-carrier-plan.md`](../docs/subtile-carrier-plan.md).

### 8. Custom Chip vs. Off-the-Shelf Build (`bom_compare.py`)
Prices five example products both ways (catalogue parts, or one custom chip plus what is left on the board) with design engineering set to zero, and reports the saving, the chip price needed to win, and a ranking of IP blocks by catalogue cost and parts removed. See [`docs/build-cost-comparison.md`](../docs/build-cost-comparison.md).

### 9. Design Starts to Fill a Fab (`gf_fill_model.py` + `gf_fill_assumptions.json`)
Reconstructs Tim 'mithro' Ansell's public spreadsheet of GlobalFoundries wafer capacity and design-start funnel, checks its totals against reported FY2025 results, and applies its funnel and ours to 5k, 20k and 54k WSPM fabs. See [`docs/filling-a-fab.md`](../docs/filling-a-fab.md).

### 10. Customer Mix & Break-Even Slot Price (`customer_mix_model.py`)
Prices wafer customers by size and solves for the shuttle slot price that covers each fab fixed-cost floor with a given number of larger customers. Inputs live under `customer_mix` in [`mpw_assumptions.json`](mpw_assumptions.json). See [`docs/filling-a-fab.md`](../docs/filling-a-fab.md) §5.

### 11. Five-Year Ramp with Multi-Year Reorders (`reorder_ramp.py`)
Re-runs the early-loading ramp with each year's designs tracked as a cohort: lower conversion, a delay before the first order, several years of reorders, a fab capacity cap, and demand shortfalls. See [`docs/market-evidence.md`](../docs/market-evidence.md) §7.

### 12. Merchant-Foundry Demand Test (`demand_test.py`)
Costs a two-year test of four bought shuttles, then finds the design volume or contracted wafers at which owning a fab beats buying. Inputs live under `demand_test` in [`mpw_assumptions.json`](mpw_assumptions.json). See [`docs/demand-test.md`](../docs/demand-test.md).

### 13. Own Mask Shop, Rented Wafer Line (`mask_shop_model.py`)
Compares buying masks and wafers, owning a mask shop but buying wafers, and owning both. Reports break-even volumes, cost per design and days saved, using the mask-shop figures in [`mpw_assumptions.json`](mpw_assumptions.json). See [`docs/mask-shop-first.md`](../docs/mask-shop-first.md).

### 14. Open Fab Budget and What It Buys (`public_fab_budget.py` + `public_fab_assumptions.json`)
Adds up the capital, build-phase and running costs of the open fab in five locations, for our 85-tool plan in an existing cleanroom running up to 360 five-wafer runs a year (or `--buy-5000` for the earlier 5,000-wafer bought-fab plan), then reports the support needed and the support per design at four demand levels. Guesses are marked. See [`docs/public-fab-budget.md`](../docs/public-fab-budget.md).

### 15. Demand from the Top Down (`maker_demand.py` + `maker_demand_assumptions.json`)
Estimates demand in the years the fab would operate, by projecting Tiny Tapeout's recorded growth rates and asking how few people would fill the fab. Reports runs needed, the most the fab can make, and support. Guesses are marked. See [`docs/maker-demand.md`](../docs/maker-demand.md).

### 16. Three Chip Offers (`chip_offers.py`)
Prices the $100, $500 and $2,500 offers on 5-wafer runs of 3.3 V chips at 180 nm (`--50-wafer` for the earlier 50-wafer offer), and supplies them to the budget and demand models. See [`docs/maker-demand.md`](../docs/maker-demand.md) and [`docs/cost-per-die.md`](../docs/cost-per-die.md).

### 17. Money by Process Node (`node_tradeoff.py` + `node_tradeoff_assumptions.json`)
Compares opening cost, yearly cost, mask cost and turnaround from 180 to 28 nm. See [`docs/node-tradeoff.md`](../docs/node-tradeoff.md).

### 18. Building from Used Tools (`used_tool_fab.py` + `used_tool_fab_assumptions.json`)
Prices the 85 used 200 mm tools of our current plan (or `--82-tool` for the earlier 1,500 wafer-a-month reference list that `fab_optimizer.py` scales from), adds the cleanroom and installation, and swaps the result into the budget. Compares an existing and a new cleanroom, and shows what changes when AI does most of the desk work (61 to 91 staff). See [`docs/used-tool-fab.md`](../docs/used-tool-fab.md).

### 19. Draft Process Flow (`process_flow.py` + `process_flow.json`)
Lists our draft steps and optional modules, maps them to public sources (SKY130, GF180MCU and Berkeley), and counts masks and tool visits. The tool plans and budgets still use `process_flow_first_draft.json`. See [`docs/process-flow.md`](../docs/process-flow.md).

### 20. Optimized Tool Set & 30-Day Turnaround Suite (`fab_optimizer.py`, `fab_line_sim.py`, `turnaround_levers.py`, `turnaround_outlook.py`, `voltage_menu.py`, `run_size.py`, `fast_fab.py`, `safer_fab.py`, `fab_staffing.py`, `fab_tour_plan.py`, `wiring_tile.py`)
Finds the cheapest set of used tools that meets a turnaround goal (`fab_optimizer.py`), follows every run through the line with random breakdowns (`fab_line_sim.py`), tests turnaround levers and real-fab paces (`turnaround_levers.py`, `turnaround_outlook.py`), skips unused voltage steps (`voltage_menu.py`), sweeps 5-to-50 wafer run sizes (`run_size.py`, `fast_fab.py`), applies evidence-checked setup/hold/outage inputs to reach the 85-tool baseline (`safer_fab.py`), staffs the 24/7 line by role (`fab_staffing.py`), checks the repair crew against public figures (`repair_crew.py`), generates the 1:1 3D concept-fab and Pocatello floorplan (`fab_tour_plan.py`), and checks the postponed wiring-only array (`wiring_tile.py`). See [`docs/optimized-plan.md`](../docs/optimized-plan.md), [`docs/fifty-chips-thirty-days.md`](../docs/fifty-chips-thirty-days.md), [`docs/small-fab-evidence.md`](../docs/small-fab-evidence.md), [`docs/fab-staffing.md`](../docs/fab-staffing.md), and [`docs/fab-walkthrough.md`](../docs/fab-walkthrough.md).

### 21. Days Against Cost per Chip (`speed_curve.py`)
Simulates runs of 5 to 50 wafers in the 85-tool plan, and 5- and 10-wafer runs mixed in one line, then prices each. See [`docs/speed-curve.md`](../docs/speed-curve.md).

### 22. First Process Experiment (`first_experiment.py`)
Works out what one shared well does to turn-on voltage under three gate oxides, how many repeat wafers we need, and a rough cost from published lab rates. See [`docs/first-experiment.md`](../docs/first-experiment.md).

### 23. Spare Parts & Donor Carcasses (`spare_parts.py` + `spare_parts_assumptions.json`)
Maps the 85 live tools into 15 standardized chassis families backed by 18 unhooked as-is donor carcasses in dry warehouse storage and a 62-unit pre-tested subassembly pool, and compares cost, cleanroom floor space, and 5-/10-wafer turnaround against shelf wear-spares only or buying 91 live tools. See [`docs/spare-parts.md`](../docs/spare-parts.md).

### 24. Four-Way Wet Benches & Omitted Auxiliary Tools (`equipment_gaps.py`)
Partitions all wet-clean visits across Stanford EE410's four contamination classes (`wbdiff`, `wbnonmetal`, `wbsilicide`, `wbmetal`), adds three 200 mm auxiliary tool groups from Intel's surplus catalog (post-AlCu solvent spray, DUV resist photostabilizer, and clean/metal cassette washers), and checks turnaround, capex/opex, and Pocatello `Fab 10` floor fit up to 95 tools. See [`docs/equipment-gaps.md`](../docs/equipment-gaps.md).

### 25. Brownfield Shells, Cold Restart & Excess-Building Carry (`brownfield_sites.py` + `brownfield_sites_assumptions.json`)
Compares Pocatello, ID (<1 yr cold, 554k sq ft) and Eugene, OR (~18 yrs cold, 1.19M sq ft) against a right-sized new building and leased carve-out across OpenStreetMap footprints, published Idaho Power Schedule 19 and EWEB Schedule G-3 tariffs, mothballed vs. conditioned excess-shell carry, and 10-year NPV. See [`docs/eugene-and-brownfield-costs.md`](../docs/eugene-and-brownfield-costs.md).

### 26. Places to Build (`north_america_sites.py`)
Compares the cost of our 85-tool fab in Quebec, Mexico, Malaysia, India and Southeast Asia with Pocatello and a new US building, and how the gap changes as AI cuts staff. Only pay, power and other yearly costs differ by country. See [`docs/north-america-sites.md`](../docs/north-america-sites.md) [`docs/where-to-build.md`](../docs/where-to-build.md) and [`docs/malaysia-and-mexico.md`](../docs/malaysia-and-mexico.md).

### 27. Four-Rung 5-Wafer / 20-COB Product Ladder & Fab Profitability (`product_ladder.py`)
An option under study, not the current plan. Models unit costs, smart-KGD prober hours, mixed-queue turnaround, single-SLX plate limits, and annual operating cash-flow break-even when daily shuttles ship 20 tested `0.1"` castellated COB modules on priority 5-wafer runs and graduate designs into daily 5-wafer shuttle infill (`$0` mask/wafer NRE) and background 25-wafer shared or dedicated production cassettes (`Bay 1` `N₂`-vault re-orders). See [`docs/product-ladder.md`](../docs/product-ladder.md).

### 28. Robots in the Fab (`robot_ready.py`)
Estimates how many robots could load the tools, what they might cost, and which jobs the staff do. See [`docs/robot-ready-fab.md`](../docs/robot-ready-fab.md).

### 29. Pocatello Operating Break-Even, Donated Tools & Overseas Decision Gates (`pocatello_breakeven.py`)
Separates Pocatello's default US model penalty into inherited coastal/5,000-WSPM benchmark padding vs. bottom-up Idaho costs (2025 Idaho Dept. of Labor OEWS wages for the Pocatello MSA, Idaho Power Schedule 19, Idaho Code § 63-3622NN / § 63-602NN exemptions, and detached warehouse subleasing), prices four used/donated/in-place equipment tiers on opening capex separately from base annual opex, evaluates annual operating net cash flow across both the 10-wafer standard baseline and the 5-wafer / 20-COB product-ladder option at ≤ 70% fill, and defines six falsifiable go/no-go gates for moving overseas. See [`docs/pocatello-breakeven.md`](../docs/pocatello-breakeven.md).

### 30. Five-Year Donor Operating Plan: Idaho vs. Overseas (`donor_summary.py`)
Computes pre-opening capital (with Strategy B deep spares and donated/in-place US IDM tools) plus Operating Years 1–5 gross running costs, earned chip net contribution, net donor operating grants, Year-5 operating surplus, and public-good support per design in two versions — Version A (Pocatello, ID) and Version B (Kulim, Malaysia) — across full ramp, 4-rung graduation, and half-demand downside. Drives the strict 2-page PDF (`whitepaper/build_donor_pdf.py`). See [`docs/donor-executive-summary.md`](../docs/donor-executive-summary.md).

## Running the Models

```bash
# Fab archetype comparison (pre-AI baseline)
python3 models/foundry_model.py

# Apply Phase 1-2 AI instrumentation & control-plane retrofit uplift
python3 models/foundry_model.py --ai-uplift

# Include utilization, ASP, regional labor, AI retrofit, and shuttle-pooling sensitivity tables
python3 models/foundry_model.py --sensitivity

# Standardized-tile MPW unit economics & 12 -> 500 shuttles/yr scale-up ramp
python3 models/mpw_model.py --scale

# Early-loading cash gap & member minimum-purchase commitments
python3 models/loading_model.py

# Die-size & packaging trade study
python3 models/die_size_trade.py

# Cost per delivered die, by order size and package
python3 models/cost_per_die.py

# Small-volume production ladder
python3 models/gtm_ladder.py

# Run the sub-tile & three-customer-segment plan
python3 models/subtile_plan.py

# Compare a custom chip with an off-the-shelf build
python3 models/bom_compare.py

# Run the design-starts-to-fill-a-fab model
python3 models/gf_fill_model.py

# Which customer mix covers fab fixed cost
python3 models/customer_mix_model.py

# Five-year ramp with later, multi-year reorders and demand shortfalls
python3 models/reorder_ramp.py

# Merchant-foundry demand test: cost, and when a fab beats buying wafers
python3 models/demand_test.py

# Own the mask shop, rent the wafer line: break-even volumes and days saved
python3 models/mask_shop_model.py

# Pocatello operating break-even, donated/in-place 200 mm tools & overseas decision gates
python3 models/pocatello_breakeven.py

# Five-year donor operating plan: Idaho vs. Overseas
python3 models/donor_summary.py

# Output JSON for plotting or notebooks
python3 models/foundry_model.py --json
python3 models/mpw_model.py --json

# Test a private local scenario (gitignored via *.local.json)
cp models/assumptions.json models/my-scenario.local.json
python3 models/foundry_model.py --assumptions models/my-scenario.local.json --sensitivity
```

## Key Assumptions We Want Fab Engineers to Challenge

1. **Staffing & fixed opex floor at 6,000–10,000 WSPM:** Are 190–260 FTEs, $10M–$14M utilities, and $9M–$12M tool maintenance/spares realistic for a 24/7 mature-node 200 mm line running mixed commercial + R&D splits?
2. **R&D disruption penalty (`extra_variable_cost_per_open_wafer_usd` + utilization drag):** Custom splits consume disproportionately more engineering time, qualification wafers, and chamber-cleaning downtime than standard commercial lots. How should we model the true throughput penalty of process experiments on a mixed-use line?
3. **Sustaining capex & environmental liabilities:** Legacy 200 mm tools (steppers/scanners, implanters, wet benches) face obsolescence and spare-parts cliffs. What sustaining capex reserve is realistic over a 10-year horizon?
4. **Regional opex differences:** For overseas / government-backed scenarios (e.g., Europe, Japan, Taiwan, Southeast Asia, Middle East), how do loaded fab-staff salaries, electricity/UPW rates, and public grant structures shift the breakeven curve?
5. **Mask-set accounting:** In `hosted_shuttle`, each run includes an explicit mask-set budget (`mask_set_cost_per_run_usd`). In the two 200 mm fab archetypes, `Allocated full cost / open lot` reflects pro-rata fab fixed opex plus wafer variable cost, excluding custom photomasks (which range from $0 on mask-free process splits to $10k–$100k+ depending on custom layer count).
