# Universal Foundries

> **Status: Draft / Exploratory.** Nothing in this repository is a commercial quote, legal/tax advice, or a commitment by any organization. All economic figures are parameterized assumptions or cited public precedents intended for open critique.

**Universal Foundries** is an open exploration of what an **agent-native, open-access semiconductor foundry** could look like — technically, operationally, economically, and legally.

**Why now:** AI is democratizing silicon engineering. As AI tools collapse the cost and team size required to design real chips, a massive **long tail of hardware creativity** is emerging — from indie builders and domain scientists to specialized startups. To potentiate that creativity, physical fabrication has to evolve from slow, high-volume commercial queues into fast, affordable runs of about ten wafers, shared by many customers — built on an open PDK, forkable process recipes, and a self-improving AI-instrumented fab.

**The current goal:** about 150 working chips, a month after a run closes, from [standard runs of 10 wafers](docs/speed-curve.md). [Express runs of 5](docs/fifty-chips-thirty-days.md) would give at least 50 chips within 30 days. We start with 3.3 V chips.

**Our design kit** is in its own repository: [UF180](https://github.com/universalfoundries/uf180), an early preview.

## Repository Map

| Path | What's inside |
|---|---|
| [`SCOPE.md`](SCOPE.md) | Public vs. confidential/NDA boundary, citation discipline, and what never enters this repo |
| [`docs/vision.md`](docs/vision.md) | **Core thesis:** an open, nonprofit, AI-run fab can learn faster and deliver sooner; turnaround first, open data and free IP second, and what would prove it wrong |
| [`docs/mpw-business-model.md`](docs/mpw-business-model.md) | **"JLCPCB of Semiconductors" model:** standardized-tile MPW aggregation, zero-idle-silicon self-improvement flywheel, mask-writer economics, graduation ladder, and the JLC prospectus evidence on where small-order profit comes from |
| [`docs/die-size-trade-study.md`](docs/die-size-trade-study.md) | **Die-size & packaging trade study:** cross-fleet 200 mm stepper/scanner packing, JEDEC QFN-48 wire-bond geometry, saw kerf, gate/SRAM density, and yield (`3.48 × 3.48 mm` optimum) |
| [`docs/cost-per-die.md`](docs/cost-per-die.md) | **Complete cost per QFN-48 die (<30-day turn):** itemized GDS-to-packaged-chip cost stack across order qty, yield, and shuttle scale |
| [`docs/gtm-production-ladder.md`](docs/gtm-production-ladder.md) | **Go-To-Market production ladder (10k-drone example):** Trickle-Fill in unsold shuttle slots ($1.38 direct / $4/chip price) → shared production reticles → dedicated full-cassette re-orders ($2.03 direct) |
| [`docs/lean-fab-strategy.md`](docs/lean-fab-strategy.md) | **Lean heterogeneous fab strategy:** donated vintage tools, low cassette automation, KGD-tolerant yield math, and Year 3–5 cleanroom humanoid tending |
| [`docs/mask-shop.md`](docs/mask-shop.md) | Captive 180/130 nm photomask shop physics, BOM, AI ADC / scrap-and-rewrite automation, template-mask analysis, and Merchant vs. ALTA vs. Mycronic SLX TCO crossover |
| [`docs/agent-architecture.md`](docs/agent-architecture.md) | Agent-native fab control plane and open control software for every tool: versioned experiment plans, bounded equipment APIs, independent safety interlocks, and wafer-lineage metrology |
| [`docs/ai-instrumentation.md`](docs/ai-instrumentation.md) | Deep research memo: retrofitting legacy 200 mm fabs with sensors/edge gateways, strangler-fig MES/APC modernization, and SEMI S2/E187/IATF 16949 rules |
| [`docs/fab-deals-and-targets.md`](docs/fab-deals-and-targets.md) | Research memo: 2017–2026 SEC-verified fab M&A precedents, live late-2026 acquisition targets, sovereign co-funding landscape, and cold-fab/PFAS risks |
| [`docs/private-equity-and-fabs.md`](docs/private-equity-and-fabs.md) | **Has private equity already tried this?** Twelve investor-led fab deals since 1998, why some won and others went bankrupt, what AI changes, and what it means for our plan |
| [`docs/economics-benchmarks.md`](docs/economics-benchmarks.md) | Primary-source 200 mm foundry opex benchmarks (SkyWater, X-FAB, Tower, VIS, Hua Hong, Polar, regional labor/utility/ASP/mask tables) |
| [`docs/governance.md`](docs/governance.md) | Public-interest governance, publication rights, sponsor non-veto, and sovereign / overseas government-funded options |
| [`docs/ownership-and-early-loading.md`](docs/ownership-and-early-loading.md) | **Open decisions for v2:** four ownership structures compared (nonprofit + subsidiary, joint venture, member consortium, for-profit purchase), the early-loading cash gap, and founding-member minimum-purchase commitments |
| [`docs/v2-disagreement-map.md`](docs/v2-disagreement-map.md) | **Where reviewers disagree with v1:** one row per contested claim, with both positions, what the models say, and the evidence that would settle it |
| [`docs/subtile-carrier-plan.md`](docs/subtile-carrier-plan.md) | **Proposal from review:** half and quarter tiles on a castellated 0.1" carrier module, three customer segments, and what that does to unit cost, the five-year ramp and fab loading |
| [`docs/build-cost-comparison.md`](docs/build-cost-comparison.md) | **The customer's decision:** custom chip against off-the-shelf parts for five example products, the chip price that wins, and which free IP blocks to build first |
| [`docs/filling-a-fab.md`](docs/filling-a-fab.md) | **How many design starts fill a fab:** a reconstruction of Tim 'mithro' Ansell's GlobalFoundries wafer spreadsheet, checked against reported results and compared with our conversion assumptions; plus which customer mix pays for low-cost access |
| [`docs/market-evidence.md`](docs/market-evidence.md) | **What public sources say about our weakest numbers:** shuttle demand, prototype-to-production conversion, reorder life, wafer price and bumping cost, and what they do to the five-year cash gap |
| [`docs/demand-test.md`](docs/demand-test.md) | **Proposed first phase:** four shuttles on bought wafers for about $2M, testing demand and who will fund open process research, with what an open fab costs beyond buying wafers |
| [`docs/mask-shop-first.md`](docs/mask-shop-first.md) | **Option under study:** own the mask shop and rent the wafer line, with break-even volumes, days saved, and reviving an old mask writer as the first hardware project |
| [`docs/public-fab-budget.md`](docs/public-fab-budget.md) | **What the open fab costs and buys:** one budget by location and demand, treating yearly support as funding for a public good |
| [`docs/donor-executive-summary.md`](docs/donor-executive-summary.md) | **Two-page donor executive summary ([PDF](site/downloads/Universal-Foundries-Donor-Summary.pdf)):** five-year operating plan in two versions — Version A (Pocatello, Idaho brownfield + donated US IDM tools) vs. Version B (Kulim, Malaysia overseas hub), stage-gated from a $2M Phase 0 demand test |
| [`docs/public-value-evidence.md`](docs/public-value-evidence.md) | **Evidence of public value:** what open design kits have produced, how other fields value open data, and how many users we would need |
| [`docs/maker-demand.md`](docs/maker-demand.md) | **Who could fill the fab:** demand from the top down as AI makes design easier, how few people it takes, and when the fab runs out of room |
| [`docs/node-tradeoff.md`](docs/node-tradeoff.md) | **Money against ambition:** what each process node from 180 to 28 nm costs to open and run, and what it buys |
| [`docs/fab-shortlist.md`](docs/fab-shortlist.md) | **Which fab could we get:** what each candidate can make, whether it is available, and three ways forward |
| [`docs/pocatello-site.md`](docs/pocatello-site.md) | **An empty 180 nm fab in Idaho:** what is there, what we don't know, and what would worry us |
| [`docs/eugene-and-brownfield-costs.md`](docs/eugene-and-brownfield-costs.md) | **Two empty US fabs, and what oversized buildings cost to keep:** Pocatello (<1 yr cold, 554k sq ft) vs. Eugene, Oregon (~18 yrs cold, 1.19M sq ft), OSM footprints, hydro power tariffs, mothballing drag, and 10-year NPV against building new |
| [`docs/robot-ready-fab.md`](docs/robot-ready-fab.md) | **A fab ready for robots:** whose work robots would do, what exists today, and 12 design rules to follow from the start |
| [`docs/where-to-build.md`](docs/where-to-build.md) | **Idaho, Southeast Asia or India?** The best case for each, what it costs, who would pay, and what would change our minds |
| [`docs/north-america-sites.md`](docs/north-america-sites.md) | **Could we build in Canada or Mexico?** What is there, rough costs, AI access, tariffs, and what cleanroom might cost to rent |
| [`docs/malaysia-and-mexico.md`](docs/malaysia-and-mexico.md) | **Malaysia or Mexico, up close.** Real sites, import rules, tariffs, power, pay and partners in each |
| [`docs/pocatello-breakeven.md`](docs/pocatello-breakeven.md) | **What it takes to break even in Pocatello — and what would force us overseas:** official 2025 Idaho OEWS wages, cleanroom tax exemptions, donated/in-place 200 mm equipment tiers, 10-wafer & 5-wafer/20-COB operating matrix, and six go/no-go overseas gates |
| [`docs/used-tool-fab.md`](docs/used-tool-fab.md) | **Building from used tools:** what our 85-tool, 10-wafer fab needs and costs in an existing or new cleanroom, and how it compares with real projects |
| [`docs/optimized-plan.md`](docs/optimized-plan.md) | **The optimized fab plan:** the cheapest tool set that brings nine runs in ten back within 60 days, simulated run by run, and what might be donated |
| [`docs/turnaround-levers.md`](docs/turnaround-levers.md) | **What would shorten turnaround most:** levers simulated one by one and together, and whether we can beat 60 days at real fabs' pace |
| [`docs/voltage-menu.md`](docs/voltage-menu.md) | **A menu by voltage:** which steps 1.8 V-only, 3.3 V-only and mixed chips can skip, and how many days that saves |
| [`docs/run-size.md`](docs/run-size.md) | **How small should a run be?** Turnaround, chips and cost for runs of 5 to 50 wafers |
| [`docs/fifty-chips-thirty-days.md`](docs/fifty-chips-thirty-days.md) | **Fifty chips in thirty days:** the tools, staff and money for 5-wafer runs of 3.3 V chips, and a plan for the days outside the line |
| [`docs/small-fab-evidence.md`](docs/small-fab-evidence.md) | **Does the 30-day plan survive the evidence?** What public sources say about small fast lots and old tools, and the 85 tools and spares it now needs |
| [`docs/speed-curve.md`](docs/speed-curve.md) | **Trading days for chips:** why 10 wafers is our standard run and 5 the express option, with days and cost per chip for each |
| [`docs/product-ladder.md`](docs/product-ladder.md) | **From twenty prototype modules to production (an option under study, not the current plan):** four-rung product ladder (5-wafer / 20-castellated-COB priority prototypes → daily 5-wafer shuttle infill → background 25-wafer shared & dedicated cassettes), mixed-queue turnaround, single-SLX plate budget, and annual fab operating break-even |
| [`docs/spare-parts.md`](docs/spare-parts.md) | **What the spare parts would cost:** standardizing 85 tools onto 15 chassis families, 18 unhooked donor carcasses in dry storage plus a 62-unit pre-tested module pool, and why deep spares beat buying 91 live tools |
| [`docs/equipment-gaps.md`](docs/equipment-gaps.md) | **Tools we may have missed, and splitting wet benches four ways:** Stanford four-class wet-bench separation (8–9 benches) plus post-metal solvent spray, UV resist cure, and cassette washers (94–95 tools, still fitting inside Pocatello `Fab 10`) |
| [`docs/fab-staffing.md`](docs/fab-staffing.md) | **How many people the fab needs:** staff by role, checked against real fabs |
| [`docs/wiring-only-tile.md`](docs/wiring-only-tile.md) | **Postponed study: the wiring-only tile.** Ready-made transistors with custom wiring. Buildable on paper, but not in our plan |
| [`docs/field-validation.md`](docs/field-validation.md), [`poll/`](poll/README.md) | **Parked for later: on-site poll & practitioner field checks.** Ready-to-enable Cloudflare D1 speed-vs.-chips poll and five 200 mm engineer / Pocatello–Eugene field-check templates (parked outside `site/` while the `wafer.space` poll runs) |
| [`docs/process-flow.md`](docs/process-flow.md) | **Our process flow, second draft:** 130 steps and 24 mask plates for transistors from 1.8 to 10 V, what public sources say about each choice, and how we would turn it into our own process |
| [`docs/first-experiment.md`](docs/first-experiment.md) | **Our first process experiment:** a two-stage test plan for a research lab, to find out whether 1.8 to 10 V transistors can share the same wells |
| [`docs/engineer-questions.md`](docs/engineer-questions.md) | **Questions for a fab engineer:** the answers that would change our plan most, starting with uptime and repair times for used tools |
| [`docs/engineer-question-research.md`](docs/engineer-question-research.md) | **What public sources say about those questions:** uptime, repairs, staffing and process choices, with links |
| [`docs/fab-walkthrough.md`](docs/fab-walkthrough.md) | **Walking through the concept fab:** dock-to-dock 12-bay `L1` plant and `B1` sub-fab walkthrough covering receiving, N₂ reticle vaults, the $12–25M in-house mask shop, the 85 used 200 mm tools of our main plan, tartan full/half/quad straight-scribe dicing, 0.1" COB castellated packaging, and outbound shipping |
| [`docs/ecosystem.md`](docs/ecosystem.md) | **Who already does this:** university labs, public institutes and shared shuttles compared on price, speed, demand and funding, and which gaps need a new fab |
| [`docs/review-guide.md`](docs/review-guide.md) | **How to review v1:** load the single-file Markdown whitepaper into an LLM, argue with it, and send back a structured feedback memo |
| [`docs/experiments.md`](docs/experiments.md) | Concrete starter process-experiment archetypes (transistor model gaps, free silicon-proven open IP, closed-loop agentic mask OPC/ILT, post-CMOS thin-film layers, antifuse memory, optical sensing) |
| [`models/`](models/README.md) | Parameterized Python operating & business models comparing hosted runs, acquired 200 mm legacy fabs, and government-backed public R&D fabs |
| [`site/`](site/README.md) | Static Three.js landing page and interactive 12-bay 3D Concept-Fab Simulacrum (`site/fab-tour.html`) for `universalfoundries.org` (3D floor + sub-fab tour, interactive tartan straight-scribe & 0.1" COB carrier workbench, Fill/Yield simulator, and economics tables) |
| [`whitepaper/`](whitepaper/build_pdf.py) | Reproducible Pandoc + WeasyPrint pipeline compiling `docs/*.md` and live Python model outputs into [`Universal-Foundries-Whitepaper.pdf`](site/downloads/Universal-Foundries-Whitepaper.pdf), [`Universal-Foundries-Whitepaper.md`](site/downloads/Universal-Foundries-Whitepaper.md), and the 2-page [`Universal-Foundries-Donor-Summary.pdf`](site/downloads/Universal-Foundries-Donor-Summary.pdf) ([`build_donor_pdf.py`](whitepaper/build_donor_pdf.py)) |
| [`.claude/`](.claude/skills/repo/SKILL.md), `.agents/` | Third-party repository-maintenance commands for coding agents, installed from [2AMLogic/repo](https://github.com/2AMLogic/repo); not part of the foundry work |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | How fab engineers, shuttle operators, researchers, and policy/funding contributors can challenge assumptions or propose RFCs |

## Quickstart: Run the Operating Models

Requires Python 3.11+ (standard library only, no external dependencies):

```bash
# Compare all three foundry archetypes side-by-side (baseline)
python3 models/foundry_model.py

# Compare with Phase 1-2 AI instrumentation & control-plane retrofit uplift
python3 models/foundry_model.py --ai-uplift

# Run utilization, ASP, regional labor, AI retrofit, and shuttle sensitivity sweeps
python3 models/foundry_model.py --sensitivity

# Run standardized-tile MPW ('JLCPCB of Semiconductors') unit economics & scale-up ramp
python3 models/mpw_model.py --scale

# Run standardized square die-size & QFN packaging trade study
python3 models/die_size_trade.py

# Run complete end-to-end cost-per-die breakdown for <30-day QFN-48 shuttles
python3 models/cost_per_die.py

# Run 10k-unit Go-To-Market production ladder (Trickle-Fill -> Shared -> Dedicated)
python3 models/gtm_ladder.py

# Run the early-loading cash gap & member minimum-purchase commitment model
python3 models/loading_model.py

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

# Open fab budget by location, and what the support buys
python3 models/public_fab_budget.py

# Price standardized donor carcasses & critical spare modules vs. buying 91 live tools
python3 models/spare_parts.py

# Stress-test 4-way wet-bench separation & 3 omitted Intel-surplus auxiliary tool groups
python3 models/equipment_gaps.py

# Compare Pocatello, ID vs. Eugene, OR brownfield shells, mothballing & cold-restart NPV
python3 models/brownfield_sites.py

# Four-rung 5-wafer/20-COB product ladder, mixed-queue turnaround & fab profitability
python3 models/product_ladder.py

# Pocatello operating break-even, donated/in-place 200 mm tools & overseas decision gates
python3 models/pocatello_breakeven.py

# Five-year donor operating plan: Version A (Idaho) vs. Version B (Overseas)
python3 models/donor_summary.py

# Output machine-readable JSON
python3 models/foundry_model.py --json
python3 models/mpw_model.py --json

# Run all model unit tests
python3 -m unittest discover -s models
```

## Open Questions We Want Help Stress-Testing

1. **Customers and the off-the-shelf alternative (the v2 agenda):** Are the three segments and their prices right, and does a custom chip beat catalogue parts for real products? See [`docs/subtile-carrier-plan.md`](docs/subtile-carrier-plan.md) and [`docs/build-cost-comparison.md`](docs/build-cost-comparison.md).
2. **Ownership and early loading (the v2 agenda):** Who should own the fab, and who signs purchase commitments large enough to cover fixed cost while the long tail ramps? See [`docs/ownership-and-early-loading.md`](docs/ownership-and-early-loading.md), and [`docs/review-guide.md`](docs/review-guide.md) for how to send feedback.
3. **Utilization & fixed opex floor:** At ~100–180 nm planar CMOS on 200 mm wafers, what minimum steady-state anchor utilization keeps an acquired legacy fab cash-flow neutral while reserving meaningful capacity for open process experiments?
4. **Sovereign / overseas public funding:** How can a government-funded or multilateral public R&D facility guarantee open publication and international researcher access while staying compliant with export controls and host-country industrial policy?
5. **Agent safety boundaries:** What is the minimal, auditable equipment-API / SECS-GEM sandbox that gives AI agents closed-loop experiment velocity without weakening hardware interlocks or operator authority?
6. **First 90-day validation:** What single shared process experiment on a partner nanofab or shuttle proves the model end-to-end (shared reticle, split wafers, independent replication, public recipe)?

Open an issue or PR if you have real-world fab engineering, process integration, metrology, shuttle operations, or public-R&D experience to bring to the table.

## Related Work

- [`mithro/foundry.api`](https://github.com/mithro/foundry.api) (Tim Ansell, Apache-2.0): design documents for an auction-scheduled, API-first open foundry, plus a sourced evidence collection on long-tail manufacturing economics. Our JLC figures in [`docs/mpw-business-model.md`](docs/mpw-business-model.md) are quoted from it.
- [GF Wafer Amounts & Potential Revenue Calculations](https://docs.google.com/spreadsheets/d/1eLbDCT1iBurjGtY66-iVoDc52vsslEMquDiXNEqv-rk/) (Tim Ansell): the spreadsheet reconstructed in [`docs/filling-a-fab.md`](docs/filling-a-fab.md).

## Licensing

This repository is dual-licensed:
- **Documentation, specifications, and prose (`docs/`, `*.md`, `models/assumptions.json`):** [CC-BY-4.0](LICENSE-CC-BY-4.0)
- **Software and model code (`models/*.py`, scripts, workflows):** [Apache-2.0](LICENSE-APACHE)

The installed tools in `.claude/` and `.agents/` are not covered by either; they are [MIT-licensed by 2AMLogic/repo](https://github.com/2AMLogic/repo/blob/main/LICENSE).

See [`LICENSE`](LICENSE) for details.
