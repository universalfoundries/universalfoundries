# Universal Foundries — Technical & Economic Whitepaper (Markdown edition)

> Generated 2026-12-26 from https://github.com/universalfoundries/universalfoundries (rev `722c3b5`). Status: Draft / Exploratory. Nothing herein is a commercial quote, legal/tax advice, or a commitment by any organization. License: CC-BY-4.0 (docs) / Apache-2.0 (code).

> Reviewing this with an LLM? Start at the last chapter, "Reviewing This Whitepaper with an LLM".

## Contents

- 1. Vision & Thesis
- 2. The 'JLCPCB of Semiconductors' MPW Business Model
- 3. Standardized MPW Die-Size & Packaging Trade Study
- 4. Complete Cost per Delivered QFN-48 Die (<30-Day Turn)
- 5. Go-To-Market Small-Volume Production Ladder (10k-Unit Example)
- 6. Lean Heterogeneous Fab Strategy & KGD Yield Math
- 7. Captive Automated 180/130 nm Photomask Shop
- 8. Agent-Native Fab Control Plane Architecture
- 9. AI Instrumentation & Control-Plane Modernization
- 10. Governance, Nonprofit + Subsidiary & Sovereign Funding
- 11. Ownership Structure & Early-Loading Commitments (Open Decisions for v2)
- 12. Starter Process-Experiment Archetypes
- 13. 200 mm Fab M&A Precedents & Acquisition Targets
- 14. Primary-Source 200 mm Operating Economics
- 15. v2 Disagreement Map
- 16. Sub-Tiles on a Carrier Module: Proposal & Planning Impact
- 17. Custom Chip or Catalogue Parts: The Customer's Decision
- 18. Filling a Fab: Design Starts & Production Customers
- 19. Market Evidence: Demand, Conversion, Price & Bumping
- 20. Demand Test: Shuttles on Bought Wafers First
- 21. Mask Shop First: Own the Masks, Rent the Line
- 22. The Low-Cost Silicon Ecosystem: Labs, Institutes & Shuttles
- 23. The Plan: A Small Fab Built from Used Tools
- 24. The Optimized Fab Plan
- 25. What Would Shorten Turnaround Most
- 26. A Menu by Voltage
- 27. How Small Should a Run Be?
- 28. Fifty Chips in Thirty Days
- 29. Does the 30-Day Plan Survive the Evidence?
- 30. Trading Days for Chips
- 31. From Twenty Prototype Modules to Production: A Four-Rung Product Ladder
- 32. What the Spare Parts Would Cost
- 33. Tools We May Have Missed, and Splitting Wet Benches Four Ways
- 34. How Many People the Fab Needs
- 35. Our Process Flow: Second Draft
- 36. Our First Process Experiment: Test Plan
- 37. Walking Through the Concept Fab
- 38. Open Fab Budget: What It Costs & What It Buys
- 39. Two-Page Donor Executive Summary: Five-Year Plan (Idaho vs. Overseas)
- 40. Who Could Fill the Fab
- 41. Evidence of Public Value
- 42. Which Process Node
- 43. Which Fab Could We Actually Get
- 44. An Empty 180 nm Fab in Pocatello, Idaho
- 45. Two Empty US Fabs, and What Oversized Buildings Cost to Keep
- 46. Could We Build in Canada or Mexico
- 47. Idaho, Southeast Asia or India
- 48. Malaysia or Mexico, Up Close
- 49. What It Takes to Break Even in Pocatello — and What Would Force Us Overseas
- 50. A Fab Ready for Robots
- 51. Questions for a Fab Engineer
- 52. What Public Sources Say About Those Questions
- 53. Reviewing This Whitepaper with an LLM
- Appendix: Live Python Model Outputs


---

<!-- Chapter 1. Vision & Thesis — docs/vision.md -->

# Vision: A Fab Everyone Can Improve

> **Status: Draft / Exploratory (rewritten 22 December 2026).** The thesis below is a belief to test, not a result.

> **Current plan:** a nonprofit, 200 mm, 180 nm fab [built from about 85 used tools in an existing cleanroom](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md), running shared runs of 10 wafers, with [5-wafer express runs](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md), on an open process we develop ourselves.

## The thesis

> **A fab that is open, nonprofit and run with AI can learn faster and deliver chips sooner than a closed one, because everyone can help improve it.**

We also believe nobody else is likely to build one. The closest we found is IHP in Germany, which has an open design kit but does not publish its recipe settings ([`ecosystem.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ecosystem.md)).

## Why now

AI is making chip design possible for small teams, scientists, students and individual builders. If AI does most of the design work from free, tested building blocks, making the chip becomes the slow part.

## The problems, in order

### 1. Chips take too long to come back

Tiny Tapeout users wait roughly 6 to 13 months. At that pace a designer gets one or two tries a year. **Turnaround is our main measure of success.**

| Step | v1 plan | At IHP's typical pace |
|---|---:|---:|
| Checks and mask data | 1 day | 1 day |
| Masks, in our own shop | 2 days | 2 days |
| Wafer processing, 24 mask layers | 18 days | 48 days |
| Test, dicing, packaging, shipping | 5 days | 5 days |
| **Total after a run closes** | **26 days** | **56 days** |

The v1 plan assumes 0.75 days a mask layer and gives no source for it. IHP's fact sheet gives about two. **We should aim for 60 days first and treat 30 as the ambition.** The [biggest levers](https://github.com/universalfoundries/universalfoundries/blob/main/docs/turnaround-levers.md) are express runs, wafers partly made in advance, and less waiting. These figures count 24 layers. The [first draft of our process](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md) needs 30 exposures, and our [simulation](https://github.com/universalfoundries/universalfoundries/blob/main/docs/optimized-plan.md) of it averages about 55 days in our own fab with 90 reliable tools, or 52 with 111 less reliable ones. Those averages leave out setup time, which makes 50-wafer runs much slower. [Runs of 5 wafers](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fifty-chips-thirty-days.md) could reach 30 days on paper for 3.3 V chips, if we also cut handling and holds; with [safer inputs and spare parts](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md), about 85 tools bring nine 3.3 V runs in ten back in 29 days, and all-voltage runs in 38 to 44. All of this needs runs to close often, or people wait for the next one to start. One route to 60 days without owning a fab is our own mask shop feeding a rented line ([`mask-shop-first.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop-first.md)).

### 2. Open process data and free IP are scarce

Designers and their AI tools need accurate device models, real measurements and proven blocks: regulators, oscillators, converters, memory. We would publish these, including the failures. Faster turnaround helps here too, because each block improves by being made, measured and fixed.

**The goal is access, and a fab is one means to it.** University labs, public institutes and shared shuttles already serve parts of this need. [`ecosystem.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ecosystem.md) sets out what they do and which gaps need a new fab.

## Why open could work better

Large chipmakers also use AI, with more data and money than we will have. AI alone is not our advantage. Being open could be:

1. **More people on each problem.** Outside engineers, students and AI agents can study the data and propose fixes.
2. **Customers can help.** Designers who see real process data can design around problems and report what failed.
3. **Freedom to optimize for speed.** Commercial fabs are paid to keep tools full, which makes wafers queue. A nonprofit can keep spare capacity so chips move quickly. That costs money, and someone has to fund it.
4. **Control software anyone can fix.** We want to replace the software on every tool with open software that people and AI can read and improve ([`agent-architecture.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/agent-architecture.md)).

5. **Old tools brought back to life.** Much 200 mm equipment is retired because its controls are obsolete or parts are scarce, not because the machine is worn out. Open software and shared repair knowledge could return it to use, here and at other labs.
6. **Room to try robots early.** We would design the floor, tool software and data for robots from the start, and share what we learn.

Points 5 and 6 are set out, with their limits, in [`lean-fab-strategy.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/lean-fab-strategy.md).

**Our models do not show this yet.** They credit AI with about $6–8M a year at an acquired fab, around 4% of its costs, mostly from better yield. They put no value on openness, faster turnaround, revived tools or robots. Our newer model adds a scenario, not a result, in which AI does most desk work and cuts staff two to three times ([`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md)).

## What would prove us wrong

- Outsiders look at the data but contribute little that helps.
- Tool vendors, a seller's licences or customer confidentiality keep the important data closed.
- Old tools, not slow decisions, turn out to limit the line.
- A closed fab matches our turnaround at a similar price.

**The first test needs no fab.** Publish a process dataset from a partner lab, then see whether outside teams and AI agents beat the lab's own engineers at predicting or improving the next run. See [`experiments.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/experiments.md).

## How it works

1. **Shared shuttles on standard tiles,** closing on a fixed schedule ([`mpw-business-model.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mpw-business-model.md)).
2. **Unused space does useful work:** test structures, process experiments and free IP blocks.
3. **Published recipes others can copy and change,** with wafer data and independent checks.
4. **AI agents plan and analyze; people and hardware keep control.** Engineers approve limits, operators can always stop the line, and safety interlocks stay independent ([`agent-architecture.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/agent-architecture.md)).

**Process development belongs here when it cuts the wait or improves the open data.** Research on new devices and materials may be worth supporting as a separate track. Whether it is a goal of this project is undecided.

## Three Paths to Physical Capacity

Owning a 200 mm fab is a multi-year capital undertaking, not a prerequisite for proving the workflow. This repository models three progressive (and potentially complementary) capacity archetypes:

1. **Hosted / Shuttle Process Runs (Near-term, 90-day validation):** Partner with existing open-silicon shuttle coordinators and academic/commercial prototyping labs to run bounded shared process experiments with public metrology and replication.
2. **Acquired 200 mm Legacy Fab (~100–180 nm planar CMOS):** Acquire an operating mature-node line with its existing staff and anchor commercial wafer contracts, reserving a defined share of wafer starts for open process research.
3. **Sovereign / Overseas Government-Backed Public R&D Facility:** Partner with a national or multilateral public R&D initiative willing to fund capital acquisition and baseline operating subsidies in exchange for open scientific infrastructure, workforce training, and domestic/international researcher access.

These were our first three options. **We now plan a fourth:** build a smaller fab from used tools.

See [`models/README.md`](https://github.com/universalfoundries/universalfoundries/blob/main/models/README.md) for the quantitative comparison across all three paths, and [`docs/governance.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/governance.md) for the governance and publication trade-offs of each.


---

<!-- Chapter 2. The 'JLCPCB of Semiconductors' MPW Business Model — docs/mpw-business-model.md -->

# The "JLCPCB of Semiconductors": Standardized-Tile MPW & Self-Improving Foundry Model

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [10-wafer runs on about 85 tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md).

> **Status: Draft / Core Business Model Hypothesis**

**The 26-day turnaround here is a goal, not a forecast.** Our [simulation](https://github.com/universalfoundries/universalfoundries/blob/main/docs/optimized-plan.md) averages about 55 days with 90 tools, if they prove reliable. On cautious assumptions it takes 111 tools to average 52, and the 82 in our budget average about 114.

## The Core Thesis

Most independent 200 mm fab acquisitions fail because they try to sell **commodity wafers** ($600–$1,200/wafer) into a market dominated by scaled Asian foundries and suffer catastrophic losses if utilization dips below ~65% (see [`docs/fab-deals-and-targets.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-deals-and-targets.md)).

**Universal Foundries explores a fundamentally different business model:** optimize the entire foundry — PDK, tooling, mask-making, wafer flow, probe, dicing, and packaging — for **high-frequency, standardized-tile Multi-Project Wafer (MPW) shuttles** serving long-tail semiconductor demand, while **filling every unused reticle slot with automated experiments that continuously improve the foundry.**

Just as JLCPCB turned custom PCBs from a slow, human-brokered, high-NRE ordeal into a fast, standardized, clockwork automated pipeline, an open-PDK standardized-tile foundry can turn custom silicon prototyping and small-batch production into a high-margin, self-service utility.

---

## 1. How Standardized Tiles Unlock Long-Tail Silicon Demand

Traditional foundries dislike small MPW customers because every custom tape-out requires manual CAD review, custom floorplanning, bespoke scribe/dicing maps, custom probe cards, and custom packaging — making sub-$20k orders uneconomic to service.

Standardization collapses per-customer onboarding cost toward zero:

1. **Fixed Tile Grid & Multi-Tile Spanning:** One canonical tile, **`3.48 × 3.48 mm`** (3.56 mm step pitch with the saw street), packed deterministically **7 × 9 = 63 to a reticle** on 25×33 mm and 26×33 mm scanner fields (36 on a 22×22 mm stepper). Sub-mm² projects share a carrier tile, and larger designs span 2×1 or 2×2 adjacent tiles. [`die-size-trade-study.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/die-size-trade-study.md) shows why this size is the optimum across the tool fleet.
2. **Standardized Physical & Test Harness:** Every tile inherits a validated seal ring, ESD clamp library, power-grid template, and standard padring / scan-chain footprint. That allows **one shared automated probe card** and **one shared dicing/packaging template** (e.g., bare-die waffle pack or standard QFN/QFP/BGA) across thousands of distinct customer designs.
3. **Zero-Touch Open-PDK Tape-Out Pipeline:** Customers run open-source EDA flows against the published open PDK (DRC, LVS, antenna, density fill, electrical rule checks). Validated GDSII/OASIS uploads automatically flow into reticle tiling, mask data prep (MDP), and scheduling with no human NRE quote cycle.
4. **Clockwork Cadence & Sub-30-Day Turnaround (Enable Real Silicon Iteration):** Conventional MPW shuttles take **4–9 months** from tape-out to packaged silicon (waiting for shuttle windows to fill, external mask queues, commercial fab priority queues, and bespoke packaging). Optimizing an MPW-first fab around standardized 25-wafer cassettes and zero queue contention unlocks **< 30-day tape-out-to-silicon turnaround** — letting teams iterate on real silicon 10+ times per year:

| Stage | Conventional MPW | Universal Foundries Target (In-House SLX) | How the Time Is Saved |
|---|---:|---:|---|
| **Shuttle wait + intake / MDP** | 30–90 days | **1 day** | Clockwork launch (unsold slots auto-fill with foundry experiments); automated open-PDK DRC/LVS/tiling/fracturing |
| **Photomasks** | 21–42 days | **2 days** *(21–35 d while masks are bought)* | Captive Mycronic SLX + frozen reusable passivation/pad layers + AI ADC + scrap-and-rewrite |
| **25-Wafer Fab Cycle Time** | 60–110 days | **18 days** *(~0.75 d/mask hot lot)* | Every MPW cassette runs as a priority hot lot with zero commercial queue contention (~7–10 d for optional frozen-FEOL metal-only tier) |
| **Automated KGD Probe, Dice & Ship** | 21–45 days | **5 days** | Standardized tile padring/BIST probe card + automated KGD waffle-pack / standard QFN sort |
| **Total Tape-Out → Tested Silicon** | **4–9 months** | **~26 days (< 1 month)** | Enables rapid design-fab-test-optimize loops |

5. **Everything Open:** The PDK, process recipes, wafer metrology and yield maps, standardized tile/test-harness specs, and AI fab control software stay open under permissive/attribution licenses — turning the foundry itself into shared public infrastructure while serving both open-source/academic teams and for-profit customers.

---

## 2. The Zero-Idle-Silicon Flywheel: Unsold Slots Improve the Foundry

When a shuttle launches at 70% paid fill (42 paid tiles out of 60 customer slots, plus 3 process-monitor tiles), the remaining **18 slots are free marginal-cost silicon** — the masks and wafers are already paid for and running.

Instead of filling empty space with dummy metal or delaying customer shipments, the foundry's **AI Experiment Planner** automatically allocates every unsold slot to the highest-information-gain foundry improvement experiment:

- **Free, Silicon-Proven Open IP Blocks:** Tape out and PVT-characterize royalty-free, drop-in hard macros (PLLs, ADCs/DACs, bandgaps/LDOs, SRAM/ROM compilers, USB/SPI/CAN PHYs, ESD/I/O cells) directly on our fab's wafers, publishing measured lab data and GDS/LEF/LIB views into the open PDK so both human designers and AI EDA agents avoid commercial IP NRE and first-silicon analog risk.
  The order of work for this library, and the case for publishing an FPGA model with every block, are in [`build-cost-comparison.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/build-cost-comparison.md).
- **Open-PDK Model Calibration:** Device arrays closing missing SPICE/BSIM corners, mismatch statistics, RF/noise parameters, and temperature drift (e.g., unmodeled thin-oxide or native transistor variants).
- **Process-Window & Yield Learning:** Focus-exposure matrices (FEM), CD uniformity monitors, via/contact chain arrays, and defectivity monitors linked directly to wafer-level tool sensor traces (OES, RF V/I, RGA).
- **Chamber Matching & Drift Detection:** Standardized calibration macros tracking tool-to-tool and lot-to-lot drift across the fab's AI Unified Namespace.
- **Open Process R&D Forks:** Reserved tiles for community-proposed process variations (thin-film resistors, antifuse OTP memory, photonic/MEMS post-processing layers) validated by independent replication.

**Why this flywheel is structurally asymmetric:**
- **When commercial demand is still ramping (e.g., 40%–60% paid fill):** The foundry gets massive free experimental bandwidth, rapidly driving up yield, PDK accuracy, and process capability.
- **When commercial demand is high (80%–95% paid fill):** Unit economics throw off high gross margin, funding dedicated R&D wafer splits and additional shuttle cadence.

---

## 3. Solving the Three Real Bottlenecks of a "JLCPCB of Chips"

Running the actual physics and accounting (see [`models/mpw_model.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/mpw_model.py)) exposes three hard engineering constraints that must be solved deliberately:

### Bottleneck 1: Photomask Cost & Lead Time (The #1 Unit-Economics Lever)
- An external commercial 180 nm / 130 nm 25-layer mask set costs **$40k–$110k+** and takes **1–5 weeks**. Paying full external rush prices on every shuttle breaks low-cost weekly MPW economics.
- **Engineering solution (phased — full technical & TCO analysis in [`docs/mask-shop.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop.md)):**
  1. **Phase 1 — Merchant Full Mask Sets + Frozen Layers:** Buy full sets ($40k at standard 180 nm prices, $75k at rush or 130 nm prices) and reuse permanent frozen-layer masks for standardized passivation/pad/seal-ring layers (15–25% of plates in our early estimate, but only 1 of 27 in our [current flow](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md); up to 50–70% on an optional structured-ASIC frozen-FEOL tier). *Corrected:* 4-in-1 masks (~$16.8k) fit only about 14 tiles, not 63, so they cost no less per design and suit small pilots only ([`mask-shop-first.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop-first.md)). *Note:* physical two-pass "template" masks fail on raster laser writers (0% write-time savings + resist/overlay penalties); use **software pre-fractured templates + frozen reusable layers + quartz blank reclamation** instead.
  2. **Phase 2 (>1,200–1,750 plates/yr) — Captive Automated Mycronic SLX Mask Cell:** At ~1,300–1,750 plates/yr, a **single new Mycronic SLX running 1 shift (4 FTEs)** ties a **24/7 used ALTA (7 FTEs)** on full TCO (~$2,055/plate) without Ar-ion gas-laser obsolescence, and scales to 7,500+ plates/yr at **~$1,050/plate** (marginal ~$385–$535/plate with quartz blank reclamation, AI Automatic Defect Classification, and scrap-and-rewrite instead of FIB repair).

### Bottleneck 2: Back-End Singulation, Test, KGD Selection & Packaging per Customer
- Front-end wafer processing is amortized across all 63 tiles on a shuttle, but **back-end fulfillment scales per customer**: dicing, automated wafer probe, Known-Good-Die (KGD) sorting, standard package assembly (or bare-die waffle packing), and shipping.
- Standardizing on **1–2 fixed package/padring options + a shared test/BIST harness** keeps per-customer fulfillment low (~$440/tile for a 100-chip QFN-48 order) **and** unlocks a major CapEx lever: because one full 25-wafer cassette prints **650 raw dies/tile** (1,300 on 50 wafers) while most long-tail customers only need 25–100 chips, strong automated KGD testing lets the fab launch at **20%–35% raw yield** (a 50-chip order still ships from one cassette at 10%) on donated heterogeneous tools while striving to climb toward 50%–80%+ over time (see [`docs/lean-fab-strategy.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/lean-fab-strategy.md)).

> **Challenged in review (v2):** a shuttle operator disputes the QFN default, mandatory probe, and the 25–100 chip order as the centre of demand. See [`v2-disagreement-map.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/v2-disagreement-map.md) and the 1,000-chip costs in [`cost-per-die.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/cost-per-die.md) §5.

### Bottleneck 3: The Fab Sizing & Utilization Paradox
- **The arithmetic reality:** One full **25-wafer cassette** MPW shuttle with 42 paid tiles at $2,500/tile grosses **$105k (~$4,200/wafer)** — about 4× commodity wafer ASP — while mask production drives the dominant per-shuttle cost.
- **However**, even **250 shuttles/year** (one every business day — 10,500 paid customer tape-outs/year!) consumes only **6,250 MPW wafers/year (~520 WSPM; ~2,100 WSPM including graduation reorders)** — still just **~10%** of a 20,000 WSPM fab's physical wafer throughput!
- This leads to two concrete ways to close the fab P&L:
  1. **The Graduation Ladder (Small-Batch Reorders):** JLC's filings put its profit in sample and small-batch orders, not large ones (Section 4), so the ladder is priced to keep graduates in small-batch territory rather than to chase commodity volume. MPW customers whose silicon works can click **"Re-run 500 / 5,000 / 50,000 chips"** — initially re-running the *exact same already-written shuttle reticle* (zero new mask cost!), or graduating to dedicated 1–25 wafer mini-lots at $2,000–$3,500/wafer.
  2. **Right-Sized Fab + Anchor Capacity Bridge:**
     - **Path A (Hybrid Anchor + MPW Engine):** Acquire a warm 15k–20k WSPM fab with a multi-year commercial anchor WSA covering baseline fixed opex, while dedicating 5%–15% of capacity (plus an in-house mask shop) to the high-margin MPW + graduation + self-improvement engine. As MPW + graduation revenue scales past $80M–$150M/yr, it progressively replaces tapering anchor volume (solving the "Year 2–3 WSA taper cliff").
     - **Path B (Dedicated Right-Sized Overseas / Sovereign MPW Fab):** Run a smaller 3k–6k WSPM dedicated MPW/prototyping/mini-batch fab in a lower-opex or sovereign-subsidized jurisdiction (where ~250–300 FTE fixed opex is ~$25M–$45M/yr rather than $115M/yr in the US), reachable by MPW + graduations alone at ~150–250 shuttles/year.

---

## 4. Evidence: Where JLC Actually Makes Its Money

The "JLCPCB of semiconductors" label was an analogy in v1. Tim Ansell's [`foundry.api`](https://github.com/mithro/foundry.api) project (Apache-2.0) has since collected the filings that let it be checked, in [`resources/PCB-EVIDENCE.md`](https://github.com/mithro/foundry.api/blob/main/resources/PCB-EVIDENCE.md). The figures below are quoted from that collection as of its September 2026 revision; the primary document is Shenzhen JLC Technology Group's draft IPO prospectus, filed with the Shenzhen Stock Exchange in April 2026 ([PDF](http://reportdocs.static.szse.cn/UpFiles/rasinfodisc1/202604/RAS_202604_22164565DA37A2A6A74520902DB3E1B3350542.pdf), in Chinese; draft figures can change before listing).

**Printed in the prospectus (FY2025):**

| | |
|---|---:|
| Paying users | 1,358,700 |
| Orders | 21.3 million |
| Largest customer, share of revenue | 0.28% |
| Top five customers, share of revenue | 1.16% |
| Sample and small-batch PCB: share of PCB revenue | 75.57% |
| Sample and small-batch PCB: gross margin | **36.24%** |
| Medium and large-batch PCB: gross margin | **2.76%** |
| Offline large-batch channel: gross margin | −6.71% |

The blended PCB gross margin of 28.06% already includes the large-batch segment and should not be read as the small-batch margin.

**Derived by `foundry.api` from those figures:**

- Small orders were about three-quarters of PCB revenue and **97.6% of PCB gross profit** in 2025 (91.3% in 2023, 93.8% in 2024). Customer-acquisition cost is not broken out in the filing, so this is an upper bound on the long tail's share of profit.
- The average order is at most about US$67, and a paying user places about 16 orders a year. These are small repeat buyers, not one-time buyers.
- JLC took a CNY 131M fixed-asset impairment because its medium and large-batch lines were under-loaded, while its long-tail plant ran at 76.78% utilization.

Four other Chinese PCB makers' filings show the same margin ordering by order size, and one (Xunjiexing) shows a sample-board specialist losing money after growing into large batches at negative margin.

**What this changes in our model:**

1. **The long tail is the profit engine, not the loss leader.** v1 treated MPW as the high-margin sliver and assumed an anchor wafer contract carries the fab. JLC's numbers say the large-batch business barely pays for itself. An anchor agreement is still needed to cover fixed cost in the early years ([`ownership-and-early-loading.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ownership-and-early-loading.md)), but it should be treated as a bridge that tapers, not as the business.
2. **Graduation should stay small-batch.** v1 said JLC earns its core profit when prototype customers reorder in volume. The filing does not support that. The ladder in [`gtm-production-ladder.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/gtm-production-ladder.md) tops out at one or two cassettes per order, which is the right side of the line; pushing graduates toward commodity-priced volume would move them into the 2.76% segment.
3. **Customer concentration is a design target.** JLC's largest customer is 0.28% of revenue. TSMC's ten largest are about 78% of its revenue, per the same collection. An open-access fab wants the first shape, and member commitments should be written so that no member becomes the second.

**Where the analogy stops**, per `foundry.api`'s own caveats:

- PCBs are not chips. The evidence is about the shape of the margin curve across order sizes, not a measurement of any foundry.
- The same collection finds two contract drug manufacturers where the small end loses. The difference is whether a small order repeats a frozen process or is new development each time. A shuttle on which every design needs process work resembles the losing case. This is the strongest argument for the fixed tile, fixed pad ring, fixed package, and frozen baseline flow: they are what make a small silicon order a repeat of a frozen process.
- A long tail is necessary, not sufficient. Whether US$70 tape-out participants become US$300,000-a-year wafer customers is, in that project's words, "the load-bearing unknown". Our graduation conversion rate (12% in [`mpw_assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/mpw_assumptions.json)) is the same unknown and has no measured basis yet. [`filling-a-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/filling-a-fab.md) compares it with an outside estimate of 1% at 1,000 wafers a year.

`foundry.api` also explores selling every machine-hour by open auction through a public API. That is a different allocation mechanism from the fixed-price shuttle here and is worth a separate comparison.

---

## Quantitative Exploration

Run the dedicated standardized-tile MPW model to inspect shuttle unit economics, mask-strategy comparison, self-improvement slot value, and scale-up curves:

```bash
python3 models/mpw_model.py
python3 models/mpw_model.py --scale
python3 models/mpw_model.py --json
```

See [`models/mpw_assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/mpw_assumptions.json) to edit tile size, reticle packing, pricing, mask-shop economics, graduation conversion rates, or fab fixed-cost floors.


---

<!-- Chapter 3. Standardized MPW Die-Size & Packaging Trade Study — docs/die-size-trade-study.md -->

# Standardized MPW Die-Size & Packaging Trade Study

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [10-wafer runs on about 85 tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md).

> **Status: Engineering Trade Study (December 2026).** Grounded in vintage 200 mm lithography field specs (ASML, Nikon, Canon), JEDEC MO-220/MS-026 package outlines, mechanical diamond-blade dicing constraints, open-PDK cell/SRAM densities (GF180MCU, SKY130, IHP SG13G2), and Stapper Negative Binomial yield modeling.

## Executive Recommendation

Standardize Universal Foundries on **one uniform die size and fixed bond-pad footprint**:

- **Recommended Standard Die:** **`3.48 × 3.48 mm`** (gross silicon; **`3.56 × 3.56 mm` step pitch** including an 80 µm mechanical saw street)
- **Recommended Standard Package:** **JEDEC QFN-48 (7×7 mm body, 0.50 mm pitch, 5.2×5.2 mm exposed pad)** *(with optional bare-die waffle pack or 7×7 mm QFN-64 @ 0.40 mm pitch for pin-heavy designs)*
- **Sub-mm² / Student Projects:** Multiplex 4–16 micro-projects inside one standard `3.48 × 3.48 mm` carrier tile in RTL/software (Tiny Tapeout style) rather than introducing mixed physical die sizes that break mechanical blade dicing and universal packaging.
- **Runner-Up (Scanner-Only / Larger-Core Option):** **`4.00 × 4.00 mm`** (4.08 mm step pitch, 48 tiles on 25/26×33 mm scanners, 25 tiles on 22×22 mm steppers, fits QFN-48 and borderline QFN-64).

---

## 1. Why One Uniform Die Size + Fixed Bond Pads Unlocks "JLCPCB Automation"

Offering arbitrary mixed tile sizes on a single reticle is tempting, but breaks four physical automation bottlenecks:

1. **Mechanical Diamond-Blade Dicing ($100k–$250k tool vs. $1M–$4M laser/plasma):** A mechanical wafer saw makes **straight, edge-to-edge guillotine cuts** across the entire 200 mm wafer. Non-uniform tile pitches create T-junction streets where cutting one customer's die slices right through the neighbor's silicon — forcing either wasted dummy buffers, sacrificial wafers, or 1.5×–5× costlier stealth/plasma dicing. One uniform step pitch guarantees 100% continuous orthogonal streets.
2. **Zero-NRE Automated Packaging:** Low-volume OSAT packaging for bespoke dies costs **$1,500–$5,000** in open-tool NRE ($5,000–$15,000+ if a custom leadframe is required). Fixing the die dimensions and `(X, Y)` bond-pad coordinates means every customer chip uses the **exact same leadframe, mold chase, die-attach collet, and wire-bond program** — collapsing per-design packaging NRE to **$0** and unit assembly toward **$1–$5/chip** at automated strip scale.
3. **One Universal Wafer Probe Card for KGD Sorting:** A rugged 48–64 pin tungsten cantilever probe card costs **$8,000–$15,000** — prohibitive per customer, but **<$50/design** when amortized across 200–300 standardized shuttles. That makes automated wafer-level **Known-Good-Die (KGD)** sorting economically viable for every long-tail customer.
4. **One Universal Test Socket & Bring-Up Board:** Catalog QFN-48 clamshell sockets ($100–$150) and a shared open-source USB-C carrier PCB (with fixed power/ground/JTAG/BIST pins) work across every chip the foundry produces.

---

## 2. Constraint 1: Cross-Fleet Vintage 200 mm Lithography Packing

A lean, donated-tool 200 mm fab may run **22×22 mm 5× i-line steppers** (ASML PAS 5500/100/200/250/300, Nikon NSR-2205i, Canon FPA-3000i5), **25×33 mm Nikon KrF scanners** (NSR-S203/S204), **26×33 mm ASML/Canon KrF scanners** (PAS 5500/500/700/750, FPA-5000ES2), or mix-and-match fleets constrained to their intersection.

Including an **80 µm mechanical saw street** (`pitch = die + 0.080 mm`), notice the sharp packing cliff edges:

| Square Die (mm) | Step Pitch (mm) | 22×22 mm Stepper (5×) | 25×33 mm Nikon Scanner | 26×33 mm ASML/Canon Scanner | Packing Verdict |
| :---: | :---: | :---: | :---: | :---: | :--- |
| 2.00 × 2.00 | 2.08 | 10×10 = **100** (82.6%) | 12×15 = **180** (87.3%) | 12×15 = **180** (83.9%) | Street costs a full col on 22×22; tiny core |
| 3.00 × 3.00 | 3.08 | 7×7 = **49** (91.1%) | 8×10 = **80** (87.3%) | 8×10 = **80** (83.9%) | Strong packing; smaller core (5.95 mm²) |
| **3.48 × 3.48** | **3.56** | **6×6 = 36 (90.1%)** | **7×9 = 63 (92.5%)** | **7×9 = 63 (88.9%)** | **Global optimum across ALL 3 fleets!** |
| 3.50 × 3.50 | 3.58 | 6×6 = **36** (91.1%) | 6×9 = **54** (80.2%) | 7×9 = **63** (89.9%) | **Cliff!** `7×3.58 = 25.06 mm` misses Nikon by 60 µm! |
| **4.00 × 4.00** | **4.08** | 5×5 = **25** (82.6%) | **6×8 = 48 (93.1%)** | **6×8 = 48 (89.5%)** | Best pure-scanner option; modest 22×22 loss |
| 4.50 × 4.50 | 4.58 | 4×4 = **16** (**66.9%**) | 5×7 = **35** (85.9%) | 5×7 = **35** (82.6%) | **Dead zone** on 22×22 steppers |
| 5.00 × 5.00 | 5.08 | 4×4 = **16** (82.6%) | 4×6 = **24** (**72.7%**) | 5×6 = **30** (87.4%) | **Cliff** on Nikon 25×33 (`5×5.08 = 25.40 mm`) |
| 6.00 × 6.00 | 6.08 | 3×3 = **9** (**66.9%**) | 4×5 = **20** (87.3%) | 4×5 = **20** (83.9%) | Too few slots on 22×22 + poor bring-up yield |

**Why trimming 20 µm (`3.50` → `3.48 mm`) matters:** `7 × 3.56 mm = 24.92 mm ≤ 25.0 mm`, recovering an entire 9-tile column on Nikon 25×33 scanners (+16.7% shuttle capacity!) while keeping `6 × 3.56 = 21.36 mm` comfortably inside 22×22 mm steppers.

---

## 3. Constraint 2: JEDEC Packaging, Wire-Bond Span & PCB Accessibility

In standard overmolded QFNs, two hard geometric bounds bracket the die size:
- **Max die size:** Must leave ≥ **0.15–0.20 mm/side** epoxy fillet clearance inside the exposed die pad (DAP).
- **Min die size:** Corner wire-bond length from die corner pad to leadframe finger should stay **≤ 2.5 mm** (hard overmold sweep ceiling ~2.8–3.0 mm) to prevent wire sag/shorts during epoxy molding.

| Package (JEDEC MO-220) | Body & Lead Pitch | Std Exposed Pad (EP) | Valid Square Die Range | Corner Wire Bond @ `3.48 mm` | Corner Wire Bond @ `4.00 mm` | PCB / Ecosystem Fit |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **QFN-32** | 5×5 mm · 0.50 mm | 3.3×3.3 mm | 1.2 – 2.9 mm | Exceeds EP | Exceeds EP | Too pin-limited for SoCs |
| **QFN-48** | **7×7 mm · 0.50 mm** | **5.2×5.2 mm** | **2.5 – 4.5 mm** | **1.88 mm (Ideal)** | **1.52 mm (Ideal)** | **Best overall:** 0.5 mm pitch works on cheap 2/4-layer JLCPCB boards |
| **QFN-64 (9×9)** | 9×9 mm · 0.50 mm | 7.1×7.1 mm | 4.2 – 6.2 mm | 3.30 mm *(too long)* | 2.93 mm *(borderline)* | Requires ≥4.5 mm die (or rectangular Caravel 3.6×5.2 mm) |
| **QFN-88 (10×10)** | 10×10 mm · 0.40 mm | 7.5×7.5 mm | 5.0 – 6.8 mm | 3.98 mm *(too long)* | 3.61 mm *(too long)* | Finer 0.4 mm PCB pitch; oversized for lean-yield dies |

**Key packaging insight:** **QFN-48 (7×7 mm, 0.50 mm pitch)** hits the sweet spot for `3.48 × 3.48 mm`:
- Short, ultra-reliable **1.88 mm** corner wire bonds (zero mold sweep),
- Generous **0.86 mm/side** EP clearance (plenty of room for ground down-bonds onto the exposed pad),
- **0.50 mm** external lead pitch (standard low-cost PCB assembly, no microvias), and
- On a `3.48 × 3.48 mm` perimeter, 48 inline pads (12/side) sit at a huge **~220–240 µm pad pitch** (or 64 pads at ~165 µm if offering a 7×7 mm QFN-64 option) — making universal cantilever wafer probing and automated wire bonding extraordinarily forgiving.

---

## 4. Constraint 3: Core Silicon Capacity & Padring Overhead

Accounting for a ~30 µm seal ring + ~250 µm IO/ESD padring (~280 µm per side):

| Square Die (mm) | Gross Area | Usable Core Area | Core Efficiency | GF180MCU 5V Gates (~42 kG/mm²) | SKY130 HD Gates (~170 kG/mm²) | IHP SG13G2 1P SRAM (~30 KiB/mm²) | Max Inline Pads (@ 100 µm) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 2.00 × 2.00 | 4.00 mm² | 2.07 mm² | 51.8% | ~87 kG | ~350 kG | ~62 KiB | 56 |
| 3.00 × 3.00 | 9.00 mm² | 5.95 mm² | 66.2% | ~250 kG | ~1.01 MG | ~178 KiB | 96 |
| **3.48 × 3.48** | **12.11 mm²** | **8.53 mm²** | **70.4%** | **~360 kG** | **~1.45 MG** | **~256 KiB** | **112** |
| 4.00 × 4.00 | 16.00 mm² | 11.83 mm² | 74.0% | ~500 kG | ~2.01 MG | ~355 KiB | 136 |
| 5.00 × 5.00 | 25.00 mm² | 19.71 mm² | 78.9% | ~830 kG | ~3.35 MG | ~590 KiB | 176 |
| 6.00 × 6.00 | 36.00 mm² | 29.59 mm² | 82.2% | ~1.24 MG | ~5.03 MG | ~888 KiB | 216 |

For context, Efabless Caravel's `user_project_wrapper` (both SKY130 and GF180MCU) provided **10.28 mm²** (`2.92 × 3.52 mm`) with 38 user GPIOs in a 64-pin QFN — `3.48 × 3.48 mm` delivers **83% of Caravel's user core area** (8.53 mm²) in **65% of the gross die area** (12.11 vs. 18.61 mm²) because it doesn't dedicate 8+ mm² to a fixed management SoC, while giving designers ~36–40 user GPIOs in a smaller, cheaper QFN-48!

---

## 5. Constraint 4: Lean-Fab Defect Yield ($D_0$) & 25-Wafer KGD Economics

Using Stapper's Negative Binomial yield model $Y = (1 + A \cdot D_0 / \alpha)^{-\alpha}$ ($\alpha = 2.0$) on a **1-cassette (25-wafer)** shuttle:

| Square Die (mm) | Yield @ $D_0 = 0.3$ *(Mature)* | Yield @ $D_0 = 5.0$ *(Early Bring-Up)* | Yield @ $D_0 = 10.0$ *(Harsh / Univ.)* | Good Dies / Tile (25w, 26×33 Scanner @ $D_0 = 5$) | Implied Breakeven Tile Price (SLX, 70% Fill, Scanner)* |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 2.00 × 2.00 | 98.8% | 82.6% | 69.4% | 537 | ~$1,110 |
| 3.00 × 3.00 | 97.4% | 66.6% | 47.6% | 433 | ~$1,340 |
| **3.48 × 3.48** | **96.5%** | **58.9%** | **38.8%** | **383** | **~$1,450** |
| 4.00 × 4.00 | 95.4% | 51.0% | 30.9% | 332 | ~$1,640 |
| 5.00 × 5.00 | 92.9% | 37.9% | 19.8% | 246 | ~$2,050 |
| 6.00 × 6.00 | 90.0% | 27.7% | 12.8% | 180 | ~$2,650 |

*\*Direct per-shuttle breakeven price per paid tile (before fab fixed opex) using In-House SLX ($9.2k masks + $11.25k 25w wafers + automated probe/pack) across 26 reticle shots/wafer on a 26×33 scanner (650 raw dies/tile on 25w) and 70% paid fill. Run `python3 models/die_size_trade.py` to inspect exact figures for 22×22 steppers vs. 25×33 / 26×33 scanners.*

**Why smaller wins doubly during early bring-up:** At $D_0 = 5\text{–}10\text{ /cm}^2$, a **`3.48 × 3.48 mm`** die achieves **39%–59% yield** (delivering **250–380+ KGD/tile** on a 25-wafer cassette — or **500–770 KGD/tile** on a 22×22 stepper where 50+ shots fit per wafer!), while packing **63 tiles** on a scanner reticle (36 on a stepper) so customer tile prices can sit in the **$2,000–$3,500** sweet spot with healthy margins.

---

## 6. Handling Outliers Without Breaking Standardization

1. **Tiny / Student / Hobby Designs (< 1 mm²):** Offer a **"Sub-Tile Shuttle"** where 8–16 micro-designs share one standardized `3.48 × 3.48 mm` multiplexed wrapper tile (e.g., $250–$500/slot) — preserving 100% uniform dicing, probing, and QFN-48 packaging.
2. **Large / High-Pin-Count Designs (Future Tier):** Only if sustained demand justifies a second standard footprint, add **one** exact integer super-tile (`2×2` = `7.04 × 7.04 mm` in QFN-88/LQFP-100) run on dedicated large-die shuttles (never mixed on the same wafer as single-tile mechanical-saw runs).

Run [`models/die_size_trade.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/die_size_trade.py) to explore any die size, street width, defect density, or scanner fleet interactively.

---

## 7. Challenged in Review: Package, Probe and Slot Size *(added for v2)*

A reviewer who runs a merchant-foundry shuttle disputed three of this study's conclusions. Their positions and the evidence that would settle each are in [`v2-disagreement-map.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/v2-disagreement-map.md) (rows 2, 3 and 6). In brief:

- **The package.** They consider QFN a poor default: 30–40% of their customers take bare die, chip-on-board costs them about $1.50 a part, and wafer-level chip-scale packaging could cost close to nothing per die. Section 3 chose QFN-48 for hand-solderable 0.5 mm pitch and forgiving probe and wire-bond geometry. It did not weigh what the package costs against the die, and on a 1,000-chip order QFN assembly and test are 52% of direct cost ([`cost-per-die.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/cost-per-die.md) §5).
- **Board accessibility without a QFN.** Their answer to fine pitch is a small castellated carrier module, as the ESP32 popularised: the die is wire-bonded or bumped onto a small high-density board, the fine routing stays on that board, and the customer's main board stays cheap. The module can also carry off-the-shelf flash. Section 3 does not consider this.
- **Wafer probe.** Section 1 treats one universal probe card as a benefit of the fixed pad ring. The reviewer would drop probe on a mature process and rely on self-test built into the chip. The cost model says this is right above roughly 55–60% raw yield for packaged parts and wrong below it.
- **Slot size.** Their reticle carries about 135 quarter slots, each its own die, against 63 tiles here. They note the floor on die size is the pad ring, and that it drops if a project uses fewer pads, for example on one side only. Section 6 handles small designs by multiplexing them inside one tile, which keeps dicing uniform but gives each project a shared chip, not its own.

**What stays fixed regardless:** one step pitch per wafer, so that saw streets run straight (Section 1), and the lithography packing in Section 2. A half- or quarter-tile on an integer subdivision of the 3.56 mm pitch would keep both.

**A worked proposal** for half and quarter tiles on a castellated carrier, with ESD parts on the carrier, is in [`subtile-carrier-plan.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/subtile-carrier-plan.md). It keeps this study's step pitch and finds the smaller dies are cheaper per module, but that the plan then needs several times as many projects.

**Not yet studied, and needed before v2 picks a default:** a fixed bump map for the 3.48 mm tile and whether a 4-layer carrier can route it; the pad-ring floor for one- and two-sided pad rings; and the real mix of bare, board-level and packaged orders on existing shuttles.


---

<!-- Chapter 4. Complete Cost per Delivered QFN-48 Die (<30-Day Turn) — docs/cost-per-die.md -->

# Complete End-to-End Cost per Delivered QFN-48 Die (<30-Day Turn)

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [10-wafer runs on about 85 tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md).

> **Status: Quantitative Unit-Economics Analysis (December 2026).** Computed from [`models/cost_per_die.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/cost_per_die.py), grounded in our standardized `3.48 × 3.48 mm` QFN-48 trade study ([`docs/die-size-trade-study.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/die-size-trade-study.md)), captive Mycronic SLX mask-shop model ([`docs/mask-shop.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop.md)), and SEC-benchmarked 200 mm fab opex ([`docs/economics-benchmarks.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/economics-benchmarks.md)).

## Proposed Standard Offer: 180 nm, 50 Wafers, Every Good Chip

> **Added 22 December 2026,** after reviewer feedback. The baseline below still describes the earlier offer: 25 wafers and 100 packaged chips. The budget and demand models use this offer; the older models still use the earlier one.

$2,500 for 100 packaged chips is $25 each. That rules out most products, and it throws away most of the good chips on the wafers. Shipping all of them, bare and tested, changes the price:

| Wafers | Yield | Chips | Price each at $2,500 | Direct cost each |
|---:|---:|---:|---:|---:|
| 25 | 59% (early) | 377 | $6.63 | $2.83 |
| 50 | 59% (early) | 757 | $3.30 | $1.91 |
| **50** | **80%** | **1,027** | **$2.43** | **$1.43** |

- **The second 25 wafers add about $370–380 per design** and double the chips.
- **Packaging has to cost extra.** Packaging every chip costs us about $3.36 each at 80% yield.
- **Masks run out before wafers.** The 1,500 wafer-a-month fab we plan has wafers for 360 runs of 50 a year. One mask writer supports 288, because the first draft of [our flow](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md) needs 26 new plates a run.
- **Masks cost about $12,000 a run,** at the same $460 a plate as the $9,200 below. The baseline below still uses 20 plates.
- **It earns a little less.** If nobody buys packaging, each full-size design brings in about $260 less than under the earlier offer, partly because of the extra plates. Over the first five years at full demand, about 31,000 designs, that is roughly $8M.
- **Not yet checked:** bare-chip handling costs are placeholders, and 50 wafers may add processing days.

### Smaller and cheaper options

From [`models/chip_offers.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/chip_offers.py), on the same 50-wafer runs:

| Offer | Price | Chips | Direct cost | Left over |
|---|---:|---:|---:|---:|
| Quarter tile, bare | $500 | 100 | $505 | −$5 |
| Quarter tile, packaged | $500 | 100 | $735 | −$235 |
| Quarter tile, every good chip, bare | $500 | about 1,100 | $661 | −$161 |
| Small design on a shared chip, with demo board | $100 | 1 | $91 | $9 |
| Small design, small board only | $100 | 1 | $51 | $49 |

- **$500 just about covers 100 bare chips, and nothing more.** At about $660, a customer could have all 1,100 or so, under $0.60 each.
- **$100 works if about 80 or more designs share the chip.** At 40 designs it costs us $118 with a demo board.
- **People coming back need no second demo board,** so a repeat design could cost them less.
- **The $100 costs are mostly guesses:** $40 for a demo board, $25 for postage, $10 for a small board and $5 for checks. For comparison, [Tiny Tapeout's store](https://store.tinytapeout.com/) sells complete kits at €150–300 and an FPGA kit at €90.

"Direct cost" leaves out keeping the fab and mask shop open. These two offers help pay for almost none of that.

**Why 180 nm:** it needs cheaper masks than 130 nm ($40k a set at standard prices, against about $75k), and still fits far more logic than coarser processes. wafer.space and some Tiny Tapeout runs already use an open 180 nm kit from GlobalFoundries. Designs made for the open 130 nm kits from SkyWater and IHP would need to be moved over.

## Baseline Configuration

**The 26-day turnaround here is a goal, not a forecast.** Our [simulation](https://github.com/universalfoundries/universalfoundries/blob/main/docs/optimized-plan.md) averages about 55 days with 90 tools, if they prove reliable. On cautious assumptions it takes 111 tools to average 52, and the 82 in our budget average about 114.

- **Standardized Die & Package:** `3.48 × 3.48 mm` die (`3.56 mm` step pitch w/ 80 µm saw street) in JEDEC **QFN-48 (7×7 mm, 0.50 mm pitch)** with fixed 48-pad coordinates
- **Lithography Fleet:** 25/26×33 mm KrF scanner (**63 tiles/reticle** = 60 customer slots + 3 PCM; **42 paid customer tiles** + **21 self-improvement experiment tiles** at 70% fill; 26 shots/wafer × 25 wafers = **650 raw dies/tile**) *(run `python3 models/cost_per_die.py --fleet stepper` for the 36-tile 22×22 mm stepper variant)*
- **Turnaround Budget:** **~26 days (<1 month)** — 1d automated intake/MDP + 2d captive SLX masks + 18d hot-lot 25-wafer cassette + 5d universal KGD wafer probe, diamond saw, zero-NRE QFN-48 assembly/final test & express ship

---

## 1. Cost per Delivered, Tested QFN-48 Chip (250 Shuttles/yr, 50% Raw Yield)

| Order Qty (Packaged QFN-48 Chips) | 25w Cassettes | Direct Cost / Slot | **Direct Cost / Die** | **Fully Loaded / Die (Hybrid Anchor Fab)** | **Fully Loaded / Die (Standalone Overseas 5k Fab)** | **Fully Loaded / Die (Standalone US 5k Fab)** |
|---:|---:|---:|---:|---:|---:|---:|
| **10 chips** | 1 | $1,004 | **$100.38** | **$165.22** | $399.14 | $751.53 |
| **25 chips** | 1 | $1,035 | **$41.41** | **$67.34** | $160.91 | $301.86 |
| **50 chips** | 1 | $1,086 | **$21.72** | **$34.69** | **$81.48** | $151.95 |
| **100 chips** | 1 | $1,190 | **$11.90** | **$18.38** | **$41.78** | $77.01 |
| **250 chips** | 1 | $1,500 | **$6.00** | **$8.59** | **$17.95** | $32.04 |
| **350 chips** | 2 | $2,000 | **$5.71** | **$8.50** | **$14.25** | $24.32 |
| **500 chips** | 2 | $2,310 | **$4.62** | **$6.57** | **$10.59** | $17.64 |

*For comparison, traditional commercial MPW + low-volume unstandardized OSAT QFN-48 packaging runs **$15,000–$45,000+** for 50–100 chips (**$250–$600+/chip**) with a **4–9 month** wait.*

---

## 2. Itemized Per-Customer Slot Cost Breakdown (50 vs. 100 QFN-48 Chips)

| Cost Bucket | 50 Chips / Slot | 100 Chips / Slot | Notes |
|---|---:|---:|---|
| **Captive SLX Masks + Automated MDP** | $355 | $355 | 20 custom plates ($9.2k/shuttle w/ frozen layers + reclaim) + $1.5k MDP ÷ 42 paid tiles + $100 intake |
| **Front-End Wafer Fab (25-Wafer Cassette)** | $268 | $268 | $11,250 marginal silicon/chem/maint ÷ 42 paid tiles |
| **Self-Improvement Exp. Metrology** | $125 | $125 | Carries 21 free foundry-improvement tiles ($250 each) per shuttle |
| **Universal KGD Probe + Diamond Saw** | $78 | $87 | Shared $12k cantilever probe card + smart early-stop probing + $45/w mechanical saw |
| **Zero-NRE QFN-48 Pack, Final Test & Ship** | $260 | $356 | $165 batch load/laser mark/express ship + $1.80/input-KGD leadframe/WB/mold/test @ 95% pack yield |
| **TOTAL DIRECT COST / SLOT** | **$1,086** | **$1,190** | **$21.72 / chip (50)** · **$11.90 / chip (100)** |
| `+ Captive SLX fixed OpEx (24/7, 250/yr)` | +$321 | +$321 | $3.37M/yr ÷ 10,500 paid slots/yr |
| `+ Hybrid anchor fab fixed (pro-rata)` | +$327 | +$327 | $550/wafer fixed overhead share in an anchor-loaded 20k WSPM fab |
| **FULLY LOADED (HYBRID ANCHOR) / SLOT** | **$1,734** | **$1,838** | **$34.69 / chip (50)** · **$18.38 / chip (100)** |
| **FULLY LOADED (STANDALONE OVERSEAS 5k) / SLOT** | **$4,074** | **$4,178** | Carries 100% of a $28M/yr standalone fab with zero anchor customers |

---

## 3. Why Raw Yield Barely Moves Cost per Delivered Chip

Because the full 25-wafer cassette is already running and automated wafer probe stops once a customer's KGD quota is harvested, **cost per delivered QFN-48 chip is almost flat across a 4× swing in raw fab yield** (80% down to 20%):

| Raw Fab Yield | Cassettes (100-Chip Order) | KGD Available / Tile | Direct Cost / Die | Fully Loaded / Die (Hybrid) | Fully Loaded / Die (OS 5k) |
|---:|---:|---:|---:|---:|---:|
| **80%** | 1 | 520 | **$11.84** | $18.32 | $41.71 |
| **59%** *(D₀=5)* | 1 | 384 | **$11.87** | $18.36 | $41.75 |
| **50%** | 1 | 325 | **$11.90** | $18.38 | $41.78 |
| **35%** | 1 | 227 | **$11.97** | $18.46 | $41.85 |
| **20%** | 1 | 130 | **$12.15** | $18.64 | $42.03 |
| **10%** | **2** *(50w)* | 130 | **$15.53** | $25.28 | $45.40 |

**Strategic implication:** From **80% down to 20% raw yield**, a 100-chip QFN-48 order only changes by **+$0.31/chip**! Even at an extreme **10% bring-up yield** requiring a 2nd 25-wafer cassette, direct cost only rises to **$15.53/chip**.

---

## 4. Shuttle Cadence Scale Sensitivity (50 Packaged QFN-48 Chips, 50% Yield)

| Shuttles / yr | Paid Slots / yr | Direct / Die | Hybrid Anchor / Die | Overseas 5k Standalone / Die | US 5k Standalone / Die |
|---:|---:|---:|---:|---:|---:|
| **52** *(weekly)* | 2,184 | $21.72 | **$53.00** | $302.86 | $641.69 |
| **150** *(3×/wk)* | 6,300 | $21.72 | **$38.97** | $121.31 | $238.77 |
| **250** *(daily)* | 10,500 | $21.72 | **$34.69** | **$81.48** | $151.95 |
| **375** | 15,750 | $21.72 | **$32.55** | **$61.56** | $108.54 |
| **500** *(2×/day)* | 21,000 | $21.72 | **$34.18** | **$54.29** | **$89.53** |

*Note:* Pricing a standard 50-chip QFN-48 slot at **$2,500–$3,500** ($50–$70/chip, ~5–10× cheaper and ~6× faster than legacy MPW) is immediately cash-flow positive on a **Hybrid Anchor Fab** from weekly cadence (52/yr) onward, and breaks even on a **standalone $28M/yr Overseas 5k WSPM fab** around ~300–375 shuttles/year (even before counting small-batch graduation reorders or ATS/NRE revenue).

---

## 5. The 1,000-Chip Order: Package and Test Options *(added for v2)*

Sections 1–4 stop at 500 chips and assume every part is probed and packaged in a QFN-48. A reviewer who runs a merchant-foundry shuttle argued that the order which opens a market is about **1,000 parts at about $1 each**, that QFN is the wrong default, and that wafer probe is not worth doing on a mature process ([`v2-disagreement-map.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/v2-disagreement-map.md), rows 1–3). The model now prices that order from a single tile, at 250 shuttles a year:

| Fulfilment | Foundry test | Raw yield | 25w cassettes | Parts shipped | **Direct / working chip** | Loaded (hybrid) | Loaded (overseas 5k) |
|---|---|---:|---:|---:|---:|---:|---:|
| **QFN-48** | Probe, ship known-good | 35% | 5 | 1,000 | **$4.30** | $6.25 | $7.28 |
| | | 50% | 4 | 1,000 | **$3.93** | $5.56 | $6.92 |
| | | 90% | 2 | 1,000 | **$3.27** | $4.24 | $6.25 |
| QFN-48 | None | 50% | 4 | 2,000 | $4.25 | $5.88 | $7.23 |
| | | 90% | 2 | 1,112 | $2.58 | $3.56 | $5.57 |
| **Bare die** | Probe, ship known-good | 50% | 4 | 1,000 | **$2.04** | $3.67 | $5.03 |
| | | 90% | 2 | 1,000 | **$1.38** | $2.36 | $4.37 |
| Bare die | None | 50% | 4 | 2,000 | $1.90 | $3.53 | $4.89 |
| | | 90% | 2 | 1,112 | **$1.26** | $2.23 | $4.24 |
| **WLCSP** *(fixed bump map)* | Probe, ship known-good | 50% | 4 | 1,000 | **$2.34** | $3.97 | $5.33 |
| | | 90% | 2 | 1,000 | **$1.55** | $2.53 | $4.54 |
| WLCSP | None | 90% | 2 | 1,112 | $1.42 | $2.40 | $4.41 |

Costs are per expected working chip. With no foundry test the fab ships enough untested parts that 1,000 should work, and the customer finds the dead ones at board test. The bare-die and WLCSP inputs are placeholders with no vendor quote behind them, and the WLCSP row leaves out the capital cost of a bumping line.

**What the table says:**

1. **At 1,000 chips the QFN-48 baseline costs more than the reviewer's merchant-foundry price.** They reported selling about 1,000 chips in their smallest slot for about $2.50 each, buying masks and wafers at commercial rates. Our direct cost for a 1,000-chip QFN-48 order is $3.93 at 50% yield, before any fixed cost. Their slot is smaller than our tile, so per mm² the two are closer than this looks, but a customer with a small design pays for the tile either way.
2. **Packaging is the largest bucket.** QFN assembly and final test are 52% of direct cost on this order ($2,060 of $3,930). Masks are 9%.
3. **About $1 a part is reachable on direct cost, and only one way:** bare die or WLCSP, yield near 90%, two cassettes. Fully loaded it is $2.20–$2.50 in a hybrid fab and over $4 in a standalone one.
4. **Whether to probe depends on yield and package.** For QFN, shipping untested parts becomes cheaper than probing once raw yield passes roughly 55–60%; below that the fab is paying to package dead dies. For bare die, probing costs about what it saves, so the decision is the customer's: a lower price for untested parts, or known-good dies.
5. **Low yield costs wafers at this quantity.** Section 3's result, that yield barely moves cost, holds for 100 chips because one cassette covers the order at any yield above 20%. At 1,000 chips, 50% yield needs four cassettes and 90% needs two.

```bash
python3 models/cost_per_die.py    # section 5 of the report
```


---

<!-- Chapter 5. Go-To-Market Small-Volume Production Ladder (10k-Unit Example) — docs/gtm-production-ladder.md -->

# Go-To-Market Production Ladder: From $25 Prototype to $3–$4 Small-Volume Silicon

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. For the current plan, with 10-wafer standard runs and 5-wafer express runs, see [`speed-curve.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md). For an option under study that ships 20 mounted chips from 5-wafer runs and leads on to production orders, see [`product-ladder.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/product-ladder.md).

> **Status: Business Model & Customer GTM Analysis (December 2026).** Grounded in [`models/gtm_ladder.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/gtm_ladder.py), [`docs/cost-per-die.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/cost-per-die.md), and the standardized `3.48 × 3.48 mm` QFN-48 tile ([`docs/die-size-trade-study.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/die-size-trade-study.md)).

**The 26-day turnaround here is a goal, not a forecast.** Our [simulation](https://github.com/universalfoundries/universalfoundries/blob/main/docs/optimized-plan.md) averages about 55 days with 90 tools, if they prove reliable. On cautious assumptions it takes 111 tools to average 52, and the 82 in our budget average about 114.

## The Problem: Prototyping Alone Is Not a Go-To-Market Story

At **$12–$35 per packaged QFN-48 chip** (50–100 units in <30 days), Universal Foundries is dramatically faster and cheaper than traditional MPW shuttles for **design iteration and prototyping**.

However, once a hardware startup validates its custom silicon, it faces the classic hardware chasm:

> **Benchmark customer:** A startup building **10,000 drones** at a **$100 total BOM target**. Their custom ASIC (flight controller + sensor fusion / motor-control / RF co-processor) must land at **~$3–$5 per packaged chip** (3%–5% of BOM) — *not* $20/chip — without writing a $150k commercial mask check or re-qualifying on a different foundry.

> **Challenged in review (v2):** a reviewer who runs a merchant-foundry shuttle called 10,000 units an awkward benchmark, "too small for a whole custom mask set and too big to just be a single slot", and would start with customers selling **hundreds to a thousand units a quarter**. For that customer this ladder has one rung, trickle-fill, and it exists only while shuttles fly part-empty. Running the model at 1,000 chips (`python3 models/gtm_ladder.py --chips 1000`) puts Tier 3 at $7.62 a chip direct against a $4.50 price. A repeat-order rung that does not depend on unsold slots is missing; see [`v2-disagreement-map.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/v2-disagreement-map.md), row 5, and the 1,000-chip costs in [`cost-per-die.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/cost-per-die.md) §5.

> **Superseded customer model (v2):** [`subtile-carrier-plan.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/subtile-carrier-plan.md) replaces the single drone benchmark with three segments (hobbyists, universities and clubs; startups and small businesses; volume products), and [`build-cost-comparison.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/build-cost-comparison.md) tests each against building from off-the-shelf parts. The ladder below is kept as the v1 baseline.

Because every tile shares the exact same `3.48 × 3.48 mm` footprint, fixed 48-pad test harness, and zero-NRE QFN-48 package, customers can graduate smoothly across **four fulfillment tiers** with **zero redesign and zero re-qualification**.

---

## 1. The Four-Tier Go-To-Market Ladder (10,000-Unit Drone Example, 50% Raw Yield)

| GTM Tier | Target Volume | Delivery Window | Direct Cost / QFN-48 Chip | Fully Loaded / Chip (Hybrid Fab) | Target Price / Chip | Share of $100 Drone BOM | Foundry Gross Profit / Customer |
|---|---:|---|---:|---:|---:|---:|---:|
| **Tier 1: Prototype MPW** | 50–100 chips | ~26 days | $11.90–$21.72 | $18.38–$34.69 | $25–$50 | R&D phase | ~$1,400–$2,400 |
| **Tier 2: Trickle-Fill *(Unsold MPW Slots)*** | **1,000–10,000 chips** | **~6 wks** *(9 shuttles @ 4 slots/sh)* | **$1.38** | **$1.73** | **$4.00** | **4.0%** | **+$26,182** |
| **Tier 3: Shared Prod Reticle *(4 Graduates)*** | **5,000–10,000 chips** | **~26 days (<1 mo)** | **$2.53** | **$3.90** | **$4.50** | **4.5%** | **+$19,731** |
| **Tier 4a: Dedicated Reticle *(1st 10k)*** | **10,000 chips** | **~26 days (<1 mo)** | **$3.66** | **$6.38** | **$5.50** | **5.5%** | **+$18,387** |
| **Tier 4b: Dedicated Re-Order *(Full Cassette, $0 Mask)*** | **~19,450 chips** | **~23 days** | **$2.03** | **$2.74** | **$3.25** | **3.2%** | **+$23,766** |

*(Even at **35% early bring-up yield**, Tier 2 Trickle-Fill stays at **$1.49/chip direct** / **$1.84 loaded**, Tier 3 at **$2.91/chip direct**, and Tier 4b re-order at **$2.42/chip direct** for 13,615 chips from 1 full cassette!)*

---

## 2. How "Trickle-Fill Production" Works (Monetizing Unsold Shuttle Slots)

On our clockwork 63-tile scanner shuttles (70% paid prototype fill = 42 prototype tiles + **21 unsold/PCM slots**):
1. **Reserve 11 slots/shuttle permanently for foundry R&D & PCM** — still delivering **2,750 free self-improvement experiment tiles/year** at 250 shuttles/yr.
2. **Allocate up to 10 unsold slots/shuttle to committed Trickle-Fill Production customers** whose tile is already frozen and verified from Tier 1 prototyping.
3. **Zero marginal masks, zero marginal wafers, zero marginal saw cost:** The prototype customers already paid for the shuttle's SLX mask set and 25-wafer cassette! The foundry only pays marginal KGD probing (~$0.16/chip) and automated volume QFN-48 strip packaging + final test (~$1.11/chip) → **~$1.38/chip direct cost**.
4. **Customer win:** The drone company signs a simple 10,000-unit commitment at **$4.00/chip ($40,000 total — $0 mask NRE!)** and receives steady weekly/biweekly reels of 1,200+ tested QFN-48 chips matched to their actual drone assembly ramp (avoiding upfront inventory risk).
5. **Foundry win:** At 250 shuttles/year, selling 10 Trickle-Fill slots/shuttle ships **~772,000 packaged production chips/year** on **zero extra wafers**, generating **$3.09M/yr in revenue** and **+$2.03M/yr in pure incremental profit** straight to the bottom line.

---

## 3. Seamless Graduation to Full-Cassette Production (Tiers 3 & 4)

Once a startup's demand outgrows trickle-fill delivery speed (e.g., needing 10,000–50,000 chips in a single <30-day burst):
- **Tier 3 (Shared Production Reticle):** Four graduated startups share one captive SLX mask set (15 copies each + 3 PCM = 63 tiles), paying only 25% of the $9.2k mask cost ($2,300 each) to receive 10,000 QFN-48 chips in ~26 days at **$2.53/chip direct** (~$4.50/chip price).
- **Tier 4 (Dedicated 63-Tile Reticle):** All 63 tiles on the reticle are stamped with the customer's ASIC → **1,638 raw dies/wafer = 40,950 raw dies per single 25-wafer cassette** (~19,450 packaged chips @ 50% yield; ~13,615 @ 35% yield). Because the SLX mask set is saved in the stocker, **every subsequent re-order pays $0 mask cost**, dropping direct cost to **$2.03/chip** (**$2.74/chip fully loaded**, priced at **~$3.25/chip**).
- **Solves the fab utilization curve:** Tiers 3 & 4 turn graduated long-tail startups into repeat wafer buyers at **$2,500–$4,000/wafer equivalent** — filling the fab's remaining wafer capacity at 3× commodity foundry ASP.

Run `python3 models/gtm_ladder.py --chips 10000 --yield 0.50 --bom 100` to explore any customer volume, BOM, or yield scenario.


---

<!-- Chapter 6. Lean Heterogeneous Fab Strategy & KGD Yield Math — docs/lean-fab-strategy.md -->

# Lean Heterogeneous Fab Strategy: Donated Tools, KGD-Tolerant MPW & Future Humanoid Tending

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [10-wafer runs on about 85 tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md).

> **Status: Draft / Strategic Architecture Memo**

Conventional semiconductor foundries optimize for **95%+ wafer yield** and **high-volume uniformity** (100,000+ wafers/month). That forces them into uniform, matched OEM tool fleets and $20M–$100M+ of rigid overhead wafer/cassette automation (OHT, standardized SMIF/FOUP EFEMs).

A **nonprofit, standardized-tile MPW foundry** serving long-tail, low-volume customers operates in a completely different optimization regime. Relaxing three conventional fab constraints simultaneously unlocks a radically lower-CapEx operating model:

---

## 1. Donated, Heterogeneous 200 mm Tools (Zero-CapEx Equipment Intake)

When IDMs (NXP, Microchip, TI, Infineon, onsemi, Renesas) retire 200 mm lines or consolidate sites, odd-lot vintage tools often have near-zero or negative net salvage value once rigging, decommissioning, and broker fees are subtracted.

> **Challenged in review (v2):** a reviewer with shuttle and PDK experience reports that tools normally reach the market when a failed foundry's creditors are recovering funds, not as donations. We have no named example of a donated 200 mm tool set yet. Until we do, read "donated" below as "acquired cheaply, possibly at auction", and see [`v2-disagreement-map.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/v2-disagreement-map.md), row 8.

- **Why commercial fabs reject odd-lot tools:** A volume fab running 18 identical Applied Materials Centura chambers will not add one orphaned Lam or TEL chamber because it breaks recipe portability, spare-parts pooling, and automated load-port geometry.
- **Why a 501(c)(3) open foundry can accept them:**
  1. **Tax-deductible equipment donations** reduce upfront CapEx dramatically while giving donors a clean ESG/workforce/tax exit (see [`docs/governance.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/governance.md)).
  2. **Software & AI unification replaces mechanical uniformity:** Instead of forcing identical hardware, every heterogeneous tool is wrapped with a standardized SEMI E187 edge gateway (SECS-I/HSMS, PLC tap, or zero-touch KVM+OCR) and aftermarket FDC sensors (OES, RF V/I, RGA, pump vibration) feeding one on-prem Unified Namespace (see [`docs/ai-instrumentation.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ai-instrumentation.md)). The AI control plane tracks each individual chamber's baseline drift and calibration offsets explicitly.
  3. **Selective spares discipline:** Even with donated gear, maintain a realistic spares/refurb budget and prefer tool families with strong third-party ISP/refurbisher ecosystems (or accept paired "donor chassis" units for parts).

### Bringing old equipment back to life

If tools are not donated, reviving them is another way to get them cheaply. A machine that no longer runs is worth less to others than to a team that can fix it.

- **What we would do:** replace obsolete computers and control software with open versions ([`agent-architecture.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/agent-architecture.md)), add sensors, and publish repair guides, drawings of replacement parts and test results.
- **How AI helps:** reading old manuals and circuit diagrams, working out undocumented signals, writing drivers and diagnosing faults.
- **Who else gains:** any lab or small fab with the same model.

**What software cannot fix:** worn vacuum parts, pumps, power supplies, lenses and contamination from earlier use. Restarting a whole idle fab has typically taken 12–24 months and $30–100M ([`fab-deals-and-targets.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-deals-and-targets.md)), so tools that are still running are worth more than cold ones. We also compete with refurbishers and other fabs for good machines.

**The number to find:** the full cost and time to bring one dead tool back to its original specification, against the price of a refurbished one.

---

## 2. Skip Heavy Cassette/AMHS Automation — Stay Human-Ergonomic

In a low-wafer-volume, high-mix MPW fab (e.g., 200–2,000 WSPM rather than 30,000 WSPM), full overhead hoist transport (OHT) and tool-specific robotic EFEM unification are economically upside-down:
- **Zero bespoke AMHS CapEx:** Operating with open-cassette / SMIF-box manual transfers lets you install and swap heterogeneous donated tools in weeks instead of spending $20M–$50M+ retrofitting uniform load ports and ceiling tracks.
- **AI-guided human tending (Years 1–3):** Cleanroom operators wear/carry lightweight MES/AI dispatch tablets (with barcode/RFID cassette scanning) that optimize lot routing, Q-time limits, and tool loading across mismatched bays while capturing structured operational telemetry.

---

## 3. The KGD-Tolerant MPW Yield Advantage

Why do commodity fabs spend tens of millions chasing the last 20–30 percentage points of wafer yield? Because at $0.50/die and 10M-unit orders, 40% yield destroys unit cost and violates automotive zero-defect reliability tails.

**Long-tail MPW flips the math completely:**
- Because 200 mm furnaces, wet benches, and batch tools are physically designed around **25-wafer cassettes** (half-cassettes just force dummy filler wafers anyway), standardizing on **one full 25-wafer cassette per shuttle** — or **two cassettes (50 wafers)** for early ramp / aggressive process splits — costs very little extra in marginal silicon (~$11.2k internal marginal wafer cost for 25 wafers; photomasks drive the dominant shuttle cost) while printing **650 raw dies per `3.48 × 3.48 mm` tile** (1,300 on 50 wafers; 26 scanner shots per wafer).
- Most long-tail prototype, academic, startup, and low-volume specialty customers need **10 to 100 working chips** — not 1,000.

| Electrical Yield | 1 Full Cassette (25w, 650 raw) | 2 Cassettes (50w, 1,300 raw) | Fulfills 50-Chip Order? | Fulfills 100-Chip Order? |
|---:|---:|---:|---|---|
| **80%** *(mature volume fab)* | 520 | 1,040 | Yes (10.4× surplus) | Yes (5.2× surplus) |
| **50%** *(lean heterogeneous fab)* | 325 | 650 | Yes (6.5× surplus) | Yes (3.3× surplus) |
| **35%** *(early ramp / donated tools)* | 227 | 455 | Yes (4.5× surplus) | Yes (2.3× surplus) |
| **20%** *(aggressive R&D / early bring-up)* | 130 | 260 | Yes (2.6× surplus) | Yes (1.3× surplus) |
| **10%** *(experimental floor)* | 65 | 130 | Yes (1.3× surplus) | On 2 cassettes (1.3× surplus) |
| **5%** *(extreme novel process)* | 32 | 65 | On 2 cassettes (1.3× surplus) | No — needs 4 cassettes |

> **Challenged in review (v2):** the "not 1,000" in the bullet above is the assumption a reviewer disputes most. They see the growth in ~1,000-part orders at about $1 a part, on processes yielding above 90%, with self-test in the chip instead of wafer probe. At 1,000 chips the table above stops working in the fab's favour: 50% yield needs four cassettes for one tile. [`cost-per-die.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/cost-per-die.md) §5 prices that order with and without probe; [`v2-disagreement-map.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/v2-disagreement-map.md) rows 1, 3 and 4 hold both positions.

### Turning Lower Yield Into a Strength via Automated KGD Selection
Living comfortably at **30%–60% yield** while still delighting customers requires shifting investment from *heroic zero-particle fab perfection* to **world-class automated wafer probe & Known-Good-Die (KGD) selection**:

1. **Standardized Tile Test Harness:** Because every tile shares a fixed padring footprint, power-rail layout, and optional JTAG/scan/BIST wrapper, **one shared automated wafer prober + standardized probe card** can test every customer design across the entire wafer without bespoke probe-card NRE.
2. **Automated KGD Binning & Pick-and-Place:** Test results generate a wafer-level KGD map (KLARF/STDF) driving an automated die sorter that picks **only verified working dies** into each customer's waffle pack or standard QFN/QFP package. Customers receive 100% tested working chips regardless of whether raw wafer yield was 40% or 85%.
3. **Defect Maps Feed the Self-Improving Foundry:** Paradoxically, a 40%–60% yield fab with full wafer-level KGD mapping + tool-history provenance produces *far richer spatial failure data* than a 98% yield fab — letting AI root-cause analytics rapidly pinpoint which vintage chamber, pump, or cleanroom zone is shedding particles and drive yield steadily upward over time.

### Honest Engineering Guardrail: Random Particles vs. Parametric & Latent Reliability
- **Random particle yield loss (acceptable for KGD MPW):** A localized particle kills die `(x, y)` cleanly; automated wafer probe rejects that die and ships good neighbors.
- **Systematic parametric failures (NOT acceptable):** Gate-oxide thickness, threshold voltage ($V_{th}$), and lithography CD/overlay must still hit spec across the wafer — otherwise *zero* dies work! That is why critical litho/metrology/mask specs (see [`docs/mask-shop.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop.md)) cannot be compromised even when particle yield targets are relaxed.
- **Latent reliability / infant mortality:** Higher particle density correlates with higher latent-defect risk (dies that pass room-temp test but fail early in field use). Mitigate via **automated $I_{DDQ}$ leakage screening, elevated-voltage/temperature burn-in options**, and **explicit quality-tier labeling** (*Prototype KGD* and *Screened Commercial KGD* — explicitly *not* safety-critical automotive AEC-Q100 until a line is independently qualified).

---

## 4. Year 3–5 Horizon: Cleanroom Humanoid Robots for Heterogeneous Tool Tending

Keeping the fab **human-ergonomic** rather than pouring CapEx into rigid 1990s-style mechanical AMHS creates a natural upgrade path as general-purpose **humanoid (or bimanual mobile-manipulator) robots** mature over the next 3–5 years:

- **Why humanoids fit a donated heterogeneous fab uniquely well:** Traditional fab automation fails on mismatched legacy tools because every machine has different load-port heights, manual door latches, button panels, and open-cassette grips. General-purpose humanoids are built explicitly to operate unmodified human-ergonomic environments.
- **Cleanroom engineering requirements to plan for:**
  - *Particle & ESD hygiene:* Standard factory humanoids shed particles from gearboxes and joints. Cleanroom deployment requires **sealed/low-outgassing joints, cleanroom shrouding/gaiters, ESD-dissipative grippers/chassis, and smooth low-turbulence motion** — far easier to qualify in a KGD-tolerant **ISO Class 5–6** 180 nm bay than an ISO Class 2–3 leading-edge fab.
  - *Safety & deterministic control:* Robots take high-level cassette-transfer dispatch orders from the AI MES/Unified Namespace while hardware force-limiting (ISO 10218 / ISO/TS 15066) and tool SEMI S2 interlocks remain hardwired and independent.
- **Could we move faster than others?** Large chipmakers have already started. Samsung was [reported in November 2026](https://en.sedaily.com/finance/2026/11/08/robots-take-over-photoresist-swaps-wafer-tests-at-korean) to be testing two-armed humanoids, on wheels and on legs, for swapping photoresist containers, and is considering them for older wafer-cleaning equipment. They have more money and robotics staff than we will. Our possible advantages are narrower:
  - *Cheaper mistakes:* a dropped 200 mm prototype wafer costs far less than one from a leading-edge line.
  - *Fewer approvals:* no large customer has to sign off a change on the open research line.
  - *Tools that talk:* with our own control software, a robot can ask a tool for its state instead of reading its screen.
  - *Shared learning:* published tasks, data and failures could attract robot makers who need a real fab to test in.
- **A robot must earn its place.** At our volumes, a person or a simple cart may be cheaper for years. The first use should be night shifts, where a waiting cassette adds directly to turnaround.
- **It can be tested early:** a mock-up bay with one old tool and dummy wafers needs no cleanroom.
- **Staged adoption (no day-one dependency):**
  - **Years 1–3:** Human operators + AI dispatch tablets run the floor, standardizing cassette barcodes, tool-loading SOPs, and physical bay clearances — and recording clean operational task traces.
  - **Years 3–5:** Introduce cleanroom-shrouded mobile manipulators / humanoids first on **repetitive night-shift cassette shuttling and furnace/wet-bench tending**, then expand to multi-bay tool loading as reliability and cleanroom particle ratings prove out.


---

<!-- Chapter 7. Captive Automated 180/130 nm Photomask Shop — docs/mask-shop.md -->

# Captive Automated 180 nm / 130 nm Photomask Shop: Physics, Automation & TCO

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [10-wafer runs on about 85 tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md).

> **Status: Technical Research Memo (December 2026).** Grounded in OEM specifications (Mycronic, Applied Materials/Etec, Heidelberg Instruments, KLA, SÜSS), ITRS optical lithography specs, secondary equipment benchmarks, and SPIE Photomask / BACUS literature.

For a standardized-tile MPW foundry ("the JLCPCB of semiconductors"), photomask cost and turnaround time (TAT) are the #1 unit-economics lever. At **180 nm–130 nm on 4×/5× steppers**, minimum mask features on a 6025 (6"×6"×0.25") chrome-on-quartz plate are **520–900 nm** — well inside optical laser pattern generator capability, eliminating the need for $30M+ leading-edge e-beam writers.

> **Could the mask shop come before the fab?** [`mask-shop-first.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop-first.md) compares our own masks on a rented line with buying everything and with owning a fab.

---

## 1. Key Technical & Economic Verdicts

| Question | Verdict |
|---|---|
| **Can cheap/older laser writers (Heidelberg DWL 4000 / VPG+) handle 180/130 nm CMOS?** | **No for critical layers.** Their registration/overlay (160–220 nm 3σ = 40–55 nm wafer error from the mask alone) and CDU (55–180 nm 3σ) blow the 180/130 nm CMOS budget (which requires ≤25–50 nm 3σ registration and ≤10–20 nm CDU). Usable only for coarse implant, well, pad, or passivation layers. |
| **Do two-pass physical "template" masks (pre-writing rings in downtime) save time/cost?** | **No — they fail both physics and economics.** Raster/SLM laser writers scan the entire active field regardless of pattern area (**0% write-time savings**). Latent-image storage fails on DUV CAR (post-exposure delay T-topping) and lacks chrome alignment marks on i-line DNQ. Pre-etching chrome + re-coating doubles process steps, adds a $250k–$600k spin-coater, hurts yield, and creates 30–60 nm stitch errors. |
| **What actually delivers the "template" win?** | **(1) Software pre-fractured templates** (cached static frame/scribe/ring/PCM MEBES/MIC jobdecks), **(2) Reusable frozen-layer masks** (permanent passivation/pad/seal-ring masks cut plates 15–25% in our early estimate, but only the pad plate, 1 of 27, carries over in our [current flow](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md); optional structured-ASIC frozen-FEOL tier cuts plates 50–70%), **(3) 4-in-1 Multi-Layer Masks (MLM)** (cuts plates ~70%, but fits only ~14 tiles instead of 63, so no saving per design), and **(4) Quartz blank reclamation** (cuts blank cost 30–60%). |
| **Older used writer (ALTA) vs. new solid-state (Mycronic SLX) on TCO?** | **Merchant wins below ~1,000 plates/yr** (unless used equipment is donated to the nonprofit + shared with fab litho). At **~1,300–1,750 plates/yr**, a **1-shift Mycronic SLX (4 FTEs) ties a 24/7 used ALTA (7 FTEs)** on full TCO (~$2,055/plate) while eliminating Ar-ion gas-laser obsolescence! Above **3,000 plates/yr**, a single SLX crushes multi-ALTA shops at **~$1,050/plate**. |
| **How does automation cut mask-shop cost?** | **Automated CI/CD MDP/fracturing** (-90% CAD labor), **AI Automatic Defect Classification (AI ADC)** on KLA/Lasertec D2DB scans (-80–95% manual defect review), and **algorithmic scrap-and-rewrite** (skip the $500k–$1.5M FIB/RAVE repair tool — rewriting a ~$385–$535 binary plate in 45 min is cheaper!). Total automated cell: **4 FTEs (1-shift)** or **7–8 FTEs (24/7)**. |

---

## 2. Mask Writer Specifications & Suitability (180 nm & 130 nm CMOS)

| System | Source & Scan | Min Feature (Mask) | CDU (3σ) | Reg / Overlay (3σ) | Write Time / Plate | Est. CapEx | CMOS Fit & Obsolescence Risk |
|---|---|---|---|---|---|---|---|
| **AMAT / Etec ALTA 3500 / 3700** | 364 nm Ar-ion gas laser, 32-beam raster | 450–500 nm | 15–25 nm | 25–35 nm | 60–120 min (2–4 pass) | $350k–$800k refurb *(+$150k donor chassis)* | **Good for 180 nm.** High risk: OEM EOL; Coherent large-frame Ar-ion tubes discontinued (2k–5k hr life = 1.5–3.5 rebuilds/yr 24/7); 30–45 kW draw. |
| **AMAT / Etec ALTA 4000 / 4300** | 257 nm FreD Ar-ion DUV, 32-beam raster | 260–350 nm | 10–15 nm | 20–25 nm | 90–210 min (4-pass) | $500k–$1.5M refurb | **Full 130 nm + Att-PSM.** Very high risk: scarce 257 nm FreD tubes + BBO crystals + CAR amine sensitivity. |
| **Mycronic SLX 1 / 2 / 3** | Solid-state 405/355 nm or 266 nm (SLX3) | 400–700 nm | 10–35 nm | 20–30 nm | **23–45 min** (1-pass); **85 min** (2-pass) | **$6.0M–$9.0M** new | **Gold-standard ALTA replacement.** >90% lower laser power (~6–10 kW total), >90% uptime, 6,500–8,500 plates/yr 24/7 capacity, zero obsolescence. |
| **Heidelberg VPG+ / DWL 4000** | 355/405 nm DPSS / diode | 500–750 nm | **55–180 nm** | **160–220 nm** | 20–330 min | $0.8M–$2.5M new | **Fails critical 180/130 nm CMOS specs.** Usable only for coarse implant, pad, passivation, or MEMS/packaging. |
| **Legacy 50 keV E-Beam** *(JEOL / NuFlare)* | VSB vector | <100–200 nm | <8–10 nm | <15–20 nm | 2–8 hrs (shot-dependent) | $0.5M–$2.0M used | Overkill for 180 nm; only needed at 130 nm if aggressive model-OPC/Alt-PSM exceeds 266 nm laser capability. |

---

## 3. Lean Automated Captive Mask-Shop BOM & Marginal Plate Cost

Buying **pre-coated** 6025 chrome-on-quartz blanks (from Hoya, AGC, Ulcoat, or Telic) eliminates an in-house resist spin-coater. Skipping FIB/RAVE repair in favor of **scrap-and-rewrite** eliminates another $0.5M–$1.5M tool and dedicated repair engineer.

### Equipment & Fit-Out CapEx
- **Lean Used ALTA Cell:** **$2.8M–$5.0M** (mid **$3.8M** — refurb ALTA + donor chassis, used Steag Hamatech/SÜSS develop/etch/clean track + optional used Tetra dry etch for 130 nm, used KLA 365/TeraScan D2DB inspection, used Leica LMS IPRO registration/CD, semi-auto pellicle mounter, MDP/AI-ADC compute cluster, co-located inside an existing 200 mm fab bay). *Note: as a 501(c)(3) nonprofit, retired ALTA/KLA/track tools are prime candidates for tax-deductible IDM donations.*
- **Hybrid New Mycronic SLX Cell (Best High-Volume Build):** **$10.5M–$14.0M** (mid **$12.0M** — new Mycronic SLX 2/3 paired with refurbished support track, inspection, metrology, and co-located cleanroom bay).

### Direct Marginal Cost per Shipped 6025 Plate
| Cost Component | 180 nm Binary (New Blank) | 180 nm Binary (Reclaimed Blank) | 130 nm Binary (Dry Etch) | 130 nm Att-PSM (MoSi) |
|---|---:|---:|---:|---:|
| Pre-coated 6025 blank | $280 | $140 *(30–60% savings, 1–3 cycles)* | $360 | $900 |
| 6025 pellicle | $160 | $160 | $200 | $250 |
| Chemicals, gases, DI water | $45 | $45 | $65 | $100 |
| Scrap-and-rewrite allowance (5–10%) | $50 | $40 | $65 | $150 |
| **Total Marginal Cost / Plate** | **~$535** | **~$385** | **~$690** | **~$1,400** |

---

## 4. Demand-Curve TCO Crossover: Merchant vs. Used ALTA vs. New Mycronic SLX

Full TCO per 180 nm binary plate (depreciation + PM/tubes/spares + facilities + 4 FTE 1-shift or 7 FTE 24/7 staffing + MDP software + marginal consumables):

| Demand Tier | Annual Volume (Plates/yr) | Merchant 180 nm (Std / Rush) | Merchant 130 nm Blended | Used ALTA Cell ($/plate) | Hybrid New SLX Cell ($/plate) | TCO Winner |
|---|---:|---:|---:|---:|---:|---|
| **12 shuttles/yr (4× MLM, ~14 tiles each)** | 84 | $1,600 / $2,400 | $3,000 | $23,407 | $32,653 | **Merchant** |
| **12 shuttles/yr (Full set)** | 300 | $1,600 / $2,400 | $3,000 | $6,950 | $9,510 | **Merchant** |
| **52 shuttles/yr (4× MLM, ~14 tiles each)** | 364 | $1,600 / $2,400 | $3,000 | $5,825 | $7,928 | **Merchant** |
| **52 shuttles/yr (Full set)** | 1,300 | $1,600 / $2,400 | $3,000 | **$2,581** *(24/7)* | **$2,587** *(1-shift!)* | **SLX 1-shift ties ALTA 24/7** & beats Merchant Rush / 130 nm |
| **250 shuttles/yr (4× MLM, ~14 tiles each)** | 1,750 | $1,600 / $2,400 | $3,000 | **$2,059** *(24/7)* | **$2,053** *(1-shift!)* | **SLX 1-shift beats ALTA 24/7** & beats Merchant Rush / 130 nm |
| **~120 shuttles/yr (Full set)** | 3,000 | $1,600 / $2,400 | $3,000 | **$1,430** *(1 ALTA maxed)* | **$1,633** *(24/7 SLX)* | Used ALTA edges on $/plate, but hits hard capacity ceiling |
| **250 shuttles/yr (Full set)** | 6,250 | $1,600 / $2,400 | $3,000 | **$1,166** *(2–3 ALTAs, high risk)* | **$1,049** *(1 SLX, 75% util)* | **New Mycronic SLX** wins on TCO, uptime, TAT & footprint |

**Key takeaway:** Because one Mycronic SLX is ~2.2× faster than an ALTA, it covers **up to ~1,850 plates/yr on a single shift (4 FTEs)** where an ALTA requires **24/7 staffing (7 FTEs)** plus frequent Ar-ion laser-tube rebuilds and 35 kW power. That labor and maintenance delta completely offsets the SLX's extra depreciation by **~1,300 plates/yr**.

**Recommended Phased Mask Strategy:**
1. **Phase 0–1 (below ~1,100–1,400 plates/yr):** Buy **full mask sets**, or 4-in-1 masks for a small pilot of up to about 13 designs, while building the automated KLayout/MDP pipeline and growing shuttle cadence. *(Corrected: this used to recommend 4-in-1 masks for every early shuttle, counting 63 tiles on a plate that fits about 14.)*
2. **Phase 2 (≥52 full-set shuttles/yr, >1,200 plates/yr):** Install a **single Mycronic SLX + refurbished support tools** inside the fab bay, running 1-shift initially and scaling smoothly to 24/7 (7,500+ plates/yr) with **AI ADC + scrap-and-rewrite + frozen reusable layers + quartz blank reclamation**.

---

## 5. Why Automating the Mask Shop Changes the Staffing Curve

1. **Deterministic CI/CD MDP & Fracturing (-90% CAD labor):** Fixed standardized tile grid + pre-fractured golden frame/scribe/PCM sub-cells → automated KLayout/OASIS intake → scripted CATS / Calibre MDP / BEAMER fracturing & software JDV in minutes.
2. **Deep-Learning AI Automatic Defect Classification (-80–95% operator review):** D2DB inspection on non-repeating MPW/MLM plates generates 50–500+ nuisance flags per plate. A CNN/ViT AI ADC model trained on KLA/Lasertec review patches + printability proxy auto-dispositions nuisance flags and routes genuine printable defects directly to **auto-scrap-and-rewrite**.
3. **Enclosed Automated Track + SMIF Handling (-50–65% operator touch):** Single enclosed track (Steag Hamatech ASP / SÜSS MaskTrack) + SMIF auto-loaders let **1 operator/shift** run the entire physical cell up to 3,000–6,000 plates/yr.

---

## 6. Closed-Loop Agentic Mask Optimization (OPC / ILT) Using Stepper Telemetry & Excess Shuttle Slots

Owning an in-house raster laser mask shop next door to our 248 nm KrF and 365 nm i-line scanners unlocks a second compounding advantage beyond 2-day turnaround: **agent-driven, scanner-calibrated Optical Proximity Correction (OPC) and Inverse Lithography Technology (ILT) trained continuously on excess ramp-up shuttle slots.**

1. **Why SLM Raster Writers Make Aggressive OPC Free of Write-Time Penalties:** On a vector variable-shaped e-beam writer, adding hammerheads, corner serifs, sub-resolution assist features (SRAFs), or smooth curvilinear ILT contours multiplies polygon/shot count and inflates merchant mask write times and prices. Because a **Mycronic SLX is a spatial-light-modulator (SLM) raster laser writer**, it scans the 6025 active field in **~35–45 minutes regardless of pattern density or contour curvature** (subject only to its ~400–520 nm 4× minimum mask feature / Mask Rule Check). Complex, agent-optimized mask shapes add **$0 in marginal write time or plate cost**.
2. **Turning Unsold Ramp-Up Slots into a High-Throughput Litho Calibration Loop:** While paid shuttle fill ramps from 15–40% toward steady state, every scheduled run carries dozens of unsold full, half, and quad tartan slots on wafers and masks that are already paid for. An open computational-lithography agent places structured calibration and A/B test tiles in those excess slots on every run:
   - **Per-scanner optical + resist + etch characterization:** Dense/isolated pitch sweeps, 2D line-end / T-junction / contact-hole arrays, aberration monitors, and Bossung focus-exposure verniers measured on our inline CD-SEMs and electrical Kelvin PCMs capture the real transfer function of *each individual* used KrF and i-line lens, PEB hotplate, and plasma etcher.
   - **Differentiable physics + learned residual fitting:** Agents fit an open differentiable forward model (Hopkins/SOCS partially coherent aerial-image kernel + learned neural resist-and-etch residual) to thousands of measured silicon contours per run, then solve the inverse problem (differentiable ILT / model-OPC) to propose mask pre-distortions that maximize depth-of-focus (DOF) and exposure latitude (EL).
   - **Sandboxed silicon A/B validation:** Candidate OPC/ILT rules run inside unsold emerald test slots first — never on customer tiles — until multi-lot Bossung process-window gains replicate cleanly.
3. **Three Concrete Payoffs for the Foundry:**
   - **Higher early yield on aged used scanners:** Pre-compensating lens flare, aberration drift, and iso-dense etch loading widens the 180 nm process window without buying newer lithography hardware.
   - **Offloading borderline layers from KrF (248 nm) to i-line (365 nm):** Aggressive model-OPC + SRAFs on mid-pitch metal and via layers lets cheaper, higher-uptime mercury-lamp i-line scanners carry layers that static rule decks force onto DUV KrF.
   - **Unlocking the 180 nm → 130 nm node shrink in house:** Pushing 248 nm KrF from 180 nm (k₁ ≈ 0.44) down to 130 nm (k₁ ≈ 0.34 at 0.68 NA) requires strong model-OPC / Att-PSM — normally gated behind million-dollar proprietary EDA OPC licenses. Building and publishing an open, silicon-calibrated OPC/ILT stack using our own excess ramp-up slots removes that software wall for us and for the entire open-silicon community.


---

<!-- Chapter 8. Agent-Native Fab Control Plane Architecture — docs/agent-architecture.md -->

# Agent-Native Fab Control Plane Architecture

> **Status: Draft / Exploratory**

## Design Goal

Make semiconductor process experimentation **versioned, API-driven, and closed-loop** so AI agents can accelerate experiment design, execution coordination, and characterization — **without** giving software authority to bypass physical safety, tool protection, or human engineering sign-off.

## Separation of Authority

A safe agent-native fab splits responsibility across four distinct layers:

| Layer | Actor | Authority | Hard Boundary |
|---|---|---|---|
| **1. Experiment Proposal** | Researcher + Planning Agent | Proposes reticle layout, wafer split table, target parameters, and predicted electrical/metrology outcomes | Read-only against fab state; cannot queue lots or touch tools |
| **2. Engineering Approval** | Process Integration Engineer | Reviews recipe versions, contamination/material compatibility, thermal budget, and numeric operating envelopes; signs an immutable plan hash | Approves **bounds**, not open-ended tool access |
| **3. Execution Gatekeeper** | Fab Control Software (MES / APC / SECS-GEM Gateway) | Translates approved steps into bounded tool calls; validates every parameter against the signed envelope and logs immutable wafer telemetry | Cannot override equipment PLC interlocks or unapproved recipes |
| **4. Physical Safety & Halt** | Independent Equipment Interlocks + Cleanroom Operators | Hardware interlocks (gas, vacuum, RF, temperature, E-stop) and operator halt controls | Completely air-gapped from agent software; always wins |

## Experiment Lifecycle

### 1. Before the Run — Versioned Plan & Prediction
- A researcher (or agent) commits a structured experiment specification:
  - Target baseline process revision (Git-like immutable hash)
  - Proposed single-step or multi-split delta (wafer-to-condition mapping, repeats, control wafers)
  - Required common test structures on the shared reticle (for cross-team comparability)
  - Quantitative pre-run predictions (e.g., expected sheet resistance, $I_{DS}(V_{GS}, V_{DS})$, temperature coefficient of resistance, failure distribution)
- Automated pre-checks verify DRC/material-compatibility rules and estimate tool time, mask count, and metrology load.
- A qualified process engineer approves exact recipe versions and parameter bounds (min/max temperature, time, gas flow, power, dose).

### 2. At the Tool — Bounded Execution & Provenance
- The fab control plane executes steps via standard equipment interfaces (e.g., SECS/GEM / EDA-Interface A where supported, or human-guided MES travelers on legacy tools).
- Every tool request is checked deterministically against the signed experiment envelope before dispatch.
- Full lot/wafer/site provenance is recorded automatically: tool ID, chamber state, recipe version, sensor traces, queue times between steps, and inline metrology (ellipsometry, sheet resistance, CD-SEM, defectivity).
- Equipment interlocks remain hardware-enforced and independent; cleanroom operators can pause or abort any lot immediately.

### 3. After the Run — Closed-Loop Analysis & Independent Replication
- Electrical and physical metrology data are automatically linked to each wafer and die's fabrication history.
- Analysis agents compare measured distributions against pre-run predictions, flag wafer-edge or chamber-drift anomalies, and draft candidate follow-on splits.
- Before a fitted model or new process module is published as a verified baseline, an **independent team** validates predictions on held-out dies or repeated wafers.

## Open Control Software for Every Tool

**We want to replace the control software on every tool and instrument with open software.** Many 200 mm tools run on obsolete computers with closed software that nobody can inspect, fix or connect to properly.

Replacing it is not a new idea. Companies already sell new controllers and software for old tools, for example [Allwin21](https://allwin21.com/category/upgrade-service/). What we have not found is an open version covering a whole fab.

**Why it matters**

- **Speed:** a scheduler can only move wafers quickly if every tool reports its state and accepts commands.
- **Data:** full sensor records, instead of what an old interface chooses to report.
- **Survival:** the fab no longer depends on software its vendor has abandoned.
- **Sharing:** a university lab with the same tool can use the same software. This helps others even if we never own a fab.

**Order of work**

| Step | What changes | Risk |
|---|---|---|
| 1. Listen | Record what each tool does, alongside its original software | Low |
| 2. Command | Send approved recipes through an open interface, within fixed limits | Medium |
| 3. Replace | Swap the controller and software, one tool type at a time | High: the tool must be requalified |

Start where a mistake costs a mask or a measurement, not a batch of wafers: mask writers, probers and film-thickness tools. Leave tools that use toxic gas, high voltage or high-energy beams until last.

**What does not get rewritten:** hardware safety interlocks, emergency stops and gas safety systems. They stay independent of our software and always win.

**AI makes writing the code cheaper, not testing it.** Each tool still needs undocumented hardware worked out, time on a real machine, and test wafers that match the original. We must also write our own code rather than copy a vendor's, and check each tool's licence terms first.

This goes further than the plan in [`ai-instrumentation.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ai-instrumentation.md), which wraps old systems and replaces the factory-tracking software late. The two fit together: wrap first, replace tool by tool, and never switch a running fab all at once.

**A first project:** bring an old mask writer back to life with open control software, show that its masks match the original specification, and publish everything. It would give a real cost and time per tool, which we do not have today, and it could be the start of our own mask shop ([`mask-shop-first.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop-first.md)).

## Practical Reality Check & Retrofit Roadmap

For a deep technical dive into retrofitting an acquired legacy 200 mm fab — including legacy MES monoliths (PROMIS, WorkStream, FactoryWorks), SECS-I/HSMS/EDA Freeze 3 edge bridging, aftermarket tool sensors (OES, RF V/I probes, RGAs, vacuum-pump PdM), facility HVAC/UPW optimization, SEMI S2/E187 safety/cybersecurity, IATF 16949 / JEDEC JESD46 customer change control, and a 48-month **strangler-fig** modernization roadmap — see [`docs/ai-instrumentation.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ai-instrumentation.md).

Open architecture questions still to specify:
- **Standardizing the experiment schema:** Defining an open JSON/YAML schema for `ExperimentPlan`, `WaferSplit`, `SafetyEnvelope`, and `WaferProvenance` that works identically across hosted partner labs and an acquired 200 mm fab's Unified Namespace.
- **Asymmetric track isolation:** Formalizing how the commercial anchor track (IATF 16949 change-controlled) and the open-research track (Bayesian recipe tuning + high-Hz side-channel telemetry) share tools safely without triggering commercial PCNs.


---

<!-- Chapter 9. AI Instrumentation & Control-Plane Modernization — docs/ai-instrumentation.md -->

# AI Instrumentation & Control-Plane Modernization in a Legacy 200 mm Fab

> **Status: Draft / Technical Research Memo**

A key strategic question for Universal Foundries is what becomes possible when you acquire an existing mature-node 200 mm fab and instrument it aggressively with modern sensors and AI — including whether you can **replace** legacy manufacturing control systems (MES, APC, R2R, FDC, dispatching) for tighter integration and closed-loop optimization.

The short engineering answer: **yes on aggressive sensor retrofits, facility optimization, and an AI-native data/control plane — via a strangler-fig overlay, not a day-one "big-bang" MES rip-and-replace.**

---

## 1. Maturity Triage: What Works Today vs. Frontier vs. High-Risk

| Tier | Capabilities | Recommended Posture for an Acquired 200 mm Fab |
|---|---|---|
| **Proven in Production Today** | • Non-invasive aftermarket tool sensors (OES, RF V/I probes, foreline RGAs, vacuum-pump vibration/MCSA)<br>• Edge protocol gateways (RS-232/SECS-I → HSMS/GEM; PLC/OPC-UA taps; non-intrusive KVM+OCR for "blind" tools)<br>• Dual-streaming telemetry into an on-prem Unified Namespace (MQTT/Kafka + time-series DB)<br>• Sub-fab vacuum-pump PdM & AI supervisory cleanroom HVAC / chiller / UPW optimization<br>• Multivariate FDC, EWMA/ML R2R, targeted Virtual Metrology (VM), and brownfield bay/tool-load AMHS retrofits | **Deploy in Phase 1–2.** Immediate OPEX/yield ROI, zero WIP disruption, and no customer PCNs while read-only or advisory. |
| **Cutting-Edge (2024–2026 Pilots & Leading-Edge Rollouts)** | • "Human-first, computer-last" Bayesian recipe optimization (Lam Research, *Nature* 2023 — 50% experimental cost-to-target reduction)<br>• Graph Attention Network (GAT) Virtual Metrology (Intel Foundry et al., 2026)<br>• Evolution Strategies / Event-Driven RL fab dispatching & congestion-aware MCS routing (Infineon et al., 2025; Yeganeh et al., 2026; Yin et al., 2026)<br>• SEMI EDA / Interface A Freeze 3 (SEMI E179: HTTP/2 + gRPC + Protobuf)<br>• Cleanroom maintenance cobots & LLM/knowledge-graph root-cause copilots | **Deploy selectively in Phase 2–3.** Apply Bayesian recipe tuning to the open-research track and new-process bring-up first; shadow-test RL dispatchers against a calibrated fab digital twin before granting dispatch authority. |
| **Impractical / High-Risk (Do Not Do)** | • Day-one big-bang rip-and-replace of a live legacy 200 mm MES<br>• Allowing non-deterministic AI models to bypass hardwired PLC / EMO safety interlocks<br>• Unbounded autonomous recipe rewriting on qualified commercial/automotive (IATF 16949) production lots without PCN/PPAP<br>• Dropping a generic open-source discrete-manufacturing MES in place of wafer genealogy / RMS | **Avoid.** Creates severe WIP-scrap and downtime risk, violates SEMI S2/E187, and risks breaching anchor customer qualification agreements. |

---

## 2. Legacy 200 mm Software & Tool-Connectivity Reality

### Legacy MES Monoliths
Operating 1990s–2010s 200 mm fabs typically run battle-tested monolithic MES stacks built for 24/7 zero-downtime re-entrant wafer tracking (500+ process steps, split/merge lots, reticle tracking, single-wafer genealogy):
- **PROMIS** (Applied SmartFactory; historically OpenVMS on VAX/Alpha, modernized builds on RHEL)
- **WorkStream** (historically Tandem NonStop / Guardian / TAL)
- **Applied Materials FactoryWorks**, **IBM SiView**, **Siemens Opcenter (Camstar)**, **Eyelit**, or **Critical Manufacturing**

Modifying these monoliths directly is hazardous because WIP sits in the line for weeks, decades of undocumented Equipment Automation Programs (EAPs) and custom scripts are tightly coupled to tool dispatch, and anchor customers audit unbroken lot/wafer genealogy.

### Heterogeneous Tool Protocols & Edge Bridging
A vintage 200 mm tool fleet spans multiple connectivity generations:
1. **Non-GEM ("blind") tools** (older wet benches, furnaces, ashers, DOS/OS2/WinNT controllers): bridge via read-only **PLC taps (Modbus/OPC-UA)** or **zero-touch KVM video splitters + edge OCR** capturing wafer IDs, recipe names, timers, and alarms without modifying the tool OS.
2. **SECS-I (RS-232) & HSMS/GEM (SEMI E4/E5/E30/E37):** Standard for control, alarms (`S5F1`), collection events (`S6F11`), and remote commands (`S2F41`), but bandwidth-limited (~0.5–2 Hz traces). Bridge with industrial edge gateways (commercial Cimetrix/PEER Group or open-source `secsgem` / `secs4net`) translating northbound to MQTT/Kafka/gRPC.
3. **High-Hz Side-Channel DAQ (Emulating EDA Freeze 3 / SEMI E179):** Because legacy SECS-I/HSMS cannot carry 10–100+ Hz multi-sensor traces, aftermarket physical sensors bypass the tool controller completely and stream into an edge DAQ/IPC time-synced with MES/GEM lot/wafer context.

---

## 3. Facility-Wide AI Instrumentation Opportunities

### Tool-Level Aftermarket Sensor Retrofits
Legacy 200 mm tools are generally out of OEM warranty (removing the strict OEM firmware/warranty lock-in common on 300 mm tools), making decoupled aftermarket sensing especially practical:
- **Optical Emission Spectroscopy (OES):** Fiber-optic probes on chamber viewports (e.g., Verity Instruments) for plasma endpoint detection, species drift, chamber-clean verification, and virtual etch-rate prediction.
- **RF V/I Impedance Probes:** Inline post-matchbox probes (e.g., Impedans Octiv, Bird) measuring $V$, $I$, phase $\Phi$, and harmonics to catch micro-arcing, matchbox wear, and plasma density drift invisible to generator power readings.
- **Residual Gas Analyzers (RGA):** Foreline/spare-flange mass specs (e.g., INFICON, MKS) detecting vacuum leaks, moisture/$\text{O}_2$, and seasoning state before wafers enter.
- **Inline / Integrated Optical Metrology & Pyrometry:** Non-contact wafer temperature sensing and scatterometry/ellipsometry (e.g., Nova, Onto, KLA) reducing queue-time metrology bottlenecks.
- **Vibration & Motor Current Signature Analysis (MCSA):** Accelerometers + clamp-on current transducers on dry/turbo vacuum pumps and wafer robots. *Production benchmark:* STMicroelectronics Catania + Edwards EdCentra cut unplanned vacuum-pump breakdowns from ~10/year to ~1.5/year with 2–4 weeks advance warning.
- **Cleanroom Particle & Airborne Molecular Contamination (AMC) Grids:** Continuous SEMI F21 monitoring (acids, bases, VOCs, dopants) feeding filter-change prediction and dynamic airflow control.

### Facility & Sub-Fab Optimization (Immediate OPEX Lever)
Utilities (cleanroom HVAC/FFUs/MAUs, chillers, UPW, exhaust, sub-fab pumps) represent **40%–50% of total fab electricity spend**. Deploying AI as a **supervisory layer above existing BMS/PLCs** (which keep hard ISO-class and safety bounds) delivers documented savings without touching wafer recipes:
- **Dynamic FFU/MAU cleanroom airflow control:** 15%–20% fan energy reduction with zero particle excursions.
- **Dual-temperature chiller staging (6–7 °C dehumidification vs. 15–18 °C dry coils):** ~12% chiller electricity reduction.
- **UPW RO pressure & condition-based membrane cleaning:** ~9% UPW pumping energy reduction.
- **Brownfield 200 mm AMHS & Dispatch:** Following the Bosch Reutlingen / Fabmatics playbook, localized robotic tool-loading cells, box-opening transfer units, and AMRs paired with AI advisory dispatch slash queue times without needing 300 mm ceiling OHT infrastructure.

---

## 4. Replacing vs. Wrapping Control Systems: The Strangler-Fig Architecture

> **Longer-term aim:** open control software on every tool, replaced one type at a time after wrapping. See [`agent-architecture.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/agent-architecture.md).

No production-hardened pure open-source *semiconductor* MES exists today (generic open-source MES tools lack wafer genealogy, re-entrant split/merge, reticle tracking, and SEMI E10 state models). However, open-source edge and data-plane components (`secsgem`, `secs4net`, MQTT Sparkplug B / Kafka, TimescaleDB / ClickHouse, PyTorch / BoTorch, Ignition / Tulip HMIs) are mature.

The cleanest path to an **AI-native control plane** in an acquired 200 mm fab is a **strangler-fig overlay** that progressively decouples intelligence from the legacy MES monolith:

1. **Preserve the legacy MES as WIP system-of-record initially**, tapping it read-only (CDC + HSMS/edge proxies) into an on-prem Unified Namespace (UNS).
2. **Build all new intelligence on the AI-native plane** — FDC, PdM, yield/wafer-map analytics, Virtual Metrology, Bayesian experiment planning for the open-research track, and shadow-mode RL/Evolution-Strategies dispatching.
3. **Run open-track vs. commercial-track control asymmetrically:**
   - **Commercial anchor track (IATF 16949 / ISO 9001):** Strict change-control discipline. Read-only FDC/PdM/HVAC AI requires no customer PCN; closed-loop AI R2R or metrology deferral requires updated PFMEA, split-lot validation, and formal JEDEC JESD46 / ZVEI DeQuMa PCN (90–180 days notice) + PPAP only where ROI justifies it.
   - **Open-research track:** Built AI-native from day one — versioned experiment plans, Bayesian recipe optimization ("human-first, computer-last"), bounded tool parameter envelopes, and full high-Hz sensor traces published alongside electrical results.
4. **Retire legacy MES hardware/OS risk in Phase 3** by migrating core WIP/genealogy/RMS onto a modern API-first semiconductor MES (e.g., Critical Manufacturing, Eyelit, Siemens Opcenter) or clean microservices behind the already-validated edge gateway layer.

---

## 5. Non-Negotiable Safety, Cybersecurity & Qualification Rules

- **Hardwired Safety Always Wins (SEMI S2 / S8 / S10):** Hardwired EMO circuits and safety-rated PLCs retain absolute veto over gas, RF, vacuum, thermal, and robot actuators. Any added edge IPC, sensor tap, or viewport modification triggers a delta SEMI S10 risk assessment and S2/EHS review.
- **OT Air-Gapping & SEMI E187 Cybersecurity:** Legacy OS/2, WinNT/XP, or VxWorks tool controllers must never be exposed to IT/cloud networks. Edge gateways enforce SEMI E187 inside a segmented OT DMZ; closed-loop inference runs **on-premises** (local GPU cluster/edge IPC), never dependent on external cloud WAN links.
- **Deterministic Guardrails Around Every Agent Action:** Even in Phase 3 closed-loop APC/R2R, numeric min/max bounds and automatic open-loop fallback on sensor/confidence loss live in deterministic gateway/PLC code — never inside an LLM or neural policy.

---

## 6. Phased 48-Month Retrofit Roadmap

| Phase | Horizon | Focus | PCN / WIP Risk |
|---|---|---|---|
| **Phase 1: Instrument & Shadow** | Months 1–9 | SEMI E187 edge gateways + UNS data lake; vacuum-pump PdM; OES / RF V-I / RGA retrofits on bottleneck etch/CVD; supervisory AI on HVAC/chillers/UPW | **Zero** (read-only on process tools; 10–15% utility OPEX savings) |
| **Phase 2: Human-in-the-Loop AI** | Months 9–24 | Multivariate FDC auto-hold; shadow-mode Virtual Metrology; Bayesian recipe optimization on the **open-research track**; digital-twin + advisory RL/ES dispatch & localized 200 mm bay AMHS | **Low** (open track only; commercial anchor flows untouched) |
| **Phase 3: Bounded Autonomy & MES Modernization** | Months 24–48 | Phased strangler-fig migration off legacy OpenVMS/Tandem MES to API-first MES; bounded closed-loop VM+R2R (with formal PCN/PPAP on commercial lines where justified, or baked into new qualifications); SEMI EDA Freeze 3 on refreshed tools | **Managed** (parallel shadow validation + formal change control) |

---

## Primary References

- Kanarik et al. (Lam Research, 2023), *Human–machine collaboration for improving semiconductor process development*, **Nature** 616, 707–711 (`doi:10.1038/s41586-023-05773-7`)
- Stöckermann et al. (Infineon Technologies et al., May 2025), *Scalability of Reinforcement Learning Methods for Dispatching in Semiconductor Frontend Fabs*, `arXiv:2505.11135`
- Han et al. (Intel Foundry & ASU, June 2026), *Graph Attention-Based Virtual Metrology for Film Deposition Processes*, `arXiv:2606.00923`
- Yeganeh et al. (June 2026), *Event-Driven Reinforcement Learning Enables Long-Horizon Control in Semiconductor Fabrication*, `arXiv:2606.10705`
- Yin et al. (Aug 2026), *Learning-Assisted Congestion-Aware Route Scheduling for Semiconductor Fab Material Control Systems*, `arXiv:2608.30520`
- JobShopLab (June 2025), *A Production Scheduling Framework for Reinforcement Learning Under Real-World Constraints*, `arXiv:2506.13566`
- Standards: SEMI E4/E5/E30/E37 (SECS/GEM/HSMS), SEMI E120/E125/E132/E134/E179 (EDA Freeze 2/3), SEMI S2/S8/S10 (Safety), SEMI E187 (Fab Cybersecurity), JEDEC JESD46, ZVEI DeQuMa, IATF 16949.
- Open-source SECS/GEM libraries: `github.com/bparzella/secsgem`, `github.com/mkjeff/secs4net`.


---

<!-- Chapter 10. Governance, Nonprofit + Subsidiary & Sovereign Funding — docs/governance.md -->

# Governance, Access & Sovereign Funding Models

> **Status: Draft / Exploratory** (Not legal or tax advice.)

## Core Governance Question

**Who decides what the fab makes, how scarce tool time is allocated, and what gets published?**

A foundry that accepts external money — whether from commercial wafer buyers, philanthropic donors, or national governments — faces constant pressure to privatize capacity or restrict publication. Governance has to protect the open-science mission by design.

## Core Principles

1. **Multi-stakeholder board with community and staff seats.** Users/researchers and fab operating staff elect dedicated seats alongside independent directors. Sponsors and anchor customers can fund runs or buy commercial capacity without acquiring a veto over open-track publication.
2. **Transparent access and pricing.** Publish selection criteria, scheduling rules, itemized run pricing (masks, wafer processing, metrology/testing), and clear reporting of who received subsidized slots and why.
3. **Open licenses with upfront IP hygiene.** Collective process recipes, test structures, and characterization datasets release under open licenses permitting reuse and modification. Any third-party PDK or tool-vendor restriction must be flagged *before* a project is accepted.
4. **Separation of commercial and open-research tracks.** Commercial anchor customers may run proprietary designs on standard baseline flows to keep the fab financially viable, while the reserved open-research track operates under strict public-release rules.

## Preferred Structure: Nonprofit Parent + Wholly Owned Taxable Subsidiary

> Reviewers of v1 proposed three alternatives: a joint venture with a separate operating company, a member consortium, and a for-profit purchase. [`ownership-and-early-loading.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ownership-and-early-loading.md) compares all four, explains why this draft still prefers the structure below, and says what would change that.

To serve **for-profit commercial customers** (proprietary MPW tiles, small-batch graduation reorders, anchor wafer supply agreements, and commercial ATS/NRE) *without* jeopardizing charitable tax-exempt status or triggering excessive Unrelated Business Income Tax (UBIT), a clean two-entity architecture (analogous to public-interest foundation + operating-subsidiary structures) separates mission from commercial commerce:

- **Nonprofit Parent (e.g., 501(c)(3) Scientific/Educational Foundation or European Equivalent):**
  - Holds the public-interest charter, open PDKs, published process recipes, open-source EDA/fab-automation software, and community/staff board governance.
  - Operates the **exempt mission tracks:** open-access published MPW runs, university/independent researcher subsidies, open process-variation experiments, workforce training/fellowships, and automated self-improvement experiment slots.
  - Receives philanthropic grants, public R&D awards, and **tax-deductible surplus equipment/facility donations** from IDMs retiring mature 200 mm and mask-shop tools.
- **Wholly Owned Taxable Operating Subsidiary (C-Corp / PBC):**
  - Contracts directly with **for-profit customers** for confidential/proprietary MPW tiles, small-batch graduation production lots, anchor commercial WSAs, and proprietary NRE.
  - Pays standard corporate tax on commercial profits and flows net dividends/royalties upward to cross-subsidize the nonprofit parent's open-access research and subsidized researcher slots.
  - Operates under a binding **capacity-reservation and non-veto covenant** with the nonprofit parent so commercial demand cannot crowd out open-track shuttle cadence or block publication of collective process research.

### Why Nonprofit Status Directly Improves Fab TCO & Recruiting
Beyond governance alignment, a credible public-interest nonprofit mission creates tangible operating-model advantages over a conventional venture-backed foundry:
1. **Equipment & Facility Donations:** IDMs retiring 200 mm tools, mask writers, metrology, or cleanroom shells often face negative net salvage value (decommissioning/scrapping costs). Donating usable equipment to a qualified scientific/educational nonprofit offers a charitable tax deduction and workforce goodwill, reducing upfront CapEx.
2. **Open-Source & Veteran-Engineer Talent Leverage:** Attracts open-source software, AI, and EDA engineers motivated by open silicon — alongside senior/late-career fab process and equipment engineers who want to publish, modernize legacy tools, and mentor rather than work inside a closed corporate IDM — plus university visiting researchers and fellowships.
3. **Grant, Tax & Software Leverage:** Unlocks philanthropic science funding, public R&D grants, academic/nonprofit software and metrology licensing tiers, tax-exempt facility financing, and (for exempt educational/research real estate) local property-tax relief.

### Exploratory Capital Roadmap ($2M → $150M–$300M)

> **Update, 22 December 2026:** this roadmap describes our earlier plan to buy a fab. The current plan builds a smaller one from used tools, at a higher cost: see [`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md).

Unlike leading-edge greenfield fabs ($10B+), acquiring and modernizing an existing mature-node 200 mm facility with a captive automated mask shop and AI control plane fits inside a realistic **few-hundred-million-dollar** public-interest capital envelope:

| Phase | Indicative Envelope | Primary Uses of Funds | Natural Capital Sources |
|---|---:|---|---|
| **Phase 0–1: Launch & Proof** | **$2M – $5M** | Nonprofit + taxable subsidiary formation, standardized 3.48×3.48 mm QFN-48 tile & BIST spec, automated open-PDK tape-out CI/CD, first hosted 25-wafer MPW + process-experiment runs | Seed philanthropic grants, founding donors, shuttle participant fees |
| **Phase 2: Dedicated 200 mm Fab** | **$120M – $180M** | Existing 200 mm fab acquisition & environmental ring-fencing (~$70M–$100M precedent range), captive Mycronic SLX mask cell (~$12M), Phase 1–2 AI sensor/edge instrumentation (~$10M–$15M), 24-month operating & working-capital runway | Major philanthropy, sovereign / Chips Act FOAK R&D grants, 501(c)(3) equipment donations, anchor wafer supply contracts |
| **Phase 3: Sub-30-Day Scale & Network** | **$200M – $300M** *(cumulative)* | Weekly/daily 25-wafer shuttles (<30-day turnaround), automated KGD probe/sort & standard packaging lines, open process-fork library, overseas sovereign sister sites | Earned MPW/graduation cash flow (via taxable subsidiary) + multilateral/sovereign co-funding |

*(Exploratory nonprofit/public-infrastructure capital sizing for open discussion — not a securities offering or binding budget.)*

*(All entity, tax-exemption, UBIT, and transfer-pricing boundaries require review by qualified nonprofit tax counsel before incorporation.)*

## Entity & Funding Archetypes

| Structure | Strengths | Key Risks & Safeguards Needed |
|---|---|---|
| **Independent Nonprofit (e.g., US 501(c)(3) or European Foundation)** | Clean public-interest mission; eligible for philanthropic grants and university collaborations; naturally brand-neutral | Hard to raise $50M–$150M acquisition capital alone; UBIT / commercial-revenue limits if commercial wafer sales dominate (may require a wholly owned taxable operating subsidiary) |
| **Public-Interest Operating Co. + Nonprofit Mission Trust** | Separates commercial wafer production contracts (operating subsidiary) from open-research governance, IP stewardship, and grantmaking (nonprofit parent / golden share) | More complex legal/accounting setup; requires strict transfer-pricing and capacity-reservation covenants so commercial demand doesn't crowd out open runs |
| **Overseas / Sovereign Government-Backed Public R&D Fab** | Can fund full capex ($50M–$200M+) and multi-year operating subsidies that commercial markets won't finance; aligns with national semiconductor workforce and R&D mandates | **Export controls, nationality restrictions, and publication delays**; risk of political re-prioritization across election cycles |

## Specific Design Questions for Overseas / Government-Funded Models

Because sovereign or multilateral public funding (e.g., national chips programs, regional innovation ministries, or public research consortia outside the US) is one of the most realistic paths to financing a dedicated open foundry, several questions need explicit answers early:

1. **Technology-node sweet spot for open publication:** Planar mature-node CMOS (~100–180 nm on 200 mm wafers) sits well below leading-edge export-control thresholds in most jurisdictions, making broad international open publication far more feasible than FinFET/EUV nodes — *provided* specific controlled materials, radiation-hardening, or dual-use military payloads are kept strictly out of the open track.
2. **Fundamental research & open-data carve-outs:** Structure the open track so recipes and characterization data are published openly from inception, maximizing compatibility with academic "fundamental research" norms across jurisdictions.
3. **Dual-mandate alignment:** What do host governments need in return for funding a fab? Typically:
   - Local skilled jobs and fab-engineering workforce training,
   - Domestic university and startup access to physical silicon,
   - Local industrial anchor capacity for mature-node chips (automotive, power, sensors, medical, industrial).
   An open foundry that combines **reserved local/commercial utility** with **globally open process R&D** can serve both mandates simultaneously.
4. **Sponsor non-veto covenant:** Even when a host government funds capex, the charter should define clear, pre-agreed boundaries (e.g., export-law compliance is mandatory; arbitrary commercial or political censorship of published open-track science is prohibited).

## Open Questions & Related Research

See [`docs/fab-deals-and-targets.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-deals-and-targets.md) for the late-2026 jurisdictional breakdown (including EU Chips Act Pillar 2 **First-of-a-Kind (FOAK)** State aid rules, South Korea's proposed $3.1B public-private mature-node foundry initiative, Malaysia's NSS/MIMOS ecosystem, Gulf sovereign LP co-investment + CFIUS friction, and CERCLA/PFAS liability ring-fencing).

Remaining governance design questions:
- Which ownership structure, and what founding-member purchase commitments, carry the fab through its loss-making years? See [`ownership-and-early-loading.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ownership-and-early-loading.md).
- What legal structure best allows a single governance framework to start with **hosted multi-lab shuttles** in Year 1 and later hold or partner with a **sovereign-backed or acquired physical fab** without a painful reorganization?
- How should an **ATS / sponsored-R&D revenue tier** (modeled on SkyWater's TaaS business) be governed alongside the open-research track so industrial NRE revenue cross-subsidizes open runs without compromising sponsor non-veto rules?


---

<!-- Chapter 11. Ownership Structure & Early-Loading Commitments (Open Decisions for v2) — docs/ownership-and-early-loading.md -->

# Ownership Structure & Early Loading: Two Open Decisions for v2

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [10-wafer runs on about 85 tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md).

> **Status: Draft for discussion (December 2026).** Written in response to the first round of reviewer feedback on the v1 whitepaper. Entity and tax notes are working hypotheses, not legal or tax advice. Commitment figures come from [`models/loading_model.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/loading_model.py) and are illustrative assumptions, not offers.

Early reviewers agreed on the goal — an open-access 200 mm fab — and raised two questions the v1 draft answered too briefly:

1. **Who should own the fab?** Reviewers put three alternatives next to the draft's nonprofit-parent model: a joint venture of companies that owns the fab with a separate operating company, a nonprofit member consortium that owns and operates it, and a for-profit vehicle that raises about $100M and buys a fab outright.
2. **What keeps the fab busy while it loses money?** The v1 answer was that unsold reticle slots fill with experiments and open IP. A reviewer proposed minimum annual purchase commitments, the way Hollywood studios keep Kodak's film line running.

**Where this memo lands:**

- The four structures disagree about less than they appear to. The $100M purchase is Phase 2 of every option; the real choice is which entity holds the fab and who can overrule the open track. We still recommend a nonprofit parent with a taxable operating subsidiary, and we propose folding the consortium and joint-venture ideas into it as **founding-member purchase commitments with board seats** rather than as ownership.
- Experiment fill and purchase commitments solve different problems. Experiment fill keeps a *shuttle* from flying with empty slots; it earns no cash. The fab's fixed cost is a cash gap of roughly **$59M over five years** for a right-sized overseas fab and **$194M** for a US one under the ramp assumed below, and something has to pay it. Minimum-purchase commitments are the right tool, but they have to be sized against fixed cost and bought as production wafers, not prototype tiles.

---

## 1. The Four Structures on the Table

| | **A. Nonprofit parent + taxable subsidiary** *(v1 draft)* | **B. Joint venture owns the fab, separate OpCo runs it** | **C. Nonprofit member consortium owns and operates** | **D. For-profit vehicle raises ~$100M and buys a fab** |
|---|---|---|---|---|
| **Who holds final control** | Independent board with user and staff seats | The JV partners, in proportion to equity | The members | The investors |
| **Money it can take** | Donations, donated tools, grants, sovereign R&D awards; commercial revenue and debt through the subsidiary | Partner equity, project debt, some industrial grants | Member dues and purchase commitments, grants | Venture, private equity, strategic and sovereign equity, debt |
| **Donated tools deductible to the donor** | Yes, if the parent is a public charity | No | Only if organized as a charity rather than a trade association | No |
| **Speed to $100M+** | Slow unless a sovereign or major donor anchors it | Fast if two or three partners commit | Slow; dues rarely reach fab scale | Fastest when capital markets are open |
| **What protects open publication** | Charter and a non-veto covenant on the subsidiary | Whatever the partners agree to, revisable by the partners | Member vote | Nothing structural |
| **Typical failure** | Under-capitalized; never gets past hosted runs | Partners' own volume takes priority; outsiders get leftovers | Free riders; largest member dominates | Investors need a return on a fab that loses money for years, then sell or pivot to commodity wafers |
| **Public precedent** | Foundation-plus-operating-company structures; imec (nonprofit R&D hub funded by partner programs) | ESMC Dresden (TSMC with Bosch, Infineon and NXP); VSMC Singapore (VIS and NXP) | SEMATECH (1987, member companies plus matching federal funds) | SkyWater's 2017 purchase of Cypress Fab 4 for $30M ([`fab-deals-and-targets.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-deals-and-targets.md)) |

Precedents are listed to show that each structure has been used for semiconductor capacity, not as evidence that any of them fits this project.

---

## 2. Why the Draft Prefers A — and What It Gives Up

**Reasons for A:**

1. **The lean-fab plan depends on donated tools.** [`lean-fab-strategy.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/lean-fab-strategy.md) assumes IDMs hand over retired 200 mm and mask-shop tools because a charitable deduction beats paying to scrap them. Only a qualified charity can offer that deduction. Structures B and D lose that source of tools, and C loses it unless the consortium is a charity.
2. **The owners of the fab would otherwise be its customers.** In B and C the people who control the fab are also the people buying its wafers and, often, competing with the long-tail customers the fab exists to serve. When capacity is short, an owner-customer's lot goes first. A board that no customer controls is the simplest protection for the open track and for small customers.
3. **The loss-making years need money that does not ask for a return.** The M&A record in this repository is blunt: three of onsemi's four 2022 fab divestitures failed within three and a half years. A for-profit buyer at $100M has to show investors a path to a return within a fund's life, and the fastest path is commodity wafers, which is the business that sank those fabs. Grants and donations can fund five years of ramp without that pressure.
4. **Commercial customers are still served.** The subsidiary signs proprietary MPW, production, and anchor contracts and pays ordinary tax. Nothing in A turns away a paying customer.
5. **A can add the others later; the reverse is hard.** The subsidiary can take project debt, hold the fab in a special-purpose entity for environmental ring-fencing, or sell a minority stake. A for-profit company cannot easily convert itself into a charity after investors are in.

**What A gives up:**

- **Speed and size of capital.** Charities rarely raise nine figures quickly. Without a sovereign program or one very large donor, A can stall at hosted shuttles while a for-profit group closes a purchase.
- **Equity upside.** There is no stock to offer early employees or backers. The subsidiary can pay market salaries and may be able to issue minority or profits interests, but the private-benefit rules that apply to a charity's subsidiary constrain this and need counsel.
- **Simplicity.** Two entities mean transfer pricing, a capacity-reservation covenant, and unrelated-business-income questions that a single company avoids.

**What would change the recommendation:**

- If tool donors do not materialize in Phase 1, reason 1 disappears and D's speed looks better. A second-round reviewer reports that tools normally come to market through creditors of failed foundries, which is evidence in that direction ([`v2-disagreement-map.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/v2-disagreement-map.md), row 8).
- If a sovereign funder requires an ownership stake, the fab likely sits in a locally incorporated joint venture, with the nonprofit holding the open-track charter and a golden share (the sovereign archetype in [`governance.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/governance.md)).
- If anchor customers will only commit volume in exchange for equity, a minority stake in the fab-holding entity is a smaller concession than giving up the board.

---

## 3. How the Four Fit Together

- **C becomes A's membership class.** The draft already calls for user-elected board seats. A founding-member tier — organizations that sign purchase commitments and elect a fixed minority of seats — gives a consortium its voice without making the fab a members' club. One legal point to confirm with counsel: a membership organization run for its members' benefit is normally a trade association, and gifts to trade associations are not charitable deductions. Keeping the parent a public charity, with members as purchasers and electors rather than beneficiaries, is what preserves the tool-donation path.
- **B's substance is the commitment, not the equity.** Companies join a fab joint venture to secure capacity. A multi-year take-or-pay commitment secures it too, and Section 4 shows those commitments are also what the fab needs. Partners that insist on equity can hold a minority of the fab-holding entity.
- **D is Phase 2, not a rival plan.** The capital roadmap in [`governance.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/governance.md) already budgets $120M–$180M to acquire and equip a fab. The open question is whose balance sheet carries it. One workable blend: the subsidiary borrows or raises minority equity against signed member commitments, the way infrastructure projects finance against offtake contracts, while the parent keeps control.

### Which money fits which entity

| Capital source | Nonprofit parent | Taxable subsidiary or fab-holding entity |
|---|---|---|
| Individual donors and foundations | Gifts and grants | Program-related investments or loans, if the funder's own rules allow |
| Year-end corporate and individual giving | Gifts (the reason to form the parent before a year-end giving cycle) | — |
| IDMs retiring tools | In-kind equipment donations | Sale or lease at salvage value |
| Governments and sovereign programs | R&D and workforce grants | Capital grants, equity, or operating subsidy tied to a local site |
| Companies that need wafers | Sponsorship of open-track runs | Member purchase commitments, anchor supply agreements, minority equity |
| Lenders | Tax-exempt facility financing where available | Project debt secured by commitments and equipment |

---

## 4. Keeping the Fab Busy While It Loses Money

### Two different kinds of empty

- **Empty slots on a shuttle.** A shuttle at 55% paid fill still launches on schedule because experiments and open IP blocks take the unsold slots. This protects turnaround time and improves the process. It brings in no cash.
- **An empty fab.** A right-sized fab costs $28M a year overseas and $65M in the US before it makes a single wafer ([`mpw_assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/mpw_assumptions.json)). At 52 shuttles a year the fab is using about 9% of its capacity. That gap is cash.

The v1 draft described the first and implied it answered the second. It does not.

### How big the gap is

`python3 models/loading_model.py` runs an illustrative five-year ramp (12 → 52 → 150 → 250 → 500 shuttles a year, organic paid fill rising from 40% to 70%) against three fixed-cost floors:

| Year | Shuttles | Paid fill | Tape-outs | Experiment tiles | MPW + graduation contribution | Same, if every slot sold | Gap: overseas 5k | Gap: US 5k | Gap: US hybrid 20k |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 12 | 40% | 288 | 468 | −$1.69M | $0.51M | $29.69M | $66.69M | $36.69M |
| 2 | 52 | 55% | 1,716 | 1,560 | $4.07M | $11.22M | $23.93M | $60.93M | $30.93M |
| 3 | 150 | 70% | 6,300 | 3,150 | $23.04M | $36.78M | $4.96M | $41.96M | $11.96M |
| 4 | 250 | 70% | 10,500 | 5,250 | $40.65M | $63.55M | $0 | $24.35M | $0 |
| 5 | 500 | 70% | 21,000 | 10,500 | $84.67M | $130.48M | $0 | $0 | $0 |
| **5-year total** | | | | | | | **$58.57M** | **$193.92M** | **$79.57M** |

Each shuttle is the standard 63-tile reticle of `3.48 × 3.48 mm` tiles (60 customer slots plus 3 process monitors) at $2,500 a tile.

The "US hybrid 20k" column is the $35M a year that an anchor supply agreement is assumed *not* to cover in a 20k WSPM acquired fab.

Two things follow:

1. **Selling every slot would not close the gap in the first two years.** In Year 2, a sold-out shuttle program contributes $11.22M against a $28M floor overseas, and against a $65M US floor it falls short until Year 5. A commitment to buy prototype tiles is therefore too small when it matters most. The commitments have to buy production wafers.
2. **The gap shrinks as the long tail arrives.** This is the mirror image of the "taper cliff" that sank the onsemi carve-outs, where the anchor tapered and nothing replaced it. Commitments here should be written to step down on a schedule, with the step-downs conditional on MPW contribution actually reaching the level that replaces them.

> **Updated evidence (22 December 2026):** these figures assume 12% of designs reorder in the year they tape out. With later, longer reorders the overseas gap is $73–89M even at full demand, and larger if demand falls short. See [`market-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/market-evidence.md) §7.

### The Kodak precedent

In February 2015 Kodak finalized multi-year film-supply agreements with all six major Hollywood studios — 20th Century Fox, Disney, Warner Bros., NBCUniversal, Paramount, and Sony — covering camera negative and intermediate stocks. Kodak's motion-picture film sales had fallen 96% since 2006, and the company said the agreements were what let it keep manufacturing film ([American Society of Cinematographers](https://theasc.com/news/kodak-announces-deals-with-6-studios), [Post Magazine](https://www.postmagazine.com/Press-Center/Daily-News/2015/Kodak-supplying-film-to-6-major-studios.aspx), [Fox Business](https://www.foxbusiness.com/markets/on-with-the-show-rochester-based-kodak-reaches-film-supply-agreement-with-6-hollywood-studios)).

What transfers: buyers who want a capability to exist can keep a high-fixed-cost line open by promising volume, without owning it. What does not: the studios were sustaining a mature product with proven demand. A new fab's members would be committing before the process is qualified, so the commitments need delivery milestones and an exit if the fab misses them.

The semiconductor version already exists as the anchor wafer supply agreement. In SkyWater's purchase of Infineon's Fab 25, the take-or-pay agreement was appraised at $120M, more than the $86.5M of cash paid ([`fab-deals-and-targets.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-deals-and-targets.md)).

### What the commitments would have to be

If members commit to production wafers at $2,400 each (the graduation price in the MPW model), about 67% of every committed dollar is left after the marginal cost of making those wafers. Covering the gap then requires:

| Fixed-cost floor | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 | Peak wafers / yr | Share of fab capacity |
|---|---:|---:|---:|---:|---:|---:|---:|
| Overseas 5k WSPM ($28M/yr) | $44.53M | $35.89M | $7.44M | $0 | $0 | 18,554 | 31% |
| US 5k WSPM ($65M/yr) | $100.03M | $91.39M | $62.94M | $36.52M | $0 | 41,679 | 69% |
| US hybrid 20k (after anchor) | $55.03M | $46.39M | $17.94M | $0 | $0 | 22,929 | 10% |

Split evenly at the peak year:

| Fixed-cost floor | 5 members | 10 members | 20 members |
|---|---:|---:|---:|
| Overseas 5k WSPM | $8.91M each | $4.45M each | $2.23M each |
| US 5k WSPM | $20.01M each | $10.00M each | $5.00M each |
| US hybrid 20k | $11.01M each | $5.50M each | $2.75M each |

**A reality check on those numbers.** Tim Ansell's [`foundry.api`](https://github.com/mithro/foundry.api) evidence collection derives, from Silex Microsystems' 2026 IPO prospectus, that a tail customer of a specialty foundry spends about €344,000 a year. At that size, covering the overseas fab's first-year gap by commitments alone would take more than 110 customers, not 10. Commitments from a handful of members only work if those members are companies with real production volume — the same companies that would otherwise form the joint venture in structure B. Commitments from many small members will not cover the gap and should not be expected to.

That leaves three sources for the early gap, and a realistic plan uses all of them:

1. **Grants and philanthropy** for the part of the gap that buys public goods: the experiment slots, the open PDK, the published recipes.
2. **A few large member commitments or one anchor agreement** for production wafers on the frozen baseline flow.
3. **Choosing the cheaper floor.** The five-year gap is $59M overseas and $194M for a dedicated US fab. Site choice moves the problem more than any commitment structure does.

### Proposed commitment terms *(for discussion)*

- **Term and taper:** three to five years, stepping down on a published schedule, with each step conditional on MPW and graduation contribution reaching a stated level.
- **Take-or-pay credits:** a member's annual commitment becomes credits redeemable for production wafers, MPW tiles, or sponsored process development at published prices.
- **A discount for committing:** members pay less per wafer than on-demand buyers, as cloud providers price reserved capacity. Small customers pay list price for the freedom not to commit.
- **Unused credits fund the open track:** credits a member does not redeem by year end convert to subsidized researcher slots instead of expiring. The member's money still does something it would endorse, and the fab is never paid for idle capacity twice.
- **Milestones and exit:** commitments begin when the baseline process passes a published qualification gate, and a member can exit if the fab misses delivery targets two quarters running.
- **No veto:** members elect a fixed minority of board seats. A commitment buys capacity and a voice, not control over what the open track publishes or which other customers the fab serves.

---

## 5. Questions for Reviewers

1. Which structure would you put your own organization's money or wafers into, and what term in the others rules them out?
2. Is there a set of 5–20 companies with $2M–$10M a year of mature-node wafer demand that would sign a multi-year commitment to an unqualified fab? What milestone would they need to see first?
3. Would a tool donor's tax position really favor donating to a charity over selling to a for-profit buyer at salvage value? Real examples wanted.
4. Does a founding-member tier with board seats put the parent's charitable status at risk?
5. Is the ramp in the model (12 to 500 shuttles a year in five years) believable, and what does the gap look like if it takes eight?
6. If a group can raise $100M of equity now, is it better to buy a fab under structure D and convert later, or to hold the purchase until the nonprofit parent exists?
7. Should the fab own the PDK and the process R&D at all? A second-round reviewer proposed that the PDK be shared infrastructure several foundries can manufacture, or community-owned, with the fab only running wafers ([`v2-disagreement-map.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/v2-disagreement-map.md), row 7). Either changes what the nonprofit parent is for.


---

<!-- Chapter 12. Starter Process-Experiment Archetypes — docs/experiments.md -->

# Starter Process-Experiment Archetypes

> **Status: Draft / Exploratory**

Before acquiring or financing a dedicated fab, the workflow — shared reticle, bounded process split, automated wafer-history capture, and independent replication — can be validated on partner nanofabs and existing open-silicon shuttles.

Below are six progressive experiment archetypes, ordered from lowest process intervention (characterization, open IP validation, and closed-loop mask OPC) to novel device-layer integration.

## First Test of the Thesis: Can an Open Group Beat the Lab?

[`vision.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/vision.md) claims that an open fab learns faster because everyone can help. This tests that without a fab.

- **Set-up:** a partner lab publishes the recipe, sensor data and measurements from a set of wafers, and keeps the next run's results secret.
- **Two contests:** predict the hidden results, then propose settings that improve the process.
- **Who competes:** outside teams, AI agents working alone, and the lab's own engineers with the same data and deadline.
- **Judging:** fix the measures in advance. Run the best proposals on real wafers, with repeats, and have a second team check the results.
- **The thesis gains support if** outside entries beat the lab's engineers by more than the normal wafer-to-wafer variation. **It is in trouble if** they do not, or if few people take part.

One contest is not proof. It would show whether open data attracts useful work, at the cost of a lab project. We have no partner or quote yet.

## First Step Toward Our Own Process: Which Masks Can Transistors Share?

Our [process draft](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md) shares wells and PMOS implants across every voltage. Published processes support that up to 3.3 V. Above it, we are guessing, and a wrong guess costs up to three more masks and about five days on a run with every voltage.

**[The full test plan](https://github.com/universalfoundries/universalfoundries/blob/main/docs/first-experiment.md) has two stages:** simple capacitors to choose the wells, then real 3.3 to 10 V transistors, whose gates are long enough for a 0.35 µm research line. It gives the splits, the pass and fail limits, four labs to ask and a rough cost.

We would publish every result, including failures. They would also give our transistor simulator a third process to be tested on. We have no partner or quote yet.

## 1. Closing an Open-PDK Transistor Model Gap (Characterization & Replication)

- **Problem:** Open PDKs occasionally describe device variants in their design rules (for example, specific voltage or oxide-thickness native NMOS variants in mature 180 nm flows) that lack verified SPICE models in the open PDK release.
- **Experiment:** Fabricate a structured test array comparing unmodeled variants against well-modeled reference devices on the same die. Once silicon returns, fit a compact model to measured $I$-$V$ / $C$-$V$ curves.
- **Replication gate:** Hold out a subset of dies and ask an independent second team to evaluate the fitted model's predictions blindly before merging the model into the open PDK.
- **Why start here:** Requires zero custom fab steps — proves the measurement-to-model pipeline, data schema, and independent replication protocol first.

## 2. Free, Silicon-Proven Open IP Library (Drop-In Customer & AI Building Blocks)

- **Problem:** Analog, mixed-signal, and memory IP (PLLs, SAR/Sigma-Delta ADCs, bandgaps/LDOs, SRAM/ROM compilers, USB/SPI/CAN/Ethernet PHYs, ESD/I/O cells) typically costs $100k–$1M+ in commercial licenses and is the #1 cause of first-silicon bring-up failure — especially for small teams and AI chip-design agents.
- **Experiment:** Automatically allocate unsold MPW shuttle slots to tape out, PVT-characterize, and regress open-licensed IP hard macros on the **exact** standardized `3.48 × 3.48 mm` tile and QFN-48 padframe at near-zero marginal silicon cost.
- **Public output:** Measured silicon waveforms, PVT/mismatch distributions, and drop-in open-licensed views (GDSII/OASIS, LEF, Liberty `.lib`, SPICE netlists, Verilog models) merged directly into the foundry's open PDK so every customer — and every AI EDA agent — can drop in royalty-free, fab-verified building blocks and focus solely on their differentiating logic.
- **Which blocks first, and FPGA models (v2):** [`build-cost-comparison.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/build-cost-comparison.md) ranks blocks by how much cost and how many parts they remove from customers' off-the-shelf builds: regulator, power-on reset and oscillator across the most products, the data converter and FPGA-replacement logic for the most dollars. Each published block should also ship an FPGA model, so a customer can prove a design on the bench before taping out.
- **Why this compounds:** Every shuttle that runs at <100% paid fill expands the foundry's free silicon-proven IP catalog, making the next shuttle dramatically easier and lower-risk for long-tail customers to tape out on.

## 3. Closed-Loop Agentic Mask Optimization (Open OPC / ILT Calibrated to Real Steppers)

- **Problem:** Pushing mature 248 nm KrF and 365 nm i-line scanners to tight yield windows at 180 nm — and shrinking toward 130 nm — relies on Optical Proximity Correction (OPC) and sub-resolution assist features (SRAFs), which normally require million-dollar closed EDA licenses and ignore the individual lens-aberration and etch-loading signatures of used tools.
- **Experiment:** Use excess unsold ramp-up shuttle slots to run structured 2D litho/etch calibration gauges (dense-iso pitch sweeps, line-end pull-back arrays, contact sidelobe monitors, Bossung focus-exposure verniers, and electrical Kelvin CD ladders), then pit agent-generated model-OPC and curvilinear Inverse Lithography Technology (ILT) mask variants against baseline rule-OPC side by side on the next shuttle. Because a raster SLM laser mask writer (Mycronic SLX) writes a 6025 plate in ~35–45 minutes regardless of polygon or curve complexity, complex ILT/OPC test tiles add zero mask write-time cost.
- **Public output:** The first open, silicon-calibrated computational-lithography corpus (paired mask OASIS clips, scanner focus/dose logs, top-down CD-SEM contours, and post-etch electrical CDs) plus open differentiable OPC/ILT recipes validated to widen 180 nm depth-of-focus, shift borderline layers from KrF to cheaper i-line, and bridge the 180 nm → 130 nm node shrink.

## 4. Post-CMOS Thin-Film Resistor Split (First Shared Process Variation)

- **Question:** Can a deposited thin-film resistor layer above CMOS hold stable sheet resistance across temperature, and how do geometry and film thickness trade off?
- **Shared masks:** Multiple participating teams contribute distinct resistor layouts on one shared reticle alongside common Van der Pauw / Kelvin test structures so results are directly comparable.
- **Wafer split:** A partner prototyping lab runs a baseline film and one thickness variant on separate wafers, with repeat wafers per condition.
- **Public output:** Sheet resistance and temperature coefficient of resistance (TCR) by wafer and die site, paired with the full process flow needed to reproduce the result.

## 5. Non-Volatile / One-Time-Programmable Antifuse Memory

- **Question:** How reliably can a small-area antifuse element store fixed weights (e.g., for compact neural-network inference) across wafer position and programming voltage?
- **Process fork:** Fork an established baseline flow, vary a single dielectric thickness or contact-interface step across split wafers, and publish programming yield, retention, and failure distributions openly.

## 6. Optical / Photonic Sensing Layer Above CMOS Readout

- **Question:** How does adding a post-processed optical sensing or waveguide layer above a standard CMOS readout chip affect sensitivity and uniformity across a 200 mm wafer?
- **Process fork:** Academic or independent photonics groups share a CMOS readout base wafer lot and run a controlled backend deposition/patterning split, publishing full wafer-map sensitivity and dark-current data.

## 90-Day Scoping Deliverable (Phase 0)

To move from concept to a real first run without large upfront capex, a small cross-functional working group (shuttle/designer coordinators, process/integration engineers, and automation engineers) can scope one **Archetype 1, 2, or 3** experiment over 90 days and make a go/no-go funding decision based on three concrete artifacts:

1. A firm partner-lab feasibility review and itemized cost quote (masks, wafers, metrology),
2. Written open-publication and IP-hygiene terms signed off by all participants, and
3. A concrete independent-replication plan with named validation metrics.

**An alternative Phase 0 raised in review (v2):** a reviewer who runs a shuttle through a commercial foundry points out that the customer-facing half of this plan already works without owning a fab, and that the open question is what changes when a fab is run for that kind of shuttle. A paying shuttle through a merchant foundry, on the standard tile, would test demand, price and the intake pipeline before any process experiment does. It is now scoped in [`demand-test.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/demand-test.md); see also [`v2-disagreement-map.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/v2-disagreement-map.md), row 9.


---

<!-- Chapter 13. 200 mm Fab M&A Precedents & Acquisition Targets — docs/fab-deals-and-targets.md -->

# 200 mm Fab M&A Precedents, Acquisition Targets & Sovereign Co-Funding Landscape

> **Status: Research Memo (Compiled December 2026 from public SEC filings, press releases, court/receivership filings, and government announcements).** Public precedents and market intelligence only — not a cost estimate, valuation advice, or non-public deal information.

---

> **Update, 22 December 2026:** [`fab-shortlist.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-shortlist.md) checks which of these fabs can reach 180, 130 or 90 nm, and adds Samsung's exit from 200 mm.

## Executive Summary

1. **Operating 200 mm fabs trade at 2%–10% of greenfield replacement cost ($20M–$100M cash).** Greenfield 300 mm mature-node capacity costs billions (e.g., VIS/NXP VSMC at $7.8B for 44k WSPM), yet operating 200 mm fabs routinely clear for $20M–$100M cash (and occasionally nominal cash) because sellers value shedding fixed opex, severance ($50M–$150M+), and environmental decommissioning liabilities while keeping multi-year wafer supply continuity.
2. **The survival divide is stark — beware the Year 2–3 "WSA taper cliff."** Three of onsemi's four standalone 2022 fab divestitures collapsed within 2–3.5 years (**BelGaN** bankrupt Jul 2024; **LA Semiconductor / Pocatello** receivership Feb 2025; **JS Foundry / Niigata** bankrupt Jul 2025) when transitional supply agreements tapered and Chinese 200 mm capacity compressed pricing. Survivors either had strategic IDM volume absorption, long-dated take-or-pay anchors (SkyWater/Infineon Fab 25), or large public + PE recapitalizations (Polar Semiconductor).
3. **Actionable U.S. 200 mm assets are on the market in late 2026 — mostly cold/idle.** **Microchip Tempe Fab 2 (AZ)** (470+ installed 200 mm tool lines, shut May 2025, marketed by Macquarie) and **LA Semiconductor Pocatello (ID)** (federal receivership, stalled sale, heading to its lender, Evergreen Advantage) are live distressed assets; **ex-SK hynix Eugene (OR)** offers a 170k sq ft cleanroom shell with utilities.
4. **The best warm carve-out opportunities require proactive outreach.** **NXP** is executing a multi-year exit from four internal 200 mm fabs (Nijmegen, Austin, Chandler); **MagnaChip (Gumi Fab 3, South Korea)** has been seeking a buyer since early 2025; **LFoundry (Avezzano, Italy)** sits under high turnaround/geopolitical pressure.
5. **Sovereign co-funding favors *differentiated / First-of-a-Kind (FOAK)* retrofits — not generic CMOS buyouts.** Under EU Chips Act Pillar 2, plain buyouts do not qualify for State aid, whereas an **agent-native, autonomous open-PDK retrofit** can pursue FOAK/OEF status alongside regional grants. South Korea ($3.1B mature-node foundry initiative), Malaysia (NSS / Kulim / MIMOS), and Gulf sovereign LP anchors (UAE MGX / Saudi Alat, with CFIUS structuring) represent the highest-leverage public/sovereign paths.

---

## 1. Verified 200 mm / Mature-Node M&A Precedents (2017–2026)

| Deal / Asset | Year (Ann./Close) | Location | Buyer / Seller | Wafer & Nodes | Capacity / Staff | Headline Price & Working Capital | Anchor Supply / Gov. Funding |
|---|---|---|---|---|---|---|---|
| **Infineon Fab 25** (SkyWater Texas) | Feb / Jun 2025 | Austin, TX | SkyWater / Infineon | 200 mm; 65–130 nm CMOS, BCD, MCU, RF | ~33.3k WSPM (~400k/yr); ~1,000 staff | **$86.5M net cash** ($73.0M base + $19.9M WC less adj.); $206.5M GAAP incl. $120M off-market WSA; ~$111.7M bargain gain | Multi-year take-or-pay WSA w/ Infineon (43% of SKYT FY25 rev.); $175M 2H25 actual rev. |
| **onsemi Mountain Top** | Jul 2026 / *Est. Jan 2028* | Mountain Top, PA | Silex Microsystems (Sweden) / onsemi | 200 mm; power → MEMS conversion | ~3k m² CR (+12k m² exp.); ≤150 staff | **$40.0M** asset purchase (+ ~$131.4M conversion capex) | 18-mo pre-close transition runway; pending CFIUS |
| **Elmos Dortmund** *(post-Silex block)* | Jun 2023 / Dec 2024 | Dortmund, Germany | Littelfuse / Elmos | 200 mm; auto analog/MS (incl. 350 nm) | WSPM undisclosed; ~225 staff | **€93M net** (€37.2M down + ~€56M close) *(blocked Silex bid: ~€85M)* | Capacity-sharing / WSA w/ Elmos through **2029** |
| **Newport Wafer Fab** | Nov 2023 / Mar 2024 | Newport, UK | Vishay / Nexperia *(UK NSIA forced sale)* | 200 mm; 130–180 nm auto power + SiC | >30k WSPM; >400 staff | **$177M cash** *(Nexperia 2021 buyout: ~£63M)* | UK NSIA forced sale; £250M UK gov package later backed Vishay SiC |
| **Polar Semiconductor Recap** | Apr / Sep 2024 | Bloomington, MN | Niobrara & Prysm PE / Sanken & Allegro | 200 mm; BCD, HV analog, power, sensors | 20k → **40k WSPM**; ~400–500+ (+160) | **$175M** PE equity for majority control ($525M expansion plan) | Ongoing WSAs w/ Allegro & Sanken; **$123M CHIPS Act** + **$75M MN** + 25% ITC |
| **onsemi South Portland (SPFAB)** | Feb / Jun 2022 | South Portland, ME | Diodes Inc. / onsemi | 200 mm; 180 nm–1.5 µm BCD/analog | ~85k sq ft CR; ~130–140+ staff | **~$80.0M** aggregate (per onsemi 10-K) | Multi-year WSA; **operational & stable** |
| **onsemi Pocatello** | Oct 2022 | Pocatello, ID | LA Semiconductor / onsemi | 200 mm; 180 nm–1.5 µm analog/BCD | ~50k–57k sq ft CR; ~340–350 staff | **~$80.0M** per 10-K/suit *(local press cited ~$32M asset piece)* | WSA/TSA; **defaulted → receivership Feb 2025, laid off 2026** |
| **onsemi Niigata** | Dec 2022 | Niigata, Japan | JS Foundry / onsemi | 150 mm (8" planned); BCD, power | ~215k sq ft CR; ~530–550 staff | **~$90.3M** per onsemi 10-K | WSA; **bankrupt Jul 2025 (¥16.1B liab.); site sold to TDK 2026** |
| **onsemi Oudenaarde** | Feb 2022 | Oudenaarde, Belgium | BelGaN / onsemi | 150 mm (200 mm-capable) → GaN pivot | ~44k sq ft CR; ~440 staff | **~$19.9M** per onsemi 10-K | WSA; **bankrupt Jul 2024; tools auctioned >€23M, shell ~€20.35M** |
| **SilTerra Malaysia** | Mar / Jul 2021 | Kulim, Malaysia | DNeX (60%) & Beijing CGP (40%) / Khazanah | 200 mm; 130–180 nm CMOS, HV, BCD, MEMS | ~46k WSPM; est. ~900–1,500 staff | **RM273M (~$66–67M)** + RM200M CapEx covenant | Sovereign-fund divestiture; post-close take-or-pay wafer deals |
| **GF Fab 3E** | Jan / Dec 2019 | Tampines, Singapore | VIS / GlobalFoundries | 200 mm; MEMS, mature CMOS | ~35k WSPM (~400k/yr) | **$236M cash** (incl. MEMS IP) | 11-month operational transition by GF |
| **Cypress Fab 4** *(SkyWater origin)* | Mar 2017 | Bloomington, MN | SkyWater / Cypress | 200 mm; 90–130 nm CMOS, MS, eFlash | ~17k WSPM; ~400 staff | **$30M** | Multi-year Cypress WSA + IP license; later DoD Trusted Foundry |
| **Key Foundry** *(ex-Magnachip Fab 4)* | 2020 & 2021–22 | Cheongju, South Korea | 1) Magnus PEF / Magnachip<br>2) SK hynix / Magnus PEF | 200 mm; 90–350 nm PMIC, DDIC, MCU | ~82k WSPM; ~1,500 staff | 1) **$350.6M + ~$100M severance**<br>2) **KRW 575.8B (~$468–493M)** | Scaled multi-customer pure-play foundry (top-quartile multiple) |
| **TPSCo Japan Split** | Mar 2026 / *Est. Apr 2027* | Tonami & Uozu, Japan | Nuvoton (200 mm Tonami) / Tower (300 mm Uozu) | Tonami: 200 mm (150–350 nm analog/NVM) | WSPM undisclosed | **$25M** balancing cash from Nuvoton to Tower | Mutual long-term WSAs; Tower Uozu backed by ~$1B METI support |

### Structural Lessons for Universal Foundries
- **The anchor WSA is the real currency:** In SkyWater/Infineon Fab 25, cash at closing was $86.5M, while the appraised off-market value of the take-or-pay WSA was **$120.0M** (58% of GAAP consideration). Without an anchor WSA or multi-year sovereign operating subsidy, an independent 200 mm carve-out faces an acute utilization cliff in Year 2–3.
- **Avoided closure cost creates room for creative structures:** Shutting a legacy fab costs a seller $50M–$150M+ in severance, decommissioning, and EOL inventory builds — creating strong motivation to hand over warm facilities at steep discounts to a credible operator who preserves jobs and supply continuity.

---

## 2. Live Acquisition Targets & Watch-List Candidates (Late 2026)

### A. Actively Marketed / Distressed Assets (Unsold as of Late 2026)

| Facility | Location | Status & Specs | Fit for an Agent-Native Open Foundry |
|---|---|---|---|
| **Microchip Tempe Fab 2** | Tempe, AZ, USA | **200 mm**, 388k sq ft, **470+ installed 200 mm tool lines**. Ceased production May 2025; marketed by **Macquarie Group**; "held for sale" in Microchip FY2026 10-K. | **Strongest U.S. equipped cold-fab candidate.** Located in the Phoenix semiconductor labor corridor (critical for rehiring maintenance/facilities engineers), though cold-restart and tool requalification costs are significant. |
| **LA Semiconductor (ex-onsemi)** | Pocatello, ID, USA | **200 mm**, >57k sq ft cleanroom, 31 acres. Federal receivership (FTI Consulting) since Feb 2025; Macquarie sale stalled through 2026; heading toward lender foreclosure. | **Deepest distress discount**, strong local civic motivation — but remote talent pool, extended cold-idle degradation, and **no solvent seller to indemnify PFAS/environmental liability**. |
| **Former SK hynix Campus** | Eugene, OR, USA | **200 mm utility-ready shell**, 170k sq ft cleanroom (120k ballroom) + CUP/power/water; marketed by **ATREG**. City actively blocking data-center buyers. | **Best clean-slate U.S. shell.** Avoids legacy tool headaches and lets you design agent-native instrumentation from scratch using abundant secondary 200 mm tools, at the cost of an 18–30 month tool-hookup and process-bring-up schedule. |
| **MagnaChip — Gumi Fab 3** | Gumi, South Korea | **200 mm** upgraded power semiconductor fab (MOSFET/IGBT/power IC). Display exited mid-2025; bankers engaged early 2025 to sell company; no deal closed by late 2026. | **Operating warm Asian fab** located in a jurisdiction with acute political urgency for open mature-node fabless capacity. |
| **NXP Oak Hill & Chandler ECHO** | Austin, TX & Chandler, AZ | Oak Hill (155-acre legacy 200 mm/corporate campus) on market (Feb 2026); Chandler 150 mm RF GaN fab winding down through early 2027. | Potential real estate / warm-transition angle tied to broader NXP 200 mm exit. |

### B. Proactive Strategic Carve-Out Watch-List (2026–2030)
- **NXP Remaining 200 mm Fleet (Nijmegen ICN8 Netherlands, Austin ATMC, Chandler):** NXP has publicly committed to a ~10-year exit from internal 200 mm fabs as volume moves to 300 mm JVs (VSMC Singapore, ESMC Dresden). Ideal template for a **warm, extended-close carve-out with a 3–5 year supply agreement** (mirroring onsemi/Silex Mountain Top or Infineon/SkyWater Austin).
- **LFoundry (Avezzano, Italy — 200 mm, ~1,200+ staff):** Chinese SPARC-owned fab that suffered severe post-onsemi utilization drop; pledged €100M turnaround in Oct 2026 under Italian MIMIT/union pressure. High execution and EU "Golden Power" risk makes it a live European watch-list candidate.
- **Nexperia (Hamburg, Germany & Manchester, UK):** Jan 2026 Dutch Enterprise Chamber disclosures revealed a contingency plan ("Project Rainbow") exploring European fab divestiture under geopolitical pressure.
- **STMicroelectronics (Agrate, Tours, Rousset):** Political shareholders rule out outright sales, but capacity carve-outs or EU pilot-line partnerships on mature 200 mm lines are plausible.

---

## 3. Overseas & Sovereign Government Co-Funding Landscape

| Region | Key Programs (2025–2026) | Realistic Fit for an Open, Agent-Native 200 mm Foundry |
|---|---|---|
| **European Union** (DE, FR, IT, BE) | Chips JU 5 open-access pilot lines (€3.7B: NanoIC, FAMES, WBG, PIXEurope, APECS); IHP open-source 130 nm SiGe PDK (`SG13G2`) & Open ADK; Fraunhofer FMD; Pillar 2 Open EU Foundry (OEF) State aid. | **High — with FOAK framing.** Plain legacy CMOS acquisitions do **not** qualify for EU Chips Act State aid. A **First-of-a-Kind (FOAK) autonomous, agent-native open-PDK retrofit** paired with an existing European fab/shell and IHP/FMD/CEA-Leti collaboration can unlock Pillar 2 OEF, IPCEI, and regional grants. |
| **South Korea** | K-Chips Act + proposed **KRW 4.5T (~$3.1B)** public-private mature-node open/fabless foundry. | **High.** >70% of Korean fabless MPW demand is ≥28 nm yet ~75% goes offshore because DB HiTek and SK Keyfoundry are full. Strong policy alignment for a co-funded open mature-node conversion (e.g., MagnaChip Gumi or JV participation). |
| **Malaysia** | National Semiconductor Strategy (NSS); **SilTerra** (Kulim 200 mm); **MIMOS** (national R&D 200 mm Fab 2). | **High (practical, lower opex).** Deep Penang/Kulim fab-ops talent pool, lower regional operating burn, and active national mandate to move upstream from OSAT into specialty front-end and open R&D-to-production pipelines. |
| **India** | India Semiconductor Mission (ISM / ISM 2.0); ₹4,500 Cr (~$500–$550M) **SCL Mohali** state upgrade; up to 50% central/state capex subsidies. | **Medium (JV/tech-partner fit).** No private distressed 200 mm fabs to acquire (SCL stays state-run), but high capex subsidy leverage for foreign technology partners establishing open specialty/R&D lines. |
| **Japan** | METI Economic Security Promotion Act grants (e.g., ~$1B for Tower Uozu 300 mm SiPho/SiGe); AIST/LSTC. | **Selective.** METI let JS Foundry go bankrupt rather than rescue commodity 200 mm silicon, but funds differentiated strategic platforms (photonics, SiC/GaN, AI-automated fab ops) with strong industrial anchors. |
| **UAE & Saudi Arabia** | UAE **MGX** ($49B AI Fund I, mid-2026); Saudi **Alat** (PIF), National Semiconductor Hub, **KAUST/KACST NCCS** cleanrooms. | **Strong as sovereign LP co-investor; weak as local 200 mm greenfield.** Best structure: co-investing alongside an allied operator in a U.S. or EU brownfield site (structured carefully for CFIUS/FDI compliance), or R&D pilot partnership at KAUST NCCS. |

---

## 4. Three Hidden Deal Risks in Existing Fab Acquisitions

1. **The "Cold Fab" Cliff:** Once a fab shuts down, tools sit unpowered/unpurged, seals and vacuum chambers degrade, software licenses lapse, and tribal-knowledge engineers disperse. Restarting a cold equipped fab typically requires **12–24 months and $30M–$100M+** in refurbishment and requalification — often exceeding the purchase price. *(An agent-native R&D fab launching a fresh open PDK mitigates customer-requalification drag compared to an automotive restart, but still requires local veteran facilities and equipment-maintenance engineers.)*
2. **PFAS & CERCLA (Superfund) Environmental Liability:** U.S. EPA's CERCLA designation of PFOA/PFOS creates strict, joint, and several liability for decades of photolithography, wet-etch, and firefighting PFAS in soil, groundwater, sub-fab piping, and acid-waste neutralization (AWN) pits. Mandatory mitigations before closing: **ASTM E1527-21 All Appropriate Inquiries (AAI)** for Bona Fide Prospective Purchaser (BFPP) status, Phase II soil/groundwater/AWN PFAS testing, seller environmental indemnities with escrow (or state Brownfield VCP releases in bankruptcy/foreclosure), and **Pollution Legal Liability (PLL)** insurance.
3. **Export Controls, CFIUS & Deemed-Export Friction:** Even 130–180 nm 200 mm fabs are treated as critical infrastructure under **CFIUS/FIRRMA**, scrutinizing non-allied or Gulf sovereign governance rights in U.S. acquisitions. Separately, U.S. EAR "deemed export" rules require deliberate legal design around how foreign researchers and cloud-hosted AI agents interact with controlled tool engineering data vs. published fundamental-research open-PDK recipes.

---

## Primary Sources

- SkyWater / Infineon Fab 25: [SkyWater PR (Jun 2025)](https://www.skywatertechnology.com/skywater-completes-acquisition-of-fab-25-expanding-u-s-pure-play-foundry-capacity-for-critical-semiconductor-technologies/), [SKYT FY2025 10-K](https://www.sec.gov/Archives/edgar/data/1819974/000181997426000009/skyt-20251228.htm), [SKYT Q3 2025 10-Q](https://www.sec.gov/Archives/edgar/data/1819974/000181997425000052/skyt-20250928.htm)
- onsemi Divestitures: [onsemi FY2023 10-K](https://www.sec.gov/Archives/edgar/data/1097864/000162828024003201/on-20231231.htm), [onsemi Mountain Top / Silex PR (Jul 2026)](https://www.onsemi.com/company/newsroom/news-and-insights/onsemi-advances-fab-right-strategy-with-agreements-to-divest-two-manufacturing-facilities), [LA Semi Receiver Portal](https://lasreceiver.com/)
- Microchip Tempe Fab 2: [Microchip PR (Mar 2025)](https://ir.microchip.com/news-events/press-releases/detail/1298/microchip-technology-engages-macquarie-group-to-facilitate-sale-of-tempe-fab-2-wafer-fabrication-facility), [Microchip FY2026 10-K](https://www.sec.gov/Archives/edgar/data/827054/000082705426000016/mchp-20260331.htm)
- Littelfuse / Elmos & Vishay / Newport: [Littelfuse PR (Dec 2024)](https://investor.littelfuse.com/news/news-details/2024/Littelfuse-Completes-Acquisition-of-the-200mm-Wafer-Fab-Located-in-Dortmund-Germany/default.aspx), [Vishay PR (Mar 2024)](https://ir.vishay.com/news-releases/news-release-details/vishay-intertechnology-acquires-nexperias-newport-wafer-fab-177)
- Polar Semiconductor & CHIPS: [Polar PR](https://polarsemi.com/news/polar-semiconductor-receives-chips-award/), [NIST Bosch PR (Jul 2026)](https://www.nist.gov/news-events/news/2026/07/department-commerce-announces-direct-funding-agreement-bosch-225-million)
- Sovereign & EU Programs: [EU Chips Act FOAK/IPF Guidance](https://digital-strategy.ec.europa.eu/en/news/european-chips-act-commission-publishes-guidance-application-process-status-integrated-production), [Chips JU Pilot Lines](https://www.chips-ju.europa.eu/NewsDetails/?id=545344c5-cf21-f111-8342-000d3a27d474), [IHP Open ADK](https://www.ihp-microelectronics.com/news/detail/ihp-releases-first-open-source-assembly-design-kit), [South Korea $3.1B Foundry Proposal](https://www.techinasia.com/news/south-korea-to-build-3-1b-foundry-to-boost-chip-production), [Tower / METI](https://ir.towersemi.com/news-releases/news-release-details/tower-semiconductor-meti-support-announces-strategic-capacity).


---

<!-- Chapter 14. Primary-Source 200 mm Operating Economics — docs/economics-benchmarks.md -->

# Primary-Source 200 mm Fab Operating Economics & Benchmarks

> **Status: Research Memo (Compiled December 2026 from FY2024–FY2025 SEC 10-K / 20-F filings, TWSE/HKEX/Euronext/Bursa Malaysia reports, BLS NAICS 334413 wage data, CHIPS Act disclosures, and BCG/SIA/SEMI studies).**

This memo provides the primary-source empirical floor behind [`models/assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/assumptions.json).

---

## 1. Public Pure-Play Mature-Node / 200 mm Foundry Benchmarks

| Foundry | Capacity (200 mm Equiv.) | FY2024 / FY2025 Revenue | Implied / Reported 200 mm ASP | GAAP Gross Margin | Utilization (2024–2025) | Headcount & FTE / kWSPM | Sustaining CapEx (% Rev) |
|---|---|---|---|---|---|---|---|
| **SkyWater Technology** (`SKYT`, US) | Bloomington MN: ~10–12k WSPM<br>Austin Fab 25 (closed Jun 30, 2025): ~33.3k WSPM (~400k/yr, 65–130 nm) | FY24: $342.0M ($214.3M ATS)<br>FY25: $442.1M ($212.5M ATS, $25.2M Legacy Wafer, $28.9M Tools, **$175.6M Fab 25 H2**) | Fab 25 annualized ($351M): **~$975–$1,170/w** (75–90% util)<br>Bloomington: ATS/NRE-driven (~$1,650–$2,000/slot equiv) | FY24: 20.3%<br>FY25: 19.7% (Adj. EBITDA $53.2M / 12.0%) | Fab 25 anchored by >$1B multi-year Infineon take-or-pay | FY25: 1,551 total<br>• Fab 25: ~1,000 (**~30 FTE/kWSPM**)<br>• MN+FL: ~551 (**~45–55 FTE/kWSPM**, ATS-heavy) | ~5%–8% ex-customer-funded tools (Sec. 48D 25% ITC offsets basis) |
| **X-FAB** (`XFAB.PA`, EU/US/MY) | 6 fabs (~100–120k 200 mm equiv): Kuching MY (30→40k), Corbeil FR (~35k), Dresden/Erfurt/Itzehoe DE, Lubbock TX | FY24: $816.4M<br>FY25: $870.3M (94% Auto/Ind/Med) | Blended ~$720–$880/w equiv; **$900–$1,400+** on 200 mm BCD-on-SOI / MEMS | FY24: 22.4% (EBITDA 23.1%)<br>FY25: ~21.2%–21.5% (EBITDA 22.6%, D&A 13.8%) | 200 mm CMOS/MEMS: ~95–100%<br>150 mm: ~50% | ~4,200–4,500 (**~37–45 FTE/kWSPM**) | **Explicit guidance: ~5% rev** maintenance (+ up to 10% expansion) |
| **Tower Semiconductor** (`TSEM`, IL/US/JP/IT) | Multi-fab 200 mm core (Israel, Newport Beach CA, San Antonio TX, TPSCo Japan) + 300 mm SiPho/SiGe | FY24: $1,436M<br>FY25: $1,566M | Estimated **$900–$1,600+** specialty 200 mm (higher on SiGe/SiPho) | FY24: 23.6%–23.8%<br>FY25: 23.2% (**50%–65% incremental GM** on util gains) | 200 mm network: **80%–85%** | ~5,400–5,600 globally | **~$200M/yr (~12.8% rev)** incl. routine upgrades & debottlenecking |
| **Vanguard (VIS)** (`5347.TW`, TW/SG) | **3.434M 8" wafers/yr** (~286k WSPM) | FY25: NT$48.59B (~$1.52B) on 2.532M shipped wafers | **NT$19,190 (~$600/wafer)** audited blended (DDIC/PMIC/analog) | FY24: 27.1%<br>FY25: 28.1% (30–35%+ above 80% util) | FY25 avg: **74%** (Q1 24 trough ~60%) | 5,671 FTEs (**~20 FTE/kWSPM** at mega-scale); non-mgmt avg pay NT$1.645M (~$51.4k) | ~10%–13% of 8" rev for sustaining/pilot (>90% of FY25 CapEx went to 12" VSMC) |
| **Hua Hong** (`1347.HK`, China) | 468k 8"-equiv WSPM (8" + 12" Wuxi) | FY24: $2,004M (4.545M wafers)<br>FY25: $2,402M | **$441–$454/wafer** audited blended *(global competitive floor)* | FY24: 10.2%<br>FY25: 11.8% | FY25 avg: **106.1%** | Large China workforce | ~6%–8% of 8" rev sustaining |
| **SilTerra (DNeX)** (`4456.KL`, MY) & **Polar Semi** (US) | SilTerra Kulim: **46k WSPM**<br>Polar MN: **20k → 40k WSPM** ($525M expansion) | SilTerra 2Q25: ~$35M/qtr (pressured under low util & power outage) | SilTerra: ~$500–$750/w est. (37% Emerging Tech: SiPho/MEMS) | Sub-60% util compresses mature 8" into operating loss (MagnaChip Q4 25 fell to **9.3% GM**) | Cyclical pressure under low loading | SilTerra: ~1,000–1,400 (**22–30 FTE/kWSPM**)<br>Polar: ~500–600 @ 20k (**25–30**), +160 to 40k (**~18**) | Polar brownfield expansion: **$26M/kWSPM** ($525M for +20k WSPM) |

---

## 2. Structural Laws of 200 mm Fab Economics

### 1. The 24/7 Skeleton-Crew Scale Floor
Because 200 mm fabs run 4-shift (24/7) operations with lower automation than 300 mm mega-fabs, they carry a **~250–350 FTE minimum crew** (operators, equipment maintenance techs, process/yield engineers, facilities, EHS, QA) regardless of volume:
- **5k–10k WSPM:** 45–60 FTE/kWSPM (~300–550 FTEs). In the US/EU, fixed labor alone exceeds $300–$450/wafer — **small fabs (<12k WSPM) cannot break even on commodity wafers** and must monetize via **ATS/NRE/engineering lots** (SkyWater Bloomington model: $212.5M ATS on ~10–12k WSPM).
- **15k–25k WSPM:** 25–35 FTE/kWSPM (~450–750 FTEs) — minimum viable commercial/mixed-use scale in Western markets.
- **30k–45k WSPM:** 20–30 FTE/kWSPM (~750–1,300 FTEs; e.g., SkyWater Fab 25 at 30 FTE/kWSPM, SilTerra at 22–30).

### 2. Regional Loaded Fab Labor Costs (Fully Burdened $/FTE/Year)
| Region | Fully Loaded Cost ($/FTE/yr) | Mid-Point Used in Models | Source Basis |
|---|---|---|---|
| **United States** | $115,000 – $155,000 | **$135,000** (TX/MN ~$125–135k; CA ~$150k+) | BLS NAICS 334413 & OES 51-9141 ($51.4k tech median; $110k–$135k+ engineers) × 1.30–1.40x burden |
| **Western Europe (DE / FR)** | $105,000 – $140,000 | **$120,000** | BCG/SIA TCO; high statutory social-security burden (1.40–1.60x) |
| **Japan** | $75,000 – $100,000 | **$85,000** | BCG/SIA; USD-favorable yen |
| **Taiwan (Mature Foundry)** | $60,000 – $75,000 | **$68,000** | VIS FY25 TWSE non-managerial avg NT$1.645M (~$51.4k) + statutory/mgmt blend |
| **SE Asia (Malaysia) / China** | $22,000 – $40,000 | **$40,000** *(with expat/senior eng. mix)* | BCG/SIA; X-FAB Kuching / SilTerra Kulim benchmarks |

### 3. Cash COGS per 200 mm Wafer (~25-Mask CMOS/Analog, 75%–80% Utilization)
Across Tower, X-FAB, VIS, and MagnaChip, **~60%–65% of cash fab COGS is fixed** (incremental gross margin is **50%–65%** on utilization gains; each +10 pp utilization adds ~4–6 pp GM):

| Cost Category | Fixed / Variable | US / Western Acquired Fab (20k WSPM) | Overseas / SE Asia Fab (30k WSPM) | Engineering Basis |
|---|---|---|---|---|
| **Direct & Indirect Fab Labor** | ~85% Fixed | $180 – $320 / w | $55 – $110 / w | Biggest driver of the 25%–35% US vs. Asia operating cost gap (BCG/SIA) |
| **Tool Maintenance & Spares** | ~60% Fixed | $110 – $170 / w | $85 – $130 / w | Legacy 200 mm steppers, RF generators, ESCs, vacuum pump rebuilds |
| **Raw 200 mm Silicon Substrate** | 100% Variable | $50 – $70 / w *(Prime CZ)* | $45 – $65 / w *(Prime CZ)* | Epi $80–$120; SOI $220–$350 |
| **Chemicals, Resists, Slurry, Gases** | ~85% Variable | $90 – $140 / w | $75 – $120 / w | Scales with mask count (18–25 CMOS vs. 30–40 BCD/RF) |
| **Utilities (Electricity & UPW)** | ~65% Fixed | $35 – $70 / w | $25 – $45 / w | 200–400 kWh/w (>50% HVAC/vacuum baseload); 1,000–3,000 L gross UPW/w |
| **Facilities, EHS, Tax, Insurance** | ~90% Fixed | $45 – $80 / w | $25 – $45 / w | Cleanroom abatement, hazardous waste, property tax/insurance |
| **Total Cash Fab Cost (ex-D&A)** | **~60–65% Fixed** | **$510 – $850 / w** *(typ. ~$700–$770)* | **$310 – $515 / w** *(typ. ~$360–$420)* | Reconciles with SkyWater Fab 25, X-FAB, VIS ($600 ASP @ 28% GM), Hua Hong ($441 ASP @ 10–12% GM) |

---

## 4. Wafer ASP, ATS / TaaS Pricing & Mask Costs

### 200 mm Commercial Wafer ASP (2024–2025)
- **180 nm Planar CMOS:** $450–$750/w (Asia volume) vs. **$800–$1,300/w** (US/Western specialty)
- **130 nm Planar CMOS:** $600–$1,000/w (Asia) vs. **$1,000–$1,600/w** (US/Western)
- **110 / 90 nm Planar CMOS:** $850–$1,400/w (Asia) vs. **$1,400–$2,200/w** (US/Western; rad-hard/trusted $3,000–$5,000+)
- **BCD / HV Power Analog:** $1,100–$2,200/w (Asia) vs. **$1,800–$3,500+/w** (US/Western)
- **MEMS / Silicon Photonics:** $1,500–$3,000/w (Asia) vs. **$2,000–$4,500+/w** (US/Western)

### Technology-as-a-Service (ATS / NRE) Revenue Model
SkyWater's Bloomington fab (~10–12k WSPM) generated **$212.5M in ATS** + $28.9M in customer-funded Tools in FY2025 by monetizing process R&D directly:
1. **Milestone-gated NRE contracts** ($0.5M–$5.0M+ per custom process/PDK development program),
2. **Tool-access / capacity reservation fees** for custom materials or exotic splits,
3. **Customer-funded capital tooling** installed in the fab with zero foundry CapEx burden,
4. **Engineering / prototype split lots** priced at 2x–5x volume ASP ($2,500–$8,000/wafer, or $25k–$75k+ per 12–25 wafer split lot).

For Universal Foundries, an **ATS / sponsored-process-R&D tier** (where industrial/government sponsors fund custom process module development or dedicated agent-instrumented tool runs while open-track results publish) is a major financial bridge alongside anchor wafer contracts.

### Planar CMOS Mask Set Costs
- **180 nm (22–28 layers):** $60k–$150k full standard set ($150k–$220k+ specialty) | **$3k–$6k** per single custom split mask
- **130 nm (26–34 layers):** $150k–$300k full standard set ($250k–$400k+ specialty) | **$5k–$10k** per single custom split mask
- **90 nm (32–42 layers, OPC/RET):** $300k–$600k full standard set ($500k–$800k specialty) | **$8k–$18k** per single custom split mask

---

## Primary Citations

- SkyWater Technology (`SKYT`) FY2025 Form 10-K, Q3/Q4 2025 earnings releases, Fab 25 8-K/Amendments (`sec.gov`, `ir.skywatertechnology.com`)
- X-FAB Silicon Foundries (`XFAB.PA`) FY2024 & FY2025 Annual Reports (`xfab.com/investors`)
- Tower Semiconductor (`TSEM`) FY2024 & FY2025 Form 20-F & earnings releases (`sec.gov`, `ir.towersemi.com`)
- Vanguard International Semiconductor (`5347.TW`) FY2024–FY2025 Annual & Sustainability Reports (`vis.com.tw`)
- Hua Hong Semiconductor (`1347.HK`) FY2024–FY2025 HKEX Filings (`hkexnews.hk`)
- DNeX / SilTerra (`4456.KL`), MagnaChip (`MX`), Polar Semiconductor CHIPS disclosures (`nist.gov`, `polarsemi.com`)
- U.S. BLS NAICS 334413 & OES 51-9141 (`bls.gov`); BCG & SIA *Government Incentives and US Competitiveness in Semiconductor Manufacturing* (`bcg.com`); SEMI, TrendForce, TechInsights.


---

<!-- Chapter 15. v2 Disagreement Map — docs/v2-disagreement-map.md -->

# v2 Disagreement Map

> **Status: Working document (December 2026).** One row per claim a reviewer has contested, with the paper's position, the reviewer's, what the models say, and the evidence that would settle it. Reviewer positions are paraphrased from review interviews ([`review-guide.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/review-guide.md)) and are not attributed by name. Figures marked *reviewer-reported* are what a reviewer told us; we have not verified them.

The first round of feedback, on ownership and early loading, is written up in [`ownership-and-early-loading.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ownership-and-early-loading.md). This map starts with the second round.

## How to read it

- **Agreed** means the reviewer and the paper say the same thing. One reviewer agreeing does not settle a claim, but it is recorded.
- **Open** means they differ and no evidence in hand settles it. v2 will state both positions.
- **Changed** means the paper or a model was changed in response, and says where.

A single reviewer is one data point. Nothing below is settled by this round alone.

---

## Round 2: a merchant-foundry shuttle operator

**Who:** a reviewer who runs a multi-project wafer shuttle today by buying masks and wafers from a commercial foundry, and who works on open PDKs. They told us they had not read the paper closely, so these are positions from operating experience, not a critique of the text. That is useful in its own way: nothing below was shaped by the paper's framing.

### The short version

The reviewer agrees with the paper's bet on demand and cadence, and disagrees with most of what the paper builds around the tile: the package, the wafer probe, the benchmark customer, and how much the fab should do itself. Their summary of the target is one sentence: **shuttles cheap enough per chip to be low-volume manufacturing, the way PCB houses are**, which they put at about **US$1 per packaged part at 1,000 parts**.

### Where the reviewer and the paper agree

| Claim in v1 | Reviewer's position | Status |
|---|---|---|
| Long-tail demand exists and 10,000 paid tape-outs a year is reachable ([`mpw-business-model.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mpw-business-model.md) §3) | "Very doable" at the right price. The ramps they have seen are limited by how many shuttles run, not by how many customers want a slot. They would not put a number on our five-year ramp. | Agreed in direction; the ramp itself is still unmeasured |
| Cadence is the product: missing a shuttle today costs months (§1) | A shuttle even once a week "would be a huge game changer". Missing one now costs 6–12 months. | Agreed. Note the implication: the weekly case (52 shuttles a year) deserves as much attention as the daily one, and it is the case where a standalone fab does not close ([`cost-per-die.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/cost-per-die.md) §4) |
| Intake, checking and tiling can be automated to near zero touch (§1) | Their own shuttle program runs on well under one full-time person, with customer checking and GDS submission taking less than a week per shuttle. | Agreed, with operating evidence |
| The fab should accept designs from any tool flow | PCB houses take designs from open and proprietary tools alike. | Agreed |

### Where they differ

| # | Claim in v1 | Reviewer's position | What the models say | What would settle it | Status |
|---|---|---|---|---|---|
| 1 | **The product is a 50–100 chip prototype slot at about $2,500** ([`cost-per-die.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/cost-per-die.md)) | The order that opens a market is **~1,000 parts at ~$1 each**, which makes a $10 product possible under a 3× bill-of-materials rule. At $3–$10 a part the product has to sell for $50–$100, and far fewer of those exist. | A 1,000-chip QFN-48 order from one tile costs **$3.93/chip direct** and $5.56 loaded (hybrid fab) at 50% yield. Bare die at 90% yield with no foundry test is **$1.26 direct**, $2.23 loaded. See [`cost-per-die.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/cost-per-die.md) §5. | Price-versus-orders data from existing shuttle programs; a quote for the 1,000-part order from two merchant foundries | **Changed:** the model now prices the 1,000-chip order. **Open:** whether it is the headline product |
| 2 | **QFN-48 is the standard package** ([`die-size-trade-study.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/die-size-trade-study.md) §3) | "QFN is a terrible packaging choice." Wafer-level chip-scale packaging could be close to free, chip-on-board costs them about $1.50 a part, and **30–40% of their customers order bare die**. Small castellated modules (as popularised by the ESP32) let the customer pair the die with off-the-shelf flash and keep fine-pitch routing off the main board. | QFN assembly and final test are **52% of direct cost** on the 1,000-chip order. Bare die or WLCSP cuts direct cost by 40–60%. Our WLCSP inputs are placeholders and exclude the cost of a bumping line. | Fulfilment mix from any open shuttle (bare / board-level / packaged); a bumping-line quote; whether a fixed bump map on the 3.48 mm tile is routable on a 4-layer carrier | **Changed:** bare die and WLCSP are modelled. **Open:** the default |
| 3 | **Every die is wafer-probed; only known-good dies ship** ([`lean-fab-strategy.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/lean-fab-strategy.md) §3) | Not worth it at 1,000 units on a mature process above 90% yield. Build self-test into the chip; the customer tests boards anyway, and a dead chip on a cheap board costs a few dollars. | Both are right in their own regime. For QFN, skipping foundry test is cheaper once raw yield passes roughly 55–60% and dearer below it, because below that the fab is paying to package dead dies. For bare die there is almost nothing to save either way, and the question becomes whether the customer will accept untested parts. | Measured yield on the first lots; what customers say when offered an untested tier at a lower price | **Open.** v2 should offer both tiers and say at what yield the default flips |
| 4 | **The fab launches at 20–50% raw yield and climbs** ([`lean-fab-strategy.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/lean-fab-strategy.md) §3) | Old process nodes yield above 90%. | These describe different fabs: a qualified commercial line, and a line assembled from mixed tools in its first year. The disagreement is about whether to plan for the second at all (see row 8). | Bring-up yield histories from fabs restarted on second-hand tools | Open |
| 5 | **The benchmark production customer needs 10,000 chips** ([`gtm-production-ladder.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/gtm-production-ladder.md)) | Start with customers selling **hundreds to a thousand units a quarter**. Ten thousand is an awkward size: too small for its own mask set, too big for one slot on a 25- or 50-wafer run. | The ladder has no rung for this customer except trickle-fill, which only exists while shuttles fly part-empty. At 1,000 chips, Tier 3 costs $7.62/chip direct. | Order-size distribution from existing shuttle and small-batch programs | **Open.** The ladder needs a repeat-order rung that does not depend on unsold slots |
| 6 | **One 3.48 mm tile, 63 to a reticle** ([`die-size-trade-study.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/die-size-trade-study.md)) | Their reticle carries 40+ full slots or about 135 quarter slots, each a separate die. There is a floor on die size set by the pad ring, which can be lowered by using fewer pads, for example on one side only. | Their quarter slot is roughly half the area of our tile or less (our inference from the slot counts, assuming a similar field). Per mm², the paper's cost and their price are close; the gap in price per chip is mostly that our smallest die is larger than many customers need. | Area distribution of real submissions; whether a half-tile with a one- or two-sided pad ring keeps straight saw streets | Open |
| 7 | **The fab owns the PDK, the process R&D and the open IP** ([`mpw-business-model.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mpw-business-model.md) §2) | Two alternatives, both of which have the fab do less: (a) the PDK is shared infrastructure that several foundries can manufacture, or (b) the PDK is community-owned and the fab runs wafers as ordered without doing R&D. | Not modelled. Experiment tiles cost paying customers $125 a slot today; the larger cost is the engineering staff, which sits in fixed opex. | A costed comparison of the two; whether any second fab would adopt a shared PDK | Open |
| 8 | **IDMs will donate retired tools for the tax deduction** ([`lean-fab-strategy.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/lean-fab-strategy.md) §1, [`ownership-and-early-loading.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ownership-and-early-loading.md) §2) | In their experience tools normally come to market when a failed foundry's creditors are recovering funds. | Not modelled. This is the first of the five reasons for preferring Structure A, and the memo already says the recommendation changes if donors do not appear. | Named examples of donated 200 mm tools, or the absence of any after asking | Open; weakens reason 1 for Structure A |
| 9 | **Phase 0 is a 90-day scoping of one hosted process experiment** ([`experiments.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/experiments.md)) | A shuttle program already runs without owning a fab. The next thing to learn is what changes when a fab is run or converted to serve that kind of shuttle. Buying a fab takes longer than 90 days. | The hosted archetype in `foundry_model.py` is a process-experiment program, not a paying shuttle. | Whether an existing shuttle operator would run a joint pilot | **Open.** A paying merchant-foundry shuttle is a candidate Phase 0 that v1 does not consider |

### Numbers the reviewer supplied

All reviewer-reported, from memory in conversation, and unverified. They are here so the models can be checked against something outside the paper.

| Quantity | Reviewer-reported | Paper / model |
|---|---:|---:|
| Price per chip, ~1,000 chips, smallest slot | ~$2.50, described as sustainable today | $3.93 direct, $5.56 loaded (QFN-48, 50% yield, one 12.1 mm² tile) |
| Price per chip, ~1,000 chips, full slot | ~$10 | n/a (our tile sits between their two sizes) |
| Merchant mask price | ~$5k a mask ("sounds reasonable") | $75k per merchant set; $9.2k captive per shuttle |
| Merchant wafer price | ~$1.5k a wafer ("sounds reasonable") | $450 marginal internal cost |
| Wafers per run | 50, for 1,000+ reticle shots | 25 per cassette; 26 shots a wafer |
| Projects per reticle | 40+ full slots, or ~135 quarter slots | 63 tiles (60 customer + 3 monitor) |
| Chip-on-board packaging | ~$1.50 a part | v1: not modelled. Now an input to [`subtile-carrier-plan.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/subtile-carrier-plan.md) |
| Share of customers taking bare die | 30–40% | v1: QFN-48 assumed. Bare-die cost is now modelled; this share is not |
| Target | $1 a packaged part at 1,000 | not a stated target in v1 |

### What this round changes in the plan

1. **The 1,000-chip order is now in the cost model** ([`cost-per-die.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/cost-per-die.md) §5), with bare-die, WLCSP and no-foundry-test options. On the paper's own inputs, a captive fab selling QFN-48 parts does not beat the reviewer's merchant-foundry price at that quantity. It gets close to $1 only as bare die or WLCSP, at high yield, on direct cost.
2. **The $1 target is a direct-cost result, not a loaded one.** Fixed mask-shop and fab cost add $1.00–$1.60 a chip in the hybrid case and about $3 in the standalone overseas case. Closing that needs either more chips per shuttle carrying the fixed cost or a smaller fixed cost, which is the reviewer's "fab does less" argument arriving from the cost side.
3. **Three of the paper's design choices are now explicitly open:** the default package, whether probe is mandatory, and the smallest die offered. The trade study records the challenge ([`die-size-trade-study.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/die-size-trade-study.md) §7).
4. **Two of the paper's premises have a named counter-claim:** that tools will be donated, and that the fab should carry process R&D. Neither is resolved here.

5. **A worked response to rows 2 and 6 now exists:** [`subtile-carrier-plan.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/subtile-carrier-plan.md) proposes half and quarter tiles on a castellated 0.1 inch carrier. It models three customer segments: hobbyists, universities and clubs on a $500 quarter tile priced at direct cost; startups and small businesses; and volume products at under a dollar a die. A quarter-tile module costs $2.26 direct at 1,000, under the reviewer's reported price, but the plan then needs about five times as many tape-outs to match v1's five-year gap (about twice as many to match its subsidy per tape-out). Whether cheaper slots bring that many is the open question it leaves.

6. **The customer's side is now modelled:** [`build-cost-comparison.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/build-cost-comparison.md) compares a custom chip with an off-the-shelf build for five example products, assuming AI-assisted design from free IP makes engineering nearly free. Startups replacing a precision converter or an FPGA save about a third of build cost. A simple toy does not close on the current die cost, which supports the reviewer's case for fewer pads and no probe (rows 3 and 6) at volume.

### Questions this round did not reach

The reviewer did not take a position on the four ownership structures, on member purchase commitments, or on fab staffing, and said they had no view of fab-side operations. Those rows wait for other reviewers.

---

## Informal discussion: packaging, volume and wafer size (December 2026)

**Who:** two participants in a group chat, one with shuttle experience and one speaking as a potential hardware customer. These are brief remarks, not review interviews, and may overlap with earlier rounds. They are ideas to test; none changes the plan yet.

| Idea | Who raised it | Our reading | What would settle it |
|---|---|---|---|
| Only two package options make sense: a DIP-style or castellated module for breadboarding, and WLCSP or BGA directly on silicon | Shuttle experience | Consistent with row 2. The consequences for pad ring and ball count are in [`subtile-carrier-plan.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/subtile-carrier-plan.md) §2 | A bumping quote and a drawn bump map |
| Castellated modules are awkward for pick-and-place services; DIP would be popular | Potential customer | Disputed: castellated radio modules are routinely machine-placed. Board size and tray or reel supply may be the real issue | An assembly house's answer for the 21 × 51 mm carrier |
| WLCSP and DFN are attractive because one chip can replace many discretes and save board space | Potential customer | A plausible reason to buy that [`build-cost-comparison.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/build-cost-comparison.md), which compares build cost, does not capture | A real example: parts replaced, area saved, volume and price |
| Supply parts on reels quickly, and integrate with a PCB assembly service so boards can be ordered directly | Potential customer | Worth exploring; not priced | An assembly service's terms for customer-supplied parts |
| TSMC told customers in August 2025 it is closing 150 mm Fab 2 and 200 mm Fab 5 by the end of 2027 and consolidating 8-inch capacity | Shuttle experience | Confirmed in public reporting and added to [`fab-shortlist.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-shortlist.md). Alongside Samsung's 200 mm exit by 2030 and NXP's ten-year exit, it supports tool supply — unless TSMC shifts most 200 mm gear to affiliates such as VIS | Whether tools from TSMC's Fab 2 and Fab 5 closures reach brokers or public/nonprofit programs rather than moving internally or to VIS |
| Consider a 150 mm (6-inch) fab instead of 200 mm | Shuttle experience | Plausible if an intact 150 mm line is offered cheaply or if 250–350 nm i-line is enough; weaker when building a 180 nm line from bought tools. Used 200 mm tools are only $10–32M of our $170–671M existing-cleanroom budget ($240–895M with a new building, [`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md)), while buildings, utilities, the 6025 mask shop and 24/7 staff barely shrink; 150 mm halves dies per wafer, has scarcer KrF/CMP tools for 180/130 nm, and breaks 200 mm partner-fab transfer ([`fab-shortlist.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-shortlist.md)) | Broker availability and prices for 150 mm vs. 200 mm tools at 180 nm; whether a warm 150 mm site is available; whether 250–350 nm still wins in [`build-cost-comparison.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/build-cost-comparison.md) |


---

<!-- Chapter 16. Sub-Tiles on a Carrier Module: Proposal & Planning Impact — docs/subtile-carrier-plan.md -->

# Sub-Tiles on a Carrier Module: Proposal and Planning Impact

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. The `3.48 × 3.48 mm` / `1.70 mm` tartan sub-tiles and 40-pin `0.1"` castellated COB carrier still stand. See [`speed-curve.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md) for the current plan, and [`product-ladder.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/product-ladder.md) for an option under study that uses this carrier.

> **Status: Proposal for discussion (December 2026).** A response to the second review round ([`v2-disagreement-map.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/v2-disagreement-map.md), rows 1, 2, 5 and 6). Geometry comes from [`models/die_size_trade.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/die_size_trade.py), unit costs from [`models/cost_per_die.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/cost_per_die.py), and the planning results from [`models/subtile_plan.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/subtile_plan.py). Prices, the project mix and the carrier cost are assumptions. Nothing here replaces the v1 baseline yet.

## The proposal in one paragraph

Keep the 3.56 mm step pitch. Let a project buy a full, half or quarter tile. Deliver prototypes as a die wire-bonded onto a small carrier board with castellated edges on a 0.1 inch grid, which plugs into a breadboard or solders onto a customer board. Standardise the carrier's pinout instead of the die's package. Put system-level ESD parts on the carrier when a design needs them, and keep only handling-level protection on the die. QFN-48 becomes an option, not the default.

---

## 1. Why the carrier changes the best die size

The trade study picked 3.48 mm because a QFN-48 only accepts dies between about 2.5 and 4.5 mm: shorter and the corner wires are too long, larger and the die does not fit the exposed pad ([`die-size-trade-study.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/die-size-trade-study.md) §3). A chip-on-board carrier has neither limit. The board routes from bond fingers to pins, so:

- the **upper bound** on die size is lithography packing and yield, as before;
- the **lower bound** is the pad ring, as the reviewer said, and no longer the package;
- the thing every customer shares is the **carrier pinout**: power, ground, clock, reset, debug and I/O at fixed pins, whatever die is underneath.

Halving the step pitch keeps the packing that made 3.48 mm the optimum: `14 × 1.78 mm = 24.92 mm` fits the 25 mm scanner field and `12 × 1.78 = 21.36 mm` fits the 22 mm stepper. The extra saw street makes the sub-die 1.70 mm on the split axis.

| | Full | Half | Quarter |
|---|---:|---:|---:|
| Die | 3.48 × 3.48 mm | 1.70 × 3.48 mm | 1.70 × 1.70 mm |
| Projects per reticle | 63 | 126 | 252 |
| Core area, standard 0.28 mm ring | 8.53 mm² | 3.33 mm² | 1.30 mm² |
| Core area, slim 0.15 mm ring *(placeholder)* | 10.11 mm² | 4.45 mm² | 1.96 mm² |
| Pad pitch for 40 pads | 318 µm | 229 µm | 140 µm |
| Yield at D₀ = 5 /cm² (bring-up) | 58.9% | 75.9% | 87.0% |
| Yield at D₀ = 0.3 /cm² (mature) | 96.5% | 98.2% | 99.1% |

A quarter tile with the standard ring is 45% core. That is roughly 55k gates in GF180MCU or 220k in SKY130: enough for a small microcontroller, a sensor front end, or a test structure.

### Mixed sizes on one reticle

A saw cut crosses the whole wafer, so a half-pitch cut must run the full length of a column or row of the reticle grid. Split some columns and some rows; cells in a split column are half-width, cells in a split row are half-height, and cells in both are quarters. Streets stay straight. On the 7 × 9 grid, 2 split columns and 3 split rows give **30 full, 54 half and 24 quarter dies**. The split can change from shuttle to shuttle to follow demand.

## 2. The carrier

- **Form:** 40 pins in two rows on a 0.1 inch grid, about 21 × 51 mm, castellated. It goes into a breadboard with headers or solders flat to a board. About 32 pins are usable I/O after power, ground, clock, reset and debug.
- **Why it helps prototyping:** with a QFN the customer designs and orders a board before testing anything. With the carrier they test on the day the parts arrive, which shortens the loop the under-30-day promise is about.
- **What it can hold:** flash, an oscillator, a regulator and decoupling, so first silicon does not depend on on-chip versions of them.
- **Test:** a module can be tested through its own pins in a socket. Wafer probe then exists to avoid bonding dead dies, and matters less as dies shrink and yield rises.
- **Limits:** this is a development form factor. Forty pins at 0.1 inch is too large for most products, and breadboard wiring rules out fast or sensitive analog signals. Production customers would take the same die on a compact 1.27 mm module or as bare die.

### Option under discussion: a module for bring-up, WLCSP for products

An informal discussion in December 2026 suggested two deliverables from the same die: a DIP-style module for breadboards, and a wafer-level chip-scale package (WLCSP) for product boards. This is an option to test, not a decision. It would have three consequences:

- **The slim pad ring below would not carry over.** WLCSP has no carrier to hold ESD parts, so a die sold both ways needs the full 0.28 mm ring. A quarter tile then has 1.30 mm² of core, not 1.96 mm².
- **Ball count limits I/O.** At 0.4 mm pitch, a simple grid estimate gives about 16 balls on a quarter tile, 32 on a half and 64 on a full. The carrier assumes 40 pads, so a quarter-tile design could not bring them all out in WLCSP. No bump map has been drawn.
- **Machine placement needs checking.** One participant, a potential customer, expects castellated modules to be awkward for pick-and-place services. Castellated radio modules are routinely machine-placed, so the concern may be about this board's size and how it is supplied (tray or reel) more than its edges. An assembly house can answer this.

### ESD on the carrier

The 0.28 mm ring is mostly I/O cells and ESD clamps sized for a packaged part handled by anyone. On a carrier, the pins that leave the module can be protected by discrete parts on the board, fitted only where a design needs them. The die then needs enough protection to survive sawing, pick and wire bond in a controlled line, not a human touching a connector.

- **What it buys:** a slimmer ring. At 0.15 mm a side, the quarter tile's core grows from 1.30 to 1.96 mm², about 50% more. The 0.15 mm figure is a placeholder; no pad ring has been drawn.
- **What it costs:** board parts and area, added capacitance on protected pins, and an assembly line that has to be ESD-controlled because the die is exposed until it is on the carrier.
- **What it does not change:** anyone taking bare die or a packaged part without the carrier needs the full ring. So the slim ring is a second pad-ring option, tied to carrier delivery.

## 3. Unit cost

Probed dies on a tested carrier, direct cost per working module, 250 shuttles a year. The carrier is priced at $1.50, a reviewer-reported chip-on-board figure that may not include the board, flash or ESD parts.

| Tile | Yield (D₀ = 5) | 100 modules | 1,000 modules | v1 QFN-48 at 1,000 |
|---|---:|---:|---:|---:|
| Full | 59% | $11.63 | $3.36 | $3.93 |
| Half | 76% | $8.01 | $2.68 | |
| Quarter | 87% | $6.20 | $2.26 | |

At 1,000 modules the quarter tile's silicon, masks and test come to about $0.70; the rest is the carrier. Reaching the reviewer's $1 a part is then a question about the carrier, not about the fab.

## 4. Three kinds of customer

The plan is easier to reason about by customer than by tile. `subtile_plan.py` models three segments. Every share, price and rate is an assumption.

| | Hobbyists, universities, clubs | Startups and small businesses | Volume products (toys, consumer) |
|---|---:|---:|---:|
| Share of tape-outs | 55% | 42% | 3% |
| Tile | quarter | 30% full, 50% half, 20% quarter | half or quarter |
| Prototype order | 25 modules | 100 modules | 100 modules |
| Prototype price (average) | **$500** | $1,700 | $1,250 |
| Prototype direct cost | $488 | $873 | $711 |
| Tape-outs a year per customer | 3 | 2 | 2 |
| Tape-outs that become a product | 1% | 12% | 25% |
| Units a year per product | 1,000 | 4,000, in four orders | 30,000, in two orders |
| Delivered as | carrier module | carrier module | tested bare die |
| Price per unit | $3.25 | $4.15 | **$0.93** |
| Direct cost per unit | $2.26 | $2.80 | $0.54 |
| Margin per product per year | $988 | $5,403 | $11,691 |
| Wafers per product per year | 0.3 | 4.2 | 10.3 |

- **Hobbyists, universities and clubs** buy the quarter tile at $500, which is its direct cost. This is the nonprofit's access tier: it covers none of the fixed cost and is not meant to. A hobbyist who gets working silicon tapes out the next version; they almost never order volume. Their value to the plan is repeat tape-outs, and the people they become.
- **Startups and small businesses** pay ordinary prices for larger tiles and more modules, iterate a couple of times a year, and about one tape-out in eight turns into a product selling a thousand units a quarter. This is the customer the reviewer described.
- **Volume products** are a few tens of thousands of units of a toy or consumer device. They take many copies on a shared production reticle and receive tested bare die for their own chip-on-board line, which is how toys are already built. A 15,000-die order of a quarter tile costs about $0.39 a die direct and uses three wafers. This is the segment where a part costs under a dollar.

## 5. What it does to the plan

The model re-runs the five-year ramp from [`ownership-and-early-loading.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ownership-and-early-loading.md), reading v1's ramp as a number of paying tape-outs a year and holding shuttle cadence.

| Scenario | Year 5 tape-outs | Year 5 revenue | Year 5 wafers | 5-year gap, overseas 5k | Gap per tape-out served |
|---|---:|---:|---:|---:|---:|
| v1: full tile, QFN-48, wafer graduation | 21,000 | $143.2M | 50,300 | $58.6M (breaks even Y4) | $1,471 |
| Three segments, same tape-outs | 21,000 | $43.9M | 18,567 | $150.0M (never) | $3,768 |
| Three segments, 2× | 42,000 | $87.7M | 24,634 | $105.3M (never) | $1,322 |
| Three segments, 4× | 84,000 | $175.5M | 39,867 | $65.7M (Y4) | $413 |

Who earns the margin in year five, before shuttle and fab fixed cost, at any demand level:

| Segment | Share of tape-outs | Share of margin | Customers at 2× | Products in production at 2× |
|---|---:|---:|---:|---:|
| Hobbyists, universities, clubs | 55% | 11% | 7,700 | 231 |
| Startups and small businesses | 42% | **78%** | 8,820 | 2,117 |
| Volume products | 3% | 11% | 630 | 315 |

**What this says:**

1. **With the same number of tape-outs, the plan is much worse than v1.** Revenue falls by more than two thirds, the five-year gap is about two and a half times larger, and the ramp never covers a fab.
2. **There are two break-even points, and a nonprofit should care about the first.**
   - **Subsidy per tape-out** falls below v1's at about **1.9× the tape-outs**: roughly 40,000 a year by year five, from about 16,000 active customers, 7,300 of them hobbyists and students. Past that point each grant dollar reaches more people than under v1.
   - **Total five-year gap** matches v1's at about **5× the tape-outs**: roughly 106,000 a year, from about 43,000 active customers. Between the two, the fab needs more money than v1 in total but serves each tape-out more cheaply.
3. **So the proposal is a bet on price elasticity,** and specifically on a $500 entry price bringing in hobbyists, students and clubs who are shut out today. We believe it. Nothing in hand measures it, and it is the number the plan most needs.
4. **Startups and small businesses carry the plan.** They are 42% of tape-outs and 78% of margin. The hobby tier is priced not to contribute, and the volume tier turns out not to either.
5. **Volume products are worth less than they sound.** Thirty thousand units a year of a small die at under a dollar is about $28,000 of revenue and ten wafers. One such product earns about twice what a startup product does, and there are far fewer of them. Carrying the $28M overseas floor from this segment alone would take about 2,400 products in production. Doubling their volume or their share of tape-outs moves the 5× to about 4.5–4.7×.
   Break-even therefore depends on how large "volume" is. Holding everything else, the demand needed for total-gap parity with v1 falls as the typical volume product grows:

   | Units a year per volume product | Margin per product | Wafers per product | Demand needed vs v1 | Products to carry $28M alone |
   |---:|---:|---:|---:|---:|
   | 30,000 | $11,700 | 10 | 5.0× | 2,400 |
   | 100,000 | $41,400 | 34 | 4.0× | 680 |
   | 300,000 | $126,500 | 102 | 2.6× | 220 |
   | 1,000,000 | $424,900 | 341 | 1.2× | 66 |

   Broad community access is the mission; break-even comes from higher-volume customers, and on these numbers that means products in the hundreds of thousands of units a year, not tens of thousands. At a million units a year each, the plan needs barely more tape-outs than v1 and the fab is busier than under v1.
6. **Iteration is what makes the customer counts reachable.** A hobbyist who tapes out three times a year counts as three tape-outs. At six a year, the same demand needs half as many hobbyists. JLC's filing shows about 16 PCB orders a year per paying user. Fast cadence matters twice: it is the product, and it is what lets one person count several times.
7. **The $500 price is not what makes the gap large.** Raising the hobby tile to $1,000 lowers the demand needed for total-gap parity from 5.0× to 3.8×. That is real, but the fab's fixed cost is the larger problem at any of these prices.
8. **The fab gets emptier, not fuller.** At the same tape-out count the long tail uses about 18,600 wafers a year, 1,550 a month. Even at 5× it is about 50,000 a year, most of a 5,000 wafer-a-month fab and a fifth of a 20,000 one. Small dies consume very little silicon.

## 6. What we would change in the plan

- **Adopt the three segments as the customer model**, in place of v1's single prototype customer and 10,000-unit drone benchmark.
- **Adopt the $500 quarter tile as the mission tier** and say plainly that it is priced at direct cost. Measure the plan by subsidy per tape-out served as well as by total gap.
- **Treat startups and small businesses as the paying core.** Their prices are held; their margin, with anchor wafers and grants, is what the access tier leans on.
- **Go after higher-volume customers deliberately.** Community access is outreach and mission; it will not break even and is not meant to. Break-even needs products in the hundreds of thousands of units a year, so the volume tier needs its own sales effort, qualification story and pricing, and a few tens of thousands of units should not be mistaken for it.
- **Prove the demand multiplier before owning a fab.** All three tiers can be offered on a shuttle bought from a merchant foundry, which is the alternative Phase 0 the reviewer proposed ([`experiments.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/experiments.md)). It measures the one number this model cannot: how many tape-outs appear at $500.
- **Lean harder on the hybrid path.** The long tail fills a few thousand wafers a month at best, so an anchor wafer agreement is not a bridge that tapers quickly. The standalone right-sized fab (Path B in [`mpw-business-model.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mpw-business-model.md) §3) looks weaker under this product than under v1.
- **Offer sizes, keep the pitch, and make the carrier the default prototype deliverable.** Nothing in lithography, dicing or the mask flow changes. Price the carrier properly first; it is most of the cost of a small-die module.

Whether each of these customers would choose a custom chip over off-the-shelf parts is taken up in [`build-cost-comparison.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/build-cost-comparison.md).

## 7. What is not known

- The real split of tape-outs between the three segments, the elasticity of demand to price, and how many times a year a hobbyist tapes out.
- What a toy or consumer-electronics buyer would pay per die, and whether they would accept bare die from a new fab.
- Whether an assembly house will machine-place the 21 × 51 mm carrier, and whether it needs trays or reels.
- WLCSP bumping cost at shuttle volumes, and a drawn bump map for each tile size.
- A quoted carrier price including board, bonding, encapsulation, flash and test.
- Whether a low-cost chip-on-board line bonds reliably at 140 µm pad pitch.
- A drawn slim pad ring, and what handling-level ESD protection has to survive.
- Whether reorders ride existing shuttles, as modelled, or need their own production runs.

```bash
python3 models/die_size_trade.py     # sub-tile geometry, last table
python3 models/cost_per_die.py       # section 6: sub-tiles on a carrier
python3 models/subtile_plan.py       # segments, ramp, sensitivities
```


---

<!-- Chapter 17. Custom Chip or Catalogue Parts: The Customer's Decision — docs/build-cost-comparison.md -->

# Custom Chip or Catalogue Parts: The Decision from the Customer's Side

> **Status: Analysis for discussion (December 2026).** Computed by [`models/bom_compare.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/bom_compare.py) using the segments and prices in [`subtile-carrier-plan.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/subtile-carrier-plan.md). The product part lists are illustrative, not teardowns. Catalogue prices marked *checked* were looked up on distributor listings this month; the others are placeholders.

Every customer has an alternative to taping out: build the product from off-the-shelf chips. Some will tape out anyway because they want to make a chip. For the rest, a custom chip has to make the whole build cheaper.

## Two assumptions that set the frame

1. **Design engineering costs the customer almost nothing.** AI-assisted design does the work, starting from a library of free, silicon-tested IP blocks that the fab publishes. The model sets engineering cost to zero and lets it be raised.
2. **So a custom chip wins by simplifying the rest of the build:** fewer parts, fewer solder joints, a smaller board, fewer part numbers to buy and stock, and no programming step on the line.

## What each customer compares us against

| | Hobbyists, universities, clubs | Startups and small businesses | Volume products |
|---|---|---|---|
| The alternative | A $4 development board, or a $10–$50 FPGA board | A microcontroller plus analog and interface chips, or a small FPGA | Microcontrollers and commodity chips that cost cents |
| What we deliver | 25 carrier modules for $500 | A carrier module at $3.25–$5.00 | Tested bare die at $0.75–$1.10 |
| What decides it | Wanting to make a chip; fitting a semester; analog, which an FPGA cannot do | Total build cost and part count | Cents per unit |

## Five example products

| Product | Units a year | Catalogue build | Custom build | Saving | Parts on the board | Solder joints |
|---|---:|---:|---:|---:|---:|---:|
| Class or club project | 25 | $4.00 | $20.00 | −$16.00 | n/a | n/a |
| Sensor instrument (mixed-signal) | 4,000 | $8.01 | $5.18 | **+$2.82 (35%)** | 33 → 7 | 142 → 16 |
| Product that ships an FPGA today | 4,000 | $8.37 | $4.98 | **+$3.38 (40%)** | 21 → 2 | 106 → 4 |
| Light-and-sound toy | 300,000 | $0.39 | $0.97 | −$0.58 | 12 → 5 | 46 → 8 |
| Consumer sensor device (scale, thermometer) | 300,000 | $0.97 | $1.03 | −$0.05 | 19 → 6 | 125 → 10 |

The custom build is our chip at its modelled price, whatever is still on the board, and three prototype spins spread over the product's life.

| Product | Chip must cost less than | Our price | Our direct cost | Result |
|---|---:|---:|---:|---|
| Sensor instrument | $6.82 | $4.00 | $2.68 | Wins at our price |
| Product that ships an FPGA today | $7.38 | $4.00 | $2.68 | Wins at our price |
| Light-and-sound toy | $0.17 | $0.75 | $0.36 | Loses, even at direct cost |
| Consumer sensor device | $0.70 | $0.75 | $0.36 | Wins only if priced near cost |

## What this says

1. **Hobbyists, universities and clubs are not making a cost decision.** A module is $20 against a $4 board. They come to make a chip, to learn, and for analog. For them the price only has to be within reach, and the turnaround has to fit a term.
2. **Startups and small businesses win clearly, by about a third of build cost.** The board drops from 33 parts to 7 in one case and 21 to 2 in the other.
3. **Most of that saving is replacing expensive chips, not simplifying assembly.** In the sensor instrument, $6.54 of the $8.01 is integrated circuits; board, assembly, passives and programming together are $1.47. The precision converter and the FPGA are what pay for the custom chip. Simplifying the build is real and customers will feel it in part count, but at this scale it is the smaller share of the money.
4. **The zero-engineering assumption carries the startup case.** Over a three-year product life the saving is about $34,000 to $41,000 in total. Design effort costing more than that erases the win. The case is only as good as the IP library and the design tools.
5. **A simple toy does not work today.** Its whole catalogue build is $0.39, and the chips in it cost cents. Everything a custom chip removes from that build, chips included, is worth about $0.18 a unit, so our die would have to cost under $0.17. Its direct cost is $0.36.
6. **A consumer product with a sensor in it is the volume case to aim at.** It has a converter, a display driver and a touch controller to absorb, so the die only has to come in under $0.70. We can do that at cost but not at the modelled price.
7. **For volume products the die itself has to get cheaper.** Three things would do it, and none is in the models yet: a tile smaller than a quarter with pads on one or two sides; no wafer probe, with self-test in the chip; and delivery as a sawn wafer, which is how chip-on-board assemblers already take parts.

## Why anyone ships an FPGA, and what replaces it

With a fab like this most low-volume products that ship an FPGA could ship custom logic instead. They use an FPGA today for five reasons, and the fab removes two of them:

| Reason for an FPGA | Removed by this fab? |
|---|---|
| A custom chip costs too much up front and takes months | Yes: $500–$2,500 and under 30 days |
| Volume is too low to justify a chip | Yes, for the same reason |
| The design can be changed in minutes | No: our loop is a month |
| Bugs can be fixed after the product ships | No: a logic bug means a respin and scrapped stock |
| It needs the speed or density of an advanced process | No: fast or large designs will not fit or meet timing here |

So the FPGA stays as the development tool and custom logic becomes what ships. A customer works the design out on an FPGA, where iteration is free, and tapes out once it is stable. The fab should make that path as short as it can:

- **Publish an FPGA model of every IP block.** Digital blocks (processor core, memory interface, serial ports, timers) are published as the same source that goes to silicon, with a build for a common FPGA board, so a customer's system runs on the bench before any tape-out. Analog blocks cannot run on an FPGA; each gets a model with the same register interface and timing, backed on the development board by an off-the-shelf part that stands in for it. The customer's software and logic see the same thing either way.
- **Offer an FPGA development board on the carrier pinout.** The customer builds their product around it, then replaces it with the silicon module without changing their board.
- **One set of design files for both.** What ran on the FPGA goes into the tape-out flow unchanged; anything FPGA-specific is confined to the board support.
- **Consider a small block of reprogrammable logic as an IP block,** so a shipped chip can be patched in the field. That is the one FPGA advantage a custom chip otherwise gives up. Open-source versions are reported for the open processes; their maturity is not checked here.

FPGA models also lower the risk that carries the startup case (point 4 above): a design proven on the bench against the published models is less likely to need a second spin.

## Which IP blocks to build first

Ranked by how many of the example products use the block, then by catalogue cost removed per unit:

| IP block | Products using it | Catalogue cost removed | Parts removed |
|---|---:|---:|---:|
| LDO and power-on reset | 3 | $0.43 | 11 |
| Sigma-delta / SAR converter | 2 | $3.04 | 10 |
| RISC-V core, memory, ROM or flash interface | 2 | $1.06 | 10 |
| High-current output drivers | 2 | $0.39 | 8 |
| Trimmed RC oscillator | 2 | $0.38 | 5 |
| Customer logic as standard cells (FPGA replacement) | 1 | $6.54 | 11 |
| Programmable-gain front end | 1 | $1.22 | 5 |
| Bandgap reference | 1 | $0.51 | 3 |
| USB full-speed PHY | 1 | $0.46 | 4 |

Two things stand out. The unglamorous blocks, a regulator, a reset circuit and an oscillator, remove the most parts across the most products, and every design needs them. And the converter is where the dollars are. This gives the unsold-slot experiments in [`mpw-business-model.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mpw-business-model.md) §2 an order of work: the blocks that take the most cost and parts out of customers' builds go first.

## What it means for the plan

- **Publish the IP library as a product, with this ranking.** Each block needs measured silicon data, because a customer replacing a precision converter is trusting ours, and an FPGA model, so designs are proven on the bench first.
- **Sell FPGA replacement directly.** A $6.50 FPGA with its configuration flash, oscillator and two regulators becomes one module at about $4.
- **Offer a reference chip on the carrier pinout** made of those blocks, so a customer's design is the reference plus their own part.
- **Solve program storage.** A microcontroller replacement needs it and the open processes lack embedded flash. Flash on the carrier covers startups. Volume products need mask ROM or one-time-programmable memory.
- **Say where we compete.** We do: analog, mixed-signal, drivers, sensor interfaces, FPGA replacement. We do not: radios, heavy compute, memory-heavy parts, or any job a ten-cent microcontroller does alone.
- **Add a smaller, untested, wafer-delivered tier to the models** before promising volume customers anything.

## What is not known

- Real part lists and prices for products like these. Ours are illustrative.
- Whether the open processes can deliver a converter that replaces a $2.80 part.
- What design actually costs a customer with today's tools.
- The die cost of a sub-quarter tile delivered untested on a sawn wafer.
- How closely an FPGA model backed by a stand-in part can match an analog block's real behaviour.

**Catalogue prices checked this month:** WCH CH32V003 at about $0.12–$0.14 in 5,000s ([LCSC](https://www.lcsc.com/product-image/C5346357.html), [JLCPCB](https://jlcpcb.com/partdetail/WCH_Jiangsu_Qin_Heng-CH32V003F4U6/C5299908)); Padauk PMS150C at about $0.024–$0.03 ([LCSC](https://www.lcsc.com/product-image/C129127.html)); Lattice iCE40UP5K at about $5.90 in 100s and higher at Western distributors ([LCSC](https://www.lcsc.com/product-detail/C2678152.html)); assembly at about $0.0016 a joint with a per-order fee for each non-stock part ([JLCPCB](https://jlcpcb.com/help/article/pcb-assembly-price)).

```bash
python3 models/bom_compare.py
```


---

<!-- Chapter 18. Filling a Fab: Design Starts & Production Customers — docs/filling-a-fab.md -->

# Filling a Fab: How Many Design Starts Does It Take?

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [10-wafer runs on about 85 tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md).

> **Status: Working note (December 2026).** Reconstructs a public spreadsheet by Tim 'mithro' Ansell, [GF Wafer Amounts & Potential Revenue Calculations](https://docs.google.com/spreadsheets/d/1eLbDCT1iBurjGtY66-iVoDc52vsslEMquDiXNEqv-rk/), read on 21 December 2026, and compares it with our own plan. The sheet's figures are rough estimates, several marked with question marks, and are not GlobalFoundries data. Any errors in the reconstruction are ours.

## The question

Shuttles alone do not fill a fab. The wafers come from designs that go on to production. So the plan rests on two numbers: **what share of design starts becomes a production customer, and how many wafers that customer buys.** The sheet and our model answer very differently.

## 1. The sheet

It lists GlobalFoundries' fabs with estimated capacity and wafer price, then asks what would fill each one:

- one design start in 100 becomes a production customer;
- that customer buys 1,000 wafers a year;
- design starts arrive on shuttles with 40 slots and 25 wafers.

| Fab | Wafers a year | Revenue if full | 1,000-wafer customers | Design starts a year | Shuttles a year |
|---|---:|---:|---:|---:|---:|
| Dresden Fab 1 (three modules) | 792,000 | $3,168M | 792 | 79,200 | 1,980 |
| Singapore Fab 2 | 672,000 | $672M | 672 | 67,200 | 1,680 |
| Singapore Fab 3–5 ("GigaFab") | 648,000 | $1,296M | 648 | 64,800 | 1,620 |
| Singapore Fab 7 | 600,000 | $1,800M | 600 | 60,000 | 1,500 |
| New York Fab 8 | 720,000 | $5,040M | 720 | 72,000 | 1,800 |
| Vermont Fab 9 | 600,000 | $1,800M | 600 | 60,000 | 1,500 |

Shuttle wafers equal 6.25% of production wafers at every fab. That is a direct result of the assumptions: 100 starts use 62.5 shuttle wafers and lead to 1,000 production wafers. The sheet adds them on top of a full fab; section 3 counts both inside its capacity.

### Checked against reported results

GlobalFoundries reported FY2025 revenue of $6,791M on 2.345 million 300 mm-equivalent wafers at about 85% utilization ([Form 6-K, February 2026](https://www.sec.gov/Archives/edgar/data/1709048/000170904826000012/globalfoundries4q2025earni.htm)).

| 300 mm equivalent | Sheet | Reported | Ratio |
|---|---:|---:|---:|
| Capacity, wafers a year | 2.97M | 2.76M *(shipments ÷ utilization)* | 1.07× |
| Revenue per wafer | $4,646 | $2,896 | 1.60× |
| Revenue | $13,776M | $6,791M | 2.03× |

**The sheet's total capacity is close; its average price is about 1.6 times too high.** Reported revenue includes some non-wafer revenue, so the true price gap is somewhat larger. This checks the totals only, not any single fab. It does not affect the design-start counts, which do not use price.

## 2. Two different bets

| | Sheet | Ours ([`mpw_assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/mpw_assumptions.json)) |
|---|---:|---:|
| Design starts that reach production | 1% | 12% |
| Wafers a year per production customer | 1,000 | 15 |
| **Production wafers per design start** | **10** | **1.8** |
| Shuttle wafers per design start | 0.63 | 0.60 |

The sheet bets on rare, large winners. We bet on frequent, small ones. Neither conversion rate is measured.

A thousand 200 mm wafers is a large product: about 1.6 million of our full tiles, or 6.6 million quarter tiles, before yield loss.

## 3. What each bet needs to fill our fabs

Steady state, with shuttle and production wafers both counted inside the fab's capacity, and each customer buying for one year:

| Assumption | Fab, wafers a month | Design starts a year | Production customers | Shuttle share of wafers |
|---|---:|---:|---:|---:|
| Sheet: 1% × 1,000 wafers | 5,000 | 5,600 | 56 | 6% |
| | 20,000 | 22,600 | 226 | 6% |
| Sheet's smaller customer: 1% × 100 wafers | 5,000 | 36,900 | 369 | 38% |
| | 20,000 | 147,700 | 1,477 | 38% |
| Ours: 12% × 15 wafers | 5,000 | 25,100 | 3,006 | 25% |
| | 20,000 | 100,200 | 12,024 | 25% |

Design starts needed to fill 5,000 wafers a month, on our shuttle:

| Conversion | 15 wafers | 50 | 100 | 300 | 1,000 |
|---:|---:|---:|---:|---:|---:|
| 1% | 80,500 | 54,800 | 37,600 | 16,700 | 5,700 |
| 3% | 57,400 | 28,600 | 16,700 | 6,300 | 2,000 |
| 12% | 25,100 | 9,100 | 4,800 | 1,600 | 500 |

**Repeat years matter as much.** Both versions assume a customer buys for one year. If products reorder for five, filling 5,000 wafers a month takes 1,200 design starts a year under the sheet's assumption and 6,300 under ours, once the installed base has built up.

## 4. What it means for the plan

1. **Our plan needs about 4.4 times as many design starts as the sheet's to fill the same fab.** At 10,500 paid tape-outs a year (250 shuttles), ours fills about 42% of a 5,000 wafer-a-month fab.
2. **A few larger customers change the answer.** Moving the average production customer from 15 to 100 wafers a year, at the same 12%, cuts the design starts needed by about five times. This agrees with [`subtile-carrier-plan.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/subtile-carrier-plan.md) §5: break-even comes from higher-volume products, and the community tier does not carry the fab.
3. **It is also the riskier bet.** 56 customers can fill a small fab, but losing a few of them hurts.
4. **Filling a fab is not the same as paying for it.** Our reorders are priced at $2,400 a wafer. Thousand-wafer customers would expect volume prices, so fewer wafers at a better price may be worth more. Section 5 models this.

## 5. Who pays for the fab

[`customer_mix_model.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/customer_mix_model.py) puts a price on customer size. Small reorders earn $2,050 a wafer after packaging and test. A 1,000-wafer customer pays a volume price: $1,050 at a Western specialty fab or $600 at an Asian one ([`economics-benchmarks.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/economics-benchmarks.md)). Sizes in between sit on a line joining the two, which is our assumption. Every wafer costs $450 to run.

| Wafers a year | Contribution a year, Western price | Contribution a year, Asian price |
|---:|---:|---:|
| 15 | $24,000 | $24,000 |
| 100 | $106,500 | $72,700 |
| 1,000 | $600,000 | $150,000 |

**Volume customers alone rarely work.** Covering the $28M overseas floor takes 47 customers of 1,000 wafers at Western prices, using 78% of the fab. At Asian prices it takes 187, three times what the fab can make. The $65M US floor cannot be covered this way at either price.

**A blend can work.** This is the shuttle slot price that breaks even at the overseas fab, against a $2,500 list price and about $1,190 of direct cost, with our 12% reorder rate:

| Shuttles a year | No larger customers | 25 × 1,000 wafers, Western price | 25 × 1,000 wafers, Asian price |
|---:|---:|---:|---:|
| 52 | $12,364 | $5,496 | $10,647 |
| 150 | $3,287 | $906 | $2,692 |
| 250 | $1,295 | below zero | $938 |

A price under direct cost means larger customers are subsidising access. At 150 shuttles a year, 25 of them at Western prices are enough to do that. At 52 shuttles no mix here gets the overseas fab to list price except 40 large customers at Western prices.

**The larger customers are also insurance.** The first column depends on 12% of designs reordering, which nobody has measured. At 250 shuttles:

| Designs that reorder | No larger customers | 25 × 1,000 wafers, Western price |
|---:|---:|---:|
| 12% | $1,295 | below zero |
| 6% | $2,735 | $1,307 |
| 3% | $3,455 | $2,027 |
| 1% | $3,935 | $2,507 |

So low-cost access can be preserved if the plan signs a few dozen larger customers **at specialty prices**. At commodity prices they add little. Demand is held fixed here: a lower slot price is not assumed to bring in more designs.

## What is not known

[`market-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/market-evidence.md) collects public evidence on these points. None is settled.

- What a 1,000-wafer customer would pay a new fab, and whether they would accept its qualification risk.

- The real share of shuttle designs that reach production, and how many wafers they buy.
- How many years a small-volume product keeps reordering.
- The basis for the sheet's 100:1 ratio and wafer prices.

```bash
python3 models/gf_fill_model.py
python3 models/customer_mix_model.py
```


---

<!-- Chapter 19. Market Evidence: Demand, Conversion, Price & Bumping — docs/market-evidence.md -->

# Market Evidence: Demand, Conversion, Wafer Price and Bumping Cost

> **Status: Research note (22 December 2026).** Desk research on the open numbers in [`filling-a-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/filling-a-fab.md). No source answers any of them directly. Each section says what was found, what we infer, and what remains open. Chinese filings are our reading of the originals; dollar figures use approximate average exchange rates for the year (6.73 yuan in 2022, 7.2 in 2024, 7.25 in the first half of 2025).

## Summary

| Question | Our assumption | Evidence | Verdict |
|---|---|---|---|
| Do prototypes become production? | 12% of designs | About half of *paying custom-chip customers* at one design-service firm. Shuttle users are mostly academic | 12% is unproven; our estimate is nearer 4–5% |
| How long do products reorder? | One year | Most projects at the same firm were still shipping two to four years later | **Too cautious** |
| How many wafers do they buy? | 15 a year | About 530 per project at the same firm; about 150 per customer in its smallest tier | Probably low for commercial customers |
| Will volume customers pay $1,050 a wafer? | Tested as a case | That firm paid about $1,000, mostly for 65 nm and below | Possible for specialty processes, optimistic for plain 180 nm |
| What does bumping cost? | $110 per 200 mm wafer | About $145–$160, scaled from one high-volume supplier | Too low; small lots will cost more |
| **Is there enough demand?** | 1,716 paid tape-outs in year 2 | 40 and 54 slots on the two completed runs of the closest comparable shuttle | **The largest gap in the plan** |

## 1. Demand is the weakest number

**wafer.space** sells pooled GF180MCU runs, the closest public comparison to our product. [Run 1](https://github.com/wafer-space/ws-run1) carried 40 slots and [Run 2](https://github.com/wafer-space/ws-run2) carried 54. The public projects are mainly open-source, academic and test chips; 2 of the first run's slots and 11 of the second's are listed as private.

**Europractice**, serving universities and companies across many foundries, took [837 designs in 2024](https://europractice-ic.com/wp-content/uploads/2025/10/Europractice_ActivityReport2024_webversion.pdf), up 3%.

Our ramp assumes 1,716 paid tape-outs in year 2 and 10,500 in year 4: about 2 and 12.5 times Europractice's annual total. Faster, cheaper runs may bring in new designers, and these runs may have been limited by capacity or awareness. But nothing found shows demand at that scale.

**Demand for much smaller, cheaper designs is growing quickly.** Tiny Tapeout, at €70 a tile, took 2,684 designs in 2026 against 1,233 in 2025. All of them fitted on 17 chips, so they show interest rather than wafer volume. See [`ecosystem.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ecosystem.md).

### The price to beat

[wafer.space's Run 3](https://wafer.space/) lists 1,000 bare dies per slot:

| Slot | Die area | Standard price | Price per die |
|---|---:|---:|---:|
| Quarter | 4.9 mm² | $3,000 | $3 |
| Half | 9.9 mm² | $5,000 | $5 |
| Full | 20.1 mm² | $8,000 | $8 |

Our $2,500 buys 100 probed, packaged chips of 12.1 mm². Those are different products: theirs is bare die, with chip-on-board as an extra. But a customer who wants 1,000 parts already has a cheaper option. Theirs is slower: Run 3 closes in December 2026 and ships in the second quarter of 2027. **Our advantage has to be speed, testing and packaging, not price.**

## 2. Conversion: about half of serious customers, far fewer shuttle users

**Brite Semiconductor** designs custom chips and then supplies them in volume. Its [IPO inquiry response](http://qxb-pdf-osscache.qixin.com/AnBaseinfo/6ab5697da7d2b2065c4cbdd5ba77fe96.pdf) reports the share of each year's design customers who had bought production by the end of the reporting period:

| | 2020 | 2021 | 2022 |
|---|---:|---:|---:|
| Design customers who reached production | 59% | 57% | 49% |

These customers spent about $535,000 each on design in 2022, so they were already committed to a product. It also counts customers, not designs: in a [later response](http://file.finance.sina.com.cn/211.154.219.97:9494/MRGG/CNSESH_STOCK/2023/2023-10/2023-10-11/9563926.PDF) the company says about half of one major customer's projects went no further. Treat 50% as a ceiling.

Shuttle users are different. In Europractice's 2024 total, universities and research institutes in Europe made up 69% of designs and European industry 9%.

**Our inference:** if 9% of shuttle designs are commercial and half of those convert, 4–5% reach production. Our 12% would need about a quarter of all designs to come from committed commercial customers.

## 3. Products reorder for years

The same filing counts projects in production by the year their design was finished:

| Design finished | In production 2020 | 2021 | 2022 |
|---|---:|---:|---:|
| 2018 | 22 | 23 | 23 |
| 2019 | 23 | 22 | 19 |
| 2020 | 29 | 29 | 22 |

Our models count one year of orders. **A 4–5% conversion rate with three years of reorders gives about the same steady-state production as our 12% for one year.** The two errors roughly cancel in the long run, but the revenue arrives later. Section 7 shows what that does to the cash gap.

## 4. Order size is very uneven

Brite shipped 95,190 wafers (200 mm equivalent) for 179 projects and 91 customers in 2022: about 530 a project and 1,050 a customer. But 19 customers brought in 81% of production revenue. The 60 smallest averaged about 150 wafers, if they paid the average price.

This supports both sides of the argument in `filling-a-fab.md`: 1,000-wafer customers exist, and a few of them carry the business. It also suggests our 15 wafers is low for a commercial product.

## 5. Would they pay $1,050 a wafer?

- **Brite, a buyer of about 95,000 wafers a year, paid about $1,000** per 200 mm equivalent in 2022, a tight market. About two-thirds of its revenue was at 65 nm and below. Our open processes are 130–180 nm, which should sell for less.
- **Customers do prepay for scarce processes.** Tower took [$290M in prepayments](https://semiconductor-today.com/news_items/2026/may/tower-140526.shtml) in 2026 to reserve silicon photonics capacity. Tower is an established supplier with a process few others offer. We are neither yet.
- **Twenty-five such customers is a lot for a new fab.** At $1,050 they bring in $26M a year, about the same as SkyWater's entire legacy wafer-services revenue in FY2025, $25.2M ([`economics-benchmarks.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/economics-benchmarks.md)).

**Our reading:** $1,050 needs a differentiated process or a customer who values onshore or open supply. Plain 180 nm should be planned nearer the $600 case, where larger customers help little.

## 6. Bumping costs more than we assumed, and WLCSP still wins

SJ Semiconductor's [2026 prospectus](https://stockmc.xueqiu.com/202604/688820_20260415_S8Y4.pdf) gives audited average prices:

- **Wafer-level processing** (bumping, redistribution, wafer test and related steps): 2,349 yuan a wafer in 2024 and 2,597 in the first half of 2025, about $325–$360. We treat these as 300 mm wafers; scaled by area, that is about $145–$160 for 200 mm.
- **Wafer-level packaging, mainly WLCSP:** 0.150 yuan a chip in 2024 and 0.185 in the first half of 2025, about 2–2.5 US cents, across billions of chips.

These are prices at very high volume, and the first covers more than WLCSP bumping. No small-lot price was found. [`cost_per_die.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/cost_per_die.py) assumes $110 a wafer. Raising it for a 1,000-chip order at 50% yield:

| Bumping cost per 200 mm wafer | WLCSP direct cost per chip | QFN-48 |
|---:|---:|---:|
| $110 (current) | $2.34 | $3.93 |
| $330 | $2.87 | $3.93 |
| $550 | $3.39 | $3.93 |

**WLCSP stays cheaper than QFN even at five times our assumption.** Minimum lot charges and setup fees are not included and could change that.

## 7. What this does to the five-year cash gap

[`reorder_ramp.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/reorder_ramp.py) re-runs the ramp in [`ownership-and-early-loading.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ownership-and-early-loading.md) with 4.5% of designs reaching production, a first order one year after tape-out, and 85% of products still ordering each following year. Larger customers pay the lower, Asian-benchmark price. Production is capped at what a 5,000 wafer-a-month fab can make. These are assumptions informed by the evidence above, not measurements.

Five-year gap for the overseas fab, with the year it first breaks even:

| Scenario | Full demand | Half | A quarter | A tenth |
|---|---:|---:|---:|---:|
| v1: 12% reorder the same year, once | $59M (year 4) | $84M (year 5) | $113M (never) | $137M (never) |
| Evidence, 15 wafers a year | $89M (year 5) | $114M (never) | $134M (never) | $145M (never) |
| Evidence, 50 wafers a year | $77M (year 4) | $100M (year 5) | $126M (never) | $142M (never) |
| Evidence, 150 wafers a year | $73M (year 4) | $91M (year 5) | $114M (never) | $137M (never) |

"Never" means not within five years. The fab's fixed cost over the period is $140M.

- **Later reorders add $15–30M to the gap** even if every design arrives on schedule.
- **Demand matters more than reorders.** At a quarter of planned demand, no scenario breaks even within five years.
- **A tenth of planned demand is still a lot.** It is 1,050 paid tape-outs in year 4, more than Europractice handled in 2024. At that level shuttles and reorders cover almost none of the fixed cost.
- **The US fab does not break even within five years** in any evidence scenario: its gap is $220–259M at full demand.

## What this means for the plan

1. **Prove demand before anything else.** [`demand-test.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/demand-test.md) proposes four shuttles on bought wafers, for about $2M.
2. **Sell speed, testing and packaging.** Cheap 180 nm silicon is already on sale.
3. **Recruit commercial customers deliberately.** Conversion depends far more on who submits a design than on how many do.
4. **Raise more early cash, or start smaller.** With later, longer reorders the overseas five-year gap is $73–89M, not $59M, even if demand arrives in full.
5. **Do not count on $1,050 a wafer for plain 180 nm.**

## Still open

- Conversion on an open shuttle. Following up the two wafer.space runs would be the best evidence available.
- A quote for bumping 25 wafers, including setup and minimum charges.
- A named customer willing to say what they would pay a new fab, and what qualification they would need.


---

<!-- Chapter 20. Demand Test: Shuttles on Bought Wafers First — docs/demand-test.md -->

# Demand Test: Run Shuttles on Bought Wafers First

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [10-wafer runs on about 85 tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md).

> **Status: Proposal (December 2026).** A first phase that tests demand before anyone commits to a fab. It answers row 9 of the [`v2-disagreement-map.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/v2-disagreement-map.md) and the main risk in [`market-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/market-evidence.md). Costs come from [`models/demand_test.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/demand_test.py). The pass marks are our proposals, not industry standards, and no foundry has quoted these terms.

## Why own a fab at all

**Because an open fab can publish what a commercial foundry normally will not:** full process recipes, wafer histories, in-line measurements, yield and defect data, and failed experiments. Researchers could change a step on a real production line and publish the result. [`vision.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/vision.md) argues that this openness is also what would make the fab learn faster. Buying wafers does not deliver it.

This document does not argue against a fab. It separates two questions that need different evidence: **will enough people buy chips, and who will pay for open process research?** The first phase tests both.

## The proposal

Sell the product we plan to make, on wafers bought from an existing foundry. Run **four shuttles in the first year**, then spend the second year seeing who comes back. The whole test costs **about $1.6–2.1M**, against $28M a year to keep the overseas fab open.

It tests whether people buy, at what price, and whether they reorder. Bought wafers cannot deliver an under-30-day turnaround or open process data, so those need their own checks (below). Alongside the shuttles, run one open process experiment from [`experiments.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/experiments.md) at a partner lab. Its cost is not in the figures here: the hosted model budgets about $45,000 for measurement and $35,000 for independent replication per run, plus masks and wafers.

## Timeline

| Months | What happens |
|---|---|
| 0–3 | Sign foundry terms, open the intake pipeline, publish the tile and carrier, take paid reservations for run 1 |
| 3, 6, 9, 12 | Four runs close, one a quarter |
| 7–18 | Chips ship, about four to six months after each run closes |
| 9–24 | Follow every customer: does it work, do they revise, do they order more? |
| 12 | **Gate 1:** move to monthly, then weekly, bought shuttles? |
| 24 | **Gate 2:** start fab diligence? |

## What it costs

Four runs of 25 wafers at $1,500 a wafer, $350,000 of setup and $650,000 a year of overhead (the hosted-shuttle figures in [`assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/assumptions.json)), less slot sales:

| Paid designs per run | Standard masks, $2,500 a slot | Standard masks, $1,000 a slot | Rush masks, $2,500 a slot |
|---:|---:|---:|---:|
| 0 | $1.97M | $1.97M | $2.11M |
| 20 | $1.81M | $1.93M | $1.95M |
| 42 | $1.64M | $1.89M | $1.78M |

Most of the cost is people, so a poor result costs little more than a good one. At $2,500 a slot, a run covers its direct cost at **41 paid designs** with standard masks ($40,000) and 59 of the 60 slots with rush masks ($75,000).

> **Corrected 22 December 2026.** This section used to assume 4-in-1 masks with up to 42 designs a run. Only about 14 tiles fit on a mask shared by four layers, so those figures were wrong. See [`mask-shop-first.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop-first.md).

## What it measures

| Question | How | Our plan needs |
|---|---|---|
| Will enough people buy? | Paid designs per run, not sign-ups | 42 a run |
| What will they pay? | Offer different prices in different runs | $2,500 a full slot |
| Who are they? | Share with a commercial product in mind | About a quarter, for 12% conversion |
| Do they come back? | Second tape-out, and paid production orders | 12% to production, or 4–5% with repeat orders |
| **Is speed worth paying for?** | Refundable deposits for a 30-day service at a higher price | Enough to justify a fab below the levels in the next section |
| **Who will pay for openness?** | Written commitments from funders, universities and tool makers; use of the first published dataset | The yearly cost in "What openness costs" |
| Which package? | Let customers choose module, WLCSP or bare die | A clear default |

**Conversion can be measured roughly.** With 120 paid designs and a pass mark of 10 production customers, a true 12% rate passes 92% of the time and a true 4.5% rate passes 4%. With 60 designs, the wrong answer comes up about one time in seven. Some production orders will come after month 24, so a miss is weaker evidence than a pass.

## When a fab is cheaper than buying

A fab replaces bought masks and wafers with fixed cost. It is cheaper than buying only above a certain volume:

| What the merchant foundry charges | Designs a year, overseas fab | Designs a year, US fab |
|---|---:|---:|
| Rush masks, $1,500 a wafer | 7,800 | 17,000 |
| Rush masks, $1,000 a wafer | 11,000 | 24,000 |
| Standard masks, $1,500 a wafer | 9,900 | 21,500 |
| Standard masks, $1,000 a wafer | 15,600 | does not fit |

This assumes each design brings about 1.7 production wafers a year. It ignores purchase price, qualification and ramp-up losses, all of which raise the bar. **Europractice handled 837 designs in 2024.**

There is a step in between: own the mask shop and keep buying wafers. That pays at a lower volume and saves weeks, but it makes the fab itself harder to justify on cost ([`mask-shop-first.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop-first.md)).

Large wafer contracts can stand in for designs. With 2,000 designs a year, the overseas fab needs about **22,000 to 24,000 contracted production wafers a year** if the merchant price is $1,500, or about twice that at $1,000.

**So a fab will not pay for itself on wafer cost for a long time.** It has to be justified, and funded, by what only an open fab can do.

## What openness costs

Below those volumes, the extra cost of owning is the price of openness. For wafers at $1,500:

| Designs a year | Overseas fab, a year | US fab, a year |
|---:|---:|---:|
| 500 | $29–30M | $66–67M |
| 1,000 | $27–28M | $64–65M |
| 2,000 | $23–25M | $60–62M |
| 4,000 | $15–19M | $52–56M |

**This is the number to put in front of funders:** roughly $25–30M a year for an open overseas fab in its early years, less whatever anchor wafer contracts and faster service bring in. **Update:** adding tool replacement and an open-data team raises this to about $35–40M in Southeast Asia for a 5,000-wafer fab. The 85-tool fab we now plan needs about $27–47M a year to run there ($29–49M net support in year 1), and more elsewhere ([`public-fab-budget.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/public-fab-budget.md)). For scale, our sovereign-fab model already assumes $20M a year of public and philanthropic operating support, for a larger fab ([`assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/assumptions.json)).

Funders will ask what that buys that a partner lab cannot. The answer should be specific:

| | Bought wafers | Partner lab | Our own fab |
|---|---|---|---|
| Open designs and test-chip measurements | Yes | Yes | Yes |
| Publish an experimental step | Rarely | Usually | Yes |
| Publish the full production flow | No | Partly: research flows, not production | Yes, if we hold the rights |
| Wafer history and yield data at volume | No | Small numbers | Yes |
| Others can change a step and rerun it | No | Limited by lab access | Yes |

This table is our expectation, not a survey. Terms vary and need checking with each foundry and lab.

**Owning the building is not enough.** A bought fab usually comes with the seller's process under licence, and customers' designs stay confidential. To publish recipes we need the right to do so written into the purchase, or a process developed openly from the start. This belongs on the diligence list from day one. Export-control rules also need checking before process details are published.

## Proposed gates

**Gate 1, month 12: more frequent bought shuttles.** All three:

- 120 or more paid designs across the four runs;
- at least a quarter from commercial teams;
- the last run at 41 or more paid designs, enough to cover its direct cost with standard masks.

**Gate 2, month 24 or later: start fab diligence.** Any one route, or a mix that covers the yearly cost:

- **Openness:** multi-year commitments from public or philanthropic funders covering the cost of openness, with publication rights secured for the process; or
- **Volume:** a paid run rate of 2,000 designs a year and signed contracts for about 25,000 production wafers a year; or
- **Speed:** deposits for a 30-day service that cover the same gap.

**If the four runs bring in fewer than 60 paid designs,** the shuttle business does not support a fab. The research case may still stand, but it would need to be funded as a research facility, not as a foundry with customers.

## Work with existing shuttles

[`ecosystem.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ecosystem.md) describes the shuttles, institutes and university labs already doing parts of this, and suggests selling one of the four runs as a faster, higher-priced service.

wafer.space, Tiny Tapeout and ChipFoundry already serve these customers. A joint run would cost less, avoid splitting a small market, and start with an existing customer base. Before planning our own runs we should ask them three things: whether their runs were limited by demand or by slots, how many customers want production, and whether they would share a pilot.

## What is not known

- Real merchant terms for a buyer our size, including minimum orders and the right to resell slots.
- Whether a foundry would allow a shared production reorder on shuttle masks.
- What a 30-day turnaround is worth to a customer.
- Who would fund open process research at this scale, and for how long.
- Which fabs for sale come with a process we would be allowed to publish.

```bash
python3 models/demand_test.py
```


---

<!-- Chapter 21. Mask Shop First: Own the Masks, Rent the Line — docs/mask-shop-first.md -->

# Mask Shop First: Own the Masks, Rent the Wafer Line

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [10-wafer runs on about 85 tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md).

> **Status: Option under study (December 2026).** Early planning, not a decision. Costs come from [`models/mask_shop_model.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/mask_shop_model.py) and the estimates in [`mask-shop.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop.md). Foundries have accepted outside masks under contract, but none has agreed to use ours, and nobody has quoted for a tool.

## The idea

Between buying everything and owning a fab there is a middle step: **make our own masks, and run them on an existing foundry's line.**

- **It saves time.** Our masks would be ready in about 4 days including shipping, against 21–35 days bought.
- **It costs far less than a fab.** We estimate $4–12M to set up, against $150–300M to buy and modernize a fab.
- **It still helps if we build a fab later,** and other labs could use the masks before then.

**It does not make chips cheap straight away.** Whether it saves money depends on volume and on what we would otherwise pay for masks.

## When it beats buying masks

A run needs about 20 new plates for 42 paid designs. Reused layers work with bought masks too, so both sides count 20.

**Our newer [process flow](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md) needs 25.** The plates a year below do not change, but each run uses more, so the runs and designs a year to break even fall by a fifth. Mask costs a design rise by about a quarter. We have not redone the tables.

| Price of a bought mask | Break-even, plates a year | Runs a year | Designs a year |
|---|---:|---:|---:|
| $1,600 (180 nm, standard service) | 2,500–3,100 | 126–155 | 5,300–6,500 |
| $2,400 (180 nm, rush) | 1,430 | 71 | 3,000 |
| $3,000 (130 nm, blended) | 1,080 | 54 | 2,300 |

The lower figure in a range is a used ALTA writer, the higher a new Mycronic SLX. **Against rush service, which is the fair comparison if speed is the goal, the shop pays from about 3,000 designs a year.** Tiny Tapeout closed 2,684 designs in 2026, but those are small and many share one chip.

## Three ways to run the same shuttles

Masks and wafers for each paid design, with each option's yearly fixed cost included:

| Designs a year | Buy both, $1,600 masks | Buy both, $3,000 masks | **Own masks, buy wafers** | Own masks and fab |
|---:|---:|---:|---:|---:|
| 1,092 | $1,655 | $2,321 | **$3,608** | $28,624 |
| 2,184 | $1,655 | $2,321 | **$2,372** | $14,567 |
| 4,200 | $1,655 | $2,321 | **$1,938** | $7,980 |
| 10,500 | $1,655 | $2,321 | **$1,457** | $3,498 |

This uses the new SLX, wafers at $1,500, and shuttles only. Packaging is extra and the same for all. Production orders would lower the last column, because they help fill the fab.

**Owning the mask shop makes the fab harder to justify on cost.** The shop captures most of the saving on masks, so the fab must pay for itself on cheaper wafers alone. That takes about **11,400 designs a year** with production orders as planned, or 26,700 wafers a year from any mix of customers. The case for a fab would rest on speed, open data and process research.

## What it does for turnaround

Days from a run closing to chips, with 24 mask layers:

| Masks | Mask days | Line at 2 days a layer | Line at 0.75 days a layer |
|---|---:|---:|---:|
| Bought, standard | 35 | 89 | 59 |
| Bought, rush | 21 | 75 | 45 |
| **Ours, shipped to a partner** | **4** | **58** | **28** |
| Ours, in our own fab | 2 | 56 | 26 |

**At a normal line pace, our own masks are what bring a rented line under 60 days.** Owning the fab as well saves only two more days, unless it also runs faster or has shorter queues. These figures leave out waiting for a slot on the partner's line, which could be the longest step.

## Would a foundry run our masks?

**Probably some would, if we pass their checks. The idea is not unusual, but we would be an unusual supplier.** Published contracts show foundries accepting masks made elsewhere:

| Foundry and customer | What the contract says about masks |
|---|---|
| [ASMC, for Monolithic Power, 2001](https://www.sec.gov/Archives/edgar/data/1280452/000119312504183868/dex105.htm) † | The customer supplies masks that meet ASMC's specification. Lots start only once they pass. |
| [Sony, for Lanstar, 1996](https://lawinsider.com/contracts/9oijjFSgwVz) | The customer "shall provide Sony with a full reticle set compliant with Sony's requirements" |
| [A seller of UMC wafers, for Pixelplus, 2005](https://contracts.onecle.com/pixelplus/united-microelectronics.mfg.2005.11.22.shtml) | The customer may deliver a mask set if the seller agrees, or pick a mask shop that "meets Seller's qualifications" |
| [X-FAB, for Power Integrations, 2010](https://lawinsider.com/contracts/aHVQiZjPDCv) | X-FAB makes or buys the masks. If price or quality is not acceptable, the customer can name the vendor. |
| [TSMC, for Altera, 1995](https://www.sec.gov/Archives/edgar/data/0000768251/000089161895000470/0000891618-95-000470.txt/seq-5) † | The customer picks from TSMC's list of acceptable mask vendors |
| [GlobalFoundries, for Everspin, 2014](https://www.sec.gov/Archives/edgar/data/1438423/000119312516706479/d180963dex1020.htm) † | GlobalFoundries orders from a qualified mask maker "unless otherwise agreed" |

† Read as search excerpts, not in full.

**What this does not prove.** These deals are 12 to 30 years old. They are individual contracts, mostly with companies buying production wafers, and the masks probably came from established suppliers. We found no foundry's current public policy either way.

**Research fabs are the easier start.** UCSB's Nanofab tells industrial users of its steppers, including an ASML PAS 5500/300, to [get quotes from mask vendors themselves](https://wiki.nanofab.ucsb.edu/wiki/Stepper_Mask-Making_Guidelines_(Generic)). It is not a 180 nm chip line, but it could show that our masks print correctly.

**We would need data from the foundry, too.** A usable mask carries the foundry's alignment marks and test structures, and usually its corrections to the pattern. In the TSMC contract, TSMC sends some of this straight to the mask vendor. We would probably have to sign for it as a mask supplier and could not publish it.

**A way to earn approval, in steps:**

1. Measure our masks against a commercial supplier's, using an independent lab.
2. Print them at a research fab.
3. Ask a foundry to run **one coarse layer** of ours, in a lot where some wafers use the commercial mask for the same layer.
4. Move to critical layers, then full sets.

Each step needs a foundry's time and wafers, so expect to pay for it. We found no public figure for how long approval takes.

**If no foundry agrees,** the shop could still serve labs, or an approved mask maker could sell us faster service. That second route might capture much of the time saving without owning a tool.

## Bringing up an old mask writer first

This is a good first hardware project: it tests reviving an old tool, writing open control software, and running a mask shop, all without a fab.

1. **Start with a Heidelberg DWL-type writer,** ideally one still running. Write open control software, then publish measured line widths and placement errors. Its masks suit university labs, sensors and coarse chip layers. **It is not accurate enough for the critical layers of 180 nm chips** ([`mask-shop.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop.md), Section 2).
2. **Then try an ALTA-type writer,** which is accurate enough. Its argon laser tubes are discontinued. The prize is a modern solid-state laser and new controls. We do not know whether anyone has done this, and it is a hard optics project.

A web search in December 2026 turned up used DWL200 and ALTA 4700i listings without prices. We have not contacted a seller.

**A writer alone is not a mask shop.** Developing, etching, cleaning, inspection and placement measurement make up much of the $3–5M estimate for a used set-up.

## Could it live by selling masks?

Only at volume. With no chips of our own, it would need to sell about 1,400 plates a year at $2,400, or 2,500–3,100 at $1,600. Selling spare capacity to labs could still help cover costs.

## A correction: 4-in-1 masks are not a cheap shortcut

Earlier versions of our model priced 4-in-1 masks, which put four layers on one plate, at $400 a design. That was wrong. Each layer gets only a quarter of the plate, so about **14 tiles fit, not 63**. The mask cost is about **$1,870 for each paid design**, no better than a full set at rush prices.

They still suit a small pilot, because the bill for the run is much smaller: $16,800 of masks instead of $40,000–75,000.

## What would rule this out

- **No foundry will approve us as a mask supplier,** or approval takes too long or costs too much. This is the first thing to ask.
- **The partner's queue is longer than the days we save.**
- **Bought masks are cheap and quick enough.** We need real quotes at our volume.
- **An old writer cannot hold its accuracy,** or costs more to revive than a refurbished one.

## Questions to ask first

**A partner foundry:** Do you accept masks from outside suppliers today, and which ones? What would a new supplier have to show, how long does that take, and what does it cost? Would you give a mask supplier your alignment marks and pattern corrections? Would you try one coarse layer first? What does a priority slot cost, and how long is the queue?

**A mask supplier:** What do 26 plates cost, on standard and rush service, if we order every week? **What is the fastest you could deliver, and at what price?** Which foundries have approved you?

**Labs with an old writer:** Is it running? What fails most often? Would you share a machine, or your logs?

```bash
python3 models/mask_shop_model.py
```


---

<!-- Chapter 22. The Low-Cost Silicon Ecosystem: Labs, Institutes & Shuttles — docs/ecosystem.md -->

# The Low-Cost Silicon Ecosystem: Labs, Institutes and Shuttles

> **Status: Research note (22 December 2026).** Desk research from public sources, with links. We have not yet spoken to any of these organizations about this plan. German and Indian sources are our reading of the originals. Shipping dates in the future are the operators' own estimates.

## The problem we are trying to solve

**AI will let many more people design chips. They need somewhere affordable to get them made.**

A new fab is one possible answer, not the goal. University labs, public institutes and shared shuttles already serve parts of this need. This chapter asks what each does well, what is still missing, and which gaps actually need a fab.

## What we found

1. **Trying out a chip design is already cheap.** Tiny Tapeout sells a small tile for €70.
2. **Demand for that is growing fast.** Tiny Tapeout took 2,684 designs in 2026, up from 1,233 in 2025.
3. **Those designs need very little silicon.** All 2,684 fitted on 17 chips, so they cannot fill a fab or pay for one.
4. **The wait is the biggest unsolved problem.** People wait roughly 6 to 13 months. Fab processing seems to explain only part of it.
5. **Open process research nearly always has public money behind it.** The closest match to our fab gets about half its budget as core government funding.

## Who does what

| | Who they serve | What the user gets | Who pays | What is missing |
|---|---|---|---|---|
| **Tiny Tapeout** | Learners, hobbyists, first designs | A small tile on a shared chip | Users and sponsors | Speed; room for larger designs |
| **wafer.space, ChipFoundry** | Small teams, open-source projects | A whole die, tens to 1,000 parts | Customers | Speed; test and packaging included |
| **IHP (Germany)** | Researchers, specialist companies | 130 nm chips, open design kit | About half core public funding | Price; speed; published recipes |
| **SCL Mohali (India)** | Students in a national program | Packaged 180 nm chips | Government | Access from outside the program |
| **University labs** | Researchers, start-ups | Time on the tools | Fees, universities, grants | A stable process that yields finished chips |
| **Hacker Fab** | Students, tool builders | Plans for low-cost tools, simple transistors | Universities, volunteers | Useful circuit density |

## Demand: many small designs

Our [`market-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/market-evidence.md) looked at whole-die shuttles and found little demand. Tiny Tapeout shows a different picture at a much lower price. These totals come from its [public shuttle table](https://tinytapeout.com/runs/), counted by the year each shuttle closed:

| Year | Designs | Shuttles |
|---|---:|---:|
| 2023 | 417 | 3 |
| 2024 | 957 | 5 |
| 2025 | 1,233 | 5 |
| 2026 | 2,684 | 17 |

It [expects about 4,000 next year](https://tinytapeout.com/news/orconf-2026/). The totals include a few test shuttles, and some designs were sponsored or free, so this is not a count of paying customers.

**This fits our belief that AI will bring in new designers, but does not prove it.** Workshops, competitions and more frequent shuttles could explain the growth too.

**It does not support our volume plan.** If every 2026 design had bought one €70 tile, that would be about €190,000, before circuit boards. Our plan needs 10,500 customers a year paying $2,500 each. Whole-die shuttles have so far filled 40 to 54 slots a run.

**Tiny Tapeout is also a customer.** Six of its 2026 shuttles are on wafer.space's third run. A service that combines hundreds of small designs into one die is a natural buyer for any fab we support.

## Price: what a first chip costs today

| Route | Price | What it buys |
|---|---:|---|
| Tiny Tapeout | [€70 a tile](https://tinytapeout.com/specs/analog/) | A small digital design; board extra |
| wafer.space | [$3,000](https://wafer.space/) | 4.9 mm², 1,000 bare dies |
| **Our plan** | **$2,500** | **12.1 mm², about 149 tested bare chips (10-wafer run; 203 at mature yield)** |
| IHP open runs | [€1,000–1,500 per mm²](https://wiki.f-si.org/images/archive/a/a7/20260705212128!IHP_openPDK_and_open-silicon_MPW-_Pushing_Open-Source_EDA_tools_to_productive_chip_design.pdf) at the low end | Typically 40 bare dies |

At €1,000 per mm², a die our size would cost about €12,000 at IHP. Our price would be far lower, but **ours is a model and theirs is a price list.** The gap is a reason to check our costs, not a proven advantage.

## Speed: the clearest gap

Time from a shuttle closing to boards shipping, from the same Tiny Tapeout table:

| Shuttles | Process | Time to ship |
|---|---|---:|
| Four shipped, closed 2023–24 (TT04–TT07) | SkyWater 130 nm | 7.5–8.5 months |
| TT08, delayed when Efabless closed | SkyWater 130 nm | 15 months |
| Two closed June 2026 (estimate) | GlobalFoundries 180 nm | 6 months |
| Five closed May–November 2026 (estimate) | SkyWater 130 nm | 7–10 months |
| Two closed in 2026 (estimate) | IHP 130 nm | 12–13 months |

**At IHP, the line itself seems to be the smaller part of the wait.** Its [fact sheet](https://health-science-atlas.innohub13.de/files/pdf/FactSheet_IHP_n.pdf) gives about 12 weeks from receiving a design to shipping diced chips, at roughly two days per mask layer. Tiny Tapeout's two 2026 IHP shuttles expect chips after 9 and 11 months. The fact sheet is a few years old, so the two may not be directly comparable. The rest could be queues, preparing shared masks, lot priority or shipping. We do not know which.

**That is worth finding out before buying a fab.** If most of the wait is queueing and logistics, paying for priority on an existing line could remove much of it. A 30-day turnaround would still need a faster line than IHP's.

For someone iterating with AI, this matters more than the price. A design that takes days to draw and ten months to test gets about one try a year.

## Public institutes: the closest match to our fab

**IHP** in Frankfurt (Oder) runs a 200 mm, 130 nm line around the clock and publishes an open design kit. In 2025 ([annual report](https://www.ihp-microelectronics.com/fileadmin/images/mediathek/annual_reports/annualreport_ihp_2025.pdf), [accounts](https://www.ihp-microelectronics.com/fileadmin/user_upload/Jahresabschluss_2025.pdf)):

| | |
|---|---:|
| Budget | €72.6M |
| Core government funding | €34.9M (48%) |
| Public project grants | about €21M (29%) |
| Industry and technology transfer | €16.5M (23%) |
| Average staff | 366 |
| Shared runs | 10 |
| Outside partners using its services | about 50 |

- **Our cost of openness is realistic.** [`public-fab-budget.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/public-fab-budget.md) estimates about $27–47M a year to run our 85-tool fab in Southeast Asia ($29–49M net support in year 1). IHP's core funding, about $40M, is in the same range, and IHP says it does not cover the full running of the facility. IHP also pays for research departments we may not need, so its total is not a like-for-like cost.
- **Free runs drew modest numbers.** Six free open-source runs from May 2024 to September 2025 took 95 submissions. Three were Tiny Tapeout chips, which carried 723 designs between them.
- **It is already very open.** Designs on its open runs must be published, along with measurements, though we [found no clear chip measurements](https://github.com/universalfoundries/universalfoundries/blob/main/docs/public-value-evidence.md) in the run repositories. Its [process specification](https://github.com/IHP-GmbH/IHP-Open-PDK) gives the order of the main steps, layer thicknesses and pass limits. It does not give the recipe settings needed to run those steps.

**SCL Mohali**, a government 180 nm line, makes chips for India's student design program. It has handled [122 submissions from 46 institutions over six shared runs](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jan/doc2026117760001.pdf), with 56 chips delivered by January 2026.

## University labs: where process research happens

University labs mostly sell time on tools. Users make their own devices, and the lab does not promise a finished chip.

| | Size | Money |
|---|---|---|
| [US national network](https://nnci.net/sites/default/files/reports/NNCI%20CO%20Annual%20Report%202026%20Final%20(For%20Web).pdf), 16 sites | 15,263 users; 2,128 from industry | $56.6M a year in user fees |
| [Berkeley NanoLab](https://nanolab.berkeley.edu/public/process/reports/NanoLab_Overview_Aug2024.pdf) | About 350 researchers a year, about 80 of them from companies | $5M a year, reported as fully recovered from fees, over half from industry |
| [NIST NanoFab](https://nvlpubs.nist.gov/nistpubs/jres/125/jres.125.009.pdf) | 374 users in 2017–18 | About $9M a year, roughly half subsidized; new equipment funded separately |

- **Company users help pay for open labs.** At Berkeley, companies are about a quarter of researchers and over half of cost recovery.
- **They already publish processes.** Berkeley has published [reports on its own CMOS process](https://nanolab.berkeley.edu/public/process/baseline/baseline.shtml) for decades. What nobody we found offers is a full recipe from a line making chips for customers, with its yield data. The closest we found is a [2005 thesis](https://repository.rit.edu/theses/7154/) that gives nearly every implant and many test results for a 0.18 µm process, but leaves out some of the heat steps.
- **Flexibility and reliability conflict.** Labs let users change steps freely. A chip service needs a process that never changes. Our plan promises both on one line and has not explained how. One answer is to keep a frozen process for chips and split off separate wafers for experiments.

[Hacker Fab](https://docs.hackerfab.org/home), started at Carnegie Mellon, goes further: ten sites build their own tools from open plans. In March 2026 eight students reported [transistors with 5 µm gates at 94% yield](https://docs.hackerfab.org/home/processes/current-fab-capabilities/march-2026-update). That is far too large for the chips we have in mind, but it is a cheap place to learn and to test tool ideas.

## Which gaps need a new fab?

| Gap | Can we work on it without a fab? | Does it need our own fab? |
|---|---|---|
| Cheap first designs | Yes: support Tiny Tapeout | No |
| Tested, packaged small batches | Yes: on bought wafers | No |
| Shorter waits | Partly: priority lots, more frequent runs | Perhaps, for 30 days |
| Changing a process step | Yes: university labs and IHP | No, at small scale |
| A full production recipe with yield data | Only if a partner agrees | Probably |
| Low prices at volume | Yes: existing foundries sell wafers cheaply | Only above about 7,800–9,900 designs a year ([`demand-test.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/demand-test.md)) |

**The best case for a fab is the open production recipe, and possibly speed.** Cost alone needs far more volume than exists today. The rest can start now, with others.

## What this suggests

1. **State the goal as access, not ownership.** Success is more people getting working chips, sooner and for less, whoever runs the line.
2. **Find out where the months go.** Ask Tiny Tapeout, wafer.space and IHP to break down one shuttle's calendar, and get a price for priority wafers. This is cheap and could change the plan.
3. **Add speed to the demand test.** Sell one run in [`demand-test.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/demand-test.md) as a faster, higher-priced service.
4. **Run the first process experiment at an existing lab.** Several in [`experiments.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/experiments.md) suit a university lab or IHP.
5. **Build the steps between.** Someone who succeeds with a €70 tile next needs a few hundred packaged chips. That step is thinly served and does not need a fab.
6. **Keep the fab as a later choice,** triggered by volume, by a funder paying for openness, or by proof that speed needs our own line.

## Questions for these organizations

- **Tiny Tapeout:** How many designs are paid for? How many people come back, and how many want a larger chip? How many used AI tools?
- **wafer.space and ChipFoundry:** Are runs limited by demand or by slots? What would halve the wait?
- **IHP:** What limits the number of open runs? Would it host an outside process experiment, and what could be published?
- **University labs:** Could one add a layer to finished wafers from a commercial foundry, and publish the full recipe?

## What we did not cover

Taiwan's, Japan's, Korea's and Canada's public chip-access programs, imec, CEA-Leti, NY CREATES and Japan's Minimal Fab all deserve the same treatment. We also have no evidence yet on how many current shuttle users rely on AI to design.


---

<!-- Chapter 23. The Plan: A Small Fab Built from Used Tools — docs/used-tool-fab.md -->

# Building the Fab from Used Tools

> **Status: Draft (updated 25 December 2026).** The cost of our 85-tool, 180 nm fab built from used 200 mm tools in an existing cleanroom, from [`models/used_tool_fab.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/used_tool_fab.py), with a new cleanroom compared alongside. Standard runs are 10 wafers, and express runs 5, up to 360 a year in all ([`speed-curve.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md)). This is our main plan, used in [`public-fab-budget.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/public-fab-budget.md) and walked bay by bay in [`fab-walkthrough.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-walkthrough.md). Two AI reviews found our first estimate, $139–393M for a new building, much too low. No fab engineer has checked it, and we have no quotes.

## What we found

1. **In an existing cleanroom, opening would cost about $213–671M** in Southeast Asia at today's staffing and speed, including running costs during a three- to five-year refit. Building a new cleanroom adds $84–224M, to **$297–895M** over four to six years.
2. **If AI does most of the desk work, opening falls to about $178–574M** in an existing cleanroom ($250–779M in a new one), and the yearly running cost from **$27–47M** to **$22–43M**. That case has [61 to 91 staff](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai).
3. **AI narrows the gap between places, but does not close it.** With AI, an existing cleanroom in the US costs **$186–607M** to open, close to Southeast Asia, but about $15–17M more a year to run.
4. **What AI does not cut is things:** tools, buildings, power and gases. These become almost the whole budget.
5. **The extra spare parts that protect 30-day runs are left out of the totals below** (+$3.1–9.6M to open and +$0.48–1.29M a year in our [first spare-parts estimate](https://github.com/universalfoundries/universalfoundries/blob/main/docs/spare-parts.md)). Our 85-tool simulation assumes shelf spares or donor machines so rare, multi-week outages last one week instead of three ([`small-fab-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md)). Without them, meeting the same turnaround takes 91 tools ($218–690M to open).

## Why this size

We found [no suitable running fab for sale](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-shortlist.md) at our size. Our 10-wafer runs use only 300 customer wafers a month at 360 runs a year — a fifth of the 1,500 wafers a month our earlier 50-wafer plan needed — **but we still buy 85 tools** because keeping at least two tools in every separated group, plus a third in the tightest queues, is what prevents breakdowns from stalling a 30-day run ([`fifty-chips-thirty-days.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fifty-chips-thirty-days.md), [`small-fab-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md)).

At 18 new plates a run for 3.3 V chips, **one mask writer can supply up to 416 runs a year** (or 326 runs if every run uses all 23 new plates of our [all-voltage flow](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md)), so the 85-tool wafer line sets the 360-run limit.

360 runs carry about **15,100 full-size designs a year** at 70% fill, more than twice our plan's five-year average of about 6,800. Small-to-medium production orders (`100` to `35,000+` chips) can ride empty shuttle slots and background 25-wafer cassettes in the same line ([`product-ladder.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/product-ladder.md)), while **large volume orders still go to a partner fab.** Our process should match theirs closely enough to transfer.

## Our own open process

**We will develop our own process, not license one,** because a process anyone can study and improve is the point of the project. The small fabs we compared mostly licensed theirs, and one of our reviews reports that Angstrem-T in Russia, which also bought used tools, went bankrupt before reaching the process it planned. So this is our largest technical risk, and we plan for it with a longer build and $20–50M to prove the process.

It is also where AI could help most: planning experiments, reading measurements and tuning recipes. Publishing as we go lets others help too.

**We learn from many sources and follow no single one.** Public design kits, papers, patents and theses tell us what has worked elsewhere. Where they disagree, we test. [How this becomes our own process](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md#how-this-becomes-our-own-process) sets out the steps, and the [first experiment](https://github.com/universalfoundries/universalfoundries/blob/main/docs/first-experiment.md) could run at a university lab before we own a fab.

The first draft of the process flow lists 146 steps and 27 mask plates, for transistors from 1.8 to 10 V. A [second draft](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md) needs 130 steps and 24 plates, and 3.3 V-only runs need 114 steps and 19 plates (18 new). Our earlier 82-tool reference list was sized for 50-wafer runs by cost alone, taking [90 to 111 tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/optimized-plan.md) to bring nine runs in ten back within 60 days. Moving to **[85 tools with spare parts](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md)** brings nine 3.3 V runs in ten back in 33 days in our simulation with [10-wafer runs](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md), or 28 with 5-wafer express runs. Standard runs with every voltage take 43 to 48.

## What AI would change

**We used to plan on a tenfold cut, to 19 staff. That is not practical.** People still have to repair old tools and keep the site safe. So we now [count by role](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai): AI does nine tenths of the desk work, robots load the tools, and the repair and safety people stay. That leaves 61 to 91 staff, two to three times fewer than today. We assume the build speeds up by the same ratio, to about 1 to 2.4 years.

No fab has shown this yet. Desk work is where the evidence is best:

| Work | Reported gain | Source |
|---|---|---|
| Designing a Linux-capable processor | 12 hours, by AI agents | [Design Conductor](https://arxiv.org/abs/2605.05170), its authors, describing earlier work |
| Finding a deep etch recipe | 13 experiments, not 200+ | [SandBox Semiconductor](https://sandboxsemiconductor.com/research/case-studies/optimizing-high-aspect-ratio-channel-etch), a vendor |
| Collecting materials data in a self-driving lab | At least 10 times more | [NC State](https://www.sciencedaily.com/releases/2025/07/250714052105.htm), compared with earlier self-driving labs |
| Finding an etch recipe in a simulated contest | Half the cost | [Lam Research, *Nature*, 2023](https://www.nature.com/articles/s41586-023-05773-7) |

**Expect funders to raise the last one.** It is the most careful comparison with human engineers, and it found a twofold gain, with people starting the work and algorithms finishing it. It predates today's AI agents. We found no fab that has cut staff this way.

| $M | Operating staff | To open | Each year after |
|---|---:|---:|---:|
| **Southeast Asia, existing cleanroom, today** | 189 | **213–671** | **27–47** |
| **With AI** | 61–91 | **178–574** | **22–43** |
| With AI, and labor-heavy capital cheaper by the same ratio | 61–91 | 137–477 | 22–43 |
| **Southeast Asia, new cleanroom, today** | 189 | 297–895 | 27–47 |
| With AI | 61–91 | 250–779 | 22–43 |
| **United States, existing cleanroom, today** | 189 | 265–785 | 54–74 |
| **With AI** | 61–91 | **186–607** | 36–61 |

Operating staff are the middle estimate from our [staffing model](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md) for 85 tools running 360 ten-wafer runs a year (five-wafer runs need the same number); the build-phase running allowance in "To open" keeps our larger 270-staff budget scaled by tools, and the open-data team ($2–4M a year) stays funded in every row. The smaller AI crew goes with the low end of each cost, and the larger with the high end. "Labor-heavy" means refurbishing and installing tools, design and permits, and proving the process. It is an upper bound, because those lines include parts, freight, fees and test wafers.

**Some limits are physical, not human:**

- Even a 5-wafer lot spends hours heating and cooling in each furnace. Turnaround improves by removing queues and setup delays, not by shortening every step.
- Standard lifetime tests run about 1,000 hours, or six weeks, and a failed test starts again.
- Used tools have to be found, shipped and installed, and even an existing cleanroom takes time to refit. With AI we allow about 1 to 2.4 years, not three to five.
- Answering a toxic-gas release safely takes about five trained people. The AI case has 6 to 12 repair people on every shift, who would double as that team ([`fab-staffing.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md)).

A slower build costs more. With AI, each extra year before opening adds about $11–28M in Southeast Asia.

## Where the money goes

| Item | Existing cleanroom, $M | New cleanroom, $M |
|---|---:|---:|
| Used tools (85) | 10–32 | 10–32 |
| Refurbishing them | 5–32 | 5–32 |
| Moving and installing | 21–42 | 21–42 |
| First spare parts | 5–15 | 5–15 |
| Gas and chemical systems | 12–36 | 12–36 |
| Cleanroom (25,500–35,600 sq ft) | 6–31 | 25–89 |
| Water, power and waste treatment | 5–18 | 20–51 |
| Building | 5–16 | 20–45 |
| Site, design and permits | 2–9 | 8–25 |
| **Fab** | **72–231** | **127–368** |

The rest of the $167–507M capital budget ($237–698M for a new cleanroom) is the mask shop ($12–25M), proving the process ($20–50M), test and packaging ($5–15M), sensors and open control software ($10–15M), working capital ($10–18M), an environmental reserve ($5–8M), and 25–40% contingency.

## What would move the cost

Change in the money to open, one change at a time, starting from an existing cleanroom in Southeast Asia at today's staffing ($213–671M):

| Change | Low, $M | High, $M |
|---|---:|---:|
| Build a new cleanroom instead | +84 | +224 |
| The AI crew and a shorter build | −35 | −97 |
| All tools donated, but still refurbished | −12 | −45 |
| Ten fewer tools | −5 | −18 |
| A cleanroom one fifth smaller | −2 | −9 |

**The building and the build time matter far more than the tools.** Finding a suitable existing cleanroom remains the single biggest cost lever we have.

**Spares and contamination rules set the 85-tool list, not wafer volume.** Five-wafer runs need far less raw machine capacity than our earlier 82-tool, 50-wafer list, which lets us drop one KrF scanner (2 instead of 3), two coat-and-develop tracks (2 instead of 4) and three wet benches (5 instead of 8). In exchange, every separated process and measurement pool gets at least two tools — including a second high-current implanter — and the queues that hold up 30-day lots get a third:

- **Added for 30-day reliability:** an eighth dry etcher, fourth resist stripper, fourth rapid heater, fourth general-insulator and fourth gap-fill oxide tool, third tungsten tool, sixth polisher and third overlay microscope ([`small-fab-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md)).
- **Still separated for cleanliness:** 11 vertical furnace tubes (gate oxide kept strictly apart from other oxides, nitride, polysilicon and final anneal) and 5 wet benches (3 before metal, 2 after; [public lab practice](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md#what-it-means-for-the-process) may justify splitting wet cleans four ways).

The bay-by-bay placement of all 85 tools is in [`fab-walkthrough.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-walkthrough.md). A fab engineer should check which chambers can safely share work.

## How it compares with real projects

None is a close match. Conversions are approximate.

| Project | What it cost | Notes |
|---|---|---|
| [SCL Mohali, India](https://themachinemaker.com/news/scl-upgrade-%e2%82%b92000-crore-tender-set-to-enhance-fabrication-capabilities/), government-run 180 nm | ₹2,000 crore approved in 2024, about $230M | To upgrade a **working** fab, [from about 700 to 1,500 wafers a month](https://www.tribuneindia.com/news/punjab/centre-floats-tender-for-upgrade-of-mohali-chip-lab). A later [₹4,500 crore plan](https://www.tribuneindia.com/news/chipdesign/centre-to-chip-in-rs-4500-crore-over-3-years-for-mohali-semi-conductor-laboratory-upgrade) covers wider expansion |
| [Silex, Pennsylvania](https://evertiq.com/design/2026-07-07-silex-acquires-onsemi-fab-in-pennsylvania-for-40-million) | $40M purchase, about €166M in total | A 200 mm fab bought from onsemi and converted |
| [FT1, Thailand](https://www.nationthailand.com/business/tech/40041730) | 11.5 billion baht, about $350M | New silicon carbide fab; two years planned |
| [NeoCity, Florida](https://www.floridatrend.com/article/33244/osceola-county-lands-promising-new-business-partner-at-high-tech-hub-neocity/) | $75M building; $25M a year to run | A public research fab whose income fell short of its running cost |

**The Florida fab is a warning for us.** It was publicly built, expected contracts to cover its costs, and lost its university operator when they did not. Yearly support has to be secured before we build.

## How this budget evolved

- **Tools:** two AI reviews raised our first 58-tool list to 82 for 50-wafer runs. Simulating 5-wafer runs against [public uptime, setup and outage evidence](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md) moved the plan to **85 tools plus shelf spares** in an existing cleanroom (we keep the 82-tool table under `--82-tool` because [`fab_optimizer.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/fab_optimizer.py) scales facility services from it).
- **90 nm:** we removed two scanners bought for later. That step also needs a separate copper line and finer masks. 130 nm is the realistic next step.
- **Mask shop:** the budgeted $12–25M shop uses one writer capable of about 7,500 plates a year around the clock — enough for 416 runs of 3.3 V chips (18 new plates) or 326 runs with every voltage (23 new plates).
- **Build time:** three to five years in an existing cleanroom (four to six for a new building), because we are developing our own process.
- **Turnaround:** on standard 10-wafer runs of 3.3 V chips, our [evidence-checked simulation](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md) averages 30 days from run close, with nine runs in ten back by day 33 (and 43 to 48 days with every voltage). Express runs of 5 wafers average 25, with nine in ten back by day 28. Because no 200 mm fab like ours has published sub-day-per-layer averages for every lot, we promise 60 days first and work toward 30.

We used lower figures than the cost review in places. For our earlier 82-tool plan in a new building, its own range was $305–958M to open and $30–55M a year, against our $294–884M and $30–50M.

## What we are least sure of

- **Installed cost of each tool, and extra spares.** We assume about $0.4–1.3M installed per tool (one review suggests $0.6–1.5M), and we have not yet priced the donor tools or extra spare parts that cap long outages at one week.
- **Staffing.** Operating years use 189 staff from [`fab-staffing.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md) (against 270 in the older 50-wafer budget), plus the open-data team. Technician hours on 25-year-old tools could still be half or twice our middle estimate.
- **Lithography field size.** Many used i-line machines cannot cover the full 26 × 33 mm field our shared runs assume. We need full-field scanners (such as ASML PAS 5500 step-and-scan models) or a smaller reticle grid.
- **Costs not counted:** import duty, construction insurance, export licenses, and interest.

## What to do next

1. **Look for an existing cleanroom,** now including the US, Europe and Japan.
2. **Have a fab engineer check the 85-tool list and spare-parts plan,** and get a broker's view on prices. If AI cuts labor, tools and buildings are what matter.

```bash
python3 models/used_tool_fab.py             # current 85-tool plan
python3 models/used_tool_fab.py --82-tool   # earlier 82-tool, 1,500 wafer-a-month reference
```


---

<!-- Chapter 24. The Optimized Fab Plan — docs/optimized-plan.md -->

# The Optimized Fab Plan

> **Status: Draft for critique (revised 25 December 2026).** Our recommended tool set and choices, from [`models/fab_optimizer.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/fab_optimizer.py), tested in [`models/fab_line_sim.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/fab_line_sim.py). It rests on guesses about repairs and waiting, listed below. No fab engineer has checked it.

**The goal we optimized:** nine runs in ten back within 60 days of closing, at 1,500 wafers a month, for the least money to open. Turnaround is our [main measure of success](https://github.com/universalfoundries/universalfoundries/blob/main/docs/vision.md).

**The change in this version:** we now plan around two cases, because [public sources](https://github.com/universalfoundries/universalfoundries/blob/main/docs/engineer-question-research.md) suggest our repair guesses were cautious. We also gave the higher-voltage PMOS their own mask plate and count the time implanters take to change over.

**A weakness we found later:** the days below leave out setup time for each lot at each tool. With 15 minutes of it, these 90 tools average 107 days on 50-wafer runs, but 37 days on [10-wafer runs](https://github.com/universalfoundries/universalfoundries/blob/main/docs/run-size.md). We now plan on [10 wafers as the normal run, and 5 for express](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md). For 5-wafer runs, [83 tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fifty-chips-thirty-days.md) could bring 3.3 V chips back in 30 days on optimistic inputs, and [85 tools with spare parts](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md) are our current plan.

## The plan

**Open with about 90 tools, and leave room for 111.** Buy the rest only if our own tools prove less reliable than we hope.

| | Good upkeep: start here | Cautious: the fallback |
|---|---:|---:|
| Tools ready | 80% of the time | 75% of the time |
| Average repair | 10 hours | 24 hours |
| **Tools needed** | **90** | **111** |
| Average turnaround | 55 days | 52 days |
| Back within 60 days | 91% | 92% |
| Extra staff over our 270, by this cost model | about 13 | about 48 |

**The risk is slow repairs.** If the 90 tools perform only as well as the cautious case, runs average 90 days and none make 60. Even at 80% ready, 24-hour repairs leave only 12% on time.

So the first months of running decide how many tools we need. All 90 are also in the set of 111, so nothing bought early is wasted. Used tools can take months to find, so we should know where the next ones would come from.

| Other choices | Recommendation | Effect |
|---|---|---|
| Site | An existing cleanroom | Saves about $86–229M |
| Mask writers | One to open, a second before the fab is full | One can supply 288 of the 360 runs a year |
| Moving wafers | Split each 50-wafer run into two halves that move side by side | About 8 days faster, for no extra tools |
| Voltages | 1.8, 3.3, 5, 6 and 10 V together | Ten more tools than leaving out 1.8 V |
| Masks | 27 plates for 30 exposures, using three plates twice | About 29 more runs a year from each writer |
| Donations | Ask for them, but do not budget for them | Perhaps $4–14M |

**Money to open, $M:**

| | Today's staffing | With AI |
|---|---:|---:|
| 82-tool budget, one writer, new cleanroom | 296–894 | 250–777 |
| **90 tools, one writer, existing cleanroom** | **218–689** | **182–589** |
| 90 tools, two writers, existing cleanroom | 221–702 | 185–602 |
| 111 tools, two writers, existing cleanroom | 243–772 | 203–663 |
| 111 tools, two writers, new cleanroom | 336–1,020 | 283–889 |

The first row includes two extra tools the load requires. **Starting with 90 instead of 111 defers about $22–70M.** Leaving room for the rest would use up part of that, and we have not priced it. The larger set also adds about $5–7M a year in running costs, against $1–2M for the smaller one.

**Repairs decide the AI column.** Either case means about 28 to 43 new breakdowns a day. So the AI case [keeps the repair crew](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai), and its low end counts on [lightly used tools needing less repair](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#how-many-repair-people).

## The tool list

The 82 tools in our budget cannot carry the load without one more resist stripper and one more high-current implanter, making 84. On cautious assumptions, those 84 average about 114 days. The worst queue is general insulator deposition after metal, followed by medium-current implanters.

| Tool | Budget, corrected | Start | Full |
|---|---:|---:|---:|
| KrF scanner | 3 | 2 | 3 |
| i-line scanner | 2 | 2 | 4 |
| Coat and develop track | 4 | 3 | 5 |
| Dry etcher | 7 | 8 | 10 |
| Resist strip | 4 | 5 | 7 |
| Wet bench | 8 | 6 | 8 |
| Medium-current implanter | 2 | 3 | 4 |
| High-current implanter | 2 | 2 | 3 |
| High-energy implanter | 2 | 2 | 2 |
| Furnace tube | 11 | 12 | 14 |
| Rapid heating | 3 | 4 | 4 |
| Metal deposition | 4 | 5 | 6 |
| General insulator deposition | 3 | 5 | 6 |
| Gap-fill oxide deposition | 3 | 4 | 5 |
| Tungsten deposition | 2 | 2 | 3 |
| Polisher | 5 | 6 | 6 |
| Measurement and inspection | 8 | 8 | 10 |
| Support tools | 11 | 11 | 11 |
| **Total** | **84** | **90** | **111** |

**If runs start to wait, add i-line scanners and tracks first,** then metal deposition. These save the most time per tool in our formula.

Every process and measurement group in the model has at least two tools. High-current implanters now have their own backup, because we have no proof that one machine type can do both jobs. Line width and overlay are sampled after every exposure.

## How sure is the turnaround?

We simulated every run through all 301 tool visits, with random breakdowns:

| Case | Average, days | Nine in ten back by | Within 60 days |
|---|---:|---:|---:|
| 84 tools, cautious | 114 | 127 | 0% |
| 84 tools, good upkeep | 61 | 66 | 48% |
| **90 tools, good upkeep** | **55** | **60** | **91%** |
| 90 tools, cautious | 90 | 101 | 0% |
| 90 tools, good upkeep, one mask writer's worth of runs | 49 | 53 | 100% |
| **111 tools, cautious** | **52** | **59** | **92%** |
| 111 tools, good upkeep | 43 | 47 | 100% |
| 111 tools, runs not split | 60 | 68 | 50% |
| 111 tools, each ready 65% of the time | 73 | 83 | 2% |
| 111 tools, repairs take 72 hours | 66 | 84 | 36% |
| 111 tools, both | 115 | 140 | 0% |

**Reliability matters more than tool count.** Good upkeep on 90 tools does as much as 21 extra tools with poor upkeep. **So buy tools we can keep running:** common models, spare parts on the shelf, and people or partners who can fix them.

**Opening with one mask writer gives us slack.** It caps us at 288 runs a year, and at that pace the 90 tools have time to spare.

**Real fabs were slower.** Our plan takes about 1.5 days a mask layer. Most fabs in a [Berkeley survey](https://people.eecs.berkeley.edu/~hodges/CSM_final_rept.pdf) took 2 to 2.5, which would put us at about 70–85 days. We should not promise 60 days until we have measured our own line.

**Tools are not the biggest lever.** [Runs of 10 wafers](https://github.com/universalfoundries/universalfoundries/blob/main/docs/run-size.md) save more, for much less money, and could bring the average well under 60 days. Chips that need only one voltage [could be quicker still](https://github.com/universalfoundries/universalfoundries/blob/main/docs/voltage-menu.md). See [what would shorten turnaround most](https://github.com/universalfoundries/universalfoundries/blob/main/docs/turnaround-levers.md). Adding tools alone will not reach thirty days. The [26-day figure](https://github.com/universalfoundries/universalfoundries/blob/main/docs/vision.md) in our older plan needs replacing.

## Masks

At 360 runs a year and 26 new plates a run, we need about 9,400 plates. One writer tops out at about 7,500, running around the clock, and has no backup. We count only the pad plate as the same in every run.

- **Two writers** cover the plan. We allow $3–9M for the second, from a used writer to a new one.
- **With one writer,** the ceiling is 288 runs a year, or 1,200 wafers a month. Planning for less would be wise, because masks would queue.

Starting with one writer is reasonable while the fab fills up.

## Keeping 1.8 V

We keep 1.8 V in the main flow, so one process serves dense logic and higher voltages. Drawn simply it adds six plates. Reuse cuts that to four.

**Reusing plates helps.** The plate that opens the 1.8 V NMOS areas for the threshold implant can open them again for the extension implant. The same works for 1.8 V PMOS and 3.3 V NMOS. Each writer can then supply 288 runs a year, not 259.

**We now give the higher-voltage PMOS their own extension plate.** Sharing the P+ plate would have given the 1.8 V PMOS an extension meant for higher voltages. A process engineer should confirm both choices.

## What might be donated

**We expect some gifts, but they change little.** A free tool saves only about 28–30% of its installed cost, because we still refurbish, move and install it.

| Case | Tools given, of 111 | Saves, $M |
|---|---:|---:|
| Few | 15 | 2–7 |
| **Likely** | **31** | **4–14** |
| Many | 49 | 6–22 |

These chances are our guesses, not data:

| Chance for each tool | Tools | Why |
|---|---|---|
| About 35–45% | Furnace tubes, resist strip, film measurement, electrical test, dry etchers, sorters | Low resale value, common in closing fabs. Furnace, etch and film-measurement tools have been given before |
| About 20–30% | Wet benches, tracks, insulator, tungsten, polishers, rapid heating, line-width and overlay measurement | Useful, but costly to move or worth selling |
| About 15% | i-line scanners, metal deposition, medium- and high-current implanters | Buyers compete for them |
| 10% or less | KrF scanners, high-energy implanters, defect inspection | Highest resale value. Plan to buy |

**What has been given before:**

- DB HiTek gave South Korean public labs [a heat-treatment tool and two etchers](https://www.thelec.net/news/articleView.html?idxno=12885), for research on tiny mechanical devices, in August 2026. A government program [pays for moving and installing](https://www.digitaltoday.co.kr/en/view/89896/db-hitek-to-transfer-used-equipment-free-of-charge-to-public-nanofabs).
- Samsung passed [a film-measurement tool](https://view.asiae.co.kr/en/article/2026111017340386941) for 200 mm wafers to another Korean public lab in November 2026.
- SPTS, a toolmaker, gave Virginia Tech [$3M of equipment in 2019](https://news.vt.edu/articles/2024/09/eng-ece-virginia-tech-semiconductor-fabrication-kevin-crofton.html). The article does not say whether it was used.

All three went to public labs or a university, a few tools at a time. We found no gift of a whole tool set, and we may not qualify for the Korean program.

**What to ask for:**

1. **Money to move and install tools,** as the Korean program provides. It is worth more to us than most of the tools.
2. **Wet benches, furnaces and etchers first.** They have the largest expected saving.
3. **Spare parts, manuals and a second machine for parts** with every tool.
4. **A whole line from a closing fab,** with its building if possible. That would be worth far more than single tools.

We should turn down a free tool that duplicates what we have or has no source of parts.

## What this rests on

These are mostly guesses:

- Tools are ready 75% or 80% of the time, and an average repair takes 24 or 10 hours. [Published figures](https://github.com/universalfoundries/universalfoundries/blob/main/docs/engineer-question-research.md) support the better case, but for newer tools than ours.
- Each change between boron, phosphorus and arsenic takes an implanter one hour. A public model of a modern fab uses slightly more. This adds less than a day, because each tool runs lots that match its setup first.
- Moving and loading a lot takes 30 minutes a visit.
- Holds and staffing gaps add 25% to the time in the line.
- Test wafers and rework add 25% to the load.
- Half of the cleanroom, power, gas, spares and staff cost grows with the number of tools. A [count by role](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md) gives fewer staff, about 207 and 242, but with a wide range.

**The simulation leaves out things that would slow us down:** scheduled maintenance, checking a tool after repair, first-wafer checks for each new mask set, and time limits between cleaning and furnace steps. It also treats some groups as more interchangeable than they are, especially wet benches, and lets tracks run separately from scanners. So both tool counts are more likely too low than too high.

## How this fits our current plan

This chapter studies 50-wafer runs against our earlier 82-tool reference list. The [used-tool cost breakdown](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md), the [main budget](https://github.com/universalfoundries/universalfoundries/blob/main/docs/public-fab-budget.md), the [demand study](https://github.com/universalfoundries/universalfoundries/blob/main/docs/maker-demand.md) and the [fab tour](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-walkthrough.md) have all since moved to our [85-tool plan](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md) with [10-wafer runs](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md) (starting with 3.3 V chips at 18 new plates a run, where one mask writer covers all 360 runs a year). Some earlier 25- and 50-wafer studies, marked at the top of their chapters, still use 20 or 26 new plates.

## What to do next

1. **Pursue an existing cleanroom.**
2. **Ask a fab engineer** to check the tool groups, the repair guesses and the plate reuse. We have a [question list](https://github.com/universalfoundries/universalfoundries/blob/main/docs/engineer-questions.md).
3. **Collect real uptime and repair figures** for used 200 mm tools. Nothing else would improve this plan as much.
4. **Send a donation request** with the list above to companies closing 200 mm lines.

```bash
python3 models/fab_optimizer.py   # tool list, cost, masks and donations
python3 models/fab_line_sim.py    # simulated turnaround, about 15 seconds
```


---

<!-- Chapter 25. What Would Shorten Turnaround Most — docs/turnaround-levers.md -->

# What Would Shorten Turnaround Most

> **Status: Draft for critique (25 December 2026).** Simulated with [`models/turnaround_levers.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/turnaround_levers.py) on the 90-tool plan with good upkeep, which averages 55 days. It was written by AI, and no fab engineer has checked it. Our simulated line is faster than most real fabs, so trust the order of the levers more than the exact days.

**Correction:** this page leaves out setup time for each lot at each tool. With 15 minutes of it, our 50-wafer plan averages 107 days, not 55, while 10-wafer runs average 37. See [how small a run should be](https://github.com/universalfoundries/universalfoundries/blob/main/docs/run-size.md).

## What we found

1. **Tools work on the wafers for only about 23% of the time.** The rest is waiting, moving, holds and work outside the line.
2. **The biggest lever for the full process is smaller runs.** Runs of 25 wafers save about 17 days, but each chip then carries twice the mask cost.
3. **The cheapest big lever is an express lane.** Letting one run in ten go first saves it about 10 days and costs the others about one.
4. **Better habits could do almost as much as buying tools.** Faster moves and fewer holds save about 9 days. The 21 extra tools in our cautious plan save about 12, for $22–70M.
5. **Thirty days looks possible on paper.** It takes five changes working together to average 30, and we should not promise it.

## Where the days go

| | Days | Share |
|---|---:|---:|
| Waiting for a tool, a repair or the other half of the run | 19 | 34% |
| Tools working on the wafers | 12 | 23% |
| Holds, reviews and staffing gaps | 9 | 17% |
| Outside the line: checks, masks, test, shipping | 8 | 15% |
| Moving and loading | 6 | 11% |

## Each lever alone

| Change | Average, days | Saves | What it costs |
|---|---:|---:|---|
| 25-wafer runs, same number of runs | 37 | 17 | Half the chips for the same mask cost |
| Three metal layers, not five | 43 | 12 | Less room for wiring, so bigger chips |
| 21 more tools | 43 | 12 | About $22–70M, and $4–5M a year |
| Express: one run in ten goes first | 45 | 10 | About one day more for the other nine |
| Tools ready 85%, not 80% | 47 | 8 | Better tools, more spare parts |
| Leave out 1.8 V | 48 | 6 | Loses dense logic. We have decided to keep it |
| Fill the fab to only 80% | 49 | 6 | A fifth fewer runs |
| Repairs take 5 hours, not 10 | 49 | 6 | Technicians and parts always on site |
| Holds add 10%, not 25% | 49 | 6 | Engineers on every shift, or automatic checks |
| Five lots of 10 wafers, not two of 25 | 50 | 5 | Over twice the loading work, about 45 more staff |
| Moving a lot takes 15 minutes, not 30 | 51 | 4 | More operators, or robots |
| Test wafers and rework add 10%, not 25% | 51 | 4 | A stable process, so probably not in the first years |
| Four days outside the line, not eight | 51 | 4 | Start wafers while later masks are written; ship chips untested or tested faster |
| Furnace batches take 4 hours, not 6 | 53 | 2 | Smaller batches or hotter ramps |

**The early years should be faster.** At one run a week the line is nearly empty, and runs average about 42 days. But people then wait up to a week for the next run to close, 3.5 days on average. A full fab closes about one run a day.

## Adding them up

| Changes, one after another | Average, days | Nine in ten back by |
|---|---:|---:|
| 90 tools, good upkeep | 55 | 60 |
| Add 15-minute moves and fewer holds | 45 | 50 |
| Add four days outside the line | 41 | 46 |
| Add five small lots a run | 37 | 41 |
| Add tools ready 85% of the time | 30 | 33 |
| **Express runs on top of that** | **25** | **28** |

Most fabs in a [Berkeley survey](https://people.eecs.berkeley.edu/~hodges/CSM_final_rept.pdf) were about 30–60% slower per mask layer than our starting case. If we are like them, these totals would be longer too.

## Can we beat 60 days?

**Yes, probably, even at the pace of real fabs, but not with the plan as it stands.** Our plan assumes about 1.6 days for each mask layer. Most fabs in the Berkeley survey took 2 to 2.5. So we asked what each version of the plan would do at those slower paces.

| Average days / nine in ten back by | As simulated | At 2 days a layer | At 2.5 days a layer |
|---|---:|---:|---:|
| Our plan: 50 wafers, five metals | 55 / 60 | 68 / 74 | 83 / 91 |
| 50 wafers, better habits | 41 / 46 | 52 / 57 | 64 / 71 |
| 50 wafers, three metals, better habits | 32 / 35 | 40 / 44 | 49 / 54 |
| 25 wafers, same number of runs | 37 / 41 | 46 / 50 | 55 / 61 |
| **25 wafers, better habits** | **26 / 29** | **33 / 37** | **40 / 45** |
| 25 wafers, three metals, better habits | 23 / 26 | 28 / 32 | 34 / 39 |
| 25 wafers, tools as in the cautious case | 49 / 57 | 61 / 71 | 74 / 87 |

*Better habits means 15-minute moves, fewer holds, and four days outside the line instead of eight.*

- **Small runs help mostly because they leave the fab half as busy.** The number of runs, designs and masks stays the same. If we ran twice as many 25-wafer runs instead, the average would be 118 days.
- **They cost less per design but more per chip.** A full tile costs us about $1,080 instead of $1,450 in direct costs, for 377 good chips instead of 757. That is about $2.90 a chip, not $1.90. The fab's fixed costs per design do not change.
- **Reliable tools still matter most.** If tools are ready only 75% of the time and repairs take a day, small runs alone do not reliably beat 60 days at real fabs' pace.

The slower columns simply stretch the time in the line. They are a stress test, not a second simulation.

## What we recommend

1. **Offer two speeds, both on the full process:**

| Service | Aim, once proven | Good for |
|---|---|---|
| Express full process, one run in ten | About 4–6 weeks | Teams on a second or third try |
| Standard, 10 wafers | Promise 60 days, aim for 45 | Everyone else |

2. **Make 10 wafers the normal run,** with 5 as the express option, then let customers order more from the same masks. See [trading days for chips](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md). Promise 60 days, aim for 45, and shorten the promise only when our own records support it.
3. **Pay for people before tools.** Two more operators on every shift is about 10 staff. That costs about $0.4M a year in Southeast Asia. If it brings moves down to 15 minutes, it saves about four days, far more per dollar than extra tools. We should test this as soon as tools are running.
4. **Offer a quick option for chips that need only 3.3 V.** It could average about 31 days in 10-wafer runs, or about 21 with [5 wafers and better habits](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fifty-chips-thirty-days.md). See [a menu by voltage](https://github.com/universalfoundries/universalfoundries/blob/main/docs/voltage-menu.md).
5. **Start wafers before all the masks are done.** The first steps need only the first few plates.
6. **Track waiting time from the first day,** by tool and by cause.
7. **Keep the fab a little empty.** At 80% full, everyone's chips come back about six days sooner. That fits a nonprofit better than a business.

## What this leaves out

- Express runs also need spare capacity at mask, test and shipping, which we have not simulated.
- The cost of each lever is our judgment, except tools.
- Scheduled maintenance, and the time limit between cleaning and gate oxide, are not in the simulation.
- Making transistors in advance, so a run adds only the wiring, would save about 24 days. We [studied it and postponed it](https://github.com/universalfoundries/universalfoundries/blob/main/docs/wiring-only-tile.md): it gives up most of what makes a custom 180 nm chip worth having, and we have no evidence of demand.

```bash
python3 models/turnaround_levers.py    # about half a minute on a fast desktop
python3 models/turnaround_outlook.py   # can we beat 60 days?
```


---

<!-- Chapter 26. A Menu by Voltage — docs/voltage-menu.md -->

# A Menu by Voltage

> **Status: Draft for critique (25 December 2026).** Simulated with [`models/voltage_menu.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/voltage_menu.py) on the 90-tool plan with good upkeep. It was written by AI. Which steps each option can drop is our judgment, and no process engineer has checked it.

**Newer:** these figures leave out setup time for each lot. With setup included, [runs of 10 wafers](https://github.com/universalfoundries/universalfoundries/blob/main/docs/run-size.md) average 31 days for 3.3 V only and 37 for everything. We now plan on [standard runs of 10 and express runs of 5](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md), starting with 3.3 V. They also use the first draft of our process. The [second draft](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md) needs 22 exposures for 1.8 and 3.3 V, 23 for 3.3 to 10 V and 25 for everything.

**The idea:** a chip that needs only one voltage should not wait for steps that make the others.

## What we found

1. **A 1.8 V chip could take about 30 days.** That is with 25-wafer runs, at our simulated pace. At a pace closer to real fabs, it is about 38.
2. **A 3.3 V chip is just as quick.** Each needs one kind of transistor, so both use 20 mask exposures instead of 30.
3. **All voltages together add about a week,** or 11 days in 50-wafer runs.
4. **Run size matters as much as voltage.** Going from 50 wafers to 25 saves 13 to 18 days.
5. **Too many options would slow everyone down at first,** because each option needs its own run to fill up.

## The options

| Option | Steps | Exposures | New plates | 25 wafers, average days | At 2 days a layer | 50 wafers, average days |
|---|---:|---:|---:|---:|---:|---:|
| 1.8 V only | 116 | 20 | 19 | 31 | 38 | 44 |
| **3.3 V only** | 114 | 20 | 18 | **31** | 38 | 44 |
| 1.8 and 3.3 V | 131 | 25 | 22 | 34 | 42 | 49 |
| 3.3, 5, 6 and 10 V | 129 | 25 | 22 | 34 | 41 | 48 |
| **Everything** | 146 | 30 | 26 | **37** | 46 | 55 |

All have five metals. Three metals would save another 4 to 5 days in 25-wafer runs. Running all five options side by side changed the averages by three days at most.

The menu saves little money: a full tile costs us about $990 to $1,080 in direct costs, whichever option is chosen.

## Fewer options at first

Everyone in a run shares its masks and steps, so they must all pick the same option. In the first year we expect about one run a week:

| Options offered | Each one closes | Average wait to join |
|---:|---|---:|
| 1 | Every week | 3.5 days |
| 2 | Every 2 weeks | 7 days |
| 5 | Every 5 weeks | 17.5 days |

With five options, the wait to join would cost more than the shorter process saves. **We suggest starting with two:**

- **Quick: 3.3 V only.** Most circuit boards already supply 3.3 V, and these transistors resemble GF180MCU's, so designs may be easier to move.
- **Everything: 1.8 to 10 V.** For dense logic, or for driving motors, sensors and power.

Add 1.8 V only, or 1.8 and 3.3 V, when enough people ask. A 1.8 V-only chip packs logic more tightly, but most boards would need extra parts to talk to it.

## Charge pumps still need the right transistors

A charge pump makes a higher voltage on the chip from a lower one, usually at low current. It can save a second power supply. But the transistors that make, switch or receive that voltage must still survive it.

So we have three ways to support higher voltages:

| Approach | Extra process steps | Limits |
|---|---|---|
| Thick-oxide transistors, as planned | Yes: a third gate oxide and its implants | Handles the full voltage on every terminal |
| 3.3 V gate with a stretched drain | Perhaps few or none | Only the drain takes the high voltage. We must design and test it |
| Stacked 3.3 V transistors | None | More area, and careful design to share the voltage |

**The second is worth studying first.** If it works using our existing wells, the quick option might drive 5 to 10 V loads without the thick oxide. That is an experiment, not a promise.

```bash
python3 models/voltage_menu.py   # about 20 seconds on a fast desktop
```


---

<!-- Chapter 27. How Small Should a Run Be? — docs/run-size.md -->

# How Small Should a Run Be?

> **Status: Draft for critique (25 December 2026).** Simulated with [`models/run_size.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/run_size.py) on the 90-tool plan with good upkeep. It was written by AI, and no fab engineer has checked it.

**Newer:** our goal is now 50 working chips in 30 days, and 5 wafers are enough for that. **Newest:** we now plan on [10 wafers as the standard run and 5 as the express option](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md), both in one line on 85 tools. Both are much faster than 50 and cost us less per design. A customer who likes the chips can then order more wafers from the same masks.

## What we found

1. **Runs of 10 average 31 days** for 3.3 V-only chips, and 37 for chips with every voltage.
2. **With better habits, that falls to 21 and 26 days.** Better habits means faster moves, fewer holds, and four days outside the line instead of eight.
3. **Going from 10 wafers to 5 saves only about three more days,** and halves the chips. One broken wafer would also cost a fifth of the run.
4. **Small runs leave room for more customers.** At 10 wafers, the 90 tools could handle 540 runs a year, not 360. That needs a second mask writer.
5. **Our 50-wafer plan is fragile.** Adding 15 minutes of setup for each lot at each tool pushes its average from 55 days to 107.

## The numbers

Average days, then the day by which nine runs in ten are back:

| Wafers | 3.3 V only | Every voltage | Every voltage, better habits | Every voltage, 540 runs a year |
|---:|---:|---:|---:|---:|
| 50 | 57 / 63 | 107 / 119 | 86 / 95 | Overloaded |
| 25 | 38 / 42 | 52 / 56 | 38 / 42 | Overloaded |
| **10** | **31 / 33** | **37 / 41** | **26 / 29** | **44 / 48** |
| 5 | 28 / 31 | 34 / 38 | 24 / 26 | 39 / 43 |

The first three columns assume 360 runs a year. All include 15 minutes of setup for each lot at each tool, except furnaces. **That number is our guess, and it matters a lot.** Our earlier pages left setup out, so their days are too low, especially for 50 wafers.

If time in the line were 30% longer, nearer to real fabs, the two 10-wafer averages would be about 38 and 46 days.

## What a customer gets

Early yields, with every voltage:

| Wafers | Good full-tile chips | Our direct cost | Good quarter-tile chips | Our direct cost |
|---:|---:|---:|---:|---:|
| 50 | 757 | $1,447 | 1,117 | $661 |
| 25 | 377 | $1,078 | 557 | $501 |
| **10** | **149** | **$856** | **221** | **$406** |
| 5 | 73 | $782 | 109 | $374 |

- **Direct cost leaves out running the fab.** In Southeast Asia that is $30–50M a year, or about $1,300–2,200 for each full tile at 360 full runs a year. At 540 runs it falls by a third. Run size barely changes it.
- **Each chip costs more:** about $5.70 in direct costs at 10 wafers, against $1.90 at 50.
- **Follow-on orders fix that.** Once a chip works, a customer can order more wafers without new masks. But the masks hold everyone's designs, so the other chips on those wafers need buyers too, or go to waste.

## Will people pay more for speed?

**We think so, but we have no evidence yet.** Speed matters most to teams on a deadline, or on their second or third try. A cheap test is to ask people using today's shuttles which they would choose:

- 150 chips in about 5 weeks
- 750 chips in about 10 weeks, at the same price

## What this leaves out

- Test wafers. We add 25% to the load, but small runs may need more, because each needs some however small it is.
- Fewer wafers also means less data to spot problems with.
- Tools must change recipes more often, which may add drift.
- Two small runs could share a furnace, which would help. We have not modeled it.

```bash
python3 models/run_size.py   # a few seconds on a fast desktop
```


---

<!-- Chapter 28. Fifty Chips in Thirty Days — docs/fifty-chips-thirty-days.md -->

# Fifty Chips in Thirty Days

> **Status: Draft for critique (25 December 2026).** Simulated with [`models/fast_fab.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/fast_fab.py). Some inputs now come from [public sources](#where-the-inputs-come-from). Setup time, holds, repairs and testing are still guesses. It was written by AI, and no fab engineer has checked it.

**The goal:** at least 50 working chips, 30 days after a run closes, for nine runs in ten. We start with chips that use only 3.3 V, in runs of 5 wafers.

> **Newer: these are our best-case numbers.** With [safer inputs from public sources](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md), 83 tools take 35 days for nine runs in ten. About 85 tools with a good stock of spare parts take 29. We now plan on those tools, with 5-wafer runs as the express option and [10 wafers as the standard run](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md).

## What we found

1. **About 83 tools could do it.** On paper, nine runs in ten are back within 24 days, at 360 runs a year. That leaves six days of slack.
2. **It depends on better habits, not just tools.** That means moves within 15 minutes, fewer holds, and five days outside the line, not eight. With our usual habits, the same 83 tools take 32 days.
3. **It does not make the fab much cheaper.** Opening costs $211–666M, against $218–689M for our [90-tool plan](https://github.com/universalfoundries/universalfoundries/blob/main/docs/optimized-plan.md). Small runs need little capacity, but we want a spare in every group of tools, and that sets the size.
4. **Each design costs a bit less, but each chip costs far more.** A customer gets 73 full-tile chips, not 757, so each one costs us about 8 times as much.
5. **Few runs are very expensive.** At one run a week, each design costs $12,600–21,800, because so few customers share the fab.
6. **Real fabs have been slower.** We need about 0.8 days for each mask exposure. The best fabs in a [1990s survey](https://people.eecs.berkeley.edu/~hodges/CSM_final_rept.pdf) took just under 1.5, and most took 2 to 2.5. At those speeds our chips would take 35, or 45 to 55 days. Those fabs were busier and ran bigger lots, so we could be faster, but we found no fab that has shown it.
7. **We should not promise 30 days yet.** If the line runs 30% slower than we simulate, nine in ten take 29 days, which leaves only a day. Repairs as slow as our cautious case would break the promise on their own.

## How many tools

This is the smallest set we found for 3.3 V chips, with at least two tools in every group. "Good upkeep" means tools are ready 80% of the time and repairs take 10 hours. "Cautious" means 75% and 24 hours.

| Runs a year | Upkeep | 5 wafers, better habits | 5 wafers, usual habits | 10 wafers, better habits |
|---:|---|---:|---:|---:|
| 52 | Good | 81 | 85 | 81 |
| 52 | Cautious | 81 | Not reached | 84 |
| 360 | Good | **82** | 94 | 82 |
| 360 | Cautious | 89 | Not reached | Not reached |
| 720 | Good | 89 | Not reached | 90 |
| 720 | Cautious | Not reached | Not reached | Not reached |

"Not reached" means that adding 14 tools was not enough. Runs of 10 wafers with usual habits never reached the goal. We tried tools in the order our formula liked best, so a slightly smaller set may exist. 720 runs a year also need a second mask writer.

**We suggest 83, not 82.** The 83rd is a third furnace tube for general oxides. Without it, 60% more wafers in the line, such as extra test wafers, push nine in ten from 24 days to 240. With it, they take 28.

**Every group of tools is still needed.** Chips that use only 3.3 V skip 32 of the 146 steps in the first draft of our process, but no whole group.

### Could we open with single tools?

**It works on paper, but we advise against it.** With one tool in 24 of the 35 groups, 57 tools just meet the goal at one run a week. That saves $26–90M. But:

- With cautious upkeep, nine in ten take 52 days.
- With four test wafers for each customer wafer, they take 38 days.
- One long repair stops everything. If each tool had a 2% chance a year of a 30-day outage, which is our guess, the line would stop in about 4 years out of 10.

It could be a stage on the way to 83, if we promise customers less until the spares arrive.

## What could go wrong

All rows use 83 tools and 5-wafer runs, at 360 runs a year unless stated.

| | Average days | Nine in ten back by |
|---|---:|---:|
| **As planned** | **21** | **24** |
| Runs close at random times, not evenly | 22 | 25 |
| 60% more wafers in the line | 25 | 28 |
| Setup takes 30 minutes for each lot, not 15 | 25 | 28 |
| Usual habits | 29 | 32 |
| Cautious upkeep | 28 | 34 |
| 10-wafer runs | 23 | 26 |
| Every run uses every voltage | 28 | 31 |
| 10-wafer runs that use every voltage | 31 | 34 |
| 52 runs a year | 19 | 22 |

**Chips with every voltage could follow soon after.** With 83 tools they take 31 days, and one more tool just brings them in on time. If they make up half the runs, the 3.3 V runs do not slow down.

## What it costs

Existing cleanroom, Southeast Asia:

| | Tools | Staff | To open | Each year | To open, with AI | Each year, with AI |
|---|---:|---:|---:|---:|---:|---:|
| 90-tool plan, 360 runs of 50 wafers | 90 | 207 | $218–689M | $28–49M | $182–589M | $22–44M |
| **83 tools, 360 runs of 5** | **83** | **188** | **$211–666M** | **$27–47M** | **$176–569M** | **$22–43M** |
| 83 tools, 52 runs of 5 | 83 | 172 | $211–666M | $26–46M | $176–569M | $21–42M |
| 57 tools, 52 runs of 5 | 57 | 154 | $185–576M | $23–41M | $155–492M | $19–37M |

"With AI" means AI does most of the desk work, robots load the tools, and the repair and safety people stay. Staff fall two to three times ([how we count them](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai)). That is our belief, and no fab has shown it. Staff numbers are for today's methods.

Staff are the middle estimate from our [staffing model](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md). The cost to open still uses our larger budget of 270 people, scaled by tools.

One full-tile design, with 70% of slots sold, at today's staffing:

| | Good chips | Direct cost | Share of running the fab | Total | Each chip |
|---|---:|---:|---:|---:|---:|
| 90-tool plan, 360 runs of 50, every voltage | 757 | $1,447 | $1,900–3,200 | $3,300–4,700 | $4–6 |
| **83 tools, 360 runs of 5** | **73** | **$694** | **$1,800–3,100** | **$2,500–3,800** | **$34–52** |
| 83 tools, 52 runs of 5 | 73 | $694 | $11,900–21,100 | $12,600–21,800 | $172–298 |

- **These totals leave out the cost to open.** Spread over ten years, it adds about $1,400–4,400 to a design at 360 runs, and $9,700–30,500 at 52.
- **At 40% of slots sold,** a design costs $4,300–6,600 at 360 runs a year.
- **Our $2,500 price for a full tile would roughly cover the low end at 360 runs,** and nothing close to it at 52. The gap needs grants.
- **Test wafers add about $4–80 to a design at 360 runs, and up to $560 at 52.** They are not in the totals. See [below](#test-wafers-when-there-are-few-runs).
- **A quarter tile** gives 109 good chips for $352 in direct costs, plus about a quarter of the fab's share.

### Test wafers when there are few runs

Fabs run extra wafers to check that tools still work. We estimated the cost two ways:

| | 360 runs of 5 a year | 52 runs of 5 a year |
|---|---:|---:|
| Usual ratio, 0.8 to 3 for each customer wafer | $58,000–540,000 | $8,000–78,000 |
| One reclaimed wafer a day for each of 83 tools | $1.2M | $1.2M |
| Added to each full-tile design | $4–80 | $4–555 |

The ratio comes from a [2003 patent](https://patents.google.com/patent/US6901342B2/en), which also says some test wafers cost more than $100. A [trade article](https://sst.semiconductor-digest.com/issue/?id=18659) from the late 1990s puts a reclaimed 200 mm wafer at about $40. Both are old prices.

**We think the second row is closer to the truth for us.** Tools need checking by the day, not by the customer wafer. One a day is our guess, and using each wafer several times would cut the bill.

## The five days outside the line

| When | What | Days it adds | Basis |
|---|---|---:|---|
| Day 0 to 1 | Check designs and prepare mask data | 1 | [Our plan](https://github.com/universalfoundries/universalfoundries/blob/main/docs/vision.md), not tested |
| From day 1 | Write 18 plates, while wafers start | 0.5 | Worked out below |
| After the line | Electrical test, then test every chip | 1.5 | Our guess |
| Next | Dice and pack in trays | 0.5 | Our guess. One dicing shop [offers same-day work](https://www.syagrussystems.com/wafer-dicing) on request |
| Last | Courier | 1.5 | FedEx says [1 to 2 business days](https://www.fedex.com/en-sg/shipping/services/international-priority.html) worldwide is typical |
| | **Total** | **5** | It was 4 |
| Optional | Put chips in packages | 3 | [Concept fab](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-walkthrough.md), not tested |

**The first plate now holds up the wafers.** Writing takes 45 to 85 minutes a plate ([mask shop](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop.md)), but it must then be developed, etched and inspected. We found no published hours for those steps. The quickest [mask supplier offer](https://universitywafer.com/photomasks.html) we found is 24 hours in all, for some layouts. Wafers need their first plate about 14 hours after they start, so at that speed they would wait about 10 hours. We allow half a day. After that, the line uses about one plate a day.

**One writer is tight at 360 runs a year.** A run closes about every 24 hours, so writing all 18 plates the slow way, in 26 hours, would fall behind. Most plates must be written the fast way. An older used writer takes 60 to 210 minutes a plate, which is too slow for this many runs.

**One tester may not be enough.** A run holds about 7,800 full-tile chips. With a second to move between chips, one tester needs:

| Test time for each chip | Hours for a run |
|---:|---:|
| 3 seconds | 9 |
| 5 seconds, our guess | 13 |
| 10 seconds | 24 |

At 10 seconds, one tester could not keep up with a run every day. We found only [worked examples](https://en.wikipedia.org/wiki/Probe_card) of test time, not measurements. It will depend on each customer's chip. Quarter tiles tested one at a time would take four times as long, so we would need to test four together or buy more testers.

**Is five days believable?** Yes, for bare chips that pass every check. Weekends and customs can still add days, and FedEx's figure is typical, not a promise. The six days of slack cover that, or packaging, but perhaps not both. With packaging, nine in ten would take about 27 days.

## Where the inputs come from

"Sourced" means a public source gives the figure. "Partly" means a source covers something similar.

| Input | Before | Now | What we found | Basis |
|---|---|---|---|---|
| Setup for each lot at each tool | 15 min | 15 min | A [public model of a modern fab](https://www.informs-sim.org/wsc19papers/232.pdf) uses 2 minutes to load and unload, plus 5 to 20 to change a mask plate. It assumes 25-wafer lots and robots | Partly |
| Moving a lot, better habits | 15 min | 15 min | The same model uses 5 to 10 minutes, by robot. Ours is by hand | Partly |
| Holds, better habits | +10% | +10% | No figure found | **Guess** |
| First mask plate | 0 days | 0.5 days | 24 hours is the quickest offer we found, and not for our kind of plate | Partly |
| Testing | 1.5 days | 1.5 days | Examples only | **Guess** |
| Dicing and packing | 0.5 days | 0.5 days | A supplier's claim | Partly |
| Courier | 1 day | 1.5 days | FedEx, typical | Sourced |
| Test wafers and rework in the line | +25% | +25% | A 2005 [industry roadmap](https://www.semiconductors.org/wp-content/uploads/2018/08/2005Factory-Integration.pdf) aimed for test wafers to be 10% of tool work, in large 300 mm fabs. Ours could need far more | Partly |

**Is the pace possible at all?** The same roadmap set a goal of about 0.3 days an exposure for rushed lots of about five wafers. But those were the top 1% of lots, and other lots waited for them. We need 0.8 on average for every lot, which only works if tools are often idle. That is why we plan so many spares.

## What we suggest

1. **Make 5 wafers the normal run,** and 3.3 V the first option. Losing one wafer of five still leaves about 58 full-tile chips. Losing two leaves about 44, and we would have to run again.
2. **Offer 10 wafers** to customers who need about 150 chips. They take about two more days.
3. **Buy 83 tools, and leave room for more.** They are all in the 90-tool plan. Those seven extra tools add room for follow-on orders.
4. **Design for the habits from the start.** Quick moves, fewer holds and overnight mask writing matter as much as the tools.
5. **Promise 60 days at first.** Move to 30 once our own records show nine runs in ten make it.

## What this leaves out

- **The wait for a run to close.** With one run a week, that adds 3.5 days on average.
- **Test wafers at low volume.** One run a week is only 5 customer wafers, and keeping the process steady may take many more. The 83 tools can handle four test wafers for each customer wafer. We give a rough cost above, but have not added it to the totals.
- **Follow-on orders,** which would fill the line with more wafers.
- **Bad days for the whole fab,** such as a power cut or a lost process. The simulation breaks tools one at a time.
- **Demand.** 360 runs with 70% of slots sold means about 15,000 full tiles a year, or more customers sharing them. We [do not know](https://github.com/universalfoundries/universalfoundries/blob/main/docs/maker-demand.md) if they exist.
- **Fixed costs that shrink with the fab.** We left power, gases and parts at the same level for every size.

```bash
python3 models/fast_fab.py   # about a minute on a fast desktop
```


---

<!-- Chapter 29. Does the 30-Day Plan Survive the Evidence? — docs/small-fab-evidence.md -->

# Does the 30-Day Plan Survive the Evidence?

> **Status: Draft for critique (25 December 2026).** A deep web search on our biggest guesses, done by AI, and a new simulation that uses the results: [`models/safer_fab.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/safer_fab.py). No fab engineer has checked it.

**The question:** we said 83 tools could return [50 chips in 30 days](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fifty-chips-thirty-days.md), but we guessed many inputs. What happens if we use safer ones?

## What we found

1. **With safer inputs, 83 tools miss the goal.** Nine runs in ten are back by day 35, not day 24.
2. **About 85 tools and a good stock of spare parts meet it, with a day to spare.** Without the spares, it takes about 91 tools and leaves no slack.
3. **No fab like ours has shown it.** We found no 200 mm, 130–180 nm fab that moves every lot in under a day per mask exposure. Our closest match quotes two or three days.
4. **Rare, long outages matter more than ordinary repairs.** Our old simulation left them out.
5. **Every voltage in 30 days now looks out of reach.** With the same 85 tools, nine in ten take about 47 days. [Sharing more masks](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md) could cut that to between 38 and 44.

**So 30 days is a goal to work toward, and 60 is still what we should promise first.**

> **Newer:** this chapter tests 5-wafer runs, which set our tool list and are now the express option. [Standard runs are 10 wafers](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md) on the same 85 tools: nine in ten back by day 33, with twice the chips. Staff and fab costs stay the same.

## Has anyone been this fast?

Our goal allows about 1.25 days per exposure, once we take off 5 days outside the line. Our new simulation averages about 1.1.

| Fab | Days per exposure | How close to us |
|---|---:|---|
| IHP, Germany, 0.13 µm | [2](https://www.ihp-microelectronics.com/research/technologies-for-smart-systems/clean-room), or [3 on another page](https://www.ihp-microelectronics.com/research/technologies-for-smart-systems) | Closest: 200 mm, research and shared runs |
| Cypress, Minnesota, now SkyWater, 2013–16 | [About 1.6–2.2](https://www.iarpa.gov/images/PropsersDayPDFs/SuperTools/Cypress_briefing.pdf), read from a chart | 200 mm, but larger |
| The same fab, prototypes only | [Under 0.5](https://www.eenewseurope.com/en/skywater-foundry-granted-trusted-fab-status-2/), as advertised | Chosen lots, not every lot |
| Trecenti, Japan, 2003 | [1.0, with a record of 0.23](https://sst.semiconductor-digest.com/issue/?id=17418) | 300 mm. Every tool handled one wafer at a time |
| IBM's SWIFT line, 1974–75 | [5 hours](https://spectrum.ieee.org/semiconductor-fabrication) | Every wafer was fast, but with four masks and one product |

**What the fast ones shared:** tools that waited for wafers, very small batches, linked tools and few products. We plan the first two.

## What we changed

| Input | Was | Now | Why |
|---|---|---|---|
| Setup for each lot at each tool | 15 min | 30 min | An [Intel teaching model](https://leonmcginnis.com/wp-content/uploads/2023/04/IntelMiniFabCaseStudy02012021.pdf) takes 30 for implant and 25–32 for lithography. It does not give a lot size |
| Time on hold | +10% | +25% | Our judgment. Lots in a [1980s HP research fab](https://aviman.technion.ac.il/files/References/Seminconductor_QNET.pdf) spent about 35% of all their time on hold, which is worse |
| Extra wafers in the line | +25% | +50% | Our arithmetic: one test wafer per tool per day is already about 28% |
| Routine repair | 10 hours | 8 hours | Averages were 3–7 hours in [1990s fab data](https://p2schedgen.fernuni-hagen.de/downloads/simulation). Our tools will be older |
| Tools ready | 80% for all | 73% implant, 78% etch and deposition, 85% others | Implanters were the weakest group in three of four fabs, at 74–81% before planned service |
| Long outages | None | One of about 3 weeks per tool every 2 years | A guess. Berkeley's lab lost a [stepper for two months and a microscope for five weeks](https://microlab.berkeley.edu/text/2K8YER/bob.html) in 2008. Sandia [rates its old tools](https://www.osti.gov/servlets/purl/1838584) on the risk of a month down |

Each change alone, then all together, for 83 tools, 5 wafers and 3.3 V:

| | Average days | Nine in ten back by |
|---|---:|---:|
| As planned before | 21 | 24 |
| 30-minute setup | 25 | 28 |
| 25% holds | 23 | 26 |
| 50% extra wafers | 22 | 24 |
| Ready time by tool type, with 8-hour repairs | 19 | 21 |
| Long outages | 24 | 28 |
| Long outages cut to one week by spare parts | 22 | 24 |
| **All of them** | **30** | **35** |
| **All of them, with spare parts** | **27** | **30** |
| All of them, 52 runs a year | 25 | 28 |

At 52 runs a year, we assume three wafers in the line for each customer wafer.

## What brings it back

| At 360 runs a year | Tools | Average days | Nine in ten back by | To open |
|---|---:|---:|---:|---:|
| **With spare parts** | **85** | **26** | **29** | **$213–671M** |
| Without them | 91 | 27 | 30 | $218–690M |

- **The two extra tools** are a third tungsten deposition tool and a third overlay microscope. Other choices came close, so do not read much into which two.
- **Neither price includes the spare parts.** We have no quote. Buying a second machine of a model just for its parts is one way ([first price and floor-space estimate](https://github.com/universalfoundries/universalfoundries/blob/main/docs/spare-parts.md)).
- **Buy fewer models, and more of each.** Then one set of spares covers several tools.

## What it costs

Existing cleanroom, Southeast Asia, without the spare parts:

| | Tools | Staff | To open | Each year | To open, with AI | Each year, with AI |
|---|---:|---:|---:|---:|---:|---:|
| **85 tools, 360 runs of 10** | **85** | **189** | **$213–671M** | **$27–47M** | **$178–574M** | **$22–43M** |
| 85 tools, 360 runs of 5 | 85 | 189 | $213–671M | $27–47M | $178–574M | $22–43M |
| 85 tools, 52 runs of 5 | 85 | 173 | $213–671M | $26–46M | $178–574M | $22–43M |

One full-tile design, with 70% of slots sold, at today's staffing:

| | Good chips | Direct cost | Share of running the fab | Total | Each chip |
|---|---:|---:|---:|---:|---:|
| **85 tools, 360 runs of 10** | **149** | **$768** | **$1,800–3,100** | **$2,500–3,900** | **$17–26** |
| 85 tools, 52 runs of 10 | 149 | $768 | $12,000–21,300 | $12,800–22,000 | $86–148 |
| 85 tools, 360 runs of 5 | 73 | $694 | $1,800–3,100 | $2,500–3,800 | $34–52 |
| 85 tools, 52 runs of 5 | 73 | $694 | $12,000–21,300 | $12,700–22,000 | $174–301 |

- **Opening the fab is extra.** Spread over ten years, it adds about $1,400–4,400 to a design at 360 runs, and $9,700–30,700 at 52.
- **An existing cleanroom saves about $84–224M** over building one.
- **"With AI" is our belief,** as [before](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fifty-chips-thirty-days.md#what-it-costs). No fab has shown it.

## Which used tools to buy

| Tool | What we found |
|---|---|
| ASML PAS 5500 scanners | **Prefer.** ASML [aims to extend their life](https://ourbrand.asml.com/m/8ab959d4926657b/original/asml-2025-annual-report-strategic-report-section.pdf-1) until at least 2035. No other maker gives a date. But even [skilled labs keep ASML involved](https://wiki.nanofab.ucsb.edu/wiki/Stepper_3_(ASML_DUV)), which conflicts with our plan to need no vendor support |
| Lam Rainbow and TCP etchers | **Good for self-support.** Berkeley [kept five going itself](https://microlab.berkeley.edu/text/2K7YER/Bob.html) |
| Applied P5000 for oxide deposition | **Avoid for TEOS oxide.** The same lab called it complex, expensive to maintain and hard on pumps |
| Canon FPA-3000 steppers | **Take care.** Canon says [parts and software support are ending](https://csmantech.org/wp-content/acfrcwduploads/field_5e8cddf5ddd10/post_1341/016.5_S16_P5_TAKESHITA.pdf) |
| Older measurement tools | **Check the software first.** Berkeley scrapped a line-width microscope because its software was no longer supported |

**Tools we may have missed:** a cleaner for wafer boxes, ultraviolet resist curing, and a solvent spray tool for use after metal etch. All three appear in an [Intel surplus list](https://www.intel.de/content/dam/doc/reference-guide/irc-fab-equipment-list.pdf). We should also confirm that we have a particle counter for bare wafers and a sheet-resistance mapper. See [`equipment-gaps.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/equipment-gaps.md) for what adding them and splitting the wet benches four ways does to tool count, cost and turnaround.

## What it means for the process

- **Split the wet benches four ways:** before furnaces, front-end stripping, silicide, and after metal. [Stanford's lab](https://web.stanford.edu/class/ee410/cleaning.pdf) keeps similar groups apart. We now split them two ways.
- **Give silicide its own rapid-heating chamber, and gate oxide its own furnace tube.**
- **Start cobalt within 2 hours of the acid clean,** as [one patent](https://patents.google.com/patent/US6635501B1/en) advises. Strip resist inside the metal etcher, so chlorine cannot corrode the wiring.
- **Nitrogen in the gate oxide has a cost.** It blocks boron, but [one study's abstract](https://www.sciencedirect.com/science/article/abs/pii/S0026271401000981) reports 7–8 times more low-frequency noise in PMOS. That would hurt analog chips.
- **10 V transistors without extra masks look realistic.** GF180MCU [publishes dimensions](https://gf180mcu-pdk.readthedocs.io/en/latest/physical_verification/design_manual/drm_10_12_1.html) we can start from.

### Published processes that share more masks than ours

Our first draft gave the 1.8 V and 3.3 V transistors separate threshold masks, and their PMOS separate extension masks. Two published processes do not:

- **Motorola, 2000:** a [180 nm process](https://lage.physics.ucdavis.edu/support_files/electronics_papers/Yeap_2000_00852805.pdf) for phone chips skips two threshold masks and one PMOS extension mask. Pocket implants do the work instead.
- **A [2005 thesis](https://repository.rit.edu/theses/7154/):** a working 0.18 µm process with aluminum wiring has no threshold masks, and its 1.8 V and 3.3 V PMOS share every implant. It reports average results from about 1,400 tests of each transistor.
- **Others disagree in part.** An [NEC patent](https://patents.google.com/patent/US6217357B1/en) gives 3.3 V PMOS their own extension and no pocket, and says a pocket would raise leakage.
- **The catch:** transistors that share an implant cannot be adjusted separately.

**These are data points, not a design to copy.** We are developing our own process, and [compare the sources choice by choice](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md#what-the-sources-say-about-each-choice).

We have [redrafted our process flow](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md) with this in mind. On the same 85 tools with spare parts:

| Voltages | Steps | Exposures | Plates | Average days | Nine in ten back by |
|---|---:|---:|---:|---:|---:|
| Everything, first draft | 146 | 30 | 27 | 40 | 47 |
| **Everything, new draft** | **130** | **25** | **24** | **33** | **38** |
| Everything, new draft with all fallback masks | 139 | 28 | 28 | 38 | 44 |
| 1.8 and 3.3 V, first draft | 131 | 25 | 23 | 32 | 35 |
| **1.8 and 3.3 V, new draft** | **121** | **22** | **21** | **29** | **32** |

This needs the spare parts. Runs that use only 3.3 V do not change, because they already share masks. Neither process has transistors above 3.3 V, so sharing with our 5, 6 and 10 V ones is untested. The fallback row shows the cost if it fails.

### Our transistor simulator is not good enough yet

We tested it on two real processes, with nothing tuned to fit:

- **Berkeley's 0.35 µm process: fairly close.** Turn-on voltage was within about 0.1 V at a 0.4 µm gate, and current was 20–45% too high.
- **The 0.18 µm process in the 2005 thesis: it failed.** It put turn-on voltages 0.3 V or more too low, and said that most of these working transistors would leak badly.

The tests also showed that our first PMOS recipe would have shorted out. [UF180](https://github.com/universalfoundries/uf180/blob/main/physics/README.md) has the details. **So we should compare several published recipes, then settle our own on test wafers. Simulation alone will not do it.**

## What the web could not tell us

1. How often a 25-year-old tool is down for more than a week, and which part causes it.
2. How long a 5-wafer lot really takes to set up on each kind of tool.
3. How many test wafers each tool needs a day.
4. How many hours a mask plate needs after writing.
5. How many hands-on hours each old tool needs a week.

**We also read a [thesis on running a research fab](https://repository.rit.edu/cgi/viewcontent.cgi?article=6753&context=theses).** Its repair data is on a CD attached to the printed copy, so we could not use it. Two things still help:

- In its simulation of a university fab, adding one furnace and one deposition tool cut average time by 28% and raised output by 38%. That supports buying spares for the busiest tools.
- It [cites a 2000 conference paper](https://repository.rit.edu/cgi/viewcontent.cgi?article=6753&context=theses) on a fab that reached 0.8 days per layer for its most urgent lots, and one day for pilot lots. Those were chosen lots, not every lot.


---

<!-- Chapter 30. Trading Days for Chips — docs/speed-curve.md -->

# Trading Days for Chips

> **Status: Draft for critique (25 December 2026).** How turnaround and cost per chip change with run size in our [85-tool fab](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md), from [`models/speed_curve.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/speed_curve.py). It is a simulation. No fab engineer has checked it, and no fab like ours has shown these times.

**The question:** can we offer a choice between fast chips and cheap ones from the same fab?

## What we found

1. **Yes. Doubling a run from 5 to 10 wafers halves the cost per chip and adds about three days.**
2. **Past about 20 wafers, waiting grows quickly.** At 360 runs a year, 50-wafer runs overload the line.
3. **A design costs us nearly the same at any run size.** Bigger runs give the customer more chips, not a cheaper design.
4. **One fab can sell both speeds.** 5-wafer express runs that go first come back sooner than in a fab that makes only 5-wafer runs. The 10-wafer runs beside them lose less than two days.
5. **Selling the slots matters more than run size.** At half as many runs, each design costs 70–80% more.

**So our plan now uses 10 wafers as the standard run and 5 as the express option.** A [first, tiny poll](https://github.com/universalfoundries/universalfoundries/blob/main/docs/maker-demand.md#a-first-very-small-poll) of chip designers pointed the same way.

## The curve

3.3 V chips, 85 tools with spare parts, 360 runs a year, 70% of slots sold, today's staffing:

| Wafers | Average days | Nine in ten back by | Good chips for a full-size design | Our cost for the design | Cost per chip |
|---:|---:|---:|---:|---:|---:|
| 5 | 26 | 29 | 73 | $2,500–3,800 | $34–52 |
| **10** | **30** | **33** | **149** | **$2,500–3,900** | **$17–26** |
| 15 | 33 | 37 | 225 | $2,600–4,000 | $12–18 |
| 20 | 38 | 43 | 301 | $2,700–4,000 | $9–13 |
| 25 | 45 | 51 | 377 | $2,800–4,100 | $7–11 |
| 50 | Overloads the line | | | | |

- **What the cost covers:** wafers, masks, testing and a share of running the fab. Opening the fab and the extra spare parts are not included.
- **Why the design cost barely moves:** masks and the fab's running costs are the same for any run. Five more wafers add only about $75 to a design.
- **Days start when the run closes.** Waiting for a run to close is extra.

At 180 runs a year the line is quieter, but each design carries twice the running cost:

| Wafers | Average days | Nine in ten back by | Our cost for the design | Cost per chip |
|---:|---:|---:|---:|---:|
| 5 | 24 | 27 | $4,200–6,900 | $57–94 |
| 10 | 26 | 29 | $4,300–7,000 | $29–47 |
| 25 | 34 | 37 | $4,500–7,200 | $12–19 |
| 50 | 50 | 56 | $4,900–7,600 | $6–10 |

## Two speeds from one fab

We mixed 5- and 10-wafer runs in one line, still at 360 runs a year. Each cell shows the average, then when nine in ten are back:

| Share of runs that are express | 5-wafer express runs | 10-wafer standard runs |
|---|---:|---:|
| None | – | 30 / 33 |
| 10% | 25 / 27 | 30 / 33 |
| 25% | 25 / 28 | 30 / 33 |
| 50% | 25 / 28 | 30 / 34 |

- **Express runs must go first at every tool.** Without that, they take 27 days on average, and nine in ten are back by day 31.
- **Two kinds of run close less often than one.** With a quarter express, an express run closes about every four days, not every day.
- **An express run costs us about as much as a standard one,** and gives half the chips. A higher price for it would have to rest on speed.

## Other cases at 10 wafers

| Standard 10-wafer runs | Average days | Nine in ten back by |
|---|---:|---:|
| 3.3 V only | 30 | 33 |
| 3.3 to 10 V | 33 | 36 |
| Every voltage | 38 | 43 |
| Every voltage, if we need [all the fallback masks](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md#what-it-does-to-turnaround) | 43 | 48 |
| 3.3 V only, without the extra spare parts | 34 | About 41 |
| 3.3 V only, one run a week | 25 | 28 |

**Without the extra spare parts, nine in ten standard runs take about 41 days, not 33.** That figure is rough: repeats gave 38 to 46, because long outages are rare. The runs that make every voltage moved by a day or two between repeats, and our main 33 and 28 days by less than half a day.

## What about $2.50 a chip?

**It is not on this curve once we count the cost of running the fab.** At 25 wafers, wafers, masks and testing alone come to about $2.60 a chip. We could sell near $2.50 only if support covers the running cost. Large orders could also go to a partner fab.

## What we need to learn

- **Which would makers choose for the same price: 73 chips in 29 days, or 149 in 33?** Our first poll had only five answers. Three chose 149, and two said $2,500 is too much. Those counts are bare chips. An option under study asks what changes if prototypes ship as **20 ready-to-plug `0.1"` castellated COB modules** instead: 5-wafer runs would yield 3.7 times the chips needed, cut wafer-probe time sevenfold, and could sit beside daily shuttle infill and background 25-wafer production cassettes ([`product-ladder.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/product-ladder.md)).
- **Do our inputs hold?** Setup time, breakdowns, spare parts and a process that works are all assumptions. Trust the shape of the curve more than the exact days.
- **How many test wafers do larger runs need?** We assume half as many extra wafers as customer wafers at every size. Larger runs may need fewer, which would make them a little faster.

## Run it

```bash
python3 models/speed_curve.py
```


---

<!-- Chapter 31. From Twenty Prototype Modules to Production: A Four-Rung Product Ladder — docs/product-ladder.md -->

# From Twenty Prototype Modules to Production: A Four-Rung Product Ladder

> **Status: Draft for critique (25 December 2026).** Models costs, mixed-queue turnaround, mask-writer limits, and annual fab profitability when we optimize daily shuttles for **20 ready-to-plug castellated COB modules on 5-wafer priority runs** and graduate successful chips through daily shuttle infill and background 25-wafer production cassettes, from [`models/product_ladder.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/product_ladder.py). Prices, carrier costs, and customer mixes are explicit assumptions, not quotes.

**This is an option under study, not our current plan.** Our standard run is [10 wafers](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md), about 149 chips, with 5 wafers as the faster express option. This chapter asks what would change if 5-wafer runs with 20 mounted chips became the main service instead. We will look at it again when the wafer.space poll closes. Its break-even results are for the low end of our costs, a full schedule of sales, and prices nobody has tested.

**The question:** if most prototype customers cannot wire-bond bare dies at home and only need **about 20 working, breadboard- and PCB-ready castellated modules** to prove a new chip, why run 10 wafers on every shuttle? And if daily prototype shuttles run **5 wafers** instead, how do graduating customers bridge from **20 modules to 1,000, 10,000, or 30,000+ chips** — and what does that ladder do to the 85-tool fab's operating deficit or profitability?

## What we found

1. **For a 20-module prototype deliverable, 5-wafer priority runs beat 10-wafer runs on turnaround, prober load, and margin.** Five wafers (`130` raw dies per `3.48 × 3.48 mm` full tile) yield **77 good dies at bring-up (`58.9%`)** — **3.7×** the 21 good dies needed to ship **20 tested `0.1"` castellated COB modules** (`113` good dies, or **5.4×** headroom, on a `1.70 × 1.70 mm` quarter tile). Stopping wafer probe once 21 good dies are found (**smart KGD probing**) cuts prober time on a 70%-full full-tile run from **18.2 hours** (10 wafers, all dies) to **2.5 hours**, keeps `Bay 8` bonding to ~840 modules/day, costs **$761 direct** on a `$2,500` full tile (**+$1,739 net contribution**), and delivers packaged modules in **28.4 / 31.4 days** (`average / nine in ten`) instead of ~36 days on 10 wafers.
2. **Daily 5-wafer shuttle infill still covers the hardest `100 → 2,500` chip first-batch gap with $0 mask and wafer NRE.** At 360 shuttles a year (70% prototype fill, reserving **6 full-tile slots every run** for open process experiments plus 3 PCM tiles), **12 empty full-tile slots ride through the fab free every day** (`30` slots/day at 40% early fill). Because half and quarter tiles pack 2× and 4× per full slot, **1,000 packaged chips** take just **2.1 full slots** on **one daily shuttle** for a quarter tile (`$2.50/chip`), **4.4 slots** on **one shuttle** for a half tile (`$3.25/chip`), or **9.4 slots** across **1–2 daily shuttles** for a full tile (`$4.50/chip`). When an infill buyer books an entire shuttle's spare slots and wants twice the chips immediately, loading **10 wafers on that specific run** adds only **$0.43–$1.95/chip** in silicon cost with zero new masks.
3. **Priority queueing lets the same 85-tool line and single `Bay 0` SLX mask writer run 48–108 background 25-wafer production cassettes a year (`2,500 → 35,000+` chips) while 5-wafer prototypes lose only 0.8–2.3 days.** Three hundred sixty 3.3 V prototype shuttles (`18` new plates each) use **6,480 of one Mycronic SLX writer's 7,500 yearly plates**, leaving **1,020 spare plates (56 new 18-plate production reticles a year)** — while repeat cassettes pull stored plates from `Bay 1`'s nitrogen vault at **0 new plates**. At 48 background 25-wafer cassettes/yr, 5-wafer bare prototypes still return in **27.2 / 30.2 days** (`29.2 / 32.2 d` packaged COB) and 25-wafer production lots return in **45.2 / 52.0 days** packaged at **$1.34–$2.01/chip direct** (**$0.24/die** for consumer bare-KGD re-orders).
4. **Adding the production bridge adds $3.3–6.5M/yr in net contribution — enough to reach operating break-even at the low end of costs in Southeast Asia, but not at Pocatello, Idaho.** Earlier 85-tool budgets ([`used_tool_fab.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/used_tool_fab.py)) set production orders to zero because 50-wafer shuttles filled the whole fab. With 5-wafer prototype shuttles, daily infill plus 48–108 background 25-wafer cassettes lift full-cadence net contribution from **$21.0M/yr** (prototypes only, access-heavy mix) to **$24.3M/yr** (access mix + 48 cassettes) or **$29.5–31.7M/yr** (startup-led mix + 72–108 cassettes) — clearing Southeast Asia's **$21.7M/yr** low-end running cost with AI ([61–91 staff](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai)) by **+$2.6–10.0M/yr**, and, with the startup-led mix, its **$26.8M/yr** 189-staff low end by **+$2.7–4.9M/yr**. Pocatello's low end with AI, **$36.8M/yr**, stays **$5.0M/yr** or more out of reach.

## The four rungs at a glance

| Rung & target order | Who uses it | How it runs in the 85-tool fab | Mask NRE | Typical packaged turnaround (`avg / p90`) | Customer price |
|---|---|---|---:|---:|---|
| **Rung 1: Fast Prototype**<br>*(1 or 20 COB modules, up to ~70 w/ add-on)* | Makers, classes, labs, startups proving first silicon | **5-wafer priority lot** (`first` at every tool) + smart KGD probe + `0.1"` castellated COB carrier (`21 × 51 mm`) | Included in slot | **28–30 / 31–33 d** | **$100** (1/40 slice)<br>**$500** (Quarter, 20 COB)<br>**$1,250** (Half, 20 COB)<br>**$2,500** (Full, 20 COB; **+$200** for all ~71 COB) |
| **Rung 2: Daily Shuttle Infill**<br>*(100 – 2,500 chips)* | Crowdfunding, beta pilots, first B2B shipments | Empty slots on daily **5-wafer** prototype shuttles *(or elastic **10-wafer** boost on infill-heavy shuttles)*; 44 mm SMT castellated reel or QFN-48 | **$0** | **29–31 / 32–35 d** | **$4.50/chip** (Full)<br>**$3.25/chip** (Half)<br>**$2.50/chip** (Quarter) |
| **Rung 3: Shared 25w Production**<br>*(2,500 – 10,000 chips)* | Startups scaling into 1k–10k/yr products | **Background 25-wafer cassette** (`15` copies/customer: 4 Full, 8 Half, or 16 Quarter designs sharing 1 SLX reticle) | **$518 – $2,070** *(included in unit price below)* | **45–48 / 52–57 d** | **$3.50/chip** (Full, ~8.0k chips)<br>**$2.50/chip** (Half, ~8.6k chips)<br>**$1.95/chip** (Quarter, ~8.9k chips) |
| **Rung 4: Dedicated 25w & Vault Re-Order**<br>*(10,000 – 145,000 chips/cassette, then partner foundry)* | Volume hardware, industrial & consumer COB products | **Background 25-wafer cassette** (`60` Full or `240` Quarter copies); repeat cassettes pull stored plates from `Bay 1` `N₂` vault | **$8,280** first run;<br>**$0** vault re-order | **45–54 / 52–65 d** | **$2.75 → $2.50/chip** (Full pkg)<br>**$1.55 → $1.45/chip** (Quarter pkg)<br>**$0.65/die** (Quarter bare KGD) |

---

## Rung 1: Why 5 wafers + 20 castellated COB modules is the right prototype unit

Our [die-size trade study](https://github.com/universalfoundries/universalfoundries/blob/main/docs/die-size-trade-study.md) fixed the full tile at **`3.48 × 3.48 mm`** (`3.56 mm` step pitch, `63` tiles/reticle, `26` shots/wafer), and our [sub-tile carrier study](https://github.com/universalfoundries/universalfoundries/blob/main/docs/subtile-carrier-plan.md) subdivided columns and rows along straight saw streets into **Half (`1.70 × 3.48 mm`)** and **Quarter (`1.70 × 1.70 mm`)** tiles wire-bonded onto a standardized **40-pin `0.1"` castellated COB module** ([`fab-walkthrough.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-walkthrough.md)).

Comparing 5-wafer / 20-COB prototype tiers against 10-wafer full-tile options at 70% paid fill (`42` paid full-slot equivalents per shuttle, `18` new 3.3 V plates at `$8,280`/run, bring-up yield `D₀ = 5 /cm²`, 6 seconds per die probed):

| Prototype offer | Wafers | Delivered units | Available KGD on run | Wafer prober hours / run | Direct cost / design | Price / design | Net contribution / full-tile slot |
|---|---:|---:|---:|---:|---:|---:|---:|
| **5w Full tile (`3.48×3.48 mm`) — 20 COB modules** | **5** | **20** | **77** | **2.5 h** | **$761** | **$2,500** | **+$1,739** |
| **5w Half tile (`1.70×3.48 mm`) — 20 COB modules** | **5** | **20** | **99** | **3.9 h** | **$531** | **$1,250** | **+$1,439** |
| **5w Quarter tile (`1.70×1.70 mm`) — 20 COB modules** | **5** | **20** | **113** | **7.0 h** | **$416** | **$500** | **+$338** |
| **5w Small slice (`1/40` full tile) — 1 COB + demo kit** | **5** | **1** | **77** | **4.8 h** | **$99** | **$100** | **+$40** |
| 5w Full tile + all-71 COB checkout upgrade (+$200) | 5 | 71 | 77 | 9.1 h | $853 | $2,700 | +$1,847 |
| 10w Full tile — all 149 bare dies (unpackaged baseline) | 10 | 149 | 153 | 18.2 h | $768 | $2,500 | +$1,732 |
| 10w Full tile — all 146 COB modules at $2,500 | 10 | 146 | 153 | 18.2 h | $1,046 | $2,500 | +$1,454 |

Three practical consequences jump out:

- **Ready-to-use hardware beats 149 loose bare dies at the exact same `$761–$768` direct cost:** A maker, university group, or three-person startup cannot wire-bond bare silicon, whereas 20 tested castellated modules plug straight into solderless breadboards on day one and reflow onto prototype PCBs. Any team that wants all ~71 working dies from its 5-wafer run mounted on COB can tick a **+$200 checkout upgrade** (`$92` extra foundry cost, raising net contribution to `+$1,847`/slot).
- **Smart KGD probing eliminates the single-prober bottleneck:** In [`fifty-chips-thirty-days.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fifty-chips-thirty-days.md), testing every die on a run took 13–24 hours on one prober. Stopping once 21 good dies are found (`20 / 0.97` COB yield) cuts full-tile probing to **2.5 hours per run** (7.0 hours even on an all-quarter-tile reticle) — freeing about a day of back-end queue time so 20-COB packaging adds ~2 net days outside the line instead of 3+.
- **Even two broken wafers do not trigger a re-run:** Losing 2 of the 5 wafers still leaves `~46` good full-tile dies (`~68` quarter-tile dies), more than twice the 21 KGD needed to ship all 20 COB modules on time.

---

## Rung 2: Daily 5-wafer shuttle infill (`100 – 2,500` chips, $0 NRE)

At 360 runs a year and 70% paid prototype fill (`42` of `60` customer slots sold), every daily 5-wafer shuttle still carries **18 unsold full-tile slots**. Reserving **6 full-tile slots on every shuttle (2,160 full tiles/yr)** for open process experiments ([`vision.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/vision.md), [`first-experiment.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/first-experiment.md)) leaves **12 empty full-tile slots every day** (`4,320` full-slot equivalents/yr; or **30 slots/day = `10,800`/yr** at 40% early fill).

Because the 18 mask plates and 5 wafers are already paid for and running anyway, filling an empty slot with a graduated customer's GDS costs **$0 in marginal masks, $0 in marginal wafers, and 0 extra cleanroom tool hours** — only wafer probing, volume SMT castellated-reel or strip QFN-48 packaging (`$1.10` per input KGD at `96%` yield), and `$120` batch shipping:

| Design tier | Copies / full slot | Good chips / full infill slot *(bring-up → mature)* | Full slots needed for **1,000 chips** *(mature)* | Incremental direct cost / chip *(bring-up → mature)* | Infill price / chip | Net fab contribution / full slot *(bring-up → mature)* | Extra silicon cost / chip for elastic **10-wafer boost** |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Full (`3.48×3.48 mm`)** | `1×` | **74 → 106** | **9.4 slots** *(1–2 daily runs)* | **$1.68 → $1.53** | **$4.50** | **+$208 → +$315** | +$1.95 |
| **Half (`1.70×3.48 mm`)** | `2×` | **189 → 228** | **4.4 slots** *(1 daily run)* | **$1.42 → $1.37** | **$3.25** | **+$346 → +$429** | +$0.90 |
| **Quarter (`1.70×1.70 mm`)** | `4×` | **434 → 477** | **2.1 slots** *(1 daily run)* | **$1.31 → $1.30** | **$2.50** | **+$516 → +$575** | +$0.43 |

- **1,000 chips in one month with zero NRE:** A hardware startup graduating from a Quarter or Half tile gets **1,000 packaged chips on a single daily 5-wafer shuttle** (`$2,500–$3,250` total bill, `$0` NRE); a Full-tile graduate gets 1,000 chips across 1–2 daily shuttles (`$4,500`).
- **Elastic 10-wafer boost when slots are tight:** If an infill buyer books all 12 empty slots on one shuttle (`~1,270` Full chips, `~2,740` Half chips, or `~5,720` Quarter chips) and wants double that batch on the same reticle, starting **10 wafers instead of 5** on that run adds `5 × ($450 + $45) = $2,475` (`+$0.43–$1.95/chip`) with zero extra mask plates.

---

## Rungs 3 & 4: Background 25-wafer production cassettes (`2,500 – 145,000` chips)

Above ~2,500 full-tile chips, dribbling across dozens of 5-wafer shuttles is slower and pricier than running a **full 25-wafer cassette** (`$12,375` wafer + saw cost, `$1,800` probe setup) in the background queue:

- **Rung 3 (Shared 25-wafer Production Reticle):** Four Full-tile graduates (`15` copies each = `60` tiles), eight Half-tile graduates (`15` half-copies each), or sixteen Quarter-tile graduates (`15` quarter-copies each) split one `$8,280` 18-plate in-house SLX mask set (`$518–$2,070` mask share per customer — folded straight into the per-chip price!). Every customer receives **~8,000–8,900 packaged chips** from one cassette.
- **Rung 4 (Dedicated 25-wafer Reticle & `Bay 1` `N₂`-Vault Re-Orders):** One product fills all `60` full tiles (`~31,800` packaged chips/cassette at mature yield) or `240` quarter tiles (`~143,000` packaged chips, or **`~147,500` tested bare KGD** at **`$0.24/die` direct** for consumer products with their own high-speed COB line). Once written, the 18 quartz plates sit in `Bay 1`'s nitrogen-purged reticle vault, so **repeat 25-wafer cassettes pay $0 mask cost and write 0 plates on `Bay 0`**.

| Production cassette option (mature yield) | Mask NRE / customer | Packaged chips / customer | Direct cost / chip | Suggested price / chip | Customer order total | Net fab contribution / 25w cassette |
|---|---:|---:|---:|---:|---:|---:|
| **Rung 3: Shared 25w (`4×` Full, 15 copies each)** | $2,070 *(incl.)* | **7,956** | **$2.01** | **$3.50** | $27,846 | **+$47,344** |
| **Rung 3: Shared 25w (`8×` Half, 15 copies each)** | $1,035 *(incl.)* | **8,564** | **$1.62** | **$2.50** | $21,410 | **+$60,078** |
| **Rung 3: Shared 25w (`16×` Quarter, 15 copies each)** | $518 *(incl.)* | **8,939** | **$1.45** | **$1.95** | $17,431 | **+$72,084** |
| **Rung 4a: Dedicated 25w Full (60 copies) — First run** | $8,280 *(incl.)* | **31,824** | **$1.97** | **$2.75** | $87,516 | **+$24,976** |
| **Rung 4b: Dedicated 25w Full (60 copies) — Vault re-order** | **$0** | **31,824** | **$1.71** | **$2.50** | $79,560 | **+$25,300** |
| **Rung 4a: Dedicated 25w Quarter (240 copies) — First run** | $8,280 *(incl.)* | **143,021** | **$1.39** | **$1.55** | $221,683 | **+$22,370** |
| **Rung 4b: Dedicated 25w Quarter (240 copies) — Vault re-order** | **$0** | **143,021** | **$1.34** | **$1.45** | $207,380 | **+$16,347** |
| **Rung 4c: Dedicated 25w Quarter bare KGD — Vault re-order** | **$0** | **147,490** *(bare)* | **$0.24** | **$0.65** | $95,868 | **+$59,775** |

### Does background production slow down 5-wafer prototypes or choke the mask writer?

Simulating **360 priority 5-wafer prototype shuttles a year** (`first` at every tool, so 5-wafer lots jump ahead of 25-wafer cassettes in every queue) alongside **0 to 144 background 25-wafer production cassettes a year** on our 85-tool line with shelf spares ([`fab_line_sim.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/fab_line_sim.py)):

| Background 25w cassettes / yr | Total customer wafers / yr | 5w prototype bare (`avg / p90`) | 5w prototype 20-COB smart-probed (`avg / p90`) | 25w production packaged (`avg / p90`) | Yearly SLX plates *(50% vault re-orders)* |
|---:|---:|---:|---:|---:|---:|
| **0** *(prototypes + infill only)* | 1,800 | **26.4 / 29.4 d** | **28.4 / 31.4 d** | — | 6,480 (`≤7,500` OK) |
| **24** *(2 / month)* | 2,400 | **26.8 / 29.9 d** | **28.8 / 31.9 d** | 42.8 / 48.2 d | 6,696 (`≤7,500` OK) |
| **48** *(~1 / week)* | 3,000 | **27.2 / 30.2 d** | **29.2 / 32.2 d** | 45.2 / 52.0 d | 6,912 (`≤7,500` OK) |
| **72** *(~1.4 / week)* | 3,600 | **27.8 / 30.8 d** | **29.8 / 32.8 d** | 48.1 / 56.8 d | 7,128 (`≤7,500` OK) |
| **108** *(~2 / week, 1-SLX ceiling)* | 4,500 | **28.5 / 31.7 d** | **30.5 / 33.7 d** | 53.7 / 65.2 d | 7,452 (`≤7,500` OK) |
| **144** *(partner handoff knee)* | 5,400 | 29.4 / 32.5 d | 31.4 / 34.5 d | 65.8 / 84.6 d | 7,776 (`>1 SLX`) |

*(Note: Monte Carlo means vary by `±0.2` days and `p90` by `±0.5` days across seeds.)*

Up to **72–108 background 25-wafer cassettes a year**, priority 5-wafer prototypes lose only **0.8–2.3 days**, background production lots finish in **7–9 weeks** (still twice as fast as typical commercial 200 mm low-volume lead times), and a **single Mycronic SLX mask writer** handles the entire plate load (`≤ 7,500` plates/yr) whenever half or more of background runs are `Bay 1` vault re-orders (up to **56 new production reticles/yr**). Past ~108 cassettes/yr, both the background queue and single-writer plate budget bend upward — marking the clean handoff point to a partner volume foundry.

---

## What the product ladder does to fab profitability and yearly support

We compare six operating stages against the 85-tool fab's annual running-cost ranges in **Southeast Asia** (`$26.8–47.1M/yr` at today's 189 staff; `$21.7–43.2M/yr` with AI, [`public_fab_budget.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/public_fab_budget.py)) and **Pocatello, Idaho** (`$54.0–74.4M/yr` at 189 US staff; `$36.8–61.1M/yr` with AI including mothballed excess halls and Idaho Power Schedule 19 electricity, [`eugene-and-brownfield-costs.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/eugene-and-brownfield-costs.md)).

Two prototype reticle mixes are tested so public-access pricing is not hidden:
- **Access-heavy nonprofit mix:** `40%` of sold reticle area in `$2,500` Full tiles, `30%` in `$1,250` Half tiles, `20%` in `$500` Quarter tiles (sold near `$416` direct cost), and `10%` in `$100` Small student/maker slices (40 per tile, sold at `$1` over direct cost). Every shuttle also reserves **6 full-tile slots for free open process experiments**.
- **Startup-led mix:** `65%` Full tiles (`$2,500`), `25%` Half tiles (`$1,250`), `10%` Quarter tiles (`$500`), still reserving **6 free open-experiment full tiles on every shuttle**.

*(Positive numbers below mean **annual operating cash-flow surplus** before capital depreciation; negative numbers mean **annual public/philanthropic operating support required**, shown as `vs. low-end cost / vs. high-end cost`.)*

| Operating stage & customer mix | Total revenue | Prototype net | Production net | **Total net contribution** | vs. SE Asia **with AI** (`$21.7–43.2M`) | vs. SE Asia **today** (`$26.8–47.1M`) | vs. Pocatello **with AI** (`$36.8–61.1M`) |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Stage 1:** Early ramp (`120` runs/yr, `40%` fill, access mix + early infill) | $8.6M | $3.2M | $0.5M | **$3.7M** | −$18.0M / −$39.5M | −$23.1M / −$43.4M | −$33.0M / −$57.4M |
| **Stage 2:** Mid ramp (`240` runs/yr, `55%` fill, access mix + infill + `24` bg cassettes) | $25.0M | $10.2M | $2.1M | **$12.3M** | −$9.4M / −$30.8M | −$14.5M / −$34.8M | −$24.4M / −$48.8M |
| **Stage 3a:** Full `360` runs/yr, `70%` fill — **Prototypes ONLY** (access mix, `$0` prod) | $38.6M | $21.0M | $0.0M | **$21.0M** | −$0.7M / −$22.1M | −$5.8M / −$26.1M | −$15.7M / −$40.1M |
| **Stage 3b:** Full `360` runs/yr, `70%` fill — **Access mix + Infill + `48` bg cassettes** | $46.4M | $21.0M | $3.3M | **$24.3M** | **+$2.6M** / −$18.9M | −$2.5M / −$22.8M | −$12.5M / −$36.8M |
| **Stage 3c:** Full `360` runs/yr, `70%` fill — **Startup mix + Infill + `72` bg cassettes** | $47.6M | $25.2M | $4.3M | **$29.5M** | **+$7.8M** / −$13.7M | **+$2.7M** / −$17.6M | −$7.3M / −$31.6M |
| **Stage 3d:** Full `360` runs/yr, `70%` fill — **Startup mix + Infill + `108` bg cassettes** *(1-SLX max)* | $51.2M | $25.2M | $6.5M | **$31.7M** | **+$10.0M** / −$11.4M | **+$4.9M** / −$15.4M | −$5.0M / −$29.4M |

### What this tells us about sustainability

1. **Prototyping pays most of the fixed floor; the production ladder closes the last $3–6.5M/yr gap.** In an access-heavy nonprofit mix (`Stage 3a`), selling `$500` quarter tiles and `$100` student boards near cost leaves prototypes `$5.8M/yr` short of Southeast Asia's low-end 189-staff budget and `$0.7M/yr` short of the floor with AI. Monetizing the empty infill slots already riding on those 5-wafer shuttles plus 48–108 background 25-wafer cassettes adds **$3.3–6.5M/yr of high-margin contribution** without adding cleanroom tools or a second mask writer.
2. **Operating break-even is reachable in Southeast Asia at the low end of our cost range, but not in Pocatello, at the high end (`$43–61M/yr` with AI), or during Years 1–3.** Early ramp years (`Stages 1–2`) still need **$9–33M/yr** in operating support with AI (more at the high end of tool/facility upkeep), and capital to open (`$181–681M` with deep spares, [`spare-parts.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/spare-parts.md)) still requires public or philanthropic grants. Treating the fab as public research infrastructure during build-out — with a credible path to self-funded operations once shuttles fill and graduates reorder — is far stronger than promising day-one commercial profit.
3. **Every `$500` quarter tile and `$100` student slice is protected by startup full/half tiles and repeat cassettes.** Rather than raising prices on students and hobbyists, the nonprofit covers its fixed floor when ~1 in 10 prototypes graduates into Rung 2 infill and Rungs 3–4 cassettes.

## Limits

- **`$1.50/module` COB carrier assembly and `$1.10/KGD` volume packaging are unquoted placeholders.** If small-lot 4-layer `21 × 51 mm` castellated carrier PCBs with ESD diodes, decoupling, and socket test cost `$3.50/module` instead of `$1.60`, a 20-module prototype adds `$38` in direct cost (`$761 → $799`, still minor at `$2,500`, though tighter on `$500` quarter tiles at `$416 → $454`). Getting three real PCB + wire-bond/glob-top quotes is an immediate homework item.
- **Demand at 360 runs/yr (`15,120` full-slot equivalents/yr) and `$2,500` pricing remain untested.** In our [first five-person `wafer.space` poll](https://github.com/universalfoundries/universalfoundries/blob/main/docs/maker-demand.md#a-first-very-small-poll), two of five respondents called `$2,500` too expensive (though `$500` quarter tiles and `$100` small boards were not listed).
- **Back-end `Bay 8` wire-bond and glob-top capacity scales with Rungs 2–4.** Bonding 840 prototype modules/day fits one automated wire-bonder cell (`Kulicke & Soffa 8090`, [`fab-walkthrough.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-walkthrough.md)), whereas packaging 1.5–3M production chips/yr across Rungs 2–4 (`4,000–8,000` chips/day) will either require 3–5 parallel wire bonders in `Bay 8` (~`$150–400k` used) or subcontracting volume QFN-48 / SMT-reel assembly to an OSAT once designs graduate past Rung 1.
- **3.3 V-only plate count (`18` new plates).** Mixed-voltage `1.8–10 V` runs need 21–24 plates ([`process-flow.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md)), which would use `7,560–8,640` plates/yr at 360 runs and require a second SLX mask writer (`+$7–10M` capex, `+$2.8M/yr` opex) before adding new Rung 3/4 production reticles.

## Run it

```bash
python3 models/product_ladder.py
python3 models/product_ladder.py --json
```


---

<!-- Chapter 32. What the Spare Parts Would Cost — docs/spare-parts.md -->

# What the Spare Parts Would Cost

> **Status: Draft for critique (25 December 2026).** A first price and floor-space model for the donor machines and pre-tested spare modules that our [85-tool, 30-day plan](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md) assumes, from [`models/spare_parts.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/spare_parts.py) and [`models/spare_parts_assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/spare_parts_assumptions.json). Separates public secondary-market benchmarks from our own engineering guesses. No fab engineer has checked it, and we have no vendor quotes.

**The question:** our 85-tool budget ([`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md)) already allows **$5–15M** for start-up spare parts, but leaves out the donor machines and long-lead modules needed to cap multi-week breakdowns at one week. What would that extra stock cost, where would it sit, and is it cheaper than buying 91 working tools instead?

## What we found

1. **Standardizing the 85 live tools onto 15 chassis families lets 18 unhooked "as-is" donor machines back up the whole line.** Buying mixed brands lot-by-lot at auctions (~38 distinct models) would take about **36 donor machines** — doubling the donor bill, warehouse space, and open-control drivers.
2. **The donor machines plus a pre-tested pool of critical modules add $2.45–6.89M in direct capital, or $3.07–9.65M with our 25–40% contingency.** That raises the money to open in an existing Southeast Asian cleanroom from **$213–671M** to **$216–681M** (or from **$178–574M** to **$181–584M** with AI).
3. **Deep spares beat buying 91 live tools (`$218–690M`, `+$5.6–18.4M` to open) on cost, space, speed, and obsolescence risk.** Six extra cleanroom tools cost **$250–500k each just to move and hook up**, add permanent cleanroom space and four staff, run three days slower at the 90th percentile on 10-wafer standard runs (36 days vs. 33), and still stall if an obsolete circuit board cannot be bought.
4. **All 18 unhooked donor carcasses and the module test shop fit in about 4,510–5,885 sq ft of dry warehouse space — and zero ISO 5 cleanroom.** At an oversized brownfield campus like [Pocatello, Idaho](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md) (554,000+ sq ft of buildings), that is **about 1% of the roofed floor**, or roughly a third of its unused 16,000 sq ft expansion shell alone.
5. **Spread over 10 years at 360 runs a year (70% fill, 15,120 paid full-tile designs a year), the extra stock adds $20–$64 in capital per design, or $52–$149 including yearly module rebuilds.** That is **$0.71–$2.05 a chip** on a 5-wafer express run (73 good chips) and **$0.35–$1.00 a chip** on a 10-wafer standard run (149 good chips).

**Hold standardized donor carcasses in dry storage and pre-tested pumps, RF racks, quartz tubes, and laser modules on the shelf, rather than hooking up six more live tools.**

## Three strategies compared

Our main budget already includes **$5.1–15.3M** (`First spare parts`, scaled from $5–15M at 82 tools) for routine wear items — elastomer and Kalrez vacuum seals, valves, mass-flow controllers, halogen and mercury lamps, polishing heads, sputter targets, wet-bench plumbing, and 8-hour preventive-maintenance kits — plus **$2–5M a year** for tool replacement in running costs ([`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md), [`public-fab-budget.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/public-fab-budget.md)).

Below we compare leaving it at that (**A**), adding standardized donor carcasses and a pre-tested critical module pool so 3-week outages become 1-week swaps (**B**), or skipping deep spares and buying six more live, hooked-up cleanroom tools (**C**, the 91-tool `without spares` path in [`small-fab-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md)). Turnaround figures are simulated at 360 runs a year for 3.3 V chips (`average / nine in ten back by`):

| Strategy | Tools | Donors | Extra to open | To open | Extra each year | 5-wafer runs | 10-wafer runs |
|---|---:|---:|---:|---:|---:|---:|---:|
| A. Baseline shelf spares only | 85 | 0 | $0 | $213–671M | $0 | 29 / 34 d | 34 / 41 d |
| **B. 85 tools + donor carcasses & module pool** | **85** | **18** | **+$3.1–9.6M** | **$216–681M** | **+$0.48–1.29M** | **26 / 29 d** | **30 / 33 d** |
| C. 91 live tools, no deep spares | 91 | 0 | +$5.6–18.4M | $218–690M | +$0.72–1.27M | 27 / 31 d | 31 / 36 d |

- **Why Strategy A misses the 30-day goal:** without long-lead spares on site, a single 3-week wait for a pump overhaul, custom quartz tube, or obsolete VME board pushes nine 5-wafer express runs in ten out to **34 days** on our second-draft flow (or **38 days** on the first-draft metrology schedule in [`safer_fab.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/safer_fab.py)), and 10-wafer standard runs out to **about 41 days** (38–46 across simulation repeats because long outages are rare; [`speed-curve.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md)).
- **Yearly rebuilds in Strategy B ($0.48–1.29M/yr):** covers sending ~42.5 swapped modules a year (`0.5` long-outage events per tool across 85 tools) out for third-party rebuild or replacement ($8–22k each), $120–300k/yr for KrF excimer-laser chamber and optics service across two scanners, and $4–10/sq ft/yr to keep the warehouse dry. In practice, part or all of this could draw from the **$2–5M/yr** tool-replacement allowance already inside the fab's $27–47M/yr running budget; we show it as an addition so Strategy B is not flattered.

### What it adds to a design and a chip

Full-tile 3.3 V designs at 70% paid fill (42 paid slots a run), spreading the contingency-loaded capital addition over 10 years:

| Strategy & volume | Designs/yr | Cap/design | Rebuild/design | Total/design | 5w (73 chips) | 10w (149 chips) |
|---|---:|---:|---:|---:|---:|---:|
| **Strategy B, 360 runs/yr** | **15,120** | **$20–$64** | **$32–$86** | **$52–$149** | **$0.71–$2.05** | **$0.35–$1.00** |
| Strategy B, 180 runs/yr | 7,560 | $41–$128 | $63–$171 | $104–$299 | $1.42–$4.09 | $0.70–$2.00 |
| Strategy B, 52 runs/yr | 2,184 | $140–$442 | $219–$592 | $359–$1,034 | $4.92–$14.17 | $2.41–$6.94 |
| Strategy C, 360 runs/yr | 15,120 | $37–$122 | $47–$84 | $84–$205 | $1.16–$2.81 | $0.57–$1.38 |
| Strategy C, 180 runs/yr | 7,560 | $74–$243 | $95–$167 | $169–$411 | $2.31–$5.63 | $1.13–$2.76 |
| Strategy C, 52 runs/yr | 2,184 | $256–$842 | $328–$579 | $584–$1,421 | $8.01–$19.47 | $3.92–$9.54 |

At 360 runs a year, Strategy B adds **about 2–4%** to our $2,500–$3,900 operating cost for a full-tile design ([`speed-curve.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md)) — or **under 2%** if yearly module rebuilds are funded out of the existing $2–5M/yr tool-replacement budget (`$20–$64` per design).

## Which parts break for weeks

Public reports from aging research fabs show that multi-week tool outages come from two different problems — **obsolete proprietary parts** and **long overhaul turnarounds on heavy wear modules**:

- **Cited primary facts (precedents, not quotes for our site):**
  - **Obsolescence risk on aging fabs:** Sandia National Laboratories' MESA complex scores its older tools explicitly on single-point obsolescence and the risk of month-long outages once vendor parts end ([Sandia OSTI 1838584, January 2022](https://www.osti.gov/servlets/purl/1838584)). UC Berkeley's Microlab lost a wafer stepper for two months and a line-width microscope for five weeks in 2008 ([2008 report](https://microlab.berkeley.edu/text/2K8YER/bob.html)), while keeping five standardized Lam Rainbow and TCP etchers running in-house ([2007 report](https://microlab.berkeley.edu/text/2K7YER/Bob.html)).
  - **Vacuum pumps (3–6 week outside rebuilds):** Process powders and halides (`TEOS`, `WF₆`, `AlCl₃`) seize sub-fab dry pumps. Public US vacuum dealers list rebuilt Edwards `iH1000` and `iH1800` dry pumps at **$14,000–$22,500** ([Provac iH1000](https://www.provac.com/products/edwards-ih-1000-dry-pump), [Provac iH1800](https://www.provac.com/products/edwards-ih-1800-dry-pump-rebuilt), [VacuumLK](https://www.vacuumlk.com/product-page/edwards-ih1000-mk5-refurbished); accessed Dec 2026), rebuilt CTI/Brooks `Cryo-Torr 8` cryopumps at **$7,500–$8,500** ([Provac](https://www.provac.com/products/cti-cryo-torr-8-vpb-cryo-pump), [Austin Cryogenics](https://www.austincryogenics.com/products/cti-cryo-torr-8-high-vacuum-pump); accessed Dec 2026), and rebuilt mag-lev turbomolecular pumps at **$5,000–$18,000** depending on size and controller ([PTB Sales](https://www.ptbsales.com/rebuilt/high-vacuum/turbo.html), [EquipX](https://www.equipx.net/vacuum/turbomolecular-pumps-systems); accessed Dec 2026).
  - **RF plasma chains, ion sources, quartz tubes, and KrF lasers:** Secondary dealers list refurbished Advanced Energy RF generators at **$6,000–$25,000** and motorized vacuum-capacitor matchboxes at **$3,500–$7,000** ([Machinio AE listings](https://www.machinio.com/brand/advanced-energy?search=rls); accessed Dec 2026). Vertical 200 mm LPCVD and oxidation quartz process tubes cost **$9,500–$25,000+** before low-alkali `GE224` glass premiums and silicon-carbide boats, with 4–8 week glassblowing lead times ([Caladan Semi 2026 guide](https://caladansemi.com/blog/used-lpcvd-furnace-tube-buying-guide-2026), [CGI Quartz](https://cgiquartztubes.com/product/vertical-furnace-quartz-tube/); accessed Dec 2026). Implanter Bernas ion sources last roughly **50–150+ arc hours** before rebuild ([Industrial Accelerators implant chapter](https://accel-link.ca/wp-content/uploads/2024/08/ImplantchapterIndustrialAccerators2012.pdf)), with third-party refractory parts sold by [Plansee](https://ionimplant.plansee.com/). ASML aims to keep `PAS 5500` scanners running until at least 2035 ([ASML 2025 Annual Report](https://ourbrand.asml.com/m/8ab959d4926657b/original/asml-2025-annual-report-strategic-report-section.pdf-1)), and independent houses such as [Epicrew](https://www.epicrew.com/en/e_laser/) refurbish older Cymer `ELS-6000/7000` KrF laser modules, though university labs still note heavy specialist dependence ([UCSB Nanofab](https://wiki.nanofab.ucsb.edu/wiki/Stepper_3_(ASML_DUV))).

An unrefurbished donor carcass cannot supply a trustworthy dry pump, cryopump, excimer discharge chamber, or ultra-clean gate-oxide quartz tube on short notice — those parts on an "as-is" machine are worn, contaminated, or already removed. Strategy B pairs the donor carcasses with **62 pre-tested drop-in modules and an on-site test bench**:

| Subassembly / test kit | Qty | Unit | Total | Basis |
|---|---:|---:|---:|---|
| Sub-fab dry roughing pumps | 10 | $14–26k | $140–260k | sourced |
| Mag-lev turbomolecular pumps and controllers | 8 | $8–18k | $60–144k | sourced |
| Cryopumps and helium compressors | 8 | $8–12k | $60–96k | sourced |
| RF/DC generators and motorized matchboxes | 12 | $10–32k | $114–384k | sourced |
| Wafer-handling robots and servo controllers | 8 | $10–22k | $80–176k | sourced |
| KrF excimer laser chamber, LNM and scanner kit | 1 | $350–950k | $350–950k | assumption |
| Implanter Bernas ion sources and HV supplies | 9 | $10–25k | $90–225k | sourced |
| Cleanliness-dedicated furnace quartz tubes and heaters | 5 | $22–52k | $110–260k | sourced |
| Board test rigs, leak detector and N2 dry cabinets | 1 | $150–355k | $150–355k | assumption |
| **Subassembly pool subtotal** | **62** | | **$1.15–2.85M** | |

- **Why six ion sources and five quartz tubes:** dopant cross-contamination (`B`, `P`, `As`) and furnace cleanliness rules mean a gate-oxide tube (`GE224` quartz) or boron ion source cannot swap into a polysilicon or arsenic slot. Each cleanliness group needs its own ready spare on the rack.
- **Why a week, not a day:** swapping a pump, robot, quartz tube, or VME board takes hours, not weeks — but pumping down, baking out moisture, helium leak-checking, and running particle and film qualification wafers before trusting customer lots still turns a major chamber opening into a **3- to 7-day recovery**. That is why `SPARES = (0.5, 7)` caps long outages at seven days rather than eight hours.

## Donor machines vs. more working tools

Public liquidation sales show a wide gap between **refurbished, warrantied, hooked-up cleanroom tools** and **unrefurbished "as-is, where-is" carcasses** bought solely for proprietary boards, castings, linear motors, slit valves, and wiring harnesses:

- **Public benchmarks:** [BelGaN's January 2025 bankruptcy auction](https://evertiq.com/news/57059) (`online-auctions.be`) liquidated an entire 5,000 m² 150/200 mm fab's movable machinery for roughly **€23M**. Korean press estimated [Samsung's autumn 2026 sale](https://www.thelec.net/news/articleView.html?idxno=15285) of ~300 closed-line 200 mm tools at **$20–60M (~$70,000–$200,000 per tool as they stood)** ([`fab-shortlist.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-shortlist.md)). At the scarce end, a used-equipment dealer's Q2 2026 price index listed `ASML PAS 5500` scanners at **$450,000 as-is** against **$750,000–$1.5M refurbished** ([Caladan Semi](https://caladansemi.com/blog/used-semiconductor-equipment-price-index-q2-2026), [`engineer-question-research.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/engineer-question-research.md)).
- **Skipping cleanroom hookup is where the big saving comes from:** in [`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md), refurbishing a working tool adds **50–100%** of its purchase price, and moving, rigging, and hooking it up to ISO 5 cleanroom air, sub-fab pumps, double-contained toxic gas sticks, ultra-pure water, and exhaust scrubbers costs **$250,000–$500,000 per tool**. An unhooked donor carcass needs only de-installation, nitrogen purge, crating, freight, and dry warehouse rigging — modeled at **$20,000–$45,000 per machine**.

### Standardizing 85 tools into 15 chassis families

Our 85 live tools sit in 35 separated process and measurement pools plus three support groups (23 tool rows in [`used_tool_fab_assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/used_tool_fab_assumptions.json)). Standardizing on shared mainframes — for example, putting general PECVD, HDP gap-fill, and tungsten CVD on one **Applied Materials Centura 5200** mainframe family instead of mixing in pump-heavy `P5000` tools, sharing the **ASML PAS 5500** stage and electronics across KrF and i-line scanners, and sharing the **Axcelis GSD 200** spinning-disk end-station across high-current and high-energy implanters — covers all 85 tools with **15 chassis families and 18 donor carcasses**:

| Chassis family | Live | Donors | As-is | Landed |
|---|---:|---:|---:|---:|
| ASML PAS 5500 scanner platform | 4 | 2 | $195–600k | $235–690k |
| TEL Clean Track ACT 8 | 2 | 1 | $40–150k | $60–195k |
| Lam TCP / Rainbow 200 mm plasma etcher | 8 | 2 | $65–190k | $105–280k |
| Gasonics L3510 microwave resist stripper | 4 | 1 | $15–50k | $35–95k |
| Automated polypropylene / PTFE wet bench | 5 | 0 | $0 | $0 |
| Varian E500 medium-current implanter | 2 | 1 | $60–220k | $80–265k |
| Axcelis GSD 200 mm high-current / high-energy implanter | 4 | 2 | $210–740k | $250–830k |
| TEL Alpha-8SE vertical furnace | 11 | 1 | $15–70k | $35–115k |
| Steag / Mattson Heatpulse 8108 rapid heater | 4 | 1 | $30–95k | $50–140k |
| Applied Materials Endura 5500 PVD mainframe | 4 | 1 | $65–210k | $85–255k |
| Applied Materials Centura 5200 CVD mainframe | 11 | 2 | $95–270k | $135–360k |
| Ebara F-REX200 rotary CMP polisher | 6 | 1 | $35–200k | $55–245k |
| Hitachi S-9220 CD and defect-review SEM | 4 | 1 | $35–120k | $55–165k |
| KLA / Soluris optical metrology and defect inspection | 7 | 1 | $65–240k | $85–285k |
| 200 mm prober, scrubber and wafer-handling support | 9 | 1 | $15–75k | $35–120k |
| **Total standardized fleet** | **85** | **18** | **$0.94–3.23M** | **$1.30–4.04M** |

- **Why wet benches need zero carcasses:** a 5.5 m polypropylene wet deck uses standard PTFE pneumatic valves, heaters, megasonic transducers, and industrial PLCs that sit cheaply on a shelf without storing a whole plastic tank bench.
- **What an unstandardized auction mix would cost:** buying 38 mixed models across opportunistic liquidation lots would require **36 donor carcasses ($2.60–8.08M landed)** — adding $1.3–4.0M before contingency, doubling warehouse space, and forcing technicians and open-control [`secsgem` gateways](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-walkthrough.md) to support twice as many legacy buses.

### Floor space and simultaneous-outage risk

- **4,510–5,885 sq ft of dry gray space, 0 sq ft of cleanroom:** Using the machine dimensions in [`models/tool_sizes.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/tool_sizes.json) (plus 2.5 m² for an unhooked KrF laser frame), the 18 donor carcasses have a raw footprint of **135.7 m² (1,460 sq ft)**. Allowing 2.2–2.8× for power racks, crates, and pull aisles (`3,210–4,085 sq ft`) plus `1,300–1,800 sq ft` for subassembly pallet racks, horizontal quartz-tube coffins, nitrogen-purged PCB cabinets, and a board-test and helium-leak-check bench brings total dry storage to **4,510–5,885 sq ft**. At [Pocatello](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md), that is **0.8%–1.1%** of the campus's 554,000+ sq ft of buildings (or **28%–37%** of its unused 16,000 sq ft expansion shell), whereas Strategy C's 91 live tools need **+900–1,257 sq ft** of active ISO 5 cleanroom.
- **Why 91 live tools remain fragile:** even after adding six live tools, **27 of the 35 separated pools in Strategy C still have only two machines** (down from 31 of 35 in the 85-tool line). If one tool in a 2-tool pool waits three weeks for an obsolete board, any long or routine breakdown on its partner halts every run at that step. Cutting long outages from 21 days to 7 days reduces expected overlapping long-outage time in a 2-tool pool **ninefold** (`(21 / 7)² = 9`), while guaranteeing that the discontinued board or casting actually exists on site.

## Limits

- **"As-is" donors can arrive with the exact weak board already dead or stripped.** Buying blind auction carcasses without board inventories risks paying freight on empty shells. That is why Strategy B budgets **$150–355k** for test jigs, a helium leak detector, and nitrogen storage cabinets to test pulls on arrival, and why a technician should inspect high-value donors (`PAS 5500`, `GSD`, `Endura`) before purchase.
- **KrF excimer laser prices are our widest single component guess.** Proprietary `Cymer ELS-6000/7000` discharge chambers, line-narrowing optics, and ASML stage alignment software have no public price list; our **$350–950k** capital reserve and **$120–300k/yr** laser overhaul allowance could easily vary by 2×.
- **The in-house mask writer (`Bay 0`) is not covered here.** Our `$12–25M` mask shop has a single `Mycronic SLX` writer ([`mask-shop.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop.md)); buying a second laser writer just for parts would cost millions, so `Bay 0` still depends on a vendor service contract or fast air-freight spares.
- **Contaminated wet parts cannot cross clean/metal boundaries.** Electronics racks, motors, power supplies, robots, and external pumps swap freely across a chassis family, but chamber bodies, electrostatic chucks, and quartz hardware that have seen aluminum, cobalt, or heavy dopants cannot move onto pre-metal or gate-oxide tools without risking killer defects.
- **Outage rates (`0.5/yr` per tool) and 7-day swap recovery remain assumptions,** not measurements from a 25-year-old 200 mm line ([`small-fab-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md)).

## Run it

```bash
python3 models/spare_parts.py
python3 models/spare_parts.py --json
```


---

<!-- Chapter 33. Tools We May Have Missed, and Splitting Wet Benches Four Ways — docs/equipment-gaps.md -->

# Tools We May Have Missed, and Splitting Wet Benches Four Ways

> **Status: Draft for critique (25 December 2026).** Stress-testing two equipment gaps flagged in [`small-fab-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md) — four-way wet-bench contamination control and three auxiliary 200 mm tool types from Intel's surplus catalog — using [`models/equipment_gaps.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/equipment_gaps.py). Built from public sources and explicit assumptions by AI. No fab engineer has checked it.

**The question:** our [85-tool plan](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md) splits its five wet benches only two ways — three before metal and two after — and leaves out three common 200 mm support tools: a solvent spray cleaner after metal etch, ultraviolet resist curing, and washers for wafer cassettes and boxes. What happens to turnaround, cost and floor space if we fix both?

## What we found

1. **Five wet benches cannot be split four ways.** Dividing the existing five benches across [Stanford's four cleanliness groups](https://web.stanford.edu/class/ee410/cleaning.pdf) breaks our "no single point of failure" rule. Putting two benches before furnaces (`2 + 1 + 1 + 1`) overloads the lone front-end stripping bench and pushes nine runs in ten from **day 29 to day 174**. Even the best five-bench split (`1 + 2 + 1 + 1`) slips to **day 44** when any of the three remaining single benches goes down for a week.
2. **Keeping two benches in every class takes 8 wet benches (88 tools), and matching day 29 takes 9 (89 tools).** Eight wet benches (`2 + 2 + 2 + 2`) bring nine 5-wafer express runs in ten back by **day 29.5** — inside 30 days, half a day slower than before. Adding a ninth bench to the 15-visit front-end stripping group (`2 + 3 + 2 + 2`, not `3 + 2 + 2 + 2`) brings nine in ten back by **day 28.6**.
3. **Adding the three extra tool types brings the fab to 94 or 95 tools and keeps 30-day turnaround.** With two post-metal solvent spray processors, two UV resist photostabilizers and two cassette/box washers, nine 5-wafer express runs in ten return by **day 29.7** on 94 tools (`8` wet benches + `6` auxiliary) and **day 29.0** on 95 tools (`9` wet benches + `6` auxiliary). Ten-wafer standard runs ([`speed-curve.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md)) return by **day 33.1** and **day 32.6**.
4. **All nine or ten extra machines raise the opening budget by about 4–5%.** In an existing cleanroom in Southeast Asia, opening rises from **$213–671M** (85 tools) to **$221–698M** (94 tools, **+$8.3–27.0M**) or **$222–702M** (95 tools, **+$9.3–30.5M**), and yearly running cost rises by **$1.1–2.1M**. A full-tile 3.3 V design rises by less than $150 (**+$1–2 a chip** on 5-wafer express runs, or **+$0.50–1 a chip** on 10-wafer standard runs).
5. **The larger fleet still fits inside Pocatello's `Fab 10` cleanroom.** Both 94 and 95 tools fit inside `Fab 10`'s **40,000 sq ft** 200 mm cleanroom ([`pocatello-site.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md)) — using **37,870 sq ft** across its two 76 m aisles (`26,829–37,774 sq ft` in our scaled cleanroom budget) and leaving **over 19,000 sq ft** of built primary cleanroom spare across the **57,000+ sq ft** combined `Fab 10 + Fab 9` cleanroom.

**So if a process engineer confirms we need all four wet-bench classes and all three auxiliary tool groups, we should plan on 94 to 95 tools, not 85 — and the building does not need to grow.**

### Turnaround across the cases

360 runs a year, 3.3 V chips, with spare parts on the shelf capping rare multi-week outages at one week (`SPARES` in [`models/safer_fab.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/safer_fab.py)):

| Case | Wet-bench split (`pre-furnace + strip + salicide + after metal`) | Aux tools | Total tools | 5-wafer avg / 9 in 10 (days) | 10-wafer avg / 9 in 10 (days) |
|---|---|---:|---:|---:|---:|
| **Case 0:** Baseline 2-way wet split | `3 before metal + 2 after metal = 5` | 0 | **85** | **26.2 / 29.0** | **29.3 / 32.7** |
| **Case 1a:** Same 5 benches split 4 ways | `2 + 1 + 1 + 1 = 5` | 0 | 85 | 123.7 / 174.2 | 124.6 / 171.1 |
| **Case 1b:** Best 5-bench 4-way split | `1 + 2 + 1 + 1 = 5` | 0 | 85 | 33.8 / 43.7 | 39.0 / 53.7 |
| **Case 2a:** 4-way wet, two per class | `2 + 2 + 2 + 2 = 8` | 0 | 88 | 26.6 / 29.5 | 29.5 / 32.9 |
| **Case 2b:** 4-way wet, 3rd on pre-furnace | `3 + 2 + 2 + 2 = 9` | 0 | 89 | 26.3 / 29.1 | 29.5 / 33.0 |
| **Case 2c:** 4-way wet, 3rd on front-end strip | `2 + 3 + 2 + 2 = 9` | 0 | **89** | **25.8 / 28.6** | **28.9 / 32.0** |
| **Case 3a:** 4-way wet (`2+2+2+2`) + 3 aux groups | `2 + 2 + 2 + 2 = 8` | 6 | **94** | **26.7 / 29.7** | **29.9 / 33.1** |
| **Case 3b:** 4-way wet (`2+3+2+2`) + 3 aux groups | `2 + 3 + 2 + 2 = 9` | 6 | **95** | **26.2 / 29.0** | **29.4 / 32.6** |

### Cost and cleanroom space across the cases

Existing cleanroom, Southeast Asia, 360 5-wafer express runs a year, 70% of slots sold, without the extra shelf-spares allowance ([as in our 85-tool budget](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md#what-it-costs); 10-wafer standard runs share the same opening, yearly and staff figures and add about $75 in silicon per design for 149 good chips instead of 73):

| Plan | Tools | Staff | To open | To open, with AI | Each year | One full-tile design | Scaled cleanroom budget | Pocatello `Fab 10` fit (40,000 sq ft) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Case 0:** Baseline (5 wet) | **85** | 189 | **$213–671M** | **$178–574M** | **$27–47M** | **$2,469–$3,810** | 25,457–35,640 sq ft | 37,870 sq ft (fits) |
| **Case 2a:** 4-way wet (8 wet) | 88 | 191 | $216–682M | $180–583M | $27–48M | $2,493–$3,852 | 25,915–36,280 sq ft | 37,870 sq ft (fits) |
| **Case 2c:** 4-way wet (9 wet) | **89** | 192 | **$217–685M** | **$181–586M** | **$27–48M** | **$2,501–$3,866** | 26,067–36,494 sq ft | 37,870 sq ft (fits) |
| **Case 3a:** 8 wet + 6 aux | **94** | 195 | **$221–698M** | **$184–597M** | **$28–49M** | **$2,540–$3,936** | 26,829–37,561 sq ft | 37,870 sq ft (fits) |
| **Case 3b:** 9 wet + 6 aux | **95** | 196 | **$222–702M** | **$185–600M** | **$28–49M** | **$2,548–$3,949** | 26,982–37,774 sq ft | 37,870 sq ft (fits) |

## Why five wet benches cannot be split four ways

In Prof. Krishna Saraswat's [Stanford EE410 cleaning and contamination guidelines](https://web.stanford.edu/class/ee410/cleaning.pdf) (Stanford Nanofabrication Facility lecture notes, accessed December 2026), shared CMOS wet benches are separated by irreversible contamination boundaries ("once contaminated, always contaminated"):

1. **Pre-diffusion / pre-gate RCA clean (`wbdiff`):** `4:1 H₂SO₄:H₂O₂`, dilute `50:1 HF`, and `5:1:1 H₂O:H₂O₂:HCl` exclusively for pristine non-metal wafers immediately before quartz oxidation and diffusion furnaces. Trace alkali or transition metals here bake into gate oxide traps, ruin carrier lifetime, and contaminate quartz furnace tubes for every run that follows.
2. **Front-end acid / resist / post-implant strip (`wbnonmetal`):** boiling piranha, dilute HF, hot phosphoric nitride strip (`NITSTRIP`), and post-etch / post-implant cleans on wafers that carry heavy organic resist or implant crust (`As`, `P`, `B`) — still strictly before any transition metal or silicide touches the wafer. (Notice [`fab_optimizer_assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/fab_optimizer_assumptions.json) already puts `SABE`, the silicide-block oxide etch right before metal sputter, on a before-metal dry etcher; our four-way wet split fixes its wet clean the same way so wafers do not visit a metal-tainted bath before cobalt pre-clean.)
3. **Salicide clean (`wbsilicide`):** the dilute-HF native-oxide pre-clean immediately before cobalt or titanium sputter (`SALMET`) and the selective `H₂O:H₂O₂:HCl` / ammonia-peroxide wet strip that dissolves unreacted bulk Co or Ti off the spacers (`SALWET`). Because bulk transition metal dissolves directly into this bath, Stanford treats `wbsilicide` as a dedicated transition-metal station that must never share tanks with `wbdiff` or `wbnonmetal`.
4. **Back-end post-metal / contact / via clean (`wbmetal`):** cleans after contact etch onto silicide (`CONTE`, `CONTB`), aluminum-copper wiring etches (`M1E`–`M5E`), tungsten-plug via etches (`V1E`–`V4E`), and pad opening (`PADE`), where piranha and HF would corrode exposed metal.

How all wet-clean visits in [`process_flow_first_draft.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/process_flow_first_draft.json) and [`process_flow.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/process_flow.json) divide across the four classes:

| Wet-clean pool | Stanford station | 3.3 V flow | All voltages (draft 1) | All voltages (draft 2) | Case 3 (3.3 V, with solvent spray) |
|---|---|---:|---:|---:|---:|
| `Wet bench: pre-furnace clean` | `wbdiff` | 6 | 8 | 8 | 6 |
| `Wet bench: front-end strip` | `wbnonmetal` | 15 | 25 | 20 | 15 |
| `Wet bench: salicide` | `wbsilicide` | 2 | 2 | 2 | 2 |
| `Wet bench: after metal` | `wbmetal` | 12 | 12 | 12 | 7 |
| `Solvent spray, after metal` | `PRX / EKC` | 0 | 0 | 0 | 5 |
| **Total post-step wet/solvent cleans** | | **35** | **47** | **42** | **35** |

*(Intel's [200 mm surplus equipment catalog](https://www.intel.de/content/dam/doc/reference-guide/irc-fab-equipment-list.pdf), accessed December 2026, reflects a similar production split across its automated SCP wet benches: `9400 AWB GATE PRE-CLEAN`, `9415 AWB SULFURIC CLEAN`, `9415 AWB BACK END`, and `9415 AWB LITHO/TF REGEN`.)*

Simulating five wet benches across four pools fails for two distinct reasons:

- **Steady-state overload (`2 + 1 + 1 + 1`, Case 1a):** At 360 runs a year plus 50% extra monitor/rework wafers (`540` effective starts a year, or `0.062` runs an hour), 15 one-hour visits on a single front-end strip bench demand `0.92` busy hours every wall-clock hour — **about 110% of one machine's 84% ready time**. The queue never clears, pushing nine runs in ten to **174.2 days**.
- **Single-point-of-failure outages (`1 + 2 + 1 + 1`, Case 1b):** Moving the second bench onto front-end strip keeps every pool below 100% average load, **but leaves three pools with one machine**. Under our `SPARES` outage assumption (one week-long repair every two years per machine, on top of 8-hour routine repairs), those three singletons suffer a week-long stop in **about 78% of years** (`1 − e⁻¹·⁵`), halting every wafer in the line and pushing nine runs in ten to **43.7 days** (53.7 days for 10-wafer runs).
- **Even the 2-visit salicide pool needs a twin:** Giving `2 + 3 + 1 + 2 = 8` benches leaves only `Wet bench: salicide` as a singleton (~15% average load). With shelf spares it slips to **29.2 days**; without shelf spares (`OUTAGES`, three-week part waits), that single two-visit bench alone drags nine runs in ten to **36.8 days**.
- **Where the 9th bench belongs:** Putting two benches in every class (`2 + 2 + 2 + 2 = 8` benches, 88 tools) brings 5-wafer `p90` down to **29.5 days**. Adding a ninth bench to the 6-visit pre-furnace pool (`3 + 2 + 2 + 2`, Case 2b) barely moves `p90` (**29.1 days**), whereas putting it on the 15-visit front-end strip pool (`2 + 3 + 2 + 2`, Case 2c) cuts `p90` to **28.6 days** — beating our 29-day baseline.

## The three extra tool types

All three omitted tool types noted in [`small-fab-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md) appear by exact model name in the 200 mm section of the [Intel Resale Corporation Fab Equipment List](https://www.intel.de/content/dam/doc/reference-guide/irc-fab-equipment-list.pdf) (accessed December 2026). Secondary-market dealers list all three on a "Request quote" basis rather than with public price tags, so **we separate cited primary hardware facts from our illustrative purchase-price assumptions** per [`SCOPE.md`](https://github.com/universalfoundries/universalfoundries/blob/main/SCOPE.md) (historical surplus listings are precedents, not quotes for a specific site):

| Auxiliary group (count) | Cited 200 mm precedent & public dimensions | Why a 180 nm aluminum-wiring fab needs it | Assumed unit price (before refurb & install) | Visits per wafer (3.3 V / all) |
|---|---|---|---|---:|
| **Post-metal solvent spray** (`×2`, inline, `Bay 5`) | Intel IRC 200 mm list: **`SEMITOOL WST 308 — SOLVENT SPRAY PROCESSOR`** (`SSPli`). A public [Wotol listing for the Semitool WST 306 MG](https://www.wotol.com/product/semitool-wst-306-mg/2631312) (same compact batch-spray family; remote drum cabinet excluded) measures `36 × 39 × 61 in` (**`0.91 × 0.99 × 1.55 m`**); [ClassOne](https://www.classoneequipment.com/Semitool-Scepter-Spray-Solvent-Tool-SST-421) and [Shellback](https://shellbacksemi.com/products-upgrades/wet-processing-systems/) document 200 mm SST/WST heated-solvent chambers | `Cl₂ / BCl₃` plasma etching of `AlCu` (`M1E`–`M5E`) leaves chlorinated sidewall polymers. Water hydrolyzes trapped chlorine into `HCl` that eats wormholes into aluminum tracks, while acid piranha dissolves aluminum ([Stanford `cleaning.pdf`](https://web.stanford.edu/class/ee410/cleaning.pdf), slides 21–22). Enclosed rotational spray with heated amine/solvent strippers (such as `PRX-127` or `EKC265`) removes sidewall polymer and passivates wiring safely | **$60,000–$180,000** *(assumption: between single-wafer strip and a full wet bench)* | **5 / 5** *(diverted from aqueous after-metal wet bench on `M1E`–`M5E`)* |
| **UV resist cure / photostabilizer** (`×2`, inline, `Bay 2`) | Intel IRC 200 mm list: **`AXCELIS TECHNOLOGIES INC 200 PCU — DUV CURE`** (`DUVxx`). Documented at the [Chip History Center](https://www.chiphistory.org/343-fusion-200-pcu-photostabilizer) and listed on [Exapro](https://www.exapro.com/axcelis-fusion-200-pcu-p240707287/) as a 125–200 mm dual-unicassette microwave-UV photostabilizer. Floor drawings are not public; we assume **`1.10 × 1.60 × 1.75 m`** *(stand-in slightly larger than the `0.85 × 1.10 m` [Gasonics L3510](https://www.online-auctions.be/lot/588784) stripper)* | High-current source/drain and extension implants (`NLDD`, `PLDD`, `NSD`, `PSD`, plus `LVNX`, `LVPX` at 1.8 V) and high-power `Cl₂ / BCl₃` metal etches (`M1`–`M5`) heat thick photoresist past `120–140 °C`. Broadband deep-UV flood exposure on a ramped hot chuck cross-links the resist skin so it does not wrinkle (reticulate) or outgas `N₂` and "pop" inside implanters and etchers | **$50,000–$150,000** *(assumption: comparable to used 200 mm atmospheric asher/strip tools)* | **9 / 11** *(added inline after lithography, ~40 wafers/hr)* |
| **Cassette & SMIF box washer** (`×2`, support, `Bay 5`) | Intel IRC 200 mm list: **`SEMITOOL STORM II — BOAT BOX CLEAN`** (`BBCxx`, `FAB SUPPORT`). A [TaraSemi listing for the Semitool Storm III](https://www.tarasemi.com/listings/7700345-used-semitool-storm-iii-wafer-cassette-box-clean-system) gives a `66 × 60 × 48 in` (**`1.68 × 1.52 m`**) envelope; [SITEK](https://sitekprocess.com/equipment-box-washers/) lists `40 × 40 × 20 in` chambers on Entegris / Fluoroware `HTC` box washers | Plastic and Teflon carriers adsorb acid vapors, outgas organics onto HF-passivated silicon, and transfer trace metals ([Stanford `cleaning.pdf`](https://web.stanford.edu/class/ee410/cleaning.pdf), slides 30 & 34). Four-way wet benches fail if dirty 25-slot cassettes carry Co or Al back to pre-furnace wafers. Buying **two** washers keeps front-end `Clean` carriers out of the back-end `Metal` washer | **$40,000–$120,000** *(assumption: centrifugal DI-water carrier washer)* | **Off-line** *(washes empty return carriers off the lot critical path)* |

**What about the bare-wafer particle counter and sheet-resistance mapper?** Both also appear on Intel's 200 mm surplus list (`KLA TENCOR 6200 SURFSCAN BARE` and `KLA TENCOR RS55 OMNIMAP`). Our 85-tool budget ([`used_tool_fab_assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/used_tool_fab_assumptions.json)) already includes **2** units under `Defect review microscope and particle counter` and **4** units under `Resistance, stress and electrical test` (`$30,000–$400,000` each). We do not need to raise the tool count for them, only confirm during procurement that one of the two defect-review slots is an unpatterned laser surface scanner (such as a Surfscan 6200/6220) and one of the four electrical-test slots is a four-point sheet-resistance mapper (such as an OmniMap RS55/RS75) for implant and salicide dose checks.

**Where the extra money goes:** Buying all six auxiliary machines adds **$0.30–0.90M** in used-tool purchase price, **$0.15–0.90M** in refurbishment (`50–100%`), and **$1.50–3.00M** in rigging, hookup and installation (`$250–500k` per tool, because heated solvent drains, exhaust scrubbers, DI water and 208 V three-phase power dominate small-tool costs) — **$1.95–4.80M** direct, or **$2.44–6.72M** with `25–40%` contingency. Adding three or four wet benches plus the `grows_with_tools = 0.5` share of cleanroom services, first spares, utilities and staffing brings the full opening-cost delta over our 85-tool baseline to **+$8.3–27.0M** (94 tools) or **+$9.3–30.5M** (95 tools).

## Does it still fit in the building?

Yes. Using the machine dimensions and `0.8 m` all-round service clearance in [`models/tool_sizes.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/tool_sizes.json) alongside the bay packing rules of [`site/js/fab-layout.js`](https://github.com/universalfoundries/universalfoundries/blob/main/site/js/fab-layout.js) (placing the two UV photostabilizers in `Bay 2` Lithography and the extra wet benches, solvent spray tools and carrier washers in `Bay 5` Wet Clean):

| Space measure | 85 tools (baseline) | 89 tools (Case 2c) | 94 tools (Case 3a) | 95 tools (Case 3b) | Building limit at Pocatello ([`pocatello-site.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md)) |
|---|---:|---:|---:|---:|---:|
| Raw tool chassis area | 5,912 sq ft | 6,321 sq ft | 6,331 sq ft | 6,433 sq ft | — |
| Tool + `0.8 m` clearance envelope | 10,498 sq ft | 11,184 sq ft | 11,408 sq ft | 11,580 sq ft | — |
| Scaled cleanroom budget (`with_tools`) | 25,457–35,640 sq ft | 26,067–36,494 sq ft | 26,829–37,561 sq ft | 26,982–37,774 sq ft | **40,000 sq ft** (`Fab 10` alone) |
| Single-aisle schematic strip (`Bay S` + `Bays 0–8`) | 34,961 sq ft | 36,100 sq ft | 36,317 sq ft | 39,014 sq ft | — |
| **Pocatello `Fab 10` (`Bay 0` + `Bays 1–6`, two 76 m aisles)** | **37,870 sq ft** | **37,870 sq ft** | **37,870 sq ft** | **37,870 sq ft** | **40,000 sq ft** (`Fab 10` cleanroom) |
| `Fab 10` `Bay 3 + Bay 5` packed row length | 54.0 m | 65.1 m | 65.7 m | 73.7 m | **76.0 m** (`Fab 10` south aisle) |
| **Pocatello `Fab 10` + `Bay 7` probe cleanroom** | **40,473 sq ft** | **40,473 sq ft** | **40,473 sq ft** | **40,473 sq ft** | **57,000+ sq ft** (`Fab 10 + Fab 9` primary cleanroom, + 7,000 sq ft probe + 16,000 sq ft expansion) |

Why does Pocatello `Fab 10`'s used area stay at **37,870 sq ft** all the way from 85 to 95 tools? Because `Fab 10`'s two 76 m aisles ([`fab-walkthrough.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-walkthrough.md)) already had empty spacing along `Bay 3 + Bay 5` (`54.0 m` packed out of `76.0 m` at 85 tools). Adding three wet benches, two solvent spray processors and two cassette washers into `Bay 5` fills that existing row to **`65.7 m`** (94 tools) or **`73.7 m`** (95 tools) — still inside `76.0 m` with more than `0.8 m` between neighbors, without touching `Fab 10`'s spare south-aisle bay, `Fab 9`'s ~17,000+ sq ft linked cleanroom, or the 16,000 sq ft expansion shell.

## Limits

- **Still not checked by a fab engineer.** A veteran 200 mm integration or wet-process engineer should check whether any front-end acid baths can safely share dual-hood wet benches, and whether contact/via polymer cleans (`CONTE`, `V1E`–`V4E`, `PADE`) should also run on the solvent spray processor rather than an aqueous back-end bench (moving them too would lighten `Wet bench: after metal` and change turnaround by less than 0.2 days).
- **Backside film removal (`BFR`) is still modeled on a wet bench.** SKY130's step notes expect a single-wafer spin-etch tool (such as an SEZ spin processor, which appears in the 300 mm table of Intel's surplus list as `SEZ SP304`) so polysilicon/oxide can be etched off the wafer backside without wetting the front.
- **Queue-time (`Q-time`) windows are not enforced in the simulator yet.** Stanford's rules require loading quartz furnaces within **1 hour** of a `wbdiff` clean (and [`small-fab-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md) notes a **2-hour** window between pre-clean and cobalt sputter). If a furnace or sputter tool is busy when a clean finishes, the lot must be re-cleaned. Our 5-wafer line keeps furnace and sputter utilization low so tools usually wait for wafers, which helps, but dispatch software still has to lock the clean-to-furnace handoff.
- **Prices and one footprint are estimates.** Broker listings for used Semitool `WST/SST`, `Storm` and Axcelis `200PCU` machines do not publish prices, and `200PCU` listings omit exterior dimensions. Heated solvent tools also require flammable-solvent storage, fire suppression and organic-solvent waste collection that we assume fit inside our existing `$12–36M` gas/chemical and `$5–18M` waste-treatment allowances.

## Run it

```bash
python3 models/equipment_gaps.py
```


---

<!-- Chapter 34. How Many People the Fab Needs — docs/fab-staffing.md -->

# How Many People the Fab Needs

> **Status: Draft for critique (25 December 2026).** Staff by role, from [`models/fab_staffing.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/fab_staffing.py). We worked up from the jobs to be done, because we found no published staffing plan for a small 200 mm fab. Most inputs are our guesses. It was written by AI, and no fab engineer has checked it.

## What we found

1. **Our budget of 270 staff looks about right.** The middle estimate is about 207 people for 90 tools and 242 for 111. The range is wide: about 120 to 430.
2. **Maintenance technicians are the biggest group and the biggest unknown.** They range from about 26 to 197.
3. **Reliable tools save people too.** Going from 80% to 90% ready saves about 31 technicians.
4. **With AI, we plan on 61 to 91 people.** AI takes most desk work, and robots load the tools. Repair and safety people stay. A flat tenfold cut is not practical.
5. **About 60 to 80 looks most likely.** Our tools would be [lightly used](#how-many-repair-people), so they should need less repair. AI alone has not been shown to halve repairs.

## Staff by role

| Role | 90 tools, middle | 90 tools, range | 111 tools, middle |
|---|---:|---:|---:|
| Maintenance technicians | 63 | 26–128 | 97 |
| Operators | 33 | 19–62 | 33 |
| Process engineers | 20 | 14–28 | 20 |
| Customers, quality, buying, finance, management | 18 | 12–26 | 18 |
| Test and packaging | 14 | 9–26 | 14 |
| Power, gas, water and air, around the clock | 10 | 9–16 | 10 |
| Equipment engineers and parts | 10 | 6–16 | 10 |
| Integration, yield and device engineers | 9 | 6–14 | 9 |
| Facilities and safety, days | 9 | 6–12 | 9 |
| Planning, software and tool control | 9 | 6–14 | 9 |
| Mask shop | 7 | 4–10 | 7 |
| Shift leaders | 5 | 4–10 | 5 |
| **Total** | **207** | **122–362** | **242** |

The open-data team is extra and has its own budget line.

**Every job that must be covered day and night takes about five people.** That is four crews, plus leave, sickness and training. It is why small fabs need so many staff.

## How we worked it out

- **Operators:** the line loads about 670 lots a day. At 12 minutes of hands-on work each, that keeps about six people busy at any moment.
- **Technicians:** about 18 of 90 tools are down at a time. We guess that hands-on work fills about a third of that. The rest is waiting for parts, pumping down, heating and test wafers.
- **Spare time is needed.** People who are busy all the time keep tools waiting. [One staffing study](https://sst.semiconductor-digest.com/issue/?id=18533) puts typical workloads at 40–70% for technicians and 70–90% for operators.
- **Everyone else:** our guesses, by area.

## Checking it against real fabs

| Source | What it suggests for us |
|---|---|
| [Berkeley survey](https://people.eecs.berkeley.edu/~hodges/CSM_final_rept.pdf) of 200 mm fabs, 1996–2000 | 33–148 staff for our 1,480 mask layers a day, of whom 17–74 operators |
| [Two fabs offered for sale](https://github.com/universalfoundries/universalfoundries/blob/main/docs/engineer-question-research.md) | About one person per tool: 90–111 |
| [Our earlier review of foundries](https://github.com/universalfoundries/universalfoundries/blob/main/docs/economics-benchmarks.md) | At least 250–350 to run every shift |
| **This estimate, middle** | **207–242** |

- **Our operator count fits the survey.** Our total is higher, which we would expect: those fabs were far larger, so each engineer and shift leader covered more wafers.
- **The fabs for sale look leaner.** They ran simpler processes, and may not have counted masks, test or support done elsewhere.

**We are keeping 270 in the budget.** It sits a little above the middle, which is sensible for a new team with old tools. A lean 122 would save about $6M a year in Southeast Asia.

## Safety sets the minimum

We will handle gases that are toxic or catch fire in air. US rules say an emergency team must [work in pairs, with back-up standing by](https://www.law.cornell.edu/cfr/text/29/1910.120), and recommend at least two people as back-up. With one person in charge, that is five trained people.

They can be technicians with extra training. That is one reason to keep the repair crew: it puts enough trained people on every shift. We have not checked the rules in other countries.

## With AI

This is the staffing behind every "with AI" figure in our budgets, for 85 tools ([`robot_ready.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/robot_ready.py)):

| Work | Today | With AI, smaller crew | With AI, larger crew |
|---|---:|---:|---:|
| Repairing tools | 59 | 30 | 59 |
| Safety | 9 | 9 | 9 |
| Power, gas and water; mask shop; test and packaging | 31 | 16 | 16 |
| Engineers, planning, management, shift leaders | 71 | 7 | 7 |
| Loading tools | 11 | Robots | Robots |
| **Total** | **182** | **61** | **91** |
| *Repair people on every shift* | *12* | *6* | *12* |

- **Repair decides the total.** The smaller crew counts on our tools being lightly used, not on AI halving repairs. See [how many repair people](#how-many-repair-people).
- **A few people still sign their names** for safety, permits, money and customers. The seven desk jobs are for them.
- **These shares are our guesses.** No fab has shown them. The total matches the leanest fabs we found for sale, at about [one person per tool](https://github.com/universalfoundries/universalfoundries/blob/main/docs/engineer-question-research.md).
- **19 staff is only a later goal,** once robots can repair tools. We do not budget for it.

## How many repair people?

**We now think about 60 to 80 staff is a fair range, so nearer 61 than 91.** The evidence is indirect, because we found no fab that publishes repair hours per tool. So we compared several rough routes, from [`repair_crew.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/repair_crew.py):

| Route | Repair people | On each shift | All staff, with AI |
|---|---:|---:|---:|
| Our staffing model, which assumes a busy fab's downtime | 59 | 12 | 91 |
| [Berkeley's 200 mm cost model](https://microlab.berkeley.edu/csm/wafercost20.xls), average per tool | 52 | 11 | 84 |
| Our staffing model, with the best AI result we found (20%) | 48 | 10 | 79 |
| Berkeley's model by tool type, plus a share of its fixed crew | 47 | 10 | 79 |
| Ten tools per technician per shift, as in [one lightly loaded foundry](https://www.semiconductorpackagingnews.com/uploads/1/MAX_MPM_2013.pdf) | 41 | 8 | 72 |
| **One technician in each of six areas, on every shift** | **29** | **6** | **60** |
| Berkeley's model, only the part tied to tools | 18 | 4 | 49 |
| [NIST's research lab](https://doi.org/10.6028/jres.125.009), logged maintenance hours | 11 | 2 | 43 |

**The last two are too low to plan on.** They leave too few people on a shift to cover every kind of tool, or to answer a gas release.

### Why we lean toward the smaller crew

- **Our tools would sit idle most of the time.** At 300 customer wafers a month, nearly every kind of tool is busy for less than 10% of the week. The line-width microscopes reach 16%. This leaves out test wafers and warming up.
- **Yet our model gives each tool 15 hours of hands-on repair a week.** That comes from a busy fab's downtime.
- **Night cover sets the floor.** Even if tools needed little work, we want someone for each area on every shift. That takes about 29 people.

### Why we do not go lower

- **Idle tools still break.** At NIST, the more-used half of the tools ran nearly seven times as long, but needed only about 1.6 times the maintenance. We read that off its charts. Pumps run all the time, and seals and electronics age.
- **AI has not halved repairs anywhere we could find.** The best result was [about 20% shorter repairs](https://repositum.tuwien.at/bitstream/20.500.12708/215707/1/Kohl%20Linus%20-%202025%20-%20Knowledge-based%20maintenance%20framework%20for%20smart...pdf) in one case, whose author says other changes may explain some of it.
- **Maintenance robots are early.** Lam's [Dextro](https://venturebeat.com/ai/lam-research-launches-collaborative-robots-to-optimize-critical-maintenance-in-chip-factories/) does planned jobs on some of its newer etchers. We found no labor saving published, and nothing on 200 mm tools.

### What would help most

1. **Finding the fault and getting the part.** On ASML scanners, [50–60% of downtime](https://pure.tue.nl/ws/files/46920607/750547-1.pdf) went on contact, diagnosis and waiting, not on fixing. AI help and [spares on the shelf](https://github.com/universalfoundries/universalfoundries/blob/main/docs/spare-parts.md) both aim at this. They shorten outages more than they cut staff.
2. **Few kinds of tool.** Technicians who know several areas could cover a night with fewer people.
3. **Grouping runs, and slowing pumps instead of stopping them.** Stopped pumps may not restart. We found no trial that measured the saving.

**We keep 61 to 91 in the budget.** The larger crew stays as the cautious case until someone shows us a real repair log.

### Limits of these figures

- **The Berkeley figures are from a 2001 cost model** of a fab making 25,000 wafers a month. Matching its tools to ours was our choice.
- **The foundry figure is for photolithography only,** and its technicians averaged over 12 years of experience.
- **Research labs have many small, simple tools.** Ours are harder to keep running.

## People and turnaround

**More hands may be the cheapest way to get chips back sooner.** Moving and loading takes 30 minutes a visit in our model, but only about 12 of those are work. Cutting it to 15 minutes would save about four days. See [what would shorten turnaround most](https://github.com/universalfoundries/universalfoundries/blob/main/docs/turnaround-levers.md).

Running five small lots instead of two saves about five days, but needs about 45 more people.

## What to find out next

1. **How many hours technicians really spend on an old tool each week.** This matters more than every other number here. A year of repair logs from a university lab would be the best evidence.
2. **How many people cover a night shift** at a fab with about 100 tools.
3. **What local rules require** for gas emergencies where we build.

```bash
python3 models/fab_staffing.py
python3 models/repair_crew.py
```


---

<!-- Chapter 35. Our Process Flow: Second Draft — docs/process-flow.md -->

# Our Process Flow: Second Draft

> **Status: Draft for critique (25 December 2026).** A step list for our own open process, from [`models/process_flow.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/process_flow.json). It was drafted by AI from public sources, and nobody with fab experience has checked it. It is a list of steps and targets, not a recipe.

We plan to develop our own process in the 130–180 nm class and publish all of it: steps, recipes, measurements and failures. This draft gives us something to simulate, cost and argue about.

## What we found

1. **One process for 1.8, 3.3, 5, 6 and 10 V.** It serves dense logic, sensors, power and analog on the same wafer.
2. **The new draft has 130 steps, 25 exposures and 24 mask plates,** with five layers of aluminum wiring. The first draft had 146, 30 and 27.
3. **Sharing masks between 1.8 V and 3.3 V looks sound.** Two published processes, from different groups, do it. It saves about 4 days.
4. **Sharing them with 5 to 10 V is our bet.** If it works, runs with every voltage are back by day 43, not day 54. If it fails, day 48.
5. **This is our own process.** We compare public sources and follow no single one. Only our own wafers can settle the details.

**Tool plans and budgets still use the [first draft](https://github.com/universalfoundries/universalfoundries/blob/main/models/process_flow_first_draft.json).** They stay there until our own tests show how much we can share.

## What changed from the first draft

| | First draft | This draft |
|---|---|---|
| Turn-on voltages | Four threshold masks, plus an implant in each well | Set by two implants in each well, through the well masks |
| PMOS extensions | One mask for 1.8 V, another for 3.3 to 10 V | One for every voltage, using the P+ plate |
| Pocket implants, which control short gates | 1.8 V only | Every PMOS, and the 1.8 V and 3.3 V NMOS |
| NMOS extensions | Three masks | The same three masks |

## What the sources say about each choice

| Choice | Sources that do it | Sources that do not | What we do |
|---|---|---|---|
| Set 1.8 V and 3.3 V turn-on voltages without threshold masks | [Motorola, 2000](https://lage.physics.ucdavis.edu/support_files/electronics_papers/Yeap_2000_00852805.pdf); a [2005 thesis](https://repository.rit.edu/theses/7154/) | [Texas Instruments](https://patents.google.com/patent/US20020052083A1/en) uses no extra masks either, but adds threshold implants after the gate | **Share the wells.** Tune them for 3.3 V, then use pockets to adjust 1.8 V |
| Share one PMOS extension mask between 1.8 V and 3.3 V | Motorola; the thesis | Texas Instruments and [NEC](https://patents.google.com/patent/US6217357B1/en) give each its own | **Share it** |
| Give 3.3 V PMOS a pocket implant | The thesis | NEC, which says it raises leakage and is not needed at 0.35 µm | **Include it, and test without it** |
| Use the same well implants for 3.3 V and 5 to 10 V | None we found | [GF180MCU](https://gf180mcu-pdk.readthedocs.io/en/latest/physical_verification/design_manual/drm_04_3.html) has a threshold mask for each 3.3 V type | **Try it, with two fallback masks** |
| Share the PMOS extension between 3.3 V and 5 to 10 V | GF180MCU lists no PMOS extension mask, which suggests it does | – | **Share it, with one fallback mask.** GF180MCU does not say whether these transistors have pockets |
| 3.3 V gate length | 0.28 µm at GF180MCU | 0.35 µm at NEC, 0.40 µm in the thesis | **Aim for 0.28 µm** |

The Motorola process saved three masks this way: two for thresholds and one for the PMOS extension. The Texas Instruments and NEC entries are a patent application and a patent, so they describe methods, not proven production.

## What it does to turnaround

On the [85 tools with spare parts](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md), in [standard runs of 10 wafers](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md). "Back by" means nine runs in ten:

| Voltages | Exposures, first draft | Now | With all fallback masks | Back by, first draft | Now | With all fallback masks |
|---|---:|---:|---:|---:|---:|---:|
| 1.8 V only | 20 | 20 | – | Day 34 | Day 33 | – |
| 3.3 V only | 20 | 20 | – | Day 33 | Day 33 | – |
| 1.8 and 3.3 V | 25 | 22 | – | Day 41 | **Day 36** | – |
| 3.3 to 10 V | 25 | 23 | 26 | Day 39 | **Day 36** | Day 41 |
| Everything | 30 | 25 | 28 | Day 54 | **Day 43** | Day 48 |

**If we need every fallback mask, 3.3 to 10 V runs get slower than in the first draft,** and a run with every voltage needs 28 plates, one more than before.

**What sharing costs us:**

- **Separate control.** Changing a shared implant moves several transistors at once.
- **Separate targets for 5, 6 and 10 V.** They share a well and an oxide, so GF180MCU's separate values nearly contradict each other. [We now use one target](https://github.com/universalfoundries/universalfoundries/blob/main/docs/first-experiment.md#what-we-learned-before-spending-anything) for all three: 0.77 V for NMOS and −0.92 V for PMOS. An earlier hand estimate from the thesis's long transistors puts 5 to 10 V PMOS near −1.1 V. NMOS comes out near 0.6 V. So our wells will need different doses from the thesis's. The same estimate misses the thesis's own 1.8 V transistors by 0.1 to 0.2 V.
- **Perhaps long 1.8 V gates.** The same reasoning puts them near 0.15 to 0.19 V, which would leak.
- **Perhaps breakdown voltage.** Pocket implants strengthen the field at the drain, which could hurt 5 to 10 V PMOS.

## How this becomes our own process

1. **Compare many sources** and write down where they disagree, as above.
2. **Test the disagreements first,** on small splits that change one thing at a time. Our [first process experiment](https://github.com/universalfoundries/universalfoundries/blob/main/docs/first-experiment.md) needs no fab of our own.
3. **Set our own doses, heat and gate lengths** from those wafers, not from any one source.
4. **Publish all of it,** including what failed, and put only measured values in the [UF180 design kit](https://github.com/universalfoundries/uf180) as final.

## Why all five voltages

| | 1.8 V | 3.3, 5, 6 and 10 V |
|---|---|---|
| Good for | Processors, memory, radio | Sensors, motor control, power, analog, USB and battery devices |
| Logic in the same area | Up to about four times more | About [42,000 gates per mm²](https://github.com/universalfoundries/universalfoundries/blob/main/docs/die-size-trade-study.md) |
| Shortest gate | 0.15–0.18 µm | 0.28 µm |
| Thinnest gate oxide | About 4 nm | About 8 nm |
| Published targets | SKY130, with a different kind of transistor | All four voltages, from GF180MCU |
| Production elsewhere | SkyWater, but a poor match for our steps | GF180MCU is the natural match |

**The price is a harder process.** Three gate oxides on one wafer are more to control than two. GF180MCU's public kit has no 1.8 V transistors, so designs that use them could not move there. We can still prove the 3.3 to 10 V transistors first and bring up 1.8 V on the same masks.

## Targets

Except for the 5 to 10 V thresholds, these are GlobalFoundries' [published typical values](https://gf180mcu-pdk.readthedocs.io/en/latest/analog/spice/elec_specs/elec_specs.html). At 3.3 V we aim for transistors close enough that designs could move between fabs. That still has to be proven, and even a close match would need designs to be checked again.

| Transistor | Gate length, µm | Threshold, V | Drive current, µA per µm | Minimum breakdown, V |
|---|---:|---:|---:|---:|
| 3.3 V NMOS | 0.28 | 0.63 | 510 | 7 |
| 3.3 V PMOS | 0.28 | −0.73 | 250 | 6.5 |
| 5 V NMOS | 0.60 | 0.77 (GF 0.70) | 500 | 8.5 |
| 5 V PMOS | 0.50 | −0.92 (GF −0.83) | 240 | 8.5 |
| 6 V NMOS | 0.70 | 0.77 (GF 0.73) | 570 | 8.5 |
| 6 V PMOS | 0.55 | −0.92 (GF −0.85) | 290 | 8.5 |
| 10 V NMOS | 0.60 | 0.77 (GF 0.84) | 535 | 13.2 |
| 10 V PMOS | 0.60 | −0.92 (GF −1.02) | 260 | 13.2 |

**We have no 1.8 V targets yet.** SKY130 publishes some, but for a different kind of PMOS gate.

The gate oxides, about 8 and 15 nm, are our calculation from the published capacitance.

## Optional modules

Each adds steps to the same flow. We can prove the main flow first, then add them one at a time.

| Module | Extra masks | Extra tool visits | Why |
|---|---:|---:|---|
| 20 V transistors | 1 | 6 | Motor drivers and power. The steps follow SKY130 |
| Fallback: 3.3 V threshold masks | 2 | 10 | If shared wells cannot meet every target |
| Fallback: own extension for 5 to 10 V PMOS | 1 | 5 | If the shared pocket causes leakage or early breakdown |
| Precision capacitors | 1 | 7 | Analog; probably the first to add |
| High-value resistors | 1 | 5 | Analog, in less area |

With the first draft, running its three optional modules on every run would need one more resist stripper.

## What we are learning from

| Source | What we took | What it does not give us |
|---|---|---|
| [SKY130 Process Technology](https://sky130-process-tech.readthedocs.io/), by Tim 'mithro' Ansell (Apache 2.0) | The order of steps, tool types, and the 20 V module | Recipes, which are not public. The site warns that AI was used |
| [GF180MCU](https://github.com/google/gf180mcu-pdk), GlobalFoundries (Apache 2.0) | The [mask list](https://gf180mcu-pdk.readthedocs.io/en/latest/physical_verification/design_manual/drm_04_3.html), voltages and electrical targets | The order of steps, or recipes |
| [Berkeley baseline reports](https://nanolab.berkeley.edu/public/process/baseline/baseline.shtml), 2005–2012 | Implant doses and energies, and a full step list for a working 0.35 µm process | Voltages above 3.3 V, or 180 nm wiring |
| [A 0.18 µm process](https://repository.rit.edu/theses/7154/), Zeki Gurcan, Rochester Institute of Technology, 2005 | Which masks and implants 1.8 V and 3.3 V transistors can share | Voltages above 3.3 V, 3.3 V gates shorter than 0.40 µm, and some of the anneals |
| [A 180 nm process](https://lage.physics.ucdavis.edu/support_files/electronics_papers/Yeap_2000_00852805.pdf), Motorola, 2000 | How well and pocket implants can replace three masks | Doses, or voltages above 3.3 V |
| [SKY130 measured data](https://github.com/google/skywater-pdk-sky130-raw-data) | Not used yet. Real 5, 16 and 20 V transistors to check simulations against | How the wafers were made |
| [IHP's open design kit](https://github.com/IHP-GmbH/IHP-Open-PDK) | Not studied yet | |

**Three ideas we borrowed:**

- **Let well and pocket implants set the turn-on voltages,** as Motorola and the thesis do. This removes four threshold masks.
- **Share the PMOS extension between voltages.** Both do this for 1.8 V and 3.3 V.
- **Use one plate twice.** Berkeley uses its P+ plate for both the extension and the source and drain. We can do that again now that every PMOS shares one extension, so 25 exposures need 24 plates.

With five metals, and without the optional and memory-only masks, GlobalFoundries' list has 24. Ours has 24 too, but not the same ones. We add three, for the 1.8 V oxide and the 1.8 V and 3.3 V NMOS extensions. We leave out its two 3.3 V threshold masks and its mask to help polish the trench fill.

**Rules for what we borrow:** use only sources that were published on purpose, never leaked foundry documents ([`SCOPE.md`](https://github.com/universalfoundries/universalfoundries/blob/main/SCOPE.md)). Credit and link instead of copying. Berkeley's reports are copyrighted, so we cite their facts and do not republish them. Being public does not make a method free to use, so patents need a proper check before we settle a step.

## Starting points for the implants

From Berkeley's [2012 run](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2012/EECS-2012-118.html). These settings barely changed across five reports from 2005 to 2012.

| Our step | Species | Dose per cm² | Energy, keV |
|---|---|---:|---:|
| `NWI1` N-well implant, deep | Phosphorus | 1×10¹³ | 150 |
| `PWI1` P-well implant, deep | Boron | 5×10¹² | 60 |
| `PWI2` P-well implant, shallow (Berkeley's is a field implant with its own mask, so only a rough guide) | Boron | 2×10¹³ | 80 |
| `PLDDI` PMOS extension implant | BF₂ | 1×10¹⁴ | 10 |
| `NLDDI` 3.3 V NMOS extension implant | Arsenic | 1×10¹⁴ | 30 |
| `PSDI` P+ implant | Boron | 3×10¹⁵ | 20 |
| `NSDI` N+ implant | Phosphorus | 3×10¹⁵ | 40 |

**Use these to test a simulator, not our wafers.** They come from an older process with separate threshold implants, so our wells will need different doses. Berkeley spreads its wells with a long furnace step, while we plan deep implants that need much higher energy. The extension doses add up two tilted passes. We found no public settings for our 5, 6 and 10 V transistors.

## How our flow differs from SKY130

| | SKY130, as Tim's site reads it | Our draft |
|---|---|---|
| Main voltages | 1.8 and 5 V, with 16 and 20 V | 1.8, 3.3, 5, 6 and 10 V |
| Silicide, which lowers resistance | Only at the bottom of contacts (inferred) | On gates, sources and drains |
| PMOS gate | Probably n+ (inferred) | p+ |
| Lowest wiring layer | An extra titanium nitride layer | None; contacts go straight to metal 1 |

Of our 130 steps, 86 match its kind of step, 21 change it and 23 are new.

## What it means for the tools

This table is for the first draft, which our tool plans still use. The new draft needs 5 fewer visits each to the i-line scanners, tracks, strippers, wet benches and medium-current implanters, and one fewer to the high-current implanter.

| Tool | Before | Planned | Visits per wafer |
|---|---:|---:|---:|
| Medium-current implanter | | 2 | 11 |
| High-current implanter | 5, not split by type | 1 | 6 |
| High-energy implanter | | 2 | 3 |
| General insulator deposition | 6, not split by type | 3 | 10 |
| Gap-fill oxide deposition (HDP-CVD) | | 3 | 6 |

- **One high-current implanter has no twin.** We rely on buying high-energy implanters that also reach high doses. That is unproven: [Tim's site](https://sky130-process-tech.readthedocs.io/en/latest/machines/high-energy-implanter.html) quotes a SkyWater entry covering both ranges, but it may describe more than one machine. The [optimized plan](https://github.com/universalfoundries/universalfoundries/blob/main/docs/optimized-plan.md) adds a second high-current implanter.
- **Prices are the old allowance, divided up.** We need broker quotes for each type.
- **Coarser scanners now do more.** The new draft puts 14 exposures on i-line scanners and 11 on KrF. That makes the i-line field-size risk in [`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md) more important.
- **One tool may be missing.** Tim's site expects a single-wafer spin tool to clean the back of the wafer. We assume a wet bench for now.

The counts leave out monitor wafers and rework. For what matters most to the budget, see [what would move the cost](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md).

## Going to 130 nm later

SKY130 shows that a 130 nm-class process can use aluminum wiring, KrF scanners and 200 mm wafers, with no copper line. So the tools we buy now could take us there. Our 1.8 V transistors are the first step on that path. After it come tighter gates, contacts and lower metals, and cobalt silicide, since titanium silicide is hard to form on narrow gates.

## Decisions to make

1. **Can 5, 6 and 10 V transistors share the wells and the PMOS extension?** This is the biggest question in the new draft. If not, which fallback mask comes first?
2. **How short can the 3.3 V gate be, and does its PMOS need a pocket?** Published lengths run from 0.28 to 0.40 µm, and [our simulator](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md#our-transistor-simulator-is-not-good-enough-yet) is not good enough to settle it.
3. **How do we keep the 4 nm oxide sound?** Boron from the p+ gates can pass through it, so it probably needs added nitrogen. The oxide etches before it also need care.
4. **How are the 10 V transistors built?** We found no public description. We need to find a drain design that uses only the masks we have.
5. **Cobalt or titanium silicide?** Cobalt now looks better, because 1.8 V gates are narrow. Titanium is the fallback.
6. **Do we need a mask to help polish the trench fill?** GlobalFoundries has one; our draft does not.
7. **Do capacitors belong in the first version?**

## What to do next

1. **Ask Tim and the wafer.space team** which voltages their customers need most, and which parts of the SKY130 site to trust least.
2. **Have a process engineer** mark what is missing or out of order.
3. **Fix the simulator.** It came close on Berkeley's 0.35 µm process and failed on a 0.18 µm one. Until it passes both, and more processes if we can find them, use it only to compare small changes.
4. **Check patents** before we settle any step, including the ones we learned from published work.
5. **Turn unknown steps into experiments.** The 5 to 10 V transistors in shared wells, silicide and thick gate oxide come first, then the third gate oxide for 1.8 V. The [test plan](https://github.com/universalfoundries/universalfoundries/blob/main/docs/first-experiment.md) covers all of these except silicide.

## The full flow

**Status** compares each step with SKY130. "Kept" means the same kind of step, not the same recipe. Mask steps are in **bold**. SKY130 links go to Tim's page for each step. GF numbers are GlobalFoundries' mask numbers. Berkeley numbers are steps in its 2012 run, and mean a similar step, not the same one.

<!-- BEGIN GENERATED FLOW -->

### Isolation

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `START` | Starting wafer and first clean | kept | [1 SMAT](https://sky130-process-tech.readthedocs.io/en/latest/steps/001-smat.html) | – | 0 |  |
| `PADOX` | Pad oxide | kept | [2 BOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/002-box.html) | – | 16 |  |
| `ISONIT` | Isolation nitride | kept | [3 ISONIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/003-isonit.html) | – | 16 |  |
| `STI` | **Active area mask** | kept | [4 FOM](https://sky130-process-tech.readthedocs.io/en/latest/steps/004-fom.html) | 10 | 17 |  |
| `STINE` | Nitride etch | kept | [5 STINITE](https://sky130-process-tech.readthedocs.io/en/latest/steps/005-stinite.html) | – | 18 |  |
| `STIE` | Trench etch | kept | [6 STIE](https://sky130-process-tech.readthedocs.io/en/latest/steps/006-stie.html) | – | – |  |
| `LINER` | Trench liner oxide | kept | [10 LINOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/010-linox.html) | – | – |  |
| `STIFILL` | Trench fill and densify | kept | [11 FILOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/011-filox.html) | – | – |  |
| `STICMP` | Polish fill down to nitride | kept | [12 CMPNIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/012-cmpnit.html) | – | – |  |
| `NITSTRIP` | Nitride strip | kept | [13 NS19](https://sky130-process-tech.readthedocs.io/en/latest/steps/013-ns19.html) | – | 22 |  |
| `SACOX` | Sacrificial oxide | new | – | – | 23 | SKY130's step list has none; its pages leave open what screens the well implants |

### Wells

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `DNW` | **Deep N-well mask** | changed | [7 DNM](https://sky130-process-tech.readthedocs.io/en/latest/steps/007-dnm.html) | 6 | – | Moved after the trench fill, next to the other wells |
| `DNWI` | Deep N-well implant | changed | [8 DNI](https://sky130-process-tech.readthedocs.io/en/latest/steps/008-dni.html) | – | – | Moved with its mask |
| `DNWS` | Resist strip | changed | [9 DNIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/009-dnis.html) | – | – | Moved with its mask |
| `NW` | **N-well mask** | kept | [17 NWM](https://sky130-process-tech.readthedocs.io/en/latest/steps/017-nwm.html) | 5 | 6 |  |
| `NWI1` | N-well implant, deep | kept | [18 NWI](https://sky130-process-tech.readthedocs.io/en/latest/steps/018-nwi.html) | – | 8 |  |
| `NWI2` | N-well implant, shallow; sets PMOS thresholds | changed | [19 NWI2](https://sky130-process-tech.readthedocs.io/en/latest/steps/019-nwi2.html) | – | – | Tuned for 3.3 V. Pocket implants then adjust the 1.8 V transistors. We assume a medium-current tool |
| `NWS` | Resist strip | kept | [21 LVTPIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/021-lvtpis.html) | – | – |  |
| `PW` | **P-well mask** | kept | [26 PWBM](https://sky130-process-tech.readthedocs.io/en/latest/steps/026-pwbm.html) | 18 | 11 |  |
| `PWI1` | P-well implant, deep | kept | [27 PWI](https://sky130-process-tech.readthedocs.io/en/latest/steps/027-pwi.html) | – | 13 |  |
| `PWI2` | P-well implant, shallow; sets NMOS thresholds | changed | [28 PWI2](https://sky130-process-tech.readthedocs.io/en/latest/steps/028-pwi2.html) | – | 19, 20 | Tuned for 3.3 V. Pocket implants then adjust the 1.8 V transistors. We assume a medium-current tool |
| `PWS` | Resist strip | kept | [29 PWIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/029-pwis.html) | – | – |  |
| `WELLRTA` | Well anneal | kept | [34 RTAI](https://sky130-process-tech.readthedocs.io/en/latest/steps/034-rtai.html) | – | – |  |

### Gate

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `TKOX` | Thick gate oxide, 5 to 10 V | changed | [43 GOX100](https://sky130-process-tech.readthedocs.io/en/latest/steps/043-gox100.html) | – | – | About 15 nm, against 11 nm in SKY130 |
| `TGO` | **Thick oxide mask** | kept | [44 LVOM](https://sky130-process-tech.readthedocs.io/en/latest/steps/044-lvom.html) | 38 | – |  |
| `TGOE` | Remove thick oxide from 1.8 and 3.3 V areas | kept | [46 GOXETCH](https://sky130-process-tech.readthedocs.io/en/latest/steps/046-goxetch.html) | – | – |  |
| `TNOX` | Thin gate oxide, 3.3 V | new | – | – | 29 | About 8 nm. SKY130 has two gate oxides; we need three |
| `LVG` | **1.8 V oxide mask** | new | – | – | – |  |
| `LVGE` | Remove oxide from 1.8 V areas | new | – | – | – |  |
| `LVGOX` | Thinnest gate oxide, 1.8 V | kept | [47 LVGOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/047-lvgox.html) | – | – | About 4 nm. It also thickens the other two slightly |
| `POLY` | Undoped silicon gate film | kept | [48 SAGD](https://sky130-process-tech.readthedocs.io/en/latest/steps/048-sagd.html) | – | 29 |  |
| `BFR` | Backside film removal | kept | [60 BFR](https://sky130-process-tech.readthedocs.io/en/latest/steps/060-bfr.html) | – | – | The site expects a single-wafer spin tool, which our tool list lacks |
| `GATE` | **Gate mask** | kept | [61 P1M](https://sky130-process-tech.readthedocs.io/en/latest/steps/061-p1m.html) | 60 | 30 |  |
| `GATEE` | Gate etch | changed | [62 P1ME](https://sky130-process-tech.readthedocs.io/en/latest/steps/062-p1me.html) | – | 31 | No nitride cap on the gate, because silicide must form there |
| `REOX` | Gate re-oxidation | kept | [63 IOX45](https://sky130-process-tech.readthedocs.io/en/latest/steps/063-iox45.html) | – | – |  |

### Source and drain

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `NLDD` | **3.3 V NMOS extension mask** | new | – | – | 34 | Has its own plate now that the threshold plate is gone |
| `NLDDI` | 3.3 V NMOS extension implant | new | – | – | 35 |  |
| `NLDDH` | 3.3 V NMOS pocket implant | new | – | – | – | Keeps short gates from leaking. May not be needed at every gate length |
| `NLDDS` | Resist strip | new | – | – | – |  |
| `HNLDD` | **5 and 6 V NMOS extension mask** | changed | [68 HVNTM](https://sky130-process-tech.readthedocs.io/en/latest/steps/068-hvntm.html) | 1L | – | Aimed at 6 V, not 5 V |
| `HNLDDI` | 5 and 6 V NMOS extension implant | changed | [69 HVASTI](https://sky130-process-tech.readthedocs.io/en/latest/steps/069-hvasti.html) | – | – | Aimed at 6 V, not 5 V |
| `HNLDDS` | Resist strip | kept | [70 HVASTIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/070-hvastis.html) | – | – |  |
| `PLDD` | **PMOS extension mask, every voltage** | new | – | – | 32 | Reuses the P+ plate. Two published processes save this mask at 1.8 and 3.3 V |
| `PLDDI` | PMOS extension implant | new | – | – | 33 |  |
| `PLDDH` | PMOS pocket implant, every voltage | new | – | – | – | May raise leakage and lower breakdown at 5 to 10 V. There is a fallback mask below |
| `PLDDS` | Resist strip | new | – | – | – |  |
| `LVNX` | **1.8 V NMOS extension mask** | kept | [64 NTM](https://sky130-process-tech.readthedocs.io/en/latest/steps/064-ntm.html) | – | – | Has its own plate now that the threshold plate is gone |
| `LVNXI` | 1.8 V NMOS extension implant | kept | [65 ASTI](https://sky130-process-tech.readthedocs.io/en/latest/steps/065-asti.html) | – | – |  |
| `LVNXH` | 1.8 V NMOS pocket implant | kept | [66 BHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/066-bhi.html) | – | – |  |
| `LVNXS` | Resist strip | kept | [67 ASTIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/067-astis.html) | – | – |  |
| `TIPRTA` | Extension anneal | kept | [75 TIPRTAD](https://sky130-process-tech.readthedocs.io/en/latest/steps/075-tiprtad.html) | – | – |  |
| `SPOX` | Spacer liner oxide | changed | [80 SPOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/080-spox.html) | – | – | Moved before the nitride, as a liner |
| `SPNIT` | Spacer nitride | kept | [76 SPNIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/076-spnit.html) | – | 36 |  |
| `SPE` | Spacer etch | kept | [77 SPE](https://sky130-process-tech.readthedocs.io/en/latest/steps/077-spe.html) | – | 37 |  |
| `NSD` | **N+ source and drain mask** | changed | [85 NSDM](https://sky130-process-tech.readthedocs.io/en/latest/steps/085-nsdm.html) | 65 | 40 | Also dopes the NMOS gates |
| `NSDI` | N+ implant | changed | [86 NSDI](https://sky130-process-tech.readthedocs.io/en/latest/steps/086-nsdi.html) | – | 41 | Also dopes the NMOS gates |
| `NSDS` | Resist strip | kept | [87 NSDIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/087-nsdis.html) | – | – |  |
| `PSD` | **P+ source and drain mask** | changed | [81 PSDM](https://sky130-process-tech.readthedocs.io/en/latest/steps/081-psdm.html) | 70 | 38 | Also dopes the PMOS gates, giving p+ gates |
| `PSDI` | P+ implant | changed | [82 PSDI](https://sky130-process-tech.readthedocs.io/en/latest/steps/082-psdi.html) | – | 39 | Also dopes the PMOS gates; one implant, not two |
| `PSDS` | Resist strip | kept | [84 PDIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/084-pdis.html) | – | – |  |
| `SDRTA` | Source and drain anneal | kept | [88 RTAD](https://sky130-process-tech.readthedocs.io/en/latest/steps/088-rtad.html) | – | 42 |  |

### Silicide

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `SABOX` | Silicide-block oxide | new | – | – | – |  |
| `SAB` | **Silicide block mask** | new | – | 68 | – | Leaves resistors and protection devices without silicide |
| `SABE` | Silicide-block etch | new | – | – | – |  |
| `SALMET` | Cobalt or titanium deposition | new | – | – | 43 |  |
| `SALR1` | First silicide anneal | new | – | – | 43 |  |
| `SALWET` | Strip unreacted metal | new | – | – | 43 |  |
| `SALR2` | Second silicide anneal | new | – | – | 43 |  |

### Contact

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `CESL` | Contact etch-stop nitride | new | – | – | – |  |
| `PMD` | First insulator, doped oxide | changed | [89 PSG](https://sky130-process-tech.readthedocs.io/en/latest/steps/089-psg.html) | – | 44 | Heat after this point is limited by the silicide |
| `PMDCMP` | Polish first insulator | changed | [90 CMPP](https://sky130-process-tech.readthedocs.io/en/latest/steps/090-cmpp.html) | – | – | Stops in the oxide, with no gate cap to stop on |
| `PMDCAP` | Cap oxide | kept | [91 NCAPOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/091-ncapox.html) | – | – |  |
| `CONT` | **Contact mask** | changed | [107 CTM1](https://sky130-process-tech.readthedocs.io/en/latest/steps/107-ctm1.html) | 75 | 45 | Lands on silicide, not on a local wiring layer |
| `CONTE` | Contact etch | changed | [108 CTME](https://sky130-process-tech.readthedocs.io/en/latest/steps/108-ctme.html) | – | 46 | Deeper than in SKY130, with an etch stop |
| `CONTB` | Contact liner | changed | [109 TIN2](https://sky130-process-tech.readthedocs.io/en/latest/steps/109-tin2.html) | – | – | Lands on silicide |
| `CONTW` | Tungsten fill | kept | [110 WDEP2](https://sky130-process-tech.readthedocs.io/en/latest/steps/110-wdep2.html) | – | – |  |
| `CONTCMP` | Tungsten polish | kept | [111 WCMP2](https://sky130-process-tech.readthedocs.io/en/latest/steps/111-wcmp2.html) | – | – |  |

### Metal 1

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `M1DEP` | Metal 1 aluminum stack | kept | [112 TIAL6](https://sky130-process-tech.readthedocs.io/en/latest/steps/112-tial6.html) | – | 47 |  |
| `M1` | **Metal 1 mask** | kept | [113 MM1](https://sky130-process-tech.readthedocs.io/en/latest/steps/113-mm1.html) | 80 | 48 |  |
| `M1E` | Metal 1 etch | kept | [114 MM1E](https://sky130-process-tech.readthedocs.io/en/latest/steps/114-mm1e.html) | – | 49 |  |
| `ILD1` | Insulator over metal 1 | kept | [115 NILD3](https://sky130-process-tech.readthedocs.io/en/latest/steps/115-nild3.html) | – | – |  |
| `ILD1CMP` | Polish insulator | kept | [116 CMPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/116-cmpm.html) | – | – |  |
| `ILD1CAP` | Cap oxide | kept | [117 NCAPOX3](https://sky130-process-tech.readthedocs.io/en/latest/steps/117-ncapox3.html) | – | – |  |
| `V1` | **Via 1 mask** | kept | [118 VIM](https://sky130-process-tech.readthedocs.io/en/latest/steps/118-vim.html) | 85 | – |  |
| `V1E` | Via 1 etch | kept | [119 VIME](https://sky130-process-tech.readthedocs.io/en/latest/steps/119-vime.html) | – | – |  |
| `V1B` | Via liner | kept | [120 TIN3](https://sky130-process-tech.readthedocs.io/en/latest/steps/120-tin3.html) | – | – |  |
| `V1W` | Tungsten fill | kept | [121 WDEP3](https://sky130-process-tech.readthedocs.io/en/latest/steps/121-wdep3.html) | – | – |  |
| `V1CMP` | Tungsten polish | kept | [122 WCMP3](https://sky130-process-tech.readthedocs.io/en/latest/steps/122-wcmp3.html) | – | – |  |

### Metal 2

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `M2DEP` | Metal 2 aluminum stack | kept | [123 TIAL12](https://sky130-process-tech.readthedocs.io/en/latest/steps/123-tial12.html) | – | – |  |
| `M2` | **Metal 2 mask** | kept | [124 MM2](https://sky130-process-tech.readthedocs.io/en/latest/steps/124-mm2.html) | 88 | – |  |
| `M2E` | Metal 2 etch | kept | [125 MM2E](https://sky130-process-tech.readthedocs.io/en/latest/steps/125-mm2e.html) | – | – |  |
| `ILD2` | Insulator over metal 2 | kept | [126 NILD4](https://sky130-process-tech.readthedocs.io/en/latest/steps/126-nild4.html) | – | – |  |
| `ILD2CMP` | Polish insulator | kept | [127 CMPM2](https://sky130-process-tech.readthedocs.io/en/latest/steps/127-cmpm2.html) | – | – |  |
| `ILD2CAP` | Cap oxide | kept | [128 NCAPOX4](https://sky130-process-tech.readthedocs.io/en/latest/steps/128-ncapox4.html) | – | – |  |
| `V2` | **Via 2 mask** | kept | [129 VIM2](https://sky130-process-tech.readthedocs.io/en/latest/steps/129-vim2.html) | 91 | – |  |
| `V2E` | Via 2 etch | kept | [130 VIM2E](https://sky130-process-tech.readthedocs.io/en/latest/steps/130-vim2e.html) | – | – |  |
| `V2B` | Via liner | kept | [131 TIN4](https://sky130-process-tech.readthedocs.io/en/latest/steps/131-tin4.html) | – | – |  |
| `V2W` | Tungsten fill | kept | [132 WDEP4](https://sky130-process-tech.readthedocs.io/en/latest/steps/132-wdep4.html) | – | – |  |
| `V2CMP` | Tungsten polish | kept | [133 WCMP4](https://sky130-process-tech.readthedocs.io/en/latest/steps/133-wcmp4.html) | – | – |  |

### Metal 3

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `M3DEP` | Metal 3 aluminum stack | kept | [134 WTIAL3](https://sky130-process-tech.readthedocs.io/en/latest/steps/134-wtial3.html) | – | – |  |
| `M3` | **Metal 3 mask** | kept | [139 MM3](https://sky130-process-tech.readthedocs.io/en/latest/steps/139-mm3.html) | 93 | – |  |
| `M3E` | Metal 3 etch | kept | [140 MM3E](https://sky130-process-tech.readthedocs.io/en/latest/steps/140-mm3e.html) | – | – |  |
| `ILD3` | Insulator over metal 3 | kept | [141 NILD5](https://sky130-process-tech.readthedocs.io/en/latest/steps/141-nild5.html) | – | – |  |
| `ILD3CMP` | Polish insulator | kept | [142 CMPM3](https://sky130-process-tech.readthedocs.io/en/latest/steps/142-cmpm3.html) | – | – |  |
| `ILD3CAP` | Cap oxide | kept | [143 NCAPOX5](https://sky130-process-tech.readthedocs.io/en/latest/steps/143-ncapox5.html) | – | – |  |
| `V3` | **Via 3 mask** | kept | [144 VIM3](https://sky130-process-tech.readthedocs.io/en/latest/steps/144-vim3.html) | 94 | – |  |
| `V3E` | Via 3 etch | kept | [145 VIM3E](https://sky130-process-tech.readthedocs.io/en/latest/steps/145-vim3e.html) | – | – |  |
| `V3B` | Via liner | kept | [146 TIN5](https://sky130-process-tech.readthedocs.io/en/latest/steps/146-tin5.html) | – | – |  |
| `V3W` | Tungsten fill | kept | [147 WDEP5](https://sky130-process-tech.readthedocs.io/en/latest/steps/147-wdep5.html) | – | – |  |
| `V3CMP` | Tungsten polish | kept | [148 WCMP5](https://sky130-process-tech.readthedocs.io/en/latest/steps/148-wcmp5.html) | – | – |  |

### Metal 4

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `M4DEP` | Metal 4 aluminum stack | kept | [149 WTIAL4](https://sky130-process-tech.readthedocs.io/en/latest/steps/149-wtial4.html) | – | – |  |
| `M4` | **Metal 4 mask** | kept | [154 MM4](https://sky130-process-tech.readthedocs.io/en/latest/steps/154-mm4.html) | 96 | – |  |
| `M4E` | Metal 4 etch | kept | [155 MM4E](https://sky130-process-tech.readthedocs.io/en/latest/steps/155-mm4e.html) | – | – |  |
| `ILD4` | Insulator over metal 4 | kept | [156 NILD6](https://sky130-process-tech.readthedocs.io/en/latest/steps/156-nild6.html) | – | – |  |
| `ILD4CMP` | Polish insulator | kept | [157 CMPM4](https://sky130-process-tech.readthedocs.io/en/latest/steps/157-cmpm4.html) | – | – |  |
| `ILD4CAP` | Cap oxide | kept | [158 NCAPOX6](https://sky130-process-tech.readthedocs.io/en/latest/steps/158-ncapox6.html) | – | – |  |
| `V4` | **Via 4 mask** | changed | [159 VIM4](https://sky130-process-tech.readthedocs.io/en/latest/steps/159-vim4.html) | 97 | – | Small tungsten-filled via; SKY130 uses a wide one filled by metal 5 |
| `V4E` | Via 4 etch | kept | [160 VIM4E](https://sky130-process-tech.readthedocs.io/en/latest/steps/160-vim4e.html) | – | – |  |
| `V4B` | Via liner | new | – | – | – |  |
| `V4W` | Tungsten fill | new | – | – | – |  |
| `V4CMP` | Tungsten polish | new | – | – | – |  |

### Metal 5

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `M5DEP` | Metal 5 aluminum stack | kept | [161 WTIAL5](https://sky130-process-tech.readthedocs.io/en/latest/steps/161-wtial5.html) | – | – |  |
| `M5` | **Metal 5 mask** | kept | [162 MM5](https://sky130-process-tech.readthedocs.io/en/latest/steps/162-mm5.html) | 98 | – |  |
| `M5E` | Metal 5 etch | kept | [163 MM5E](https://sky130-process-tech.readthedocs.io/en/latest/steps/163-mm5e.html) | – | – |  |

### Passivation and test

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `PASSOX` | Passivation oxide | changed | [164 NFUSOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/164-nfusox.html) | – | – | SKY130 lists this as the fuse oxide |
| `PASSNIT` | Passivation nitride | kept | [167 NTSD](https://sky130-process-tech.readthedocs.io/en/latest/steps/167-ntsd.html) | – | – |  |
| `PAD` | **Pad mask** | kept | [168 PDM](https://sky130-process-tech.readthedocs.io/en/latest/steps/168-pdm.html) | 95 | – |  |
| `PADE` | Pad etch | kept | [169 PDME](https://sky130-process-tech.readthedocs.io/en/latest/steps/169-pdme.html) | – | – |  |
| `ALLOY` | Final alloy anneal | kept | [170 ALLY](https://sky130-process-tech.readthedocs.io/en/latest/steps/170-ally.html) | – | 50 |  |
| `WAT` | Electrical test | kept | [171 HPETEST](https://sky130-process-tech.readthedocs.io/en/latest/steps/171-hpetest.html) | – | 51 |  |

### Fallback: 3.3 V threshold masks

If shared wells cannot meet the 3.3 V and the 5 to 10 V targets at once.

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `TN` | **3.3 V NMOS threshold mask** | changed | [14 LVTNM](https://sky130-process-tech.readthedocs.io/en/latest/steps/014-lvtnm.html) | 61 | 25 | GF180MCU has this mask |
| `TNI` | 3.3 V NMOS threshold implant | changed | [15 LVTNI](https://sky130-process-tech.readthedocs.io/en/latest/steps/015-lvtni.html) | – | 26 | Sets 3.3 V apart from 5 to 10 V |
| `TNS` | Resist strip | kept | [16 LVTNIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/016-lvtnis.html) | – | – |  |
| `TP` | **3.3 V PMOS threshold mask** | changed | [22 HVTPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/022-hvtpm.html) | 64 | 27 | GF180MCU has this mask |
| `TPI` | 3.3 V PMOS threshold implant | changed | [23 PCHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/023-pchi.html) | – | 28 | Sets 3.3 V apart from 5 to 10 V |
| `TPS` | Resist strip | kept | [25 PCHIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/025-pchis.html) | – | – |  |

### Fallback: own extension for 5 to 10 V PMOS

If the shared pocket makes 5 to 10 V PMOS leak or break down early.

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `HPLDD` | **5 to 10 V PMOS extension mask** | new | – | – | – | The other PMOS extension then needs a plate of its own as well |
| `HPLDDI` | 5 to 10 V PMOS extension implant, no pocket | new | – | – | – |  |
| `HPLDDS` | Resist strip | new | – | – | – |  |

### Optional: 20 V transistors

Motor drivers and other power uses. SKY130 shows one extra mask is enough.

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `DEW` | **Lightly doped well mask** | kept | [30 PWDEM](https://sky130-process-tech.readthedocs.io/en/latest/steps/030-pwdem.html) | – | – |  |
| `DEWI1` | First well implant | kept | [31 PWDEI1](https://sky130-process-tech.readthedocs.io/en/latest/steps/031-pwdei1.html) | – | – |  |
| `DEWI2` | Second well implant | kept | [32 PWDEI2](https://sky130-process-tech.readthedocs.io/en/latest/steps/032-pwdei2.html) | – | – |  |
| `DEWS` | Resist strip | kept | [33 PWDEIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/033-pwdeis.html) | – | – |  |

### Optional: Precision capacitors

Analog designs. GF180MCU rates its capacitors at 6.6 to 20 V, by type.

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `MIMD` | Capacitor insulator | kept | [135 CAPILD](https://sky130-process-tech.readthedocs.io/en/latest/steps/135-capild.html) | – | – |  |
| `MIMT` | Capacitor top plate | kept | [136 CAPTIW1](https://sky130-process-tech.readthedocs.io/en/latest/steps/136-captiw1.html) | – | – |  |
| `MIM` | **Capacitor mask** | kept | [137 CAPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/137-capm.html) | 92 | – |  |
| `MIME` | Capacitor etch | kept | [138 CAPME](https://sky130-process-tech.readthedocs.io/en/latest/steps/138-capme.html) | – | – |  |

### Optional: High-value resistors

Analog designs, in less area.

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `HRES` | **Resistor mask** | kept | [55 URPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/055-urpm.html) | 63 | – |  |
| `HRESI` | Resistor implant | kept | [56 UPRI](https://sky130-process-tech.readthedocs.io/en/latest/steps/056-upri.html) | – | – |  |
| `HRESS` | Resist strip | kept | [57 UPRIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/057-upris.html) | – | – |  |

### SKY130 steps we leave out

| What | Steps | Why |
|---|---|---|
| Threshold implant for all PMOS | [20 LVTPI](https://sky130-process-tech.readthedocs.io/en/latest/steps/020-lvtpi.html) | The well and pocket implants set thresholds |
| Second high-threshold implant | [24 PNCHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/024-pnchi.html) | The well implants set thresholds |
| SONOS flash memory | [35 TUNM](https://sky130-process-tech.readthedocs.io/en/latest/steps/035-tunm.html), [36 TUNARCE](https://sky130-process-tech.readthedocs.io/en/latest/steps/036-tunarce.html), [37 PTSI](https://sky130-process-tech.readthedocs.io/en/latest/steps/037-ptsi.html), [38 DEPI](https://sky130-process-tech.readthedocs.io/en/latest/steps/038-depi.html), [39 TUNME](https://sky130-process-tech.readthedocs.io/en/latest/steps/039-tunme.html), [40 ONO](https://sky130-process-tech.readthedocs.io/en/latest/steps/040-ono.html), [41 ONOM](https://sky130-process-tech.readthedocs.io/en/latest/steps/041-onom.html), [42 ONOME](https://sky130-process-tech.readthedocs.io/en/latest/steps/042-onome.html), [71 LDNTM](https://sky130-process-tech.readthedocs.io/en/latest/steps/071-ldntm.html), [72 LDASTI](https://sky130-process-tech.readthedocs.io/en/latest/steps/072-ldasti.html), [73 LDBHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/073-ldbhi.html), [74 LDASTIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/074-ldastis.html) | Possible later; patents need checking first |
| Extra channel implant in the thin-oxide window | [45 NCHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/045-nchi.html) | The well and pocket implants do this job |
| Gate pre-doping and other precision resistors | [49 RPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/049-rpm.html), [50 P1I](https://sky130-process-tech.readthedocs.io/en/latest/steps/050-p1i.html), [51 P1IS](https://sky130-process-tech.readthedocs.io/en/latest/steps/051-p1is.html), [52 RRPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/052-rrpm.html), [53 PRI](https://sky130-process-tech.readthedocs.io/en/latest/steps/053-pri.html), [54 PRIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/054-pris.html) | Source and drain implants dope the gates |
| Gate cap and nitride cut | [58 GATENIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/058-gatenit.html), [59 POC](https://sky130-process-tech.readthedocs.io/en/latest/steps/059-poc.html), [78 NPCM](https://sky130-process-tech.readthedocs.io/en/latest/steps/078-npcm.html), [79 NPCME](https://sky130-process-tech.readthedocs.io/en/latest/steps/079-npcme.html) | A capped gate cannot be silicided |
| Second P+ implant | [83 2PSDI](https://sky130-process-tech.readthedocs.io/en/latest/steps/083-2psdi.html) | One implant assumed |
| Second source and drain anneal | [92 RTAD2](https://sky130-process-tech.readthedocs.io/en/latest/steps/092-rtad2.html) | Would overheat the silicide |
| Local interconnect and contact-bottom silicide | [93 LICM1](https://sky130-process-tech.readthedocs.io/en/latest/steps/093-licm1.html), [94 LICM1E](https://sky130-process-tech.readthedocs.io/en/latest/steps/094-licm1e.html), [95 SACETCH](https://sky130-process-tech.readthedocs.io/en/latest/steps/095-sacetch.html), [96 ALLY1](https://sky130-process-tech.readthedocs.io/en/latest/steps/096-ally1.html), [97 TI/TIN1](https://sky130-process-tech.readthedocs.io/en/latest/steps/097-ti-tin1.html), [98 CSIL](https://sky130-process-tech.readthedocs.io/en/latest/steps/098-csil.html), [99 WDEP](https://sky130-process-tech.readthedocs.io/en/latest/steps/099-wdep.html), [100 WCMPLI](https://sky130-process-tech.readthedocs.io/en/latest/steps/100-wcmpli.html), [101 LITIN](https://sky130-process-tech.readthedocs.io/en/latest/steps/101-litin.html), [102 LI1M](https://sky130-process-tech.readthedocs.io/en/latest/steps/102-li1m.html), [103 LI1ME](https://sky130-process-tech.readthedocs.io/en/latest/steps/103-li1me.html), [104 LINIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/104-linit.html), [105 NILD2](https://sky130-process-tech.readthedocs.io/en/latest/steps/105-nild2.html), [106 CMPL](https://sky130-process-tech.readthedocs.io/en/latest/steps/106-cmpl.html) | Silicide and metal 1 do this job |
| Second capacitor level | [150 CAPILD2](https://sky130-process-tech.readthedocs.io/en/latest/steps/150-capild2.html), [151 CAPTIW2](https://sky130-process-tech.readthedocs.io/en/latest/steps/151-captiw2.html), [152 CAP2M](https://sky130-process-tech.readthedocs.io/en/latest/steps/152-cap2m.html), [153 CAP2ME](https://sky130-process-tech.readthedocs.io/en/latest/steps/153-cap2me.html) | One capacitor option is enough at first |
| Nitride seal | [165 NSM](https://sky130-process-tech.readthedocs.io/en/latest/steps/165-nsm.html), [166 NSME](https://sky130-process-tech.readthedocs.io/en/latest/steps/166-nsme.html) | Pads are opened in a single step |

### GF180MCU masks we leave out

| Mask | Purpose | Why |
|---|---|---|
| 11 | Planarization Aid | Planarization aid. We hope to polish without it |
| 2E | MTP Cell Implant | For a type of memory we do not plan |
| 67 | ESD implant | Optional protection implant |
| 9Z | POLY FUSE Window | Optional fuse |
| 9E | Metal5 | Only with six or more metals |
| 9D | Via5 | Only with six or more metals |
| 99 | Bond opening and Passivation opening | Optional bumping |
| 9A | Metal FuseWindow (Optional) | Optional fuse |

<!-- END GENERATED FLOW -->

```bash
python3 models/process_flow.py          # summary and tool visits
python3 models/process_flow.py --write  # refresh the tables above
```


---

<!-- Chapter 36. Our First Process Experiment: Test Plan — docs/first-experiment.md -->

# Our First Process Experiment: Test Plan

> **Status: Draft for critique (26 December 2026).** Written by AI from public sources. No process engineer has checked it, no lab has been asked, and no price here is a quote. **We are not paying for this work now.** The plan is ready for when we have a partner or funding. The numbers come from [`first_experiment.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/first_experiment.py).

Our [process](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md) exists only on paper. Its biggest bet is that transistors from 1.8 to 10 V can share the same wells, which saves up to three masks and about five days on a run with every voltage. This plan tests that bet at someone else's lab, before we own a fab.

## The plan in short

1. **Stage 1: simple capacitors, 24 wafers, one mask.** This shows whether shared wells can work at all, and how heavily to dope them.
2. **Stage 2: real transistors, 24 PMOS wafers and then 24 NMOS wafers, five masks.** This shows whether the 5 to 10 V transistors survive the shared implants.
3. **Rough cost: $120,000 to $720,000 for everything.** Stage 1 alone is $45,000 to $265,000. We can stop after any stage.
4. **Best lab we found: Fraunhofer EMFT in Munich.** Its public tool list covers almost every step, on the 200 mm wafers we plan to use.
5. **It has already changed our targets,** as explained next.

## What we learned before spending anything

**Our first 5 V and 10 V PMOS targets nearly contradicted each other.** Both transistors sit in the same well under the same oxide, so with long gates they turn on at the same voltage. But we had copied GF180MCU's −0.83 V and −1.02 V, and asked for a match within 0.1 V. Only −0.92 to −0.93 V satisfies both. For NMOS, 0.74 to 0.80 V works.

**So we now aim for one value for all of 5, 6 and 10 V: 0.77 V for NMOS and −0.92 V for PMOS.** UF180 promises a match with GF180MCU only at 3.3 V, so we are free to choose. Gate length and drain design can still move each one a little.

**The oxide thickness then fixes the other voltages.** Under one shared well, turn-on voltage rises in a straight line with oxide thickness. If the 5 to 10 V transistors hit those values, long gates at the other voltages should land here:

| | 5 to 10 V, 15 nm oxide | 3.3 V, 8 nm | 1.8 V, 4 nm |
|---|---:|---:|---:|
| NMOS, long gate | 0.77 V | 0.37 V | 0.15 V |
| PMOS, long gate | −0.92 V | −0.45 V | −0.19 V |

- **The 3.3 V pockets have a big job.** They must add about 0.27 V at the shortest gate to reach our targets of 0.63 and −0.73 V.
- **Long 1.8 V gates would leak.** Digital circuits use short gates, where the pockets help. Analog designers often need long ones, so they may need a threshold mask after all.

**How sure are we?** The straight line matches our 2D simulator, which failed on a real 0.18 µm process for other reasons. An [earlier hand estimate](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md#what-it-does-to-turnaround) of the same kind missed real 1.8 V transistors by 0.1 to 0.2 V. That is why Stage 1 measures it directly.

## Stage 1: can one well serve every voltage?

**Build:** a large capacitor over a well. It needs one simple mask and no fine printing, and its turn-on voltage is the same as a long transistor's.

| Wafers | What they are |
|---:|---|
| 18 | P-wells and N-wells, each at 3 doses, each under 4, 8 and 15 nm of oxide |
| 2 | N-wells under 4 nm of oxide with added nitrogen, which should stop boron leaking through from the gate |
| 2 | Repeats of the middle doses under 15 nm |
| 2 | Bare samples of each implant, cut up to measure how deep the dopants go |

The middle dose aims for the voltages above. The others are about 30% lower and 40% higher, so we can read off the best dose even if our first guess is off.

**Measure:** turn-on voltage, oxide thickness, leakage and breakdown of each oxide. Send about 16 samples for depth profiles: eight implants, before and after heating.

**Those profiles are also the best way to repair [our simulator](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md#our-transistor-simulator-is-not-good-enough-yet).** They would show whether it puts the dopants in the wrong place or spreads them too far.

| Result | What we do |
|---|---|
| One dose puts 5 to 10 V within 0.1 V of our aim, and leaves the 3.3 V pockets no more than 0.3 V to add | Keep sharing. Go to Stage 2 with that dose |
| 5 to 10 V works, but the 3.3 V pockets would have to add more than that | Add the 3.3 V threshold masks to the plan. Stage 2 still goes ahead for 5 to 10 V |
| No dose suits 5 to 10 V | Stop and redesign the wells |
| Boron leaks through the 4 nm oxide even with nitrogen | Drop 1.8 V from the first process |

## Stage 2: do the real transistors survive?

**Build:** PMOS on one lot and NMOS on the next. With only one type per wafer, most implants cover the whole wafer and need no mask. Five masks do the job: active area, gate, deep source and drain, contacts and metal. Both lots use the same five.

Splits for the PMOS lot:

| Wafers | Oxide | Wells | Pocket implant |
|---:|---|---|---|
| 12 | 15 nm | 3 doses | With and without |
| 6 | 8 nm | 3 doses | With |
| 4 | Both | Middle dose | Half strength |
| 2 | – | – | Spares and set-up |

Every setting gets two wafers. The NMOS lot has the same shape, but at 15 nm it compares two extension doses, because those transistors get no pocket.

**On the masks:**

- Gates from 0.35 to 10 µm, at several widths
- Transistors whose deep drain sits 0, 0.2, 0.4 and 0.8 µm away from the gate. **We have no public recipe for 10 V transistors, and this is our first try at one**
- Capacitors, resistance bars and contact chains, to explain anything odd

**Measure:** turn-on voltage, current, leakage and breakdown at nine places on every wafer.

| Result for 5 to 10 V | What we do |
|---|---|
| Within 0.15 V of our aim, breakdown at least 8.5 V for 5 and 6 V, 13.2 V for 10 V, and leakage below 10 pA per µm, with the pocket | Keep sharing every mask |
| Passes only without the pocket | Add the separate PMOS extension mask |
| Passes only with a half-strength pocket | Keep sharing only if the 3.3 V transistors still work with it |
| 5 and 6 V pass, but 10 V fails at every drain distance | Drop 10 V from the first process |

The 0.15 V and leakage limits are our choices. **A lab should tell us if they are wrong before we start, and then nobody changes them.**

## Why two wafers of each are enough

The [2005 thesis](https://repository.rit.edu/theses/7154/) we learn from reports how much 1,400 real measurements varied. Wafers in the same lot differed by only about 5 mV. Whole lots differed by 16 to 38 mV.

- **So compare settings only within one lot.** With two wafers each, we would reliably see a difference of about 22 mV, or 67 mV in a lab with three times the spread. Both are well under our limits.
- **One lot cannot prove an exact value.** Before a number goes into [UF180](https://github.com/universalfoundries/uf180) as final, a second lot has to repeat it.

## Where it could run

| Lab | Wafers | Why it fits | What is missing |
|---|---|---|---|
| [**Fraunhofer EMFT**, Munich](https://www.emft.fraunhofer.de/en/technologies-microelectronics-microsystem-technology/cmos-line.html) | 200 mm | Boron, phosphorus and arsenic implants at angles up to 45°, oxides from 4 nm, fast anneals and 0.35 µm printing. It [develops processes for customers](https://www.emft.fraunhofer.de/en/research-development/silicon-semiconductor-technologies/process-development-microsystems-semiconductor-components.html) | No public prices. Its page lists no polisher, so no trench isolation |
| [**Fraunhofer IMS**, Duisburg](https://www.ims.fraunhofer.de/en/Core-Competence/Technology/Special-Technology/Customized-CMOS-Processes.html) | 200 mm | A 0.35 µm CMOS line that takes custom steps | The page is undated. No public prices |
| [**Berkeley NanoLab**](https://nanolab.berkeley.edu/public/process/baseline/baseline.shtml) | 150 mm | It has made 0.35 µm transistors and published the recipe. [Prices are public](https://nanolab.berkeley.edu/public/membership/affiliate/affiliate_rates.shtml) | The last published run was in 2012, and [another company did the implants](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2012/EECS-2012-118.html) |
| **RIT**, Rochester | 150 mm | It has its own implanter and steppers, and [published prices](https://nano-fab.git-pages.rit.edu/lab-user-information/Customer/SNL_External_Pricing.pdf) | [Boron and phosphorus only](https://rit-its.atlassian.net/wiki/spaces/SNL/pages/47284636/Varian+350D+Implanter), so arsenic pockets would go elsewhere |

**Ask EMFT and IMS first, and RIT for Stage 1.** Stage 1 needs only basic tools, so it could run at a different lab if that is quicker.

**Neither stage makes a 0.18 µm gate, trench isolation or silicide.** That is a third stage, at a finer line such as [imec's 180 nm line](https://www.imec-int.com/drupal/sites/default/files/2018-02/Leaflet_Specialty%20components_v3.pdf) (its leaflet is from 2018). We should plan it only after Stage 2.

## Rough cost and time

| | Wafers | Tool set-ups | Rough cost |
|---|---:|---:|---:|
| Stage 1 | 24 | 31 | $45,000–265,000 |
| Stage 2, PMOS | 24 | 38 | $40,000–245,000 |
| Stage 2, NMOS | 24 | 38 | $35,000–210,000 |
| **Everything** | **72** | **107** | **$120,000–720,000** |

- **The low end** uses RIT's published rates from 2023–24 and two hours for each set-up. **The high end** uses Berkeley's company rates from June 2026, with overhead, and four hours.
- **The hours are our guess, and drive most of the cost.** So are the wafer prices and the extra 30 to 50% for rework.
- **Depth profiles** are a large part of Stage 1. One lab [lists them](https://measurlabs.com/products/secondary-ion-mass-spectrometry-sims) at €496 to €2,499 each.
- **Time, as a guess:** two to three months for Stage 1 and four to six for each Stage 2 lot, once a lab has agreed.

**A cheap extra:** put the same test transistors on a GF180MCU shuttle. wafer.space [lists a quarter slot at $3,000](https://wafer.space/). Real 3.3 V transistors with known behavior would show that we measure correctly.

## Publish the prediction first

Before each stage runs, we would publish what our simulator expects, and invite others to publish theirs. Afterward we publish every measurement, good or bad. That makes this a small first version of the [open contest](https://github.com/universalfoundries/universalfoundries/blob/main/docs/experiments.md#first-test-of-the-thesis-can-an-open-group-beat-the-lab) our vision depends on.

## What to ask a lab

1. Can you run these 24-wafer splits, and what would you change?
2. Which steps are already set up, and which need development?
3. What doses would your own simulator choose for our target voltages?
4. How much do your wafers and lots vary?
5. What would Stage 1 cost, and when could it start?
6. **May we publish the full recipe and all the data?** If not, we should go elsewhere.

## What this does not test

- 1.8 V transistors, only their oxide and wells
- Transistors packed side by side, or narrow ones beside a trench
- Wear over years of use
- Yield, or the 30-day turnaround


---

<!-- Chapter 37. Walking Through the Concept Fab — docs/fab-walkthrough.md -->

# Walking Through the Concept Fab

> **Status: draft (25 December 2026).** A walk through the fab in our main plan: <!--n tools-->85<!--/n--> used 200 mm wafer tools, <!--n runs-->360<!--/n--> runs a year of <!--n wafers-->10<!--/n--> wafers, an in-house mask shop, and a test and packaging line. It goes with the [3D tour](https://universalfoundries.org/fab-tour.html) (including a switchable [1:1 Pocatello, Idaho building shell](https://universalfoundries.org/fab-tour.html?site=pocatello)). The counts, days and prices come from [the small-fab plan](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md). [`fab_tour_plan.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/fab_tour_plan.py) writes them into this chapter and the tour, and the tour works out its own room sizes from the tool counts. No fab engineer has checked the layout.

Most people who design chips never walk onto a fab floor. When fabs do appear in public videos or virtual tours, they are almost always $10–20B, 300 mm leading-edge plants: vast ballrooms with miles of ceiling-mounted overhead hoist tracks (OHT), sealed FOUP pods queueing at 95%-loaded tools, closed vendor control software, and external merchant mask shops, wafer-probe houses, and OSAT packaging plants weeks away.

Our concept fab is built as a complete, self-contained **simulacrum of the foundry we actually want**: **shared runs of <!--n wafers-->10<!--/n--> wafers that deliver working chips in about <!--n avg_days-->30<!--/n--> days on average, masks and breadboard-ready COB packaging under the same roof, full/half/quad sub-tiles that stay cheap to scribe with straight edge-to-edge diamond-saw cuts, and an open control plane that anyone can study and improve.** Walking through the building from West receiving dock to East shipping dock makes every difference concrete.

---

## 1. At a Glance: Standard 300 mm Mega-Fab vs. Our Full-Plant Simulacrum

| System | Standard 300 mm Commercial Fab | Universal Foundries Concept Fab (180 nm · 200 mm · 12 Plant Bays) |
|---|---|---|
| **Size & envelope** | 30,000–100,000+ wafers/month ballroom; $10B+ | **<!--n runs-->360<!--/n--> runs a year of <!--n wafers-->10<!--/n--> wafers (<!--n wafers_a_year-->3,600<!--/n--> wafers a year)** on **<!--n tools-->85<!--/n--> used 200 mm wafer tools** and 15 stations for storage, masks, dicing, packaging and shipping, in about <!--n clean_sqft-->25,500–35,600<!--/n--> sq ft of cleanroom |
| **Inbound & vaults** | Separate remote warehouses and multi-building material tunnels | **West logistics wing (Bay R & Bay S, $10–18M working capital + <!--n usd:First spare parts-->$5–15M<!--/n--> first spares):** receiving dock, two-stage IPA wipe-down airlock, **N₂-purged 6025 reticle library** (storing reusable frozen masks and archived shuttle sets for $0-mask re-runs), 2–8 °C DUV resist/COB-epoxy cold vault, and prime 200 mm wafer + spare-chamber stock |
| **Photomasks** | Bought from external merchant mask shops ($40k–$110k/set, 3–5 weeks) | **Budgeted in-house mask shop (Bay 0, $12–25M capital line):** automated tartan tiling, Mycronic SLX with room for about <!--n writer_runs-->417<!--/n--> runs a year around the clock (or revived open-control ALTA), enclosed 6025 MaskTrack, KLA D2DB with AI ADC, and **45-minute scrap-and-rewrite instead of a $1M FIB repair tool**. Each run needs <!--n new_plates-->18<!--/n--> new plates ([`mask-shop.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop.md)) |
| **Moving wafers** | $20–50M+ ceiling OHT tracks and matched FOUP load ports | **No ceiling OHT.** A single 6.8 m central aisle where operators with **AI dispatch tablets** push one 25-slot cassette, holding the whole <!--n wafers-->10<!--/n-->-wafer run, on a cart (Years 1–3), keeping the aisle ready for **cleanroom-shrouded mobile manipulators / humanoids** on night shifts (Years 3–5; [`lean-fab-strategy.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/lean-fab-strategy.md)) |
| **Tool fleet & queueing** | Uniform vendor-matched machines run at 95%+ utilization (3–4 month queues) | **<!--n tools-->85<!--/n--> used tools of mixed age, with at least two in every group that cannot be mixed.** Tools for wafers that have met metal stay apart from tools for clean wafers. Spare tools mean the tool usually waits for the run, not the other way round. Nine runs in ten should arrive within <!--n p90_days-->33<!--/n--> days, if we keep spare parts ([evidence](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md)) |
| **Control & safety** | Closed OEM GUIs and monolithic legacy MES | **Open control plane + aftermarket telemetry ($10–15M line):** 20–50 Hz OES plasma fibers, post-matchbox RF V/I probes, foreline RGAs, pump MCSA clamps, and `secsgem` / KVM-OCR gateways feeding an on-prem Unified Namespace — **physically air-gapped from hardwired SEMI S2 PLC/EMO safety interlocks** ([`agent-architecture.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/agent-architecture.md)) |
| **Mixed die sizes & scribing** | Uniform die pitch per wafer, or costly laser-dicing / stop-cut NRE for mixed MPWs | **Tartan half & quad sub-tiles (Bay 7):** splitting **whole reticle columns and rows** from `3.56 mm` full pitch to `1.78 mm` half-pitch mixes **full (`3.48×3.48 mm`), half (`1.70×3.48 mm`), and quad (`1.70×1.70 mm`) cells** on one wafer while keeping **100% of `80 µm` diamond-saw streets straight edge-to-edge** (zero stop-cuts) |
| **Packaging & shipping** | Stops at wafer finish; 3–6 weeks at external probe + OSAT + freight | **Budgeted test, 0.1" COB carrier & courier wing (Bay 7, Bay 8 & Bay X, $5–15M capital line):** shared-padring KGD probe, straight tartan saw, **Chip-on-Board (COB) wire-bond & liquid glob-top onto universal `21×51 mm` 40-pin 0.1" castellated carriers**, 40-pin pogo-socket test, and QR-provenance ESD dry-pack courier shipping ([`subtile-carrier-plan.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/subtile-carrier-plan.md)) |
| **Unsold reticle slots** | Dummy fill or delayed shuttle launch | **Zero-Idle-Silicon flywheel:** unsold full, half, and quad ramp-up slots run **closed-loop mask-optimization (OPC/ILT) gauges**, open SPICE arrays, recipe splits, and free silicon-proven open IP blocks, publishing wafer maps and chamber traces while customer GDS stays private ([`mpw-business-model.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mpw-business-model.md), [`mask-shop.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop.md)) |

---

## 2. Two-Level Dock-to-Dock Architecture (`L1` Plant Floor + `B1` Sub-Fab)

Modern 300 mm fabs use one giant ballroom because overhead hoists carry sealed FOUP pods above the floor. With 25-slot cassettes (or portable SMIF pods), <!--n tools-->85<!--/n--> used 200 mm tools of mixed vintage, and co-located mask and COB packaging cells, a classic **bay-and-chase cleanroom core flanked by West receiving/vaults and East test/packaging/shipping wings** works better and costs far less:

- **West inbound & cleanroom-vault wing (`Bay R` & `Bay S`):** Raw 200 mm silicon wafers, pre-coated 6025 quartz mask blanks, panelized `21 × 51 mm` castellated carrier PCBs, slurries, and replacement tool crates enter `Bay R`, shed cardboard in a two-stage HEPA/IPA wipe-down airlock, and stage in `Bay S` (`N₂` reticle library, `2–8 °C` resist/epoxy cold vault, and prime wafer + spare-part racks).
- **Clean wafer & mask bays (`Bay 0` + `Bays 1–6`, ISO Class 5 with ISO Class 4 mini-environments in Litho and Mask Shop):** Operators — and later mobile robots — travel one straight central aisle where only clean wafer load ports and operator panels face the aisle.
- **Rear service chases (ISO Class 6–7 behind bulkhead walls):** Roughing pipes, RF generators, gas sticks, heat exchangers, and vintage controller racks face the rear service chases so technicians can swap pumps or attach side-channel DAQ sensors without bringing particles into the wafer corridor.
- **East KGD probe, tartan saw, COB packaging & outbound courier wing (`Bay 7`, `Bay 8` & `Bay X`, ISO Class 6 → ESD fulfillment):** Finished <!--n wafers-->10<!--/n-->-wafer cassettes step directly into shared-padring wafer sort and straight-through tartan dicing (`Bay 7`), pass verified Known-Good Dies across the spine into 0.1" castellated COB wire-bonding, glob-top cure, and 40-pin socket test (`Bay 8`), and seal into QR-labeled moisture-barrier bags at the East express courier dock (`Bay X`).
- **Lower sub-fab / utility spine (`B1` below the cleanroom waffle slab):** Dry and turbo backing pumps, double-contained toxic and bulk gas cabinets, point-of-use scrubbers, ultra-pure water (UPW) polishing, dual-temperature chillers, acid-waste neutralization, and the air-gapped on-prem Unified Namespace server cage sit beneath the wafer bays.

---

## 3. All 12 `L1` Bays and How They Map to Our Capital Budget

Every wing belongs to a line in our budget. Opening the fab in an existing cleanroom would cost about <!--n usd:To open-->$213–671M<!--/n-->, or <!--n usd:To open, with AI-->$178–574M<!--/n--> if AI does as much of the work as we hope. The extra donor machines and long-lead modules that keep multi-week breakdowns short add about $3.1–9.6M ([spare-parts estimate](https://github.com/universalfoundries/universalfoundries/blob/main/docs/spare-parts.md); [base 85-tool costs](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md)).

<!-- tour:bays -->
| Bay | What is in it | Share of the plan | What it does |
| --- | --- | --- | --- |
| **Bay S**: N2 Reticle Library, 2–8 °C Cold Vault & Wafer Stocker | N2-Purged 6025 Reticle Stocker (Frozen & Reorder Library)<br>2–8 °C Photoresist & COB Glob-Top Epoxy Cold Vault<br>200 mm Prime Wafer Stocker & Refurbished Spare-Chamber Bay | $10–18M working capital + $5–15M first spare parts | N2-purged 6025 reticle library (frozen layers + reorder masks), 2–8 °C DUV resist/COB epoxy cold vault, and prime 200 mm wafer stock. |
| **Bay 0**: In-House 180/130 nm Captive Photomask Shop | Mycronic SLX Laser Mask Writer (or Open-Control ALTA)<br>Enclosed 6025 Develop / Chrome-Etch / Clean MaskTrack<br>KLA Die-to-Database Inspector + AI ADC & Pellicle Station | $12–25M mask shop line in the main budget | In our main plan ($12–25M): a Mycronic SLX laser writer makes the 18 new plates each run needs, starting with the one the wafers need first. AI checks defects, and a bad plate is rewritten in about 45 minutes. |
| **Bay 2**: Amber-Lit Photolithography Bay | **2** KrF scanner<br>**2** Coat and develop track<br>**2** i-line scanner, full field<br>**2** Line-width microscope<br>**3** Overlay metrology | 11 of 85 tools | Full-field 25×33 mm KrF and i-line scanners with shared coat and develop tracks, exposing mixed full, half, and quad tartan reticles. |
| **Bay 1**: Thermal Oxidation, LPCVD & Rapid Heating Bay | **11** Furnace tube (2 gate oxide, 3 other oxide, 2 nitride, 2 silicon, 2 final anneal)<br>**4** Rapid heating (2 before metal, 2 silicide) | 15 of 85 tools | Vertical quartz furnace tubes and lamp-heated rapid heaters, with gate oxide kept apart from every other use. |
| **Bay 3**: Vacuum Cluster Plasma Etch & Resist Strip Bay | **8** Dry etcher (2 silicon, 2 insulator, before metal, 2 insulator, after metal, 2 metal)<br>**4** Resist strip (2 before metal, 2 after metal) | 12 of 85 tools | Dual-load-lock vacuum cluster dry etchers retrofitted with aftermarket OES viewport fibers and post-matchbox RF V/I probes. |
| **Bay 8**: 0.1" Castellated COB Packaging, Glob-Top & Reel Line | KLARF KGD Die Sorter & 0.1" Castellated COB Wire-Bonder<br>Automated Liquid Glob-Top Epoxy Encapsulator & Cure Tunnel<br>Castellated Panel Router, 40-Pin Socket Tester & Reel Feeder | Part of $5–15M in-house test & packaging capital line | KLARF-driven KGD die attach, wedge/ball wire-bond onto 40-pin 0.1" castellated carriers, glob-top cure, socket test, and waffle/reel output. |
| **Bay R**: Inbound Receiving Dock, Lot QA & Wipe-Down Airlock | Inbound Courier/Truck Dock & Lot QA Intake Bench<br>Two-Stage De-Trash & IPA Wipe-Down Material Airlock | Part of the building ($5–16M to refit) + $10–18M working capital | Where prime 200 mm wafers, pre-coated 6025 quartz blanks, panelized 0.1" castellated PCBs, chemicals, and used-tool crates enter. |
| **Bay 5**: Wet Clean, Rotary CMP & Wafer Start Bay | **5** Wet bench (3 before metal, 2 after metal)<br>**6** Polisher (2 trench oxide, 2 oxide over metal, 2 tungsten)<br>**5** Wafer sorters, laser marker and scrubbers | 16 of 85 tools | Wet benches, polishers and wafer marking, with separate tools for wafers that have already met metal. |
| **Bay 4**: Thin-Film Deposition & Ion Implantation Bay | **2** Medium-current implanter<br>**2** High-current implanter<br>**2** High-energy implanter<br>**4** Metal deposition (2 silicide, 2 wiring)<br>**4** General insulator deposition (2 before metal, 2 after metal)<br>**4** Gap-fill oxide deposition (2 before metal, 2 after metal)<br>**3** Tungsten deposition | 21 of 85 tools | Multi-chamber PECVD/PVD/W vacuum clusters and 90-degree analyzer-magnet ion implanters with foreline RGA diagnostics. |
| **Bay 6**: Inline Metrology, Defectivity & Parametric Test Bay | **2** Film thickness metrology<br>**2** Defect inspection<br>**2** Defect review microscope and particle counter<br>**4** Resistance, stress and electrical test | 10 of 85 tools | Every shuttle logs ellipsometry, defect maps, film stress, and PCM transistor curves into the public open-PDK dataset. |
| **Bay 7**: Shared-Padring KGD Probe & Tartan Straight-Scribe Saw Bay | Shared-Padring 200 mm Automated KGD Wafer Prober<br>UV Tape Mounter & Tartan Straight-Through Sub-Tile Wafer Saw | Part of $5–15M in-house test & packaging capital line | Shared-padring wafer sort + straight-through diamond sawing of mixed full (3.48 mm), half (1.70×3.48 mm), and quad (1.70 mm) cells on one wafer. |
| **Bay X**: ESD Dry-Pack, QR Provenance Labeling & Outbound Courier Dock | Automated ESD Dry-Pack Sealer & QR Provenance Labeler<br>Global Express Courier Outbound Dock (<30-Day Clock Stop) | Fulfillment and courier dock | Vacuum moisture-barrier dry-pack for 0.1" carrier tubes, bare-die waffle packs, and SMT reels, QR-linked to open wafer telemetry. |
<!-- /tour -->


---

## 4. Tartan Half & Quad Sub-Tiles and 0.1" COB Castellated Packaging

Two back-end bottlenecks quietly ruin fast, affordable multi-project silicon even when the wafer fab itself is fast: **(1) mixing small and large designs on one wafer without expensive scribing**, and **(2) delivering chips that builders can power up immediately without waiting 4–6 weeks for external QFN assembly and spinning a custom breakout PCB first.** `Bay 7` and `Bay 8` solve both together ([`subtile-carrier-plan.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/subtile-carrier-plan.md)):

### A. Why Tartan Half and Quad Sub-Tiles Stay Cheap to Scribe
A standard 200 mm mechanical dicing saw spins a circular diamond blade at 30,000+ RPM and cuts **straight across the entire 200 mm wafer** from edge to edge. It cannot make an L-shaped turn or stop mid-reticle without over-cutting into neighboring silicon dies — which is why arbitrary mixed-size MPW floorplans normally force slow laser dicing or multi-pass break-and-remount recipes.

Our `25 × 33 mm` scanner reticle starts as a `7 × 9` grid on a **`3.56 mm` uniform step pitch** (`3.48 × 3.48 mm` silicon die + `80 µm` saw street = **63 full slots**). Instead of subdividing single isolated slots, our open reticle packer splits **entire reticle columns** and/or **entire reticle rows** in half to a **`1.78 mm` half-pitch** (`1.70 mm` silicon + `80 µm` saw street), forming a **tartan (plaid) grid**:

- **Unsplit column × unsplit row = Full Cell (`3.48 × 3.48 mm`):** `8.53–10.11 mm²` usable core area (~320k–380k 180 nm logic gates), equivalent to 63 slots/reticle.
- **Split column × unsplit row (or unsplit col × split row) = Half Cell (`1.70 × 3.48 mm`):** `3.33–4.45 mm²` usable core area (~125k–165k gates), equivalent to 126 slots/reticle.
- **Split column × split row = Quad / Quarter Cell (`1.70 × 1.70 mm`):** `1.30–1.96 mm²` usable core area (~50k–75k gates — large enough for a 32-bit RISC-V microcontroller + SRAM + peripherals), equivalent to 252 slots/reticle.

For example, splitting just **2 of the 7 columns** and **3 of the 9 rows** on a single shuttle packs **30 Full + 54 Half + 24 Quad = 108 independent projects** onto the same wafer — and **every single vertical and horizontal `80 µm` saw street still runs 100% straight and uninterrupted from one edge of the 200 mm wafer to the other** (10 vertical passes + 13 horizontal passes per reticle step, **zero stop-cuts**, zero laser-scribing cost). Smaller sub-tiles also survive early high defect density dramatically better: at bring-up (`D₀ = 5 defects/cm²`), raw yield climbs from **58.9%** on a Full cell to **75.9%** on a Half cell and **87.0%** on a Quad cell.

### B. Universal `21 × 51 mm` 40-Pin 0.1" Chip-on-Board (COB) Castellated Carrier (`Bay 8`)
In `Bay 8`, verified Known-Good Dies picked off the expanded UV dicing tape mount directly onto panelized **`21 × 51 mm` 40-pin 0.1-inch (`2.54 mm`) castellated FR-4 carrier modules** (sized like a Raspberry Pi Pico) using standard aluminum-wedge or gold-ball wire bonding and liquid **dam-and-fill glob-top epoxy encapsulation**:

1. **Zero custom leadframes, zero mold tooling, relaxed bond pitch:** Even on the smallest `1.70 × 1.70 mm` Quad die, 40 wire-bond pads sit on a roomy **`140 µm` pitch** (`229 µm` on Half, `318 µm` on Full) — roughly twice as relaxed as standard `60–80 µm` production wire bonders require. Liquid glob-top dispenses over Full, Half, and Quad dies on the exact same PCB strip with zero $15k+ transfer-mold cavities.
2. **Board-level ESD rescues 33–51% more core silicon on small dies:** Putting discrete system-level ESD protection diodes on the `21 × 51 mm` carrier PCB (alongside optional QSPI flash, a MEMS clock oscillator, and decoupling capacitors) lets small shuttle dies use a slimmer **`0.15 mm` padring** (200 V CDM for automated cleanroom bonding) instead of a bulky `0.28 mm` 2 kV HBM padring — expanding a Quad cell's usable core area by **+51%** (`1.30 → 1.96 mm²`).
3. **One universal 40-pin pinout from breadboard to SMT production reel:** Every Full, Half, and Quad carrier shares the exact same 40-pin 0.1" edge footprint (32 user I/O + power/ground/clock/reset) with **both** through-holes for solderless breadboard header pins **and** plated castellated half-holes along the outer edges. `Bay 8` tests every depanelized module in a single universal 40-pin pogo-pin socket and ships three ways: **anti-static breadboard tubes**, **`44 mm` embossed carrier tape-and-reel** (so a startup's contract manufacturer can pick-and-place the castellated module directly onto 1,000–10,000 product boards with zero re-qualification), or **bare-die KGD waffle packs**.

| Tartan Cell Tier | Silicon Die Size | Slots / Reticle | Core Area (Std → Carrier-ESD Ring) | 40-Pad Bond Pitch | KGD Yield (`D₀ = 5` → `0.3 /cm²`) | Direct COB Module Cost (100 / 1,000 qty) |
|---|---|---|---|---|---|---|
| **Full Cell** | `3.48 × 3.48 mm` | **63** | `8.53 → 10.11 mm²` | `318 µm` | **58.9% → 96.5%** | **$11.63 / $3.36** |
| **Half Cell** | `1.70 × 3.48 mm` | **126** | `3.33 → 4.45 mm²` | `229 µm` | **75.9% → 98.2%** | **$8.01 / $2.68** |
| **Quad (Quarter) Cell** | `1.70 × 1.70 mm` | **252** | `1.30 → 1.96 mm²` | `140 µm` | **87.0% → 99.1%** | **$6.20 / $2.26** |

*(Direct module costs from [`models/subtile_plan.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/subtile_plan.py) include shuttle mask/wafer share plus `$1.50/unit` in-house COB carrier assembly; commercial pricing tiers sit above direct cost on startup/industrial slots so hobby and university quad slots can sell near `$500` direct cost.)*

### C. Excess Ramp-Up Slots + Co-Located `Bay 0` Mask Shop = Closed-Loop Agentic Mask Optimization (OPC / ILT)
Early in fab ramp-up, paid customer fill starts well below 100%, leaving dozens of unsold full, half, and quad slots on every scheduled shuttle at near-zero marginal mask and wafer cost. Co-locating `Bay 0` (Mycronic SLX laser mask writer) next to `Bay 2` (used 248 nm KrF and 365 nm i-line scanners + CD-SEMs) turns those excess slots into a **closed-loop computational lithography engine** ([`mask-shop.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop.md), [`experiments.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/experiments.md)):

1. **Zero write-time penalty for complex OPC and curvilinear ILT:** Merchant e-beam mask shops charge more when aggressive Optical Proximity Correction (serifs, hammerheads, sub-resolution assist features / SRAFs, or smooth Inverse Lithography Technology [ILT] contours) inflates vector shot count. Because the **Mycronic SLX is a raster spatial-light-modulator (SLM) laser writer**, its ~35–45 minute write time per 6025 plate is **100% independent of polygon count or curve complexity** (down to its 400–520 nm 4× minimum mask feature).
2. **Calibrating to *our* used scanners, not an idealized textbook lens:** Every aged used KrF or i-line projection lens has its own Zernike aberration, flare, PEB thermal, and plasma-etch bias signature. Excess ramp-up slots carry dense 2D pitch/line-end/contact/Bossung gauges so `Bay 2` CD-SEMs and `Bay 6` electrical Kelvin PCMs fit a differentiable forward litho-plus-etch model (Hopkins aerial-image kernel + learned resist/etch residual) after every shuttle.
3. **Sandboxed A/B testing that widens 180 nm yield and unlocks 130 nm:** Agents propose candidate model-OPC, SRAF, and curvilinear ILT masks and test them inside unsold emerald slots first — widening 180 nm depth-of-focus on aged scanners, pulling borderline layers off scarce 248 nm KrF onto cheaper 365 nm i-line scanners, and paving the path to **130 nm on the exact same KrF scanners and SLX writer** while customer tiles stay safely on frozen, silicon-validated OPC decks.

---

## 5. Inside the Tools and Below the Floor (`X-Ray` and `B1` Sub-Fab)

Two things are invisible from a cleanroom hallway in any fab, and both are central to our plan:

### A. Authentic Vacuum Topology + Open-Control Telemetry (`X-Ray` View)
In a real 200 mm plasma etcher or PVD/CVD sputterer, wafers **never** ride an open conveyor into a process chamber — doing so would vent high vacuum (10⁻³ to 10⁻⁸ Torr) to cleanroom air, contaminate the chamber with moisture, and destroy throughput. Instead:
1. An operator (or mobile robot) places a 25-wafer cassette into one of **two atmospheric-to-vacuum load locks**, which pump down while the main **central vacuum transfer chamber** stays permanently under vacuum.
2. An articulated frog-leg or SCARA vacuum robot inside the transfer hub picks one 200 mm wafer at a time through slit valves into surrounding process chambers (for example, Ti/TiN barrier + AlCu sputter + cool-down on one mainframe without breaking vacuum).
3. **Where our fab differs — the Strangler-Fig Sensor & Open-Control Layer:** Around each vintage tool, decoupled aftermarket sensors bypass the aging OS/2, WinNT, or DOS controller:
   - **Optical Emission Spectroscopy (OES)** fiber probes on chamber quartz viewports track plasma species and etch endpoints at 20–50 Hz;
   - **Inline RF V/I impedance probes** after the matchbox catch micro-arcing and chamber drift invisible to generator power setpoints;
   - **Foreline Residual Gas Analyzers (RGAs)** verify moisture and O₂ base pressure before slit valves open;
   - **SECS-I/HSMS edge gateways** (or non-invasive **KVM video splitters + edge OCR** on non-GEM wet benches and furnaces) stream state into an on-prem MQTT/Kafka Unified Namespace, followed tool-by-tool by open control software ([`agent-architecture.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/agent-architecture.md)).
4. **The Air-Gapped Safety Boundary:** Every gas valve, chamber lid, RF interlock, thermal cutout, and Emergency Off (EMO) mushroom button stays wired to an independent **SEMI S2 hardware safety PLC ring**. AI agents and open dispatch software cannot override hardware interlocks under any failure mode.

### B. How Big the Tools Are
The 3D tour draws each tool at the floor size below, with 0.8 m of service space between neighbors. A [Hitachi microscope's facilities sheet](https://media-moov-co.s3.us-west-1.amazonaws.com/user_media/listingFile/91432/232e14e38b4c408aabd8e16a0bf3b7bf/5c069ef791ae447baa783a58dd15df82_hitachis9220_f.pdf) asks for that much all round, an [Ebara polisher's sheet](https://www.fabsurplus.com/sdicatalog/download?id=50034) leaves the same on each side, and we use it for every tool. Real tools will each have their own rule.

Most sizes are sellers' estimates, many from the [sale of the BelGaN fab in Belgium](https://www.online-auctions.be/auction/3696), plus a [Canon FPA-3000EX5 KrF stepper listing](https://www.wotol.com/product/canon-fpa-3000ex5/2779357) (excluding its remote excimer laser). Only `Metal deposition` (Applied Materials Endura 5500) still lacks a public size listing. All sizes leave out separate power racks, pumps and chillers. For the 15 non-wafer stations, the wafer prober ([TSK UF200](https://www.online-auctions.be/lot/588823), `1.2 × 1.2 m`), dicing saw and tape mounter ([DISCO DFD6341](https://www.disco.co.jp/eg/products/dicer/dfd6341.html) `1.18 × 1.08 m` + [DFM2800](https://www.disco.co.jp/eg/products/mounter/dfm2800.html) `2.15 × 2.64 m`), wire-bonder cell ([Kulicke & Soffa 8090](https://www.pi.infn.it/wp-content/uploads/2021/07/KS-8090.pdf), `1.11 × 1.40 m`), enclosed mask track ([TEL ACT 8](https://www.4semi.com/items/265102/tel+-+act8+-+coater+developer) stand-in, `1.57 × 3.54 m`), and mask inspector ([KLA Altair 8920](https://www.online-auctions.be/lot/588635) stand-in, `1.85 × 2.22 m`) follow public maker or auction sheets; the Mycronic SLX writer, COB glob-top/router, storage cabinets, and docks remain planning estimates. At these sizes our drawn schematic cleanroom is about 35,000 square feet, close to the 35,600 at the top of our budget range. So plan on the larger cleanroom, not the smaller one. **Do not buy a building from these numbers.** Get the maker's floor drawing for each machine first.

<!-- tour:sizes -->
| Tool | Width × depth | How we know | Machine |
| --- | --- | --- | --- |
| KrF scanner | 1.9 × 2.5 m | Listing for a similar machine | [Canon FPA-3000EX5, a KrF stepper; laser excluded](https://www.wotol.com/product/canon-fpa-3000ex5/2779357) |
| i-line scanner, full field | 2.0 × 2.8 m | Listing for a similar machine | [Canon FPA-3000 i5+, a stepper](https://www.online-auctions.be/lot/588637) |
| Coat and develop track | 1.6 × 3.5 m | Seller's listing | [TEL ACT 8](https://www.4semi.com/items/265102/tel+-+act8+-+coater+developer) |
| Line-width microscope | 1.2 × 2.0 m | Seller's listing | [Hitachi S-9220](https://www.online-auctions.be/lot/588670) |
| Overlay metrology | 1.2 × 1.2 m | Seller's listing | [Soluris IVS 130](https://www.online-auctions.be/lot/588799) |
| Dry etcher | 2.4 × 2.1 m | Seller's listing | [Applied Materials Centura DPS](https://www.online-auctions.be/lot/588656) |
| Resist strip | 0.8 × 1.1 m | Seller's listing | [Gasonics L3510](https://www.online-auctions.be/lot/588784) |
| Wet bench | 5.5 × 1.7 m | Listing for a similar machine | [Akrion bench for 150 mm wafers](https://www.online-auctions.be/lot/588852) |
| Medium-current implanter | 3.2 × 5.0 m | Seller's listing | [Varian E500](https://www.iessemiconductorparts.com/parts-store/e500-4) |
| High-current implanter | 3.0 × 5.2 m | Seller's listing | [Axcelis GSD 200E2](https://surplus.infineon.com/items/267274/gsd+200e2,+high+current+implanter) |
| High-energy implanter | 3.6 × 8.1 m | Listing for a similar machine | [Axcelis Purion M, a newer medium-current machine](https://www.online-auctions.be/lot/588634) |
| Furnace tube | 0.9 × 4.0 m | Seller's listing | [TEL Alpha-8SE](https://www.online-auctions.be/lot/588707) |
| Rapid heating | 1.5 × 1.3 m | Seller's listing | [Steag Heatpulse 8108](https://www.online-auctions.be/lot/588813) |
| Metal deposition | 3.2 × 4.5 m | **Our guess** | No public size found for a whole Applied Materials Endura 5500. Drawn larger than a Centura |
| General insulator deposition | 1.3 × 2.4 m | Seller's listing | [Applied Materials P5000](https://www.online-auctions.be/lot/588715) |
| Gap-fill oxide deposition | 1.7 × 2.2 m | Seller's listing | [Applied Materials Centura HDP](https://www.online-auctions.be/lot/588658) |
| Tungsten deposition | 2.5 × 2.4 m | Seller's listing | [Applied Materials Centura for tungsten](https://www.online-auctions.be/lot/588666) |
| Polisher | 2.0 × 3.5 m | Seller's listing | [Ebara F-REX200, cleaner included](https://www.fabsurplus.com/sdicatalog/download?id=50034) |
| Film thickness metrology | 1.5 × 1.1 m | Seller's listing | [KLA UV-1280](https://www.online-auctions.be/lot/588705) |
| Defect inspection | 1.9 × 2.2 m | Seller's listing | [KLA Altair 8920](https://www.online-auctions.be/lot/588635) |
| Defect review microscope and particle counter | 1.2 × 2.0 m | Listing for a similar machine | [Hitachi S-9220. The particle counter is smaller](https://www.online-auctions.be/lot/588670) |
| Wafer sorters, laser marker and scrubbers | 2.2 × 1.4 m | Listing for a similar machine | [DNS 80B scrubber. Sorters are usually smaller](https://www.online-auctions.be/lot/588774) |
| Resistance, stress and electrical test | 1.2 × 1.2 m | Listing for a similar machine | [TSK UF200 prober](https://www.online-auctions.be/lot/588823) |
<!-- /tour -->

### C. The `B1` Sub-Fab & Facility Spine ("What AI Does Not Cut")
Dropping one level below the cleanroom waffle slab shows why opening still costs **<!--n usd:To open, with AI-->$178–574M<!--/n-->** in an existing cleanroom even if AI does most of the desk work and speeds up the build. A new building would add <!--n usd:Existing cleanroom saves-->$84–224M<!--/n--> before that saving ([`small-fab-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md)):
- **Dry & turbomolecular vacuum pumps** (<!--n usd:First spare parts-->$5–15M<!--/n--> in first spares and rebuilds), instrumented with clamp-on **Motor Current Signature Analysis (MCSA) and vibration accelerometers** to catch bearing wear weeks before a mid-lot crash.
- **Gas and chemical delivery (<!--n usd:Gas and chemical systems-->$12–36M<!--/n-->):** Bulk N₂, O₂, Ar, and H₂ plus double-contained toxic/pyrophoric specialty gas cabinets (SiH₄, WF₆, Cl₂, BCl₃, NF₃, dopants) with continuous hydride/halide gas detectors and hardwired pneumatic shutoffs.
- **Water, power, exhaust and waste treatment (<!--n usd:Water, power and waste treatment-->$5–18M<!--/n--> to refit):** Ultra-pure water (UPW) RO/EDI polishing loop, point-of-use burn/wet scrubbers on etch and CVD forelines, acid-waste neutralization (AWN), and dual-temperature chillers feeding cleanroom make-up air units (MAUs) and dynamic fan-filter units (FFUs — where supervisory AI trims facility electricity 10–15% without touching wafer recipes).
- **Cleanroom (<!--n usd:Cleanroom-->$6–31M<!--/n-->) and building (<!--n usd:Building-->$5–16M<!--/n-->), refitted from an existing semiconductor building.**

### D. Grounding the Walkthrough in a Real Available Building: Pocatello, Idaho (`1:1` Shell View)
Our default schematic lines all 12 bays along a single `121 × 36 m` corridor (~47,500 sq ft total building, ~35,000 sq ft cleanroom) so a visitor can read the whole flow at a glance. Real used 200 mm sites do not look like one narrow strip: they are multi-building campuses expanded over decades, with square multi-aisle cleanroom halls, separate test and assembly wings, outdoor utility yards, and large tracts of older office and warehouse space.

To test our floorplan against reality, pressing **`P`** in the 3D tour ([`universalfoundries.org/fab-tour.html?site=pocatello`](https://universalfoundries.org/fab-tour.html?site=pocatello)) switches the building envelope to **1:1 meter OpenStreetMap polygons** of the empty 200 mm, 180 nm semiconductor campus at **2300 W. Buckskin Road, Pocatello, Idaho** ([`pocatello-site.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md) — public sources only; we have made no offer on the site, and internal bay partitions are an illustrative fit because interior blueprints are not public):

| Requirement in our plan | Compact schematic strip | Pocatello campus (`2300 W. Buckskin Rd`, public specs & OSM) | What reality adds (good and bad) |
|---|---|---|---|
| **Wafer & mask cleanroom (`Bay 0` + `Bays 1–6`, <!--n tools-->85<!--/n--> tools + 3 mask stations)** | ~35,000 sq ft cleanroom along one 118 m aisle (`Bay S` + `Bays 0–7`) | **`Fab 10`** ([OSM `way/610295141`](https://www.openstreetmap.org/way/610295141)): 93,700 sq ft ground footprint (~95 × 112 m), [opened Nov 1997](https://www.wirelessdesignonline.com/doc/ami-opens-8-inch-wafer-fab-facility-0001) as a ~175,000 sq ft two-level (`L1` + `B1`) 200 mm submicron building with a **40,000 sq ft cleanroom**, **clean-linked** to **`Fab 9`** ([OSM `way/610295139`](https://www.openstreetmap.org/way/610295139)) for **57,000+ sq ft** of primary cleanroom + **16,000 sq ft** expansion ([2025 sale notice](https://www.semiconductor-digest.com/la-semiconductor-launches-sale-process-for-domestic-wafer-fabrication-facility/)) | Folding `Bay 0` + `Bays 1–6` across two parallel clean aisles uses **~37,900 sq ft** — fitting inside **`Fab 10`'s 40,000 sq ft cleanroom alone** and leaving `Fab 9`'s ~17,000+ sq ft linked cleanroom plus 16,000 sq ft expansion shell free for donor spare tools or growth toward 111 tools |
| **`B1` sub-fab, power & chemical yards** | Generic `B1` slab beneath the strip | Two-level **`Fab 10` `B1` sub-fab** (~93,700 sq ft lower level) flanked by a 10,560 sq ft utility plant (`way/610295144`), 11,100 sq ft gas/chemical buildings (`way/610295142`–`43`), and a dedicated 46,400 sq ft **dual-line 138 kV substation** ([`way/591053340`](https://www.openstreetmap.org/way/591053340)) 470 m WNW | Heavy 138 kV power and bulk-utility shells already exist — **if** chillers, UPW piping, scrubbers, and air handlers have not degraded while sitting idle since spring 2026 |
| **KGD wafer probe & tartan saw (`Bay 7`)** | ~1,650 sq ft inline at the east end of the wafer aisle | Dedicated **7,000 sq ft probe and test lab cleanroom** inside the clean-linked `Fab 9` wing | Nearly 3× the room our prober and dual-spindle saw need (~2,600 sq ft drawn), isolating diamond-saw silicon kerf water from the `Fab 10` wafer cleanroom |
| **0.1" COB packaging (`Bay 8`) & docks (`Bay R/S/X`)** | Inline end-caps of the single rectangle | Dedicated **on-site prototype assembly lab** plus `Fab 9` truck docks and vault rooms across the 1997 clean-link bridge | Matches our "masks, wafers, probe, and breadboard COB under one roof" plan almost room-for-room |
| **Total building & land upkeep** | ~47,500 sq ft tight building | **554,000+ sq ft** of buildings on **31 acres** (onsemi SEC filings reported ~575,000 gross sq ft, including 42,100 and 57,900 sq ft southeast buildings) | **~11× more building floor than we need.** Heating, roof/fire upkeep, property taxes, security, and mothballing ~450,000+ sq ft of unused halls are a standing cost penalty |
| **US annual running cost** | Location-neutral floorplan | In [`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md), US operation costs **$54–74M/yr** with <!--n staff-->189<!--/n--> staff ($24M/yr more than Malaysia), falling to **$36–61M/yr** if AI does most of the desk work and cuts the crew to <!--n staff_ai-->61–91<!--/n--> | Shows why an unsubsidized 342-person US foundry struggled there — and why committed annual funding plus heavy automation would have to come before taking on a US campus |

---

## 6. Walking Route vs. Wafer Route: Following One Run (12 Stops)

A visitor walks down the central aisle once, from receiving (`Bay R`) to shipping (`Bay X`). **A run of wafers does not.** It returns to lithography (`Bay 2`) **<!--n exposures-->20<!--/n--> times**, and visits heating, implant, etch, deposition, cleaning, polishing and measurement in between. A <!--n volts-->3.3 V<!--/n--> run takes <!--n steps-->114<!--/n--> steps and <!--n plates-->19<!--/n--> plates, one of which we keep between runs ([process flow](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md)).

Large foundries take 60–110 days in the wafer line alone, partly because their tools are nearly always busy and lots wait at each one. We keep spare tools and small runs instead. **The days below are averages from our simulation, and real tools have not proved them.** The day at each stop comes from the same simulated runs. Nine runs in ten should arrive within <!--n p90_days-->33<!--/n--> days, if we hold spare parts for the tools that break for weeks ([evidence](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md)).

<!-- tour:stops -->
| Stop | When | Exposures | What happens |
| --- | --- | --- | --- |
| **1** | Before the run · Inbound & Vaults | Stock ready | **Receiving Dock, Wipe-Down Airlock & N2 Reticle/Wafer Vaults.** Prime 200 mm wafers, pre-coated 6025 quartz blanks, and panelized 40-pin 0.1" castellated carrier PCBs arrive at Bay R, pass through the two-stage IPA wipe-down airlock, and stage in Bay S alongside N2-stored frozen reusable masks and 2–8 °C cold-vault DUV resists. |
| **2** | Days 0–1 · Run closes | 0 of 20 | **Run Closes, Designs Checked and Tiled.** A run closes nearly every day, 360 times a year. Automatic checks take about a day while full (3.48×3.48 mm), half (1.70×3.48 mm), and quad (1.70×1.70 mm) projects pack onto one straight-scribe tartan grid, while excess ramp-up slots auto-fill with closed-loop mask-optimization (OPC/ILT) gauges, SPICE sweeps, and free open IP blocks. |
| **3** | Days 1–2 · Plates | 18 new plates | **In-House $12–25M Mask Shop: Agentic OPC, SLX Write & Auto-Rewrite.** The pad plate comes from Bay S storage, and our Mycronic SLX writes the other 18. It writes first the plate the wafers need first, so work can start about half a day later while the rest follow. Dense serifs and SRAFs add no writing time. AI checks the inspection scans, and a bad plate is rewritten in about 45 minutes. |
| **4** | Day 2 · Wafers start | 0 of 20 | **10-Wafer Launch & AI Tablet Dispatch (Zero OHT).** The whole run is 10 wafers in one 25-slot cassette: 260 chips of each full-size design before testing. Bay 5 marks each wafer with an ID, and an operator rolls the cassette down the central aisle on a cart. With so few wafers, no tool keeps the run long, and we need no ceiling tracks ($20–50M in a large fab). |
| **5** | Days 2–8 · Isolation and wells | 1–3 of 20 | **FEOL Wells, STI Planarization & Ultra-Clean Gate Oxide.** Wafers cycle through Bay 5 RCA pre-cleans, Bay 1 vertical quartz furnaces (part filled, because we do not wait for more wafers), Bay 5 STI CMP, and Bay 4 analyzer-magnet ion implanters — culminating in clean dry/wet thermal gate-oxide growth. |
| **6** | Days 8–9 · Gate mask | 4 of 20 | **Gate Lithography in the Amber Bay.** Inside the 580 nm yellow room, a coat and develop track and a 248 nm KrF scanner print the transistor gates, 0.28 µm long for our first 3.3 V process, in 26 shots a wafer. We keep spare tools in every group, so the scanner usually waits for the run and not the other way round. |
| **7** | Days 9–16 · Transistors and contacts | 5–10 of 20 | **Vacuum Cluster Etch, Open Telemetry & Salicide.** Cassettes pump down inside dual load locks on a Bay 3 cluster etcher while the central vacuum robot feeds ICP chambers. Toggle X-Ray (X) to see OES plasma fibers, post-matchbox RF V/I probes, and foreline RGAs streaming to the Unified Namespace — air-gapped from hardwired SEMI S2 safety interlocks. |
| **8** | Days 16–26 · Wiring | 11–20 of 20 | **Re-Entrant Back-End Metallization (W Plugs, AlCu & CMP).** Now isolated onto back-end-dedicated tools, the lot loops through PECVD inter-metal oxides, Bay 5 rotary oxide/tungsten CMP, CVD WF6 via plugs, and PVD Ti/TiN/AlCu sputter stacks — finishing all 20 exposures without needing a separate 90 nm copper line. |
| **9** | Below the Slab · B1 | 24/7 Infrastructure | **Sub-Fab Reality Check: What AI Does Not Make Free.** Drop below the perforated slab: dry vacuum pumps under every vacuum tool, double-contained toxic gas cabinets ($12–36M), and water, power and waste treatment ($5–18M to refit in an existing building). Even if AI does most of the desk work and cuts staff from 189 to 61–91, the building, gas safety and tools still have to be paid for. |
| **10** | Days 26–28 · Test and dice | All 20 done | **Shared-Padring KGD Probe & Tartan Straight-Through Saw.** Bay 6 logs PCM transistor curves; Bay 7 steps one shared probe card across full, half, and quad cells on all 10 wafers, mounts wafers on UV frame tape, and cuts straight edge-to-edge 3.56 mm & 1.78 mm tartan saw streets — zero stop-cuts, zero extra scribing cost. |
| **11** | Optional · about 3 more days | Not in the 30 days | **0.1" Castellated COB Wire-Bond, Glob-Top & 40-Pin Socket Test.** Our 30-day average is for bare chips. Packaging adds about 3 days, and we have not tested that figure. Bay 8 picks only green KGDs onto panelized 21×51 mm 40-pin 0.1" castellated carrier PCBs (pre-fitted with system ESD/flash/oscillator), wire-bonds full, half, or quad padrings to the universal pinout, dispenses glob-top epoxy, singulates modules, and tests every part in a 40-pin pogo socket. |
| **12** | Day 30 on average · Chips arrive | Nine in ten by day 33 | **ESD Dry-Pack, Outbound Courier Dock & Open Data Flywheel.** Bay X vacuum-seals carrier tubes, bare-die waffle packs, and SMT reels in dry packs with QR wafer-genealogy labels and dispatches via daily express courier. Spatial KGD maps, updated SPICE models, and verified free IP blocks publish openly while customer GDS stays private. |
<!-- /tour -->

> **What could make this wrong:** the days count bare chips, not packaged ones. They also assume a process that already works. The first runs will be slower while we learn.


---

## 7. How Agent-Native Control on Open Systems Improves Every Stage and Instrument

A commercial 300 mm mega-fab already runs advanced process control (APC), fault detection (FDC), and automated dispatching — on matched brand-new tools behind closed vendor contracts. Our problem is different: **make a dock-to-dock plant of <!--n tools-->85<!--/n--> used 200 mm wafer machines, a mask shop, and an in-house tartan-saw + COB packaging line run like one fast, self-improving instrument without paying for uniform hardware, $50M ceiling OHT, external OSAT engineering, or a staff much larger than the <!--n staff-->189<!--/n--> we plan.**

Doing that safely relies on the three-step progression in [`agent-architecture.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/agent-architecture.md) and [`ai-instrumentation.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ai-instrumentation.md) — **1. Listen** (read-only `secsgem` / KVM-OCR / 20–50 Hz side-channel DAQ into an on-prem Unified Namespace), **2. Command** (bounded recipe offsets inside engineer-signed numeric envelopes), and **3. Replace** (swapping obsolete OS/2, DOS, and WinNT controllers for open software one tool family at a time, starting with zero-batch-risk metrology, probers, saws, sorters, and mask writers while leaving high-voltage implanters and toxic-gas hardware interlocks last).

### A. Stage-by-Stage Performance Uplift Across All 12 Shuttle Stops

<!-- tour:stages -->
| Stop | Open tools and agents | What improves | Hard limit |
| --- | --- | --- | --- |
| **1. Receiving Dock, Wipe-Down Airlock & N2 Reticle/Wafer Vaults** | OCR Certificate-of-Analysis parser + RFID 2–8 °C resist thaw-clock + N2 reticle-library lifecycle ledger | Links raw wafer/blank/resist batch IDs to final yield, stages the reusable pad mask (1 of 19 plates a run) and reorder reticles ($0 mask cost), and prevents expired consumables or predictive-spares stockouts. | Electromagnetic dual-door airlock interlocks, N2 O2-depletion monitors, and two-person EHS sign-off on hazardous chemicals. |
| **2. Run Closes, Designs Checked and Tiled** | Open-PDK CI/CD (KLayout/Magic/Netgen) + Tartan straight-street packer + BoTorch OPC/SPICE Slot Planner | Collapses weeks of manual CAD review into <12 hrs overnight and turns unsold ramp-up slots into a high-throughput litho/OPC testbed calibrating Bay 0 masks to Bay 2's exact scanner lenses. | Customer tiles run only frozen silicon-validated OPC & deterministic DRC/MRC gates; experimental agent OPC/ILT stays sandboxed in unsold emerald slots. |
| **3. In-House $12–25M Mask Shop: Agentic OPC, SLX Write & Auto-Rewrite** | Differentiable open OPC/ILT (calibrated on Bay 2 scanner data) + ViT/CNN AI ADC + Hopkins printability gate | Writes stepper-matched OPC/ILT at $0 extra raster write time, slashes MPW nuisance defect review 80–95%, and replaces a $1M FIB repair bottleneck with 45-min plate rewrite. | Deterministic MRC, CD, registration & aerial-image printability gates before any reticle crosses the Bay 0 -> Bay 2 pass-through. |
| **4. 10-Wafer Launch & AI Tablet Dispatch (Zero OHT)** | Open SEMI T7 OCR genealogy + Event-Driven RL Q-Time Dispatcher (Infineon 2025 / Yeganeh 2026) -> Operator Tablets & Year 4 Humanoid gRPC API | Replaces $20–50M of rigid ceiling OHT with dynamic software routing across mismatched bays, enforcing strict clean-to-furnace Q-times and capturing task traces for night-shift robots. | Barcode/RFID cassette-to-tool recipe handshake blocks mis-loading a metal-contaminated cassette into an FEOL tool. |
| **5. FEOL Wells, STI Planarization & Ultra-Clean Gate Oxide** | Just-in-time RCA -> Furnace Q-time coordinator + 3-zone Arrhenius tube-trim R2R + Faraday implant dose logger | Eliminates native-oxide re-clean loops by synchronizing Bay 5 wet-bench unload with pre-stabilized Bay 1 quartz boats, while keeping gate-oxide thickness even through the boat. | Hardwired over-temp furnace contactors, pyrogenic H2/O2 torch interlocks, and 100+ kV implanter cages. |
| **6. Gate Lithography in the Amber Bay** | Open secsgem cross-scanner overlay/focus R2R solver + PEB hotplate RTD tracking + open CD-SEM ViT pattern lock | Cuts test wafers sent ahead of the run, matches the 2 KrF and 2 i-line scanners to one another, and feeds gate CD forward to Bay 3 etch. | Dose/alignment offsets clamped to signed engineering envelopes; UV laser & TMAH track interlocks hardwired. |
| **7. Vacuum Cluster Etch, Open Telemetry & Salicide** | 20–50 Hz viewport OES + inline post-matchbox RF V/I/phase DAQ + foreline RGA + BoTorch Bayesian recipe optimizer | Stops gate/spacer etch on exact chemical OES endpoint, catches RF micro-arcing or moisture leaks on wafer 1 (holding the run before the other wafers are lost), and cuts new recipe splits 2×–10×. | Air-gapped SEMI S2 hardware PLC retains absolute veto over Cl2/HBr gas valves, RF power, and vacuum slit valves. |
| **8. Re-Entrant Back-End Metallization (W Plugs, AlCu & CMP)** | GAT Film-Thickness Virtual Metrology (Intel/ASU 2026) -> CMP motor-torque endpoint feed-forward + PVD target-kWh drift compensation | Skips 60–80% of physical ILD ellipsometry queues on in-control chambers, feeds predicted oxide/W overburden straight into CMP polish-time tuning, and blocks WF6 peeling excursions. | Pyrophoric SiH4/WF6 gas-scrubber handshakes and FEOL/BEOL metal-contamination routing locks enforced deterministically. |
| **9. Sub-Fab Reality Check: What AI Does Not Make Free** | Clamp-on dry-pump MCSA/vibration PdM + Supervisory AI over FFUs, dual-temp chillers & UPW + air-gapped SEMI E187 on-prem UNS | Cuts unplanned vacuum-pump crashes ~85% with 2–4 weeks warning and trims cleanroom HVAC/chiller/UPW electricity 10–15% — zero recipe risk, 100% on-premises. | Read-only on toxic gas cabinets; hardwired SEMI S2 gas detectors, seismic shutoffs, and cleanroom pressure floors always win. |
| **10. Shared-Padring KGD Probe & Tartan Straight-Through Saw** | Open Stage 3 FPGA/SCPI shared-padring test executive + OASIS tartan straight-street saw compiler + vision kerf-chip check | Zeroes out per-project probe-card and mixed-size dicing NRE, turning 20–87% bring-up yield into 100% verified Known-Good Dies ready for COB carrier mounting or bare-die waffle packs. | Hardware per-pin current clamps protect the shared probe card; 30k RPM spindle/water-jet sensors hardwired. |
| **11. 0.1" Castellated COB Wire-Bond, Glob-Top & 40-Pin Socket Test** | KLARF-driven KGD picker + auto-generated COB wire-bond mapper + 3D-profiled glob-top dispenser + universal 40-pin FPGA socket tester | Eliminates external OSAT queues (saving 3–6 weeks), mold/leadframe NRE, and dead-die packaging waste — letting designers plug first silicon straight into a breadboard or SMT reel. | Ultrasonic bond-force windows, cure-oven thermal cutouts, and 50 mA/rail socket foldback clamps. |
| **12. ESD Dry-Pack, Outbound Courier Dock & Open Data Flywheel** | Vision-verified dry-pack QR provenance manifest + automated export-compliance waybill engine + public Parquet/KLARF/BSIM release | Cuts post-test shipping dwell to <12 hours, eliminates MPW tray mix-ups, and recruits engineers and AI agents worldwide to diagnose yield loss and improve next week's shuttle. | Automated EAR/denied-party screening hold before waybill print; customer GDS/vector isolation before public dataset release. |
<!-- /tour -->

### B. Instrument-by-Instrument Open-Control Stack Across All 12 Bays & `B1`

Each of the **<!--n tool_groups-->23<!--/n--> kinds of wafer tool**, the **15 stations** and the **4 basement systems** has a limit in its closed controls and something open controls could improve. Counts are in brackets.

<!-- tour:instruments -->
| Tool or station | Limit of closed controls | Open controls and sensors | What improves |
| --- | --- | --- | --- |
| **KrF scanner (2)** | Used 200 mm KrF scanners store local alignment tables, require manual send-ahead pilot wafers, and each aged projection lens has unique Zernike aberration/flare signatures that static foundry OPC rules ignore. | Open secsgem HSMS gateway + Python cross-scanner R2R overlay/dose solver + closed-loop Bossung/CD-SEM telemetry feeding Bay 0's differentiable OPC/ILT mask optimizer. | Cuts the test wafers sent ahead of each run, matches the 2 KrF scanners, and feeds real scanner lens/etch signatures back into Bay 0 mask optimization to widen 180 nm depth-of-focus and unlock 130 nm on the same scanners. |
| **Coat and develop track (2)** | Chemically amplified DUV resist changes gate CD by several nm per °C of Post-Exposure Bake (PEB) plate drift or per minute of post-exposure queue delay (T-topping). | Side-channel multi-zone RTD & spin-exhaust DAQ + event-driven RL track-to-scanner pacing agent tracking wafer-level coat-to-expose-to-PEB seconds. | Enforces deterministic post-exposure delay (<90 s variance) and feeds per-hotplate thermal offsets into CD Virtual Metrology, cutting gate-CD 3σ spread across all 20 exposures. |
| **i-line scanner, full field (2)** | Cross-generation mix-and-match overlay (365 nm i-line matching 248 nm KrF stage grids) suffers lens-distortion residuals, and static un-optimized masks force borderline metal/via layers onto scarce KrF scanners. | Unified Namespace stage-grid distortion map + automated Hg-lamp aging dose compensator + Bay 0 agentic model-OPC / SRAF retargeting tuned on excess ramp-up test slots. | Pre-compensates KrF-to-i-line field magnification across the 9 i-line exposures and uses in-house OPC (validated in unsold test slots) to pull borderline layers off 248 nm KrF onto cheaper 365 nm i-line capacity. |
| **Line-width microscope (2)** | Vintage CD-SEMs run brittle pattern-recognition templates that stall on MPW reticles, and summary-only CD averages throw away the 2D corner-rounding/line-end data needed to improve mask OPC. | Open Python SEM contour/linescan extractor & ViT pattern-locator measuring thousands of excess-slot OPC/ILT test gauges per shuttle -> feeds Bay 3 etch trim & Bay 0 mask-optimization models. | Eliminates manual pattern-assist holds, trims Bay 3 gate etch per wafer, and gives Bay 0's OPC/ILT agents dense 2D silicon contour ground truth from every ramp-up shuttle. |
| **Overlay metrology (3)** | Legacy optical overlay tools run closed 1990s frame-grabbers and proprietary 6-parameter alignment solvers locked to a single scanner vendor. | Modern industrial CMOS camera + open-source sub-pixel Fourier/box-in-box registration pipeline publishing vendor-neutral 10-parameter wafer/field models. | Revives $50k–$150k used overlay tools with sub-2 nm repeatability and unifies mixed-vendor KrF and i-line scanners under one shared alignment model. |
| **Dry etcher (8)** | Used ICP/RIE etchers differ chamber-to-chamber in wall polymer seasoning and RF matchbox wear; legacy SECS-I (~1 Hz) misses millisecond micro-arcs, and bringing up a new open etch recipe normally takes 100–200+ trial wafers. | 20–50 Hz viewport OES + inline post-matchbox RF V/I/harmonic DAQ + foreline RGA + 'human-first, computer-last' BoTorch Bayesian recipe optimizer (Lam Research Nature 2023 architecture). | Cuts open-process etch recipe development cost ~2× (and up to 10× on targeted deep-etch splits), stops plasma steps on exact OES chemical endpoint rather than conservative timed over-etches, and auto-holds a drifting chamber after wafer 1 instead of losing the whole run. |
| **Resist strip (4)** | Fixed-time O2 plasma ashing either leaves crusted high-dose-implant resist residue or over-oxidizes exposed silicon/metal surfaces, adding unnecessary cycle minutes across 20 strip steps. | Open optical CO/OH emission endpoint detector + chuck-temperature ramp guard replacing dead DOS/OS2 asher controllers. | Terminates each of the 20 strip steps within seconds of true resist clear — cutting cumulative batch strip time ~20–30% and preventing crust-popping particle bursts after high-current S/D implants. |
| **Wet bench (5)** | Wet cleans are the single highest step-count operation in the fab (47 steps!). Legacy benches often lack SECS/GEM entirely ('blind tools'), runs expire if pre-gate -> furnace Q-time exceeds ~2–4 hours, and chemical baths get dumped on wasteful fixed timers. | PLC/Modbus + KVM-OCR bridge (upgrading to open hoist/bath PLC logic) coupled to the RL Q-time scheduler and real-time H2O2/NH4OH/HF concentration & DI-resistivity models. | Zeroes out pre-gate native-oxide Q-time expirations (coordinating Bay 5 RCA finish with Bay 1 furnace boat availability to the minute), cuts DI rinse time via live 18.2 MΩ-cm endpoint, and stretches bath life safely. |
| **Medium-current implanter (2)** | Beam species switches (B / P / As) and ion-source filament aging cause 30–90 min tuning stalls, while resist outgassing in the endstation skews Faraday dose integration. | Read/advisory SECS/GEM + high-rate beam-current/magnet-B-field/endstation-RGA logger + species-grouped shuttle batching & auto-tune copilot (explicitly kept wrapped, not rewritten early, due to HV/X-ray/arsine hazards). | Sequences multi-shuttle well/LDD/S-D implants to minimize species changeovers, flags source-filament failure before beam drop mid-cassette, and applies real-time pressure-charge neutralization checks. |
| **High-current implanter (2)** | Beam species switches (B / P / As) and ion-source filament aging cause 30–90 min tuning stalls, while resist outgassing in the endstation skews Faraday dose integration. | Read/advisory SECS/GEM + high-rate beam-current/magnet-B-field/endstation-RGA logger + species-grouped shuttle batching & auto-tune copilot (explicitly kept wrapped, not rewritten early, due to HV/X-ray/arsine hazards). | Sequences multi-shuttle well/LDD/S-D implants to minimize species changeovers, flags source-filament failure before beam drop mid-cassette, and applies real-time pressure-charge neutralization checks. |
| **High-energy implanter (2)** | Beam species switches (B / P / As) and ion-source filament aging cause 30–90 min tuning stalls, while resist outgassing in the endstation skews Faraday dose integration. | Read/advisory SECS/GEM + high-rate beam-current/magnet-B-field/endstation-RGA logger + species-grouped shuttle batching & auto-tune copilot (explicitly kept wrapped, not rewritten early, due to HV/X-ray/arsine hazards). | Sequences multi-shuttle well/LDD/S-D implants to minimize species changeovers, flags source-filament failure before beam drop mid-cassette, and applies real-time pressure-charge neutralization checks. |
| **Furnace tube (11)** | A 4–6 hour thermal oxidation or LPCVD SiN/poly cycle cannot be sped up physically, so any boat-position thermal gradient (±1.5 °C across top/center/bottom) or idle loading wait directly hurts Vth uniformity and TAT. | Open SECS/Modbus bridge logging 3-zone/5-zone thermocouple ramps + Bay 6 ellipsometry feedback to fit per-tube Arrhenius zone-trim models and predictive boat pre-stabilization. | Keeps gate-oxide thickness even from the top of the boat to the bottom as heater elements age, and pre-ramps tubes just-in-time as cassettes finish Bay 5 RCA clean. |
| **Rapid heating (4)** | Multi-project MPW wafers vary in backside/pattern emissivity, causing legacy single-band pyrometers on 200 mm RTPs to overshoot or undershoot 1,000 °C spike anneals by 5–15 °C. | 100 Hz pyrometer + per-lamp-zone current/voltage DAQ feeding an open emissivity-compensated thermal observer calibrated against Bay 6 4-point sheet-resistance maps. | Tightens S/D dopant activation and CoSi2/TiSi2 sheet-resistance uniformity across wafers and flags aging tungsten-halogen bulbs before one blows during a spike ramp. |
| **Metal deposition (4)** | As a PVD sputter target erodes over its kWh life, deposition rate and radial sheet-resistance uniformity drift; trace H2O outgassing in the transfer hub poisons Ti/TiN contact resistance silently until end-of-line test. | Transfer-hub RGA + magnetron V/I/kWh Side-Channel DAQ + R2R deposition-time compensator tied to Bay 6 4-point probe maps. | Auto-adjusts sputter time/power across target life to hold AlCu/TiN sheet resistance flat without daily manual qual wafers, and blocks slit-valve opening if RGA spots a micro-leak or un-degassed wafer. |
| **General insulator deposition (4)** | PECVD oxide/nitride chambers accumulate dielectric buildup that flakes onto wafers or shifts film thickness/stress; measuring every lot on physical ellipsometers creates metrology queues across 10 steps. | Graph Attention Network (GAT) Virtual Metrology (Intel Foundry / ASU 2026 architecture) over RF V/I, heater temp, and MFC traces + OES endpoint on NF3 chamber cleans. | Predicts wafer-level ILD thickness and stress immediately at chamber unload (allowing 60–80% physical metrology skip on stable chambers) and ends NF3 cleans cleanly without over-etching aluminum showerheads. |
| **Gap-fill oxide deposition (4)** | Gap fill balances deposition against sputtering, so chamber drift leaves hidden voids; measuring every lot on physical ellipsometers creates metrology queues across 6 steps. | Graph Attention Network (GAT) Virtual Metrology (Intel Foundry / ASU 2026 architecture) over RF V/I, heater temp, and MFC traces + OES endpoint on NF3 chamber cleans. | Predicts wafer-level ILD thickness and stress immediately at chamber unload (allowing 60–80% physical metrology skip on stable chambers) and ends NF3 cleans cleanly without over-etching aluminum showerheads. |
| **Tungsten deposition (3)** | Poor SiH4/B2H6 tungsten nucleation or chuck-backside clamping leaks cause high-stress W peeling (catastrophic chamber contamination) or center-seam voids exposed during W-CMP. | Millisecond backside-Ar chuck pressure & MFC transient FDC + feed-forward W film-thickness prediction straight to Bay 5 Tungsten CMP. | Aborts before WF6 main-fill if nucleation/clamp seating deviates (preventing multi-day chamber strip/clean downtime) and passes exact overburden thickness to W-CMP. |
| **Polisher (6)** | Multi-project MPW reticles have wildly differing local pattern densities across 63–252 cells, and polishing-pad glazing makes fixed-time CMP under-polish (blocked vias) or dish STI/tungsten plugs. | High-rate platen/head motor-current friction endpoint + incoming CVD Virtual Metrology feed-forward + open OASIS dummy-fill density compensator. | Adjusts zone downforce/polish time per wafer using incoming CVD film thickness and real-time friction-drop endpoint, cutting send-ahead CMP look-ahead wafers across 11 polishing steps. |
| **Film thickness metrology (2)** | Retired 200 mm ellipsometers/reflectometers often have intact optics and stages but dead proprietary Windows NT/2000 fitting dongles that export only summary CSVs. | 100% open Stage 3 Linux motion/spectrometer controller + GPU-accelerated open Transfer-Matrix / Bruggeman optical dispersion fitter streaming full spectra to UNS. | Revives cheap obsolete optical hardware, fits multi-layer stacks in milliseconds, and dynamically adapts 9-pt vs. 49-pt wafer maps whenever GAT Virtual Metrology flags uncertainty. |
| **Defect inspection (2)** | Standard die-to-die wafer defect inspection fails on MPW wafers because neighboring tiles inside a reticle are *different customer chips*; operators drown in false nuisance alarms at a slow 10 WPH. | Reticle-to-reticle (shot-to-shot) comparison recipe generator from OASIS tartan metadata + open CNN/ViT spatial wafer-signature & defect classifier. | Automates true shot-to-shot MPW inspection setup in seconds, separates killer particles/scratches from pattern nuisance (-85% manual review), and correlates radial/arc signatures straight to the offending chuck or wet bath. |
| **Defect review microscope and particle counter (2)** | Technicians spend hours manually driving microscope stages to KLARF defect coordinates and typing subjective defect codes into spreadsheets. | Open Stage 3 motorized X-Y-Z stage + autofocus controller ingesting KLARF maps directly and publishing labeled defect patches into the public open-foundry dataset. | Auto-captures top-25 highest-entropy defect patches unattended while the cassette waits 5 minutes, building an open labeled defect corpus that outside researchers can help train on. |
| **Wafer sorters, laser marker and scrubbers (5)** | Manual wafer slot-swaps during R&D split-lots are a classic source of ruined experiments in legacy fabs when cassette slot order drifts from the paper traveler. | Open Stage 3 sorter controller + deep-learning SEMI T7 / OCR scribe reader verifying every single wafer ID before and after split/merge operations + brush-torque FDC on scrubbers. | Guarantees 100% cryptographic wafer-to-slot provenance on aggressive multi-split process experiments and flags glazed PVA post-CMP brushes before slurry cross-contaminates wafers. |
| **Resistance, stress and electrical test (4)** | Proprietary parametric test executives (HP-UX / old Keithley/Agilent stacks) lock I-V/C-V extraction behind expensive licenses and disconnect electrical shifts from upstream chamber sensor traces. | 100% open Python SCPI/VISA SMU & LCR test executive + automated BSIM3/BSIM4/PSP model-card extractor linked directly to the wafer's full chamber-sensor genealogy. | Automatically extracts and publishes updated SPICE corner/mismatch statistics and root-causes any Vth or R_sheet excursion back to the exact implant, furnace, or etch chamber within minutes of probe. |
| **Inbound Courier/Truck Dock & Lot QA Intake Bench** | Paper Certificates of Analysis (COAs) and manual ERP stock entry fail to link wafer substrate resistivity, mask-blank resist batch, or carrier-PCB lot to downstream yield shifts. | Open barcode/QR + OCR COA parser ingesting vendor lot specs (wafer Ω-cm, flatness, 6025 resist coat date, chemical trace-metal ppb) directly into the Unified Namespace inventory graph. | Auto-quarantines out-of-spec or near-expiry consumables at the dock and enables instant upstream correlation if a specific blank or wafer ingot batch drifts. |
| **Two-Stage De-Trash & IPA Wipe-Down Material Airlock** | Cardboard and unlogged hand-carries through airlocks are a primary source of ISO 5 particle excursions in manually tended legacy fabs. | Interlocked magnetic door controller + continuous airborne optical particle counter + RFID asset gate logging every box entering Bay S Storage. | Holds clean-corridor particle counts flat during daily restocking without expensive automated warehouse tunnels. |
| **N2-Purged 6025 Reticle Stocker (Frozen & Reorder Library)** | Manual reticle cabinets lose track of cumulative UV exposure dose, pellicle age, and haze growth — risking a repeating crystal defect across every wafer of a re-run. | RFID SMIF-pod N2 cabinet + open reticle lifecycle ledger tracking cumulative KrF/i-line joules, haze inspection intervals, and instant Bay 0 / Bay 2 pull orders. | Makes 'click-to-reorder 1,000–10,000 chips' frictionless at $0 new mask cost while enforcing automatic KLA pellicle re-inspection before a stored plate enters Bay 2. |
| **2–8 °C Photoresist & COB Glob-Top Epoxy Cold Vault** | Using an under-thawed resist bottle (micro-bubbles) or expired CAR/epoxy syringe causes catastrophic coat defects or COB wire-bond delamination. | Continuous RTD cold-chain logger + RFID thaw-clock state machine tied to Bay 2 track and Bay 8 dispenser recipe interlocks. | Schedules exact bottle pull-and-thaw times 12 hours ahead of shuttle demand and blocks un-thawed or expired syringes from loading. |
| **200 mm Prime Wafer Stocker & Refurbished Spare-Chamber Bay** | Small fabs running vintage 200 mm tools stall for weeks when a scarce Ar-ion tube, RF matchbox, or dry pump fails without a pre-tested local spare. | Predictive spares reorder engine coupling sub-fab MCSA / chamber RF-drift trends to lead-time-aware buffer thresholds across all 85 tools. | Stages tested drop-in pump/matchbox spares ahead of predicted wear-out so 30-day hot-lot shuttles never stall waiting on a broker shipment. |
| **Mycronic SLX Laser Mask Writer (or Open-Control ALTA)** | Commercial MDP/OPC uses static closed rules ($1M+ EDA licenses), merchant e-beam shops penalize complex OPC/ILT shot counts, and aged used scanners have lens/etch signatures generic OPC misses. | Open KLayout/OASIS tartan tiler + closed-loop differentiable OPC/ILT mask optimizer (Hopkins aerial-image + neural resist/etch residual) trained on Bay 2 scanner CD-SEM & PCM gauges placed in excess ramp-up slots. | Cuts CAD-to-writer launch to <30 min and writes aggressive serifs, SRAFs, and curvilinear ILT at $0 extra SLX raster write-time penalty — widening 180 nm process windows, shifting borderline layers from KrF to i-line, and unlocking 130 nm on the same scanners. |
| **Enclosed 6025 Develop / Chrome-Etch / Clean MaskTrack** | Chrome wet/dry etch bias drifts across batch life, shifting 4× mask CD and consuming critical wafer-level gate-CD budget before wafers even start. | Optical transmission/reflectance chrome-clear endpoint + closed-loop develop/etch timer tied to Leica/CD-SEM registration feedback + automated blank-reclamation cycle tracking. | Holds 6025 binary chrome CD uniformity inside ≤15–20 nm 3σ and tracks 1–3 quartz-reclamation cycles per blank (-30–60% blank cost on coarse layers). |
| **KLA Die-to-Database Inspector + AI ADC & Pellicle Station** | Non-repeating 63–252 design tartan MPW plates generate 50–500+ D2DB nuisance flags per plate, tying up human mask-review operators for hours and routing real defects to a $1M FIB repair queue. | Open ViT/CNN Automatic Defect Classification + aerial-image litho printability simulator (Hopkins/SOCS) deciding pass vs. auto-scrap-and-rewrite. | Eliminates 80–95% of manual defect review and replaces a $0.5–$1.5M FIB repair tool + repair specialist with an automated 45-minute ~$385–$535 plate rewrite. |
| **Shared-Padring 200 mm Automated KGD Wafer Prober** | Conventional MPW foundries skip wafer probe because every customer padring needs a $5k–$25k custom probe card and custom ATE test program — forcing 95%+ fab perfection or shipping dead chips. | Open Stage 3 prober/FPGA-BIST test executive stepping across mixed tartan full/half/quad coordinates, auto-loading each slot's open scan/JTAG/IDDQ vector. | Unlocks the Lean Heterogeneous Fab model: ships 100% verified working dies even at 20–50% early raw yield, while feeding spatial die-failure maps back into chamber root-cause AI. |
| **UV Tape Mounter & Tartan Straight-Through Sub-Tile Wafer Saw** | Arbitrary mixed-size MPW floorplans block straight diamond-saw cuts, forcing expensive laser-scribing or multi-pass break-and-remount recipes that chip seal rings. | Automated tartan saw-street compiler generating straight-through 3.56 mm & 1.78 mm half-pitch step programs directly from the shuttle's OASIS split-column/split-row manifest + vision kerf-chip check. | Makes half and quad sub-tiles just as cheap and fast to scribe as uniform wafers (zero stop-cuts, zero manual kerf setup NRE) while catching blade wear before chipping reaches a seal ring. |
| **KLARF KGD Die Sorter & 0.1" Castellated COB Wire-Bonder** | External OSAT packaging demands per-design bond diagrams, leadframe tooling, and 3–6 week queues — and without wafer probe, wastes $1.50+ packaging dead dies. | KLARF-driven KGD picker skipping failed dies + algorithmic bond-diagram generator mapping our fixed full/half/quad pad rings to the universal 40-pin castellated carrier bond fingers. | Zero per-project wire-bond engineering NRE, zero dead-die carrier waste at 35–60% bring-up yield, and universal pinout compatibility across full, half, and quad chips. |
| **Automated Liquid Glob-Top Epoxy Encapsulator & Cure Tunnel** | Viscosity drift over epoxy pot-life causes dam overflow onto 0.1" castellated solder edges or voids that stress wire bonds under thermal cycling. | Closed-loop auger-dispense pressure/weight feedback + 3D structured-light dome-profile scanner adjusting dispense velocity across syringe pot-life. | Eliminates $15k+ custom transfer-mold tooling completely, protecting full, half, and quad COB dies cleanly on the same panel strip with zero castellated-pad bleed. |
| **Castellated Panel Router, 40-Pin Socket Tester & Reel Feeder** | Custom packaged ASICs normally require bespoke final-test loadboards ($5k–$20k) and manual tube packing before a customer can verify basic power-up. | One universal 40-pin 0.1" pogo-pin open FPGA test fixture executing power-rail IDDQ, onboard oscillator/flash handshake, and customer BIST vectors across every project. | Every hobbyist, university, and startup customer receives modules verified to power up cleanly on a breadboard the day the box arrives — or taped on reels ready for pick-and-place. |
| **Automated ESD Dry-Pack Sealer & QR Provenance Labeler** | Manual fulfillment tables mix up multi-project MPW trays or ship chips with zero link to the actual wafer/reticle coordinates and chamber conditions that made them. | Camera-verified tube/waffle/reel ID check + automated QR provenance manifest binding each customer package to its exact wafer IDs, public PCM transistor curves, and open SPICE model commit. | Eliminates MPW cross-shipping mix-ups and gives every designer instant API access to real measured silicon data from their exact lot (while keeping customer GDS private). |
| **Global Express Courier Outbound Dock (<30-Day Clock Stop)** | Export paperwork, harmonized tariff coding, and batch-held weekly shipping desks quietly add 4–10 dead days after chips are already tested. | Automated export-control screening & customs/commercial-invoice generator queuing carrier pickups dynamically as Bay 8 socket test completes. | Cuts post-test dock dwell to <12 hours so tested silicon is on an airplane within 5 days of wafer-line completion. |
| **Dry & Turbo Backing Pumps + MCSA Predictive Maintenance** | Sub-fab dry pumps on vintage 200 mm lines run to failure or rely on fixed calendar rebuilds; an unexpected bearing or byproduct seizure mid-etch can scrap a whole run. | Clamp-on 3-axis MEMS accelerometers + Motor Current Signature Analysis (MCSA) CTs streaming over MQTT Sparkplug B into an open anomaly model. | Detects rotor drag and bearing wear 2–4 weeks early (~85% fewer unplanned pump crashes per ST Catania benchmark), scheduling swaps between shuttles with zero lot loss. |
| **Bulk & Toxic Gas Bunker + Hardwired SEMI S2 Interlocks** | Cylinder pressure decay, regulator creep, and trace moisture/line-purge anomalies sit on isolated gas-cabinet PLCs until an inline tool alarms mid-run. | Read-only Modbus/OPC-UA mirror from the gas management system into the Unified Namespace, correlating cylinder switchovers with wafer-level RGA and defect maps. | Predicts specialty-gas cylinder depletion before a run starts, catches trace moisture/regulator drift early, and automates EHS audit logs. |
| **Ultra-Pure Water Loop, POU Scrubbers & Acid-Waste Treatment** | UPW pumps and point-of-use scrubbers run at static worst-case flow/burn rates 24/7 even when bays sit between shuttle lots, wasting power, fuel gas, and RO membranes. | Open BMS/PLC supervisory bridge linking Bay 3/4/5 tool state (SEMI E10 standby vs. processing) to UPW RO pressure staging and scrubber turndown modes. | ~9% UPW pumping electricity cut via condition-based RO membrane cleaning and automated TOC/resistivity excursion correlation back to Bay 5 wet cleans. |
| **Dual-Temp Chillers, Dynamic FFU Air Return & On-Prem Unified Namespace** | Cleanroom FFUs and chillers consume 40–50% of fab electricity at fixed fan speeds, while legacy VAX/OpenVMS MES silos discard high-frequency sensor traces. | On-prem SEMI E187 OT cluster (Kafka/MQTT + TimescaleDB/ClickHouse + BoTorch/PyTorch) running dynamic FFU airflow & dual-temp chiller staging. | 15–20% FFU fan energy cut and ~12% chiller electricity cut with zero ISO-class particle excursions, while unifying every bay in one open time-series lineage. |
<!-- /tour -->

> **Where proven gains end and our unproved bet begins:** Multivariate FDC, cross-tool R2R matching, Virtual Metrology sampling cuts, AI mask/wafer ADC, dry-pump MCSA, and 10–15% HVAC/UPW savings are **proven in production fabs today** (yielding the ~4% / $6–8M annual uplift in our baseline acquired-fab model). Replacing every tool controller with open software and cutting total headcount two to three times (<!--n staff-->189<!--/n--> → <!--n staff_ai-->61–91<!--/n-->) has **not** been demonstrated in any semiconductor fab; reviving a retired mask writer and optical metrology bench under open control is our proposed first test ([`agent-architecture.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/agent-architecture.md), [`mask-shop-first.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop-first.md)).

---

## 8. What We Want Fab, Mask, and Packaging Engineers to Check

No veteran 200 mm integration, equipment, mask, or packaging engineer has audited this full-plant floorplan or open-control stack yet. If you have built, maintained, or run a 200 mm CMOS line, mask shop, or COB assembly line, we actively want you to poke holes in these assumptions — either through the **"Challenge this bay"** links at `universalfoundries.org/fab-tour.html`, our `/review` interview, or a GitHub Issue (public experience and public sources only, per [`SCOPE.md`](https://github.com/universalfoundries/universalfoundries/blob/main/SCOPE.md)):

<!-- tour:questions -->
| Bay | Question |
| --- | --- |
| **Bay S**: Storage & Vaults | How many 6025 reticle slots and 200 mm prime/monitor wafer boxes should our N2 vault hold to support 360 runs a year plus 2–3 years of instant graduation re-runs? |
| **Bay 0**: Mask Shop | With 360 runs a year and 18 new plates each, do one SLX, one enclosed mask track and one KLA inspector fit inside about 2,000 sq ft with ISO 4 mini-environments and no repair tool? |
| **Bay 2**: Amber Litho | We plan 2 KrF scanners, 2 i-line scanners and 2 tracks that serve all of them. Is that enough when one track is down, or does each scanner need its own? |
| **Bay 1**: Thermal / RTP | Are 11 furnace tubes (gate oxide 2 · other oxide 3 · nitride 2 · silicon 2 · final anneal 2) and 4 rapid heaters enough to keep these uses strictly apart with one spare in each? |
| **Bay 3**: Plasma Etch | Are 8 etchers (silicon 2 · insulator, before metal 2 · insulator, after metal 2 · metal 2) enough to keep silicon, insulator and metal etching strictly apart while one is down? |
| **Bay 8**: COB Packaging | For the 21×51 mm 40-pin 0.1" castellated COB module (plus bare-die waffle-pack and 44 mm SMT tape-and-reel options), what die-bonder + wire-bonder + glob-top dispenser cell can package a run in 3 days? |
| **Bay R**: Receiving Dock | Is our West-wing dock clearance and staging bay sized adequately to rig in replacement 200 mm cluster mainframes and implanters without disrupting ISO 5 corridor pressure? |
| **Bay 5**: Wet & CMP | Do 5 wet benches (before metal 3 · after metal 2), 6 polishers (trench oxide 2 · oxide over metal 2 · tungsten 2) and 5 sorters, markers and scrubbers keep pre-gate cleans safe from slurry and metal? |
| **Bay 4**: Films & Implant | Are 2 medium-current, 2 high-current and 2 high-energy implanters enough? And can the deposition tools here cover our whole flow with separate sets before and after metal? |
| **Bay 6**: Metrology | Defect inspection runs at about 10 wafers an hour on 2 tools. How many of our 10 wafers should be checked, and how often, to learn quickly without slowing the run? |
| **Bay 7**: Probe & Tartan Saw | With 80 µm straight saw streets on mixed 3.56 mm and 1.78 mm tartan pitches, does one dual-spindle 200 mm saw keep up with a 10-wafer run a day, including tape mounting and blade changes? |
| **Bay X**: Pack & Shipping | For 40-pin 21×51 mm castellated modules supplied to PCB assembly houses as well as breadboard users, should standard carrier-tape reel or JEDEC matrix tray be our automated default? |
<!-- /tour -->

We also have four questions that no single bay answers:

1. **Cluster or chamber counting:** We price each etcher and deposition tool as a complete machine ($90k–$500k used, plus $250k–$500k to move and install). Does each count match a cluster tool with several chambers (such as Centura, Endura or Novellus Concept) at our number of visits?
2. **Fewest people for gas safety:** With AI doing most desk work we would have <!--n staff_ai-->61–91<!--/n--> staff, with <!--n repair_on_shift-->6–12<!--/n--> repair people on every shift who also answer emergencies. What is the real minimum shift crew for emergencies with toxic or pyrophoric gases (SiH₄, Cl₂, WF₆, dopants) and HF wet benches?
3. **Humanoid / mobile-manipulator readiness & dock rigging (`Bay R` + Spine):** Before cleanroom-shrouded bimanual robots earn a night-shift role in Years 3–5, what physical aisle widths, dock/airlock rigging clearances, SMIF vs. open-cassette latch standards, and ISO Class 5 particle envelopes should be frozen on Day 1?
4. **Open-control & SECS/GEM hardware walls:** Which specific 200 mm tool families in Section 7B hide undocumented proprietary fieldbuses, encrypted firmware interlocks, or closed OEM calibration dongles that make Stage 2 (`secsgem` R2R) or Stage 3 (open controller replacement) much harder than we assume?


---

<!-- Chapter 38. Open Fab Budget: What It Costs & What It Buys — docs/public-fab-budget.md -->

# Open Fab Budget: What It Costs and What It Buys

> **Status: Draft (updated 25 December 2026).** One budget for the open fab, from [`models/public_fab_budget.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/public_fab_budget.py). **The plan is now an 85-tool, 180 nm fab in an existing cleanroom,** running up to 360 ten-wafer runs a year ([`speed-curve.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md), [`small-fab-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md), [`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md)), not a 5,000-wafer fab we buy. These are planning ranges, not quotes. Over 80% of the capital is our own estimate, with no quotes behind it. Starting runs are 10 wafers of 3.3 V chips (about 149 good full-tile chips per slot), and customers get every good chip.

## What we found

Universal Foundries is a nonprofit. We treat yearly support as funding for a public resource, not as a gap that has to close. The question is what the support buys.

1. **Opening the fab in an existing cleanroom takes about $213–671M in Southeast Asia** at today's staffing and speed, including part of the running costs during a three- to five-year refit. If AI does most of the desk work and speeds up the build, that falls to [about $178–574M](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md#what-ai-would-change). Building a new cleanroom instead would cost **$297–895M** ($250–779M with AI).
2. **Running the fab takes about $27–47M a year in Southeast Asia** (about $29–49M of net support in year 1 while early weekly runs fly partly empty), or **$22–43M** with AI and [61 to 91 staff](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai). That includes replacing old tools and the people who publish data and support contributors.
3. **Location matters, and we have not chosen one.** We use Southeast Asia as the main case, but our best building lead is in Idaho ([comparison](https://github.com/universalfoundries/universalfoundries/blob/main/docs/where-to-build.md)). The base running cost is at least $23M a year in Southeast Asia, $31M in Japan, $38M in Western Europe and $50M in the United States, before those extras.
4. **Demand sets the value for money.** Yearly support per design ranges from about **$2,700 to $61,000** ($9,000 to $230,000 including opening cost over five years).

## Money to open

| Item | Low, $M | High, $M | Basis |
|---|---:|---:|---|
| Cleanroom refit and 85 used tools | 72 | 231 | Our estimate for an existing cleanroom: [`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md) |
| Working capital | 10 | 18 | Guess |
| Environmental reserve | 5 | 8 | [`assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/assumptions.json) |
| Sensors and open control software | 10 | 15 | [`governance.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/governance.md) |
| Mask shop | 12 | 25 | Low end from [`mask-shop-first.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/mask-shop-first.md); high end is a guess |
| Test and packaging line | 5 | 15 | Guess; never priced before |
| Bring up and qualify the open process | 20 | 50 | Guess; never priced before |
| Contingency | 25% | 40% | Guess |
| **Capital** | **167** | **507** | |
| **With running costs before opening, Southeast Asia** | **213** | **671** | |

**This budget is for 85 tools and one mask writer in an existing cleanroom.** In our [evidence-checked simulation](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md), those 85 tools bring nine 5-wafer express runs in ten back within 30 days, and [standard 10-wafer runs](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md) by day 33 — provided we hold extra spare parts or donor machines on site so long outages last a week instead of three. Those extra spares are left out of the totals here (our [first spare-parts estimate](https://github.com/universalfoundries/universalfoundries/blob/main/docs/spare-parts.md) adds $3.1–9.6M to open and $0.48–1.29M a year); without them, meeting the 30-day goal takes 91 tools ($218–690M to open).

**Building a new cleanroom instead would raise this to $297–895M** ($237–698M of capital), so finding an existing cleanroom saves about $84–224M.

The earlier plan was to buy a running 5,000-wafer fab for $70–100M, which we put at $155–322M to open and $32–37M a year to run. That estimate has not had the same review and is probably too low as well. We found [no suitable running fab for sale](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-shortlist.md) at our size.

## Running cost a year

| Location | Base, $M | With tool replacement and open team, $M |
|---|---:|---:|
| Southeast Asia | 23 | 27–47 |
| Taiwan | 28 | 32–52 |
| Japan | 31 | 35–56 |
| Western Europe | 38 | 42–62 |
| United States | 50 | 54–74 |

The base is the low end. It assumes **189 operating staff** from our [role-by-role count](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md) for 85 tools running 360 ten-wafer runs a year, plus the open-data team ($2–4M) and tool replacement ($2–5M), and the same non-staff cost everywhere outside the US. Energy prices and local rules would change that.

## The whole ask

Opening plus five operating years, $M, after income from chips. "Full demand" is the shuttle ramp in [`ownership-and-early-loading.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ownership-and-early-loading.md), capped at **360 runs a year** (what our 85-tool wafer line is sized for; one mask writer can supply up to 416 runs of 3.3 V chips at 18 new plates a run, or 326 runs with every voltage).

| Location | Full demand | Half | A quarter | A tenth |
|---|---:|---:|---:|---:|
| Southeast Asia | 304–864 | 328–888 | 344–904 | 354–914 |
| Taiwan | 342–916 | 366–939 | 382–956 | 392–965 |
| Japan | 365–947 | 389–970 | 405–987 | 415–996 |
| Western Europe | 413–1,011 | 436–1,035 | 453–1,051 | 462–1,061 |
| United States | 490–1,111 | 513–1,134 | 530–1,151 | 539–1,160 |

With AI, the five-year ask in Southeast Asia falls to **$245–747M** at full demand and **$293–797M** at a tenth ($324–867M and $374–917M in the US).

**The total moves little with demand,** because most of the cost is having a fab at all. What changes is how many people it serves.

## What it buys

Southeast Asia, existing cleanroom, first five operating years:

| Demand | Paid designs | Open tiles | Yearly support per design | With opening cost |
|---|---:|---:|---:|---:|
| Full | 33,924 | 15,516 | $2,700–5,700 | $9,000–25,500 |
| Half | 19,902 | 9,018 | $5,800–10,900 | $16,500–44,600 |
| A quarter | 9,951 | 4,509 | $13,200–23,400 | $34,600–90,900 |
| A tenth | 3,969 | 1,791 | $35,500–61,000 | $89,100–230,200 |

Open tiles are slots left for experiments and circuit blocks. They exclude the three process monitors on each run.

- **A tenth of the plan is about 800 designs a year,** close to the 837 Europractice handled in 2024. It is the most cautious case and not a strange one.
- **For access alone, bought wafers are far cheaper at low volume.** The four-run test in [`demand-test.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/demand-test.md) costs about $9,800 a design at 42 designs a run, including set-up. Compare that with the lower rows here.
- **So the public case rests on what only the fab can give:** open recipes and production data, a line to test ideas on, and speed.

**No income from production orders is counted.** Shared runs keep the 85-tool line busy enough that we plan for larger production orders to go to a partner fab.

**These figures assume 10-wafer runs sell at the old prices.** A $2,500 design now gets about 149 chips instead of about 760 ([`maker-demand.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/maker-demand.md)). If fewer people buy at that price, we need more support.

**Full demand is optimistic.** It averages about 6,800 full-size designs a year. Our fastest growth case in [`maker-demand.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/maker-demand.md) averages about 4,600.

**Speed.** With 30 days to redesign, one team gets about one try a year today (0.8–1.4). At 60 days and weekly runs it gets 3.9, and at 30 days 5.7, if there is no queue.

## What we have not valued

We have no measured value for what open recipes and data save other people, how much faster they make process work, or the value of people trained. [`public-value-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/public-value-evidence.md) collects the evidence so far and estimates how many users we would need. The model shows the bar: at half demand, each design and the open knowledge that comes with it must be worth about $16,000–45,000 to the public.

## What to find out next

1. **A price for the test and packaging line, spare-parts stock, and qualifying an open process on used tools.** These are among the largest unquoted pieces.
2. **Real technician hours on old tools.** Our [staffing plan by role](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md) estimates 189 operating staff for 85 tools, but technicians could be half or twice our middle figure. Every 50 people add $2M a year in Southeast Asia and $6M in Western Europe.
3. **An existing-cleanroom shortlist.** Both the building and the country change the ask far more than demand does.
4. **A survey of open design kit users:** what they used, and what it saved them. The [first look](https://github.com/universalfoundries/universalfoundries/blob/main/docs/public-value-evidence.md) found many designs but few published measurements.

```bash
python3 models/public_fab_budget.py              # the plan: 85 used tools, up to 360 ten-wafer runs a year
python3 models/public_fab_budget.py --ai         # AI does most desk work: 61 to 91 staff
python3 models/public_fab_budget.py --buy-5000   # the earlier 5,000-wafer bought-fab plan
```


---

<!-- Chapter 39. Two-Page Donor Executive Summary: Five-Year Plan (Idaho vs. Overseas) — docs/donor-executive-summary.md -->

# Two-Page Donor Executive Summary: Five-Year Operating Plan (Idaho vs. Overseas)

> **Status: Draft / Exploratory Donor Brief (25 December 2026).** Reproducible five-year operating model from [`models/donor_summary.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/donor_summary.py), synthesizing [`public-fab-budget.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/public-fab-budget.md), [`pocatello-breakeven.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-breakeven.md), [`where-to-build.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/where-to-build.md), [`malaysia-and-mexico.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/malaysia-and-mexico.md), [`spare-parts.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/spare-parts.md), and [`product-ladder.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/product-ladder.md). Download the formatted two-page print edition at [`Universal-Foundries-Donor-Summary.pdf`](https://universalfoundries.org/downloads/Universal-Foundries-Donor-Summary.pdf). Nothing herein is a securities offering, commercial quote, legal/tax advice, or a commitment by any organization.

---

## Page 1 — The Mission, Public-Good Thesis & Two Site Versions

### Why Universal Foundries Exists
AI tools are collapsing the time and team size required to design custom silicon, unleashing a long tail of hardware builders across universities, startups, robotics labs, and scientific instruments. Physical chip fabrication remains the bottleneck: legacy commercial multi-project wafer (MPW) shuttles take **6 to 13 months** (~1 design iteration per year), hide process recipes behind NDAs, and strand working prototypes before volume production.

**Universal Foundries** is an exploratory plan for a **501(c)(3) open-access, agent-native 180 nm semiconductor foundry**:
- **~30-day close-to-chip turnaround** (33 days p90 on [standard 10-wafer runs](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md) yielding ~149 bare good full-tile chips; ≤30 days on [5-wafer express runs](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fifty-chips-thirty-days.md)), giving a hardware team **5.7 design iterations a year** instead of ~1.
- **85 refurbished 200 mm tools + 1 captive Mycronic SLX laser mask writer**, backed by [18 unhooked donor carcasses and 62 pre-tested critical spare modules](https://github.com/universalfoundries/universalfoundries/blob/main/docs/spare-parts.md), operated 24/7 by an [AI- and robotics-assisted crew of **61 to 91 staff**](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai) focused on physical maintenance and safety.
- **100% open public good:** every recipe, wafer-lineage metrology dataset, defect image, and [UF180 open PDK](https://github.com/universalfoundries/uf180) model is published under permissive open licenses, turning every unsold reticle tile into a free public process experiment.

### Why Two Five-Year Operating Plans?
Location and building availability dominate donor capital efficiency far more than local wages. Because we have not chosen a site, we model our five-year donor plan in two complete versions:
1. **Version A — Idaho (US Brownfield + In-Kind Tool Gifts):** Refitting the empty 200 mm, 180 nm campus at **2300 W. Buckskin Rd., Pocatello, Idaho** ([`Fab 10`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md), cold <1 year, 57,000+ sq ft wafer cleanroom + 7,000 sq ft probe/assembly rooms), paired with US IDM 501(c)(3) used-tool donations and `26 U.S.C. § 170(e)(4)` OEM research discounts.
2. **Version B — Overseas (Kulim Hi-Tech Park, Malaysia):** Building a right-sized ~47,500 sq ft 200 mm cleanroom inside **Malaysia's active 200 mm foundry cluster** (SilTerra, Infineon, X-FAB) — our lowest-risk overseas operating benchmark ([`malaysia-and-mexico.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/malaysia-and-mexico.md)) — alongside an upside case if an existing 200 mm cleanroom carve-out (such as ams OSRAM's Kulim 2) becomes available.

### Side-by-Side Site & Capital Comparison (`61–91` AI Crew, Incl. Deep Spares)

| Dimension | Version A — Pocatello, Idaho (US) | Version B — Kulim, Malaysia (Overseas) |
|---|---|---|
| **Cleanroom facility** | **Existing 200 mm `Fab 10` campus** (fits all 85 tools + mask shop + probe/assembly; cold <1 yr, uninspected) | **No confirmed empty 200 mm shell today**; primary plan builds a new ~47.5k sq ft cleanroom (*carve-out lease upside*) |
| **Equipment sourcing & tax leverage** | Eligible for **US IDM 501(c)(3) tool/donor gifts** + [`26 U.S.C. § 170(e)(4)`](https://www.law.cornell.edu/uscode/text/26/170) OEM grants (**−$15M to −$86M** cash saved) | Market-priced refurbished 200 mm tools; **gated by [Malaysia DOE 5-year used-equipment import rule](https://www.doe.gov.my/wp-content/uploads/2021/09/1.-Guidelines-for-the-Transboundary-Movement-of-Used-Electrical-and-Electronic-in-Malaysia.pdf)** |
| **AI compute & trade friction** | **No export license** for frontier AI servers; **0% US tariff**; 50 mi from DoE Idaho National Lab (INL) | [BIS license check](https://www.govinfo.gov/content/pkg/FR-2026-11-19/html/2026-23529.htm) for frontier AI servers (US-parent exemption unclear for nonprofits); [semiconductors currently US-tariff-exempt](https://www.govinfo.gov/content/pkg/FR-2026-12-03/pdf/2026-24542.pdf) |
| **200 mm workforce & vendors** | ~342 local fab staff laid off in Spring 2026; thinner local OEM vendor bench | **Deepest 200 mm technician, spares, and OEM service hub** in SE Asia |
| **Grid power & local tax rules** | [Idaho Power Schedule 19](https://www.idahopower.com/accounts-service/understand-your-bill/pricing/idaho-pricing/business-pricing/large-general-service/schedule-19/) (**7.1–7.5 ¢/kWh**); [Idaho Code § 63-3622NN](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH36/SECT63-3622NN/) & [§ 63-602NN](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH6/SECT63-602NN/) exemptions | Tenaga Nasional Berhad (TNB) medium-voltage (**~11.5 ¢/kWh**); tax holidays add little to a nonprofit |
| **Loaded pay (`61–91` AI crew)** | **$102–$119k/person** ([2025 Idaho Dept. of Labor Pocatello MSA OEWS](https://lmi.idaho.gov/wp-content/uploads/2025/08/Pocatello_ID_2025.pdf) × 1.32 load) → **$6.2–$10.9M/yr** payroll | **$25–$40k/person** (senior fab maintenance & safety roles) → **$1.5–$3.6M/yr** payroll |
| **Pre-opening donor cash ask** *(capex + deep spares + AI build)* | **`$180–$602M`** (`E3`: ~30 tools intact in `Fab 10` + 80% donated rest)<br>**`$194–$640M`** (`E2`: empty shell + 80% donated shipped-in tools)<br>*(`$209–$688M` `E0` if zero tools donated)* | **`$253–$788M`** (new right-sized cleanroom + market tools + deep spares)<br>*(**`$180–$584M`** if an existing 200 mm cleanroom carve-out is secured)* |
| **Steady-state annual running cost** | **`$27.5–$53.1M/yr`** *(bottom-up Idaho; `+$6.1–$9.9M/yr` structural US gap)* | **`$21.4–$43.2M/yr`** *(lowest long-term operating floor)* |

**Why Idaho requires `$57–$152M` less donor cash over 5 years than a new overseas build:** Over five operating years, Malaysia's `$6.1–$9.9M/yr` lower operating floor saves `$16–$34M` in net operating grants. However, having an existing 200 mm cleanroom in Pocatello plus US 501(c)(3) tool gifts saves **`$73–$186M` upfront** (`$180–$602M` vs. `$253–$788M`). Overseas wins on 5-year cash (`$236–$746M`) **only if** an existing overseas cleanroom carve-out is secured and 20-year-old tools clear customs — or over Years 6–15+ if US costs land at the high end without federal open-R&D contracts.

---

## Page 2 — Five-Year Operating Plan, Donor Ask & Milestone Gates

### Year-by-Year Operating Plan (Primary 10-Wafer Standard Shuttle Baseline, Full Ramp)

Across Operating Years 1–5, the 85-tool line ramps from monthly (`12/yr`) to weekly (`52/yr`) to daily (`360/yr`) shuttles while capping paid shuttle fill at **70%** so at least 30% of every reticle remains available for open process experiments (and optional infill). Both versions preserve **`$500` Quarter-tile** and **`$100` Student/Maker** access tiers; Version A prices commercial **Full tiles at `$3,000`** (`$20/good chip` for 30-day domestic tariff-free silicon, vs. `$2,500` in Version B; Version A at `$2,500` is shown in the scenario table below).

| Line Item | Pre-Open | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 | 5-Yr Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Shuttles / year** (10-wafer standard runs) | Build (1–2.6 yr) | 12 | 52 | 150 | 250 | 360 | **824** |
| **Paid shuttle fill rate** (capped at ≤ 70%) | — | 40% | 55% | 70% | 70% | 70% | **70% steady** |
| **Paid full-tile design equivalents** | — | 288 | 1,716 | 6,300 | 10,500 | 15,120 | **33,924** |
| **Free open-experiment full tiles** | — | 432 | 1,404 | 2,700 | 4,500 | 6,480 | **15,516** |
| **VERSION A — IDAHO (`Fab 10` + `E3` Donated/In-Place Tools, `$3,000` Full)** | | | | | | | |
| Gross fab + mask-shop + open-team opex | — | $27.5–$53.1M | $27.5–$53.1M | $27.5–$53.1M | $27.5–$53.1M | $27.5–$53.1M | **$137–$266M** |
| Earned chip net contribution (after direct wafer/mask/probe cost) | — | $0.5M | $3.3M | $12.8M | $21.3M | $30.6M | **$68.5M** |
| **Net donor cash grant required (Version A)** | **$180–$602M** | **$27.0–$52.6M** | **$24.2–$49.8M** | **$14.7–$40.3M** | **$6.2–$31.8M** | **$0.0–$22.5M** | **$252–$799M** |
| *Version A Year-5 low-end operating surplus* | — | — | — | — | — | ***+$3.2M/yr*** | *(Op grant: $72.0–$197.1M)* |
| **VERSION B — OVERSEAS (Malaysia New Cleanroom + Market Tools, `$2,500` Full)** | | | | | | | |
| Gross fab + mask-shop + open-team opex | — | $21.4–$43.2M | $21.4–$43.2M | $21.4–$43.2M | $21.4–$43.2M | $21.4–$43.2M | **$107–$216M** |
| Earned chip net contribution (after direct wafer/mask/probe cost) | — | $0.4M | $2.5M | $9.9M | $16.6M | $23.8M | **$53.2M** |
| **Net donor cash grant required (Version B)** | **$253–$788M** | **$21.0–$42.8M** | **$18.9–$40.7M** | **$11.4–$33.3M** | **$4.8–$26.6M** | **$0.0–$19.3M** | **$309–$951M** |
| *Version B Year-5 low-end operating surplus* | — | — | — | — | — | ***+$2.5M/yr*** | *(Op grant: $56.2–$162.7M)* |

### Sensitivity Across Equipment Donations, Production Graduation & Half-Demand

| Scenario (5 Operating Years + Pre-Opening) | Pre-Open Cash | 5-Yr Operating Grant | Whole 5-Yr Donor Ask | Year-5 Low-End Surplus | All-In Donor Cost / Design |
|---|---:|---:|---:|---:|---:|
| **A1. Idaho Primary (`E3` intact+donated, 10w @ `$3,000` Full)** | **$180–$602M** | **$72.0–$197.1M** | **$252–$799M** | **`+$3.2M/yr`** | **$7,431–$23,566** |
| **A2. Idaho Shipped-In (`E2` 80% donated, 10w @ `$2,500` Full)** | $194–$640M | $84.1–$212.4M | $278–$852M | — (`−$3.6M/yr`) | $8,201–$25,127 |
| **A3. Idaho Graduation Option (`E3`, 5w/20-COB ladder @ `$2,500`)** | $180–$602M | $72.2–$196.2M | $252–$799M | **`+$4.3M/yr`** | $7,436–$23,538 |
| **A4. Idaho Half-Demand Downside (`E3`, 50% ramp: 19,902 designs)** | $180–$602M | $97.1–$225.4M | $277–$828M | — (`−$6.2M/yr`) | $13,927–$41,590 |
| **B1. Overseas Primary (Malaysia New Build, 10w @ `$2,500` Full)** | **$253–$788M** | **$56.2–$162.7M** | **$309–$951M** | **`+$2.5M/yr`** | **$9,100–$28,033** |
| **B2. Overseas Existing-Shell Upside (Carve-Out @ `$2,500` Full)** | **$180–$584M** | **$56.2–$162.7M** | **$236–$746M** | **`+$2.5M/yr`** | **$6,964–$22,005** |
| **B3. Overseas Graduation Option (New Build + 5w/20-COB ladder)** | $253–$788M | $48.1–$146.5M | $301–$935M | **`+$10.4M/yr`** | $8,864–$27,556 |
| **B4. Overseas Half-Demand Downside (New Build, 50% ramp)** | $253–$788M | $75.6–$184.7M | $328–$973M | — (`−$4.8M/yr`) | $16,492–$48,887 |

*(Note: "Paid full-tile design equivalents" count 1.0 per `3.48 × 3.48 mm` tile; because Half, `$500` Quarter, and `$100` Student slices pack 2 to 40 projects per tile, 33,924 full-tile equivalents serve roughly **60,000–120,000+ individual tape-outs**. At the 91-staff high-end cost floor — `$53.1M/yr` in Idaho or `$43.2M/yr` in Malaysia — ongoing annual public/philanthropic or DoE/INL/NSF open-R&D support of `$15–$23M/yr` remains necessary in Year 5.)*

### Stage-Gated Donor Deployment & Go/No-Go Site Decision

Donors do **not** commit `$200M+` upfront before demand and building physics are verified:

1. **Stage 0 — `$2.0M` Demand & Site Validation Gate (Months 1–12, [`demand-test.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/demand-test.md)):** Run four open shuttles on bought merchant wafers (`~168` full-tile equivalents) to measure real customer willingness-to-pay; commission an independent MEP/cleanroom/Phase-I environmental inspection of Pocatello `Fab 10`; solicit non-binding 501(c)(3) 200 mm tool gift letters from US IDMs; and obtain a written customs ruling from Malaysia DOE/MITI on importing 20-year-old wafer tools plus Kulim 2 carve-out terms.
2. **Stage 1 — Site Selection Gate (Month 12, [`pocatello-breakeven.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-breakeven.md) §4):** Commit to **Version A (Idaho)** if `Fab 10` cold-restart/remediation capex is `≤ $55M`, in-kind US tool pledges cover `≥ 50–80%` of our 85-tool list, and Phase 0 demand tracks toward `≥ 260–335` shuttles/yr. Pivot to **Version B (Overseas)** if `Fab 10` fails inspection, if aging tools require `180+` staff (`+$14.5M/yr` US payroll penalty), or if an existing overseas cleanroom carve-out clears customs and open-publication rules.
3. **Stage 2 — Pre-Opening Refit & Process Qualification (`$180–$602M` Idaho `E3` / `$253–$788M` Overseas New, ~1–2.6 yrs with AI):** Acquire/lease facility, rig 85 tools + 18 donor carcasses + captive SLX mask shop, and qualify the open 3.3 V 180 nm baseline (`UF180`).
4. **Stage 3 — Five-Year Ramp Reserve (`$72–$197M` Idaho / `$56–$163M` Overseas across Years 1–5):** Escrowed multi-year operating bridge releasing tranches against published shuttle turnaround (`≤ 33` days p90), paid design count, and 100% open recipe/metrology releases.

## Run It

```bash
python3 models/donor_summary.py
python3 whitepaper/build_donor_pdf.py
```


---

<!-- Chapter 40. Who Could Fill the Fab — docs/maker-demand.md -->

# Who Could Fill the Fab

> **Status: Draft (updated 25 December 2026 for the 85-tool plan with 10-wafer runs).** Demand for the open fab in the years it would operate, from [`models/maker_demand.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/maker_demand.py). This is a projection from a short record, not a forecast. Several inputs are guesses and are marked below.

## Why we changed the question

Our earlier demand cases count people who make chips today. They wait 6 to 13 months and need special skills, so those counts measure the barriers as much as the interest.

AI is lowering the skill barrier. As design gets easier, making the chip becomes the slow part. So we ask who might want a chip when the fab opens, not who orders one now.

## What we found

1. **It takes very few people.** Our plan averages about 6,800 full-size designs a year over five years (capped at 360 runs in year 5). One person in a million worldwide, making one design a year, would more than cover it. **The plan is above all four growth cases below,** whose averages run from about 400 to 4,600.
2. **Growth matters more than anything else.** If small designs keep growing at their three-year average, we need about 355 runs in 2034, just within the 360 our 85-tool line is sized to make. At the slowest rate seen, we need 29.
3. **A busy fab still needs support, though small runs cut the shortfall.** Most new makers want small, cheap chips, which we would sell close to cost, while full-tile designs on 10-wafer runs cost us much less in wafers and masks than 50-wafer runs did. Low-end yearly support in Southeast Asia falls from $27M in 2030 to $11M a year in 2034 on the three-year average, not to zero.
4. **The value for money becomes very good.** On that path, support per design of any size falls from about $780 in 2030 to about $41 in 2034.
5. **The fab could fill by 2033.** Our 85-tool wafer line is sized for 360 runs a year (and one mask writer can supply up to 416 runs of 3.3 V chips at 18 new plates a run). If growth continues at the latest rate, we pass 360 runs in 2033.

## How few people it takes

About 65 million people already build software or hardware, or study it, after we halve the total for overlap.

| Group | People | Basis |
|---|---:|---|
| Software developers | 48.4M | [SlashData](https://www.slashdata.co/research/developer-population), 2025 |
| Arduino users | 33M | [Qualcomm](https://www.qualcomm.com/news/releases/2025/10/qualcomm-to-acquire-arduino-accelerating-developers--access-to-i), 2025; a company figure |
| Engineering students | 40M | Guess: 15% of [269M students](https://unesdoc.unesco.org/ark:/48223/pf0000394112) |
| Researchers | 8.9M | [UNESCO](https://en.unesco.org/unesco_science_report/figures), 2018, full-time equivalent |

If each makes two full-size designs a year, about 3,400 people cover the five-year average: **one in 19,000 of this group.** If nine in ten would be happy with a chip they can already buy, which is our guess, it is **one in 1,900** of the rest (and about 7,600 people — one in 860 — fill all 15,120 slots the fab can make in a year).

This shows the plan is possible. It does not show that those people will come.

## If growth continues

The rates come from [Tiny Tapeout's record](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ecosystem.md): 417 designs in 2023, 957 in 2024, 1,233 in 2025 and 2,684 in 2026, with about 4,000 expected in 2027. We assume a first operating year of 2030, and that growth slows toward 1% of the group above.

Small designs a year, across all services:

| Growth | 2030 | 2032 | 2034 |
|---|---:|---:|---:|
| Slowest year seen, 1.29× | 7,300 | 12,100 | 19,800 |
| Its own 2027 forecast, 1.49× | 13,000 | 28,200 | 59,600 |
| Three-year average, 1.86× | 30,700 | 95,300 | 242,500 |
| Latest year, 2.18× | 55,400 | 199,100 | 440,200 |

What that means for the fab:

| Growth | Runs needed, 2030 | Runs needed, 2034 | Full-size designs, 2034 | Yearly support, 2034 |
|---|---:|---:|---:|---:|
| Slowest year seen | 11 | 29 | 600 | $28M |
| Its own 2027 forecast | 20 | 88 | 1,800 | $25M |
| Three-year average | 45 | 355 | 7,300 | $11M |
| Latest year | 81 | 643, over the 360 limit | 13,200 wanted, about 7,400 made | $11M |

Support is the low end for Southeast Asia ($27M base running cost before income) and leaves out income from production orders. We assume weekly runs even when they are not full, to protect turnaround.

## What each group would buy

On standard 10-wafer runs of 3.3 V chips (18 new plates a run, [`chip_offers.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/chip_offers.py)):

| Offer | Price | What they get | Our direct cost |
|---|---:|---|---:|
| Small design | $100 | One shared chip on a board, with a demo board | about $87 |
| Quarter tile | $500 | 100 tested bare chips of their own (221 if all good chips ship) | about $365 |
| Full tile | $2,500 | About 149 tested bare chips early on, 203 at 80% yield | about $768 |

Direct costs cover wafers, masks, probing, dicing and delivery at 70% slot fill, before the cost of running the fab ([`small-fab-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md); underlying die and board math in [`cost-per-die.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/cost-per-die.md)). For an option under study, where prototype slots ship **20 tested `0.1"` castellated COB modules on 5-wafer priority runs** and successful designs graduate into daily shuttle infill and background 25-wafer production cassettes and might add $3.3–6.5M a year, see [`product-ladder.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/product-ladder.md).

**The biggest untested guess here is the price.** The same $2,500 used to buy about 760 chips from a 50-wafer run. It now buys about 149, or roughly $17 a chip instead of $3. We assume people will pay that for speed, and we use the same demand as before. If they do not, income falls and the support figures above are too low.

### A first, very small poll

On 25 December 2026 we asked wafer.space's community: "You have a finished 180nm design. Which would you buy?" With two days still to run, and leaving out our own vote, five people had answered:

| Choice | Votes |
|---|---:|
| $2,500: about 73 chips in 30 days | 0 |
| **$2,500: about 150 chips in 33 days** | **3** |
| $2,500: about 380 chips in 50 days | 0 |
| None: too expensive | 2 |
| None: I'd need more chips than this | 0 |

- **It fits our choice of 10-wafer standard runs,** but five answers from one friendly group prove nothing. Our own vote was visible first, which may have swayed others.
- **Two of the five would not pay $2,500.** That is as important as the winner. Smaller designs at $100 and $500 were not on the poll.
- **Nobody was asked to pay.** Saying yes in a poll is easier than ordering.

## The guesses that matter

Runs needed in 2034 on the three-year average, against 355 as modeled:

| Input | We used | Range tried | Runs needed |
|---|---:|---:|---:|
| Growth stops at this share of the group | 1% | 0.1–5% | 82–503 |
| Extra tries because chips come faster | 2× | 1–3.5× | 178–620 |
| Our share of the market | 50% | 20–80% | 142–567 |
| Small designs that step up to quarter size, $500 | 10% | 2–20% | 239–499 |
| Small designs that step up to full size, $2,500 | 3% | 1–5% | 239–470 |

Only the last has evidence behind it: wafer.space's second run had 54 whole-die slots, or 2–4% of a year of Tiny Tapeout designs.

## What this changes

- **Lead with small and quarter-size chips.** They bring in people. Full-size designs bring in most of the income.
- **Leave room to grow.** One mask writer covers all 360 runs of 3.3 V chips (up to 416 runs a year, or 326 runs if every run uses all 23 new plates of the all-voltage flow). Going past 360 runs needs more wafer tools, and going past 416 also needs a second mask writer ($3–9M). The ramp in [`ownership-and-early-loading.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ownership-and-early-loading.md) reaches 500 runs in year 5; the budget caps our 85-tool line at 360.
- **Keep asking for lasting support.** AI-driven demand would make the fab far more useful and cut net support substantially, without making a 30-day open research line pay for its own opening cost at these prices.

## Limits

- **Eight years from four data points is a long stretch.** Some designs were sponsored, and workshops and more frequent shuttles may explain part of the growth.
- **AI may also reduce demand** by making off-the-shelf and programmable chips easier to use. The slower cases stand in for that.
- **AI has not been shown to cause the growth.** We believe it will matter more each year, but the record cannot separate it.
- **Small-chip costs are rough.** We assume 158 small designs share one of our tiles, from Tiny Tapeout's 2026 average. Board, checking and postage costs are guesses ([`cost-per-die.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/cost-per-die.md)).

## What to find out next

Survey people who have **never** made a chip, as well as those who have. Ask what they would make, whether an existing chip would do, and whether they would order at $100, $500 and $2,500.

```bash
python3 models/maker_demand.py
```


---

<!-- Chapter 41. Evidence of Public Value — docs/public-value-evidence.md -->

# Public Value: What the Evidence Shows So Far

> **Status: Draft (updated 25 December 2026).** What open chip design kits have produced, how other fields value open data, and how many people would need to use ours. The calculation is in [`models/public_fab_budget.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/public_fab_budget.py), section 8, for the 85-tool plan with 10-wafer runs. Literature counts were taken on 22 December 2026.

## What we found

1. **Open design kits clearly bring in designs.** We found hundreds of projects that exist because the kits are open.
2. **Published measurements of working chips are rare.** Most of the output we found is designs and simulations.
3. **Other fields put a high value on open data,** but those studies cover hundreds of thousands of users and rely on what users say.
4. **At full planned demand, chip access alone can cover yearly support,** if each design is worth what it would cost on bought wafers. At a tenth of it, we would also need roughly 4,500–15,800 regular users of our data.

## What open design kits have produced

| Kit | What we can count |
|---|---|
| SkyWater 130 nm and GlobalFoundries 180 nm | [Google reported](https://opensource.googleblog.com/2023/11/open-source-pdks-joining-linux-foundation-chips-alliance.html) 360 designs made from over 600 submissions, from 19 countries, by November 2023. Those runs were free to designers |
| IHP 130 nm | [IHP says](https://www.ihp-microelectronics.com/services/research-and-prototyping-service/open-source-design-enablement) its open libraries have been used in over a hundred designs it has made |
| Papers | 61 arXiv abstracts mention these kits, Tiny Tapeout or an "open-source PDK"; 53 are from 2026 |

**Few of those papers report measured hardware.** From the abstracts, we count about six of 61. Examples:

- [Transistor models at 77 K](https://arxiv.org/abs/2604.21625) on SkyWater's process, with the models released. The kit did not cover that temperature.
- [A video memory chip](https://arxiv.org/abs/2606.24916) checked against its software model.
- [A sensor array](https://arxiv.org/abs/2610.27432) that detects two immune-system proteins.

**IHP's open runs show the same gap.** We searched file names in its eight public run repositories from [December 2023](https://github.com/IHP-GmbH/TO_Dec2023) to [September 2025](https://github.com/IHP-GmbH/TO_Sep2025), which hold about 87 project folders. We found simulation data but no file that was clearly a measurement of a finished chip. IHP does publish measurements of its own transistors in its [design kit](https://github.com/IHP-GmbH/IHP-Open-PDK).

**What this suggests for us:** opening the design kit is not enough to get measured data shared. If the fab tests every chip and publishes the results for open designs by default, it would fill a gap we can see today.

## How other fields value open data

| Resource | Yearly cost | Users | Stated value per user, a year |
|---|---:|---:|---:|
| [Protein Data Bank, US](https://cdn.rcsb.org/rcsb-pdb/general_information/about_pdb/Economic%20Impacts%20of%20the%20PDB.pdf) (2017 study) | $6.9M | 295,465 | $2,573 |
| [EMBL-EBI biology data](https://www.embl.org/documents/wp-content/uploads/2026/05/EMBL-EBI_impact_report_2026.pdf) (2026 study) | about £110M | about 520,000 | £3,352 |

These are the studies' lower measures. Both also publish far larger figures based on time saved, which we do not use.

- **They are not independent.** The Protein Data Bank study borrowed its value per user from an earlier EMBL-EBI survey.
- **They are not neutral.** Both reports were prepared for or about the resource being valued, and 17% of EMBL-EBI users who explained their answer said they guessed or had no clear basis.
- **Chip data may be worth less or more.** Nobody we found has surveyed its users.

## How many users we would need

We count each paid design at $9,762, its cost on bought wafers ([`demand-test.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/demand-test.md)), and each data user at $2,573–4,500 a year. Southeast Asia, existing cleanroom, average of the first five operating years:

| Demand | Designs a year | Data users needed to cover yearly support | With opening cost spread over 20 years |
|---|---:|---:|---:|
| Full | 6,785 | 0 | 0–2,300 |
| Half | 3,980 | 0–1,700 | 0–14,800 |
| A quarter | 1,990 | 1,500–10,500 | 3,900–23,600 |
| A tenth | 794 | 4,500–15,800 | 6,900–28,900 |

**Read the zeros with care.** $9,762 is what the design would cost elsewhere, not what a designer would pay. Many designs would not happen at that price, so this probably overstates the value of access.

**We do not know how many regular users open chip data has today.** SkyWater's kit has 3,854 GitHub stars and 500 copies ("forks"), but neither counts active users.

## What this means

- **The strongest argument is access plus open data,** not either alone.
- **Data can be tested before the fab exists.** Measuring and publishing chips from existing shared runs would show whether people use the results.
- **We should not quote a benefit-to-cost ratio.** We have no evidence for one.

## Limits

- arXiv misses most conference papers, and we read abstracts, not full papers. A search of the wider literature index failed because it was limiting requests.
- "Open-source PDK" is a broad search term, so some papers may use other kits. Much of the 2026 jump may reflect AI design tools.
- We searched IHP's file names and did not open every project. Measurements may be published elsewhere.
- The pound conversion ($1.34) is our assumption.

## What to find out next

1. **Survey current users:** what they used, what it saved them, and what data they wish they had. Tiny Tapeout and wafer.space users are the obvious start.
2. **Ask designers on past open runs** whether they measured their chips, and why they did or did not publish.
3. **Search conference papers** for measured chips built with open kits.


---

<!-- Chapter 42. Which Process Node — docs/node-tradeoff.md -->

# Money Against Ambition: Which Process Node

> **Status: Draft (December 2026).** What each process node costs and what it buys, from [`models/node_tradeoff.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/node_tradeoff.py). Fab prices are anchored to real sales. Staff, running costs and process qualification below 180 nm are our guesses.

## What we found

1. **The curve has a step in it.** From 180 to 90 nm, used 200 mm fabs and tools exist, and the money to open rises gradually. At 65 nm most fabs move to 300 mm wafers, and the low estimate triples.
2. **Finer chips do not make small runs cheaper.** Masks cost so much more that each unit of logic in a shared run costs more at every node below 180 nm, not less.
3. **Speed suffers below 130 nm** if we have to buy masks: about 55 days, against 27.
4. **180 nm remains the best start,** with tools that could later reach 130 nm; 90 nm would also need a separate copper line. We found [no running fab for sale](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-shortlist.md) that offers this at our size, so it may mean fitting out a cleanroom with used tools.

## The curve

5,000 wafers a month in Southeast Asia, before income from chips. Our plan is now a [smaller fab built from used tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md), so use this table to compare nodes, not as the budget.

| Node | To open, $M | Each year, $M | Opening plus five years, $M | Logic in the same area | Days from run close | Open design kit |
|---|---:|---:|---:|---:|---:|---|
| **180 nm** | **155–322** | **32–37** | **315–506** | **1×** | **27** | GlobalFoundries |
| 130 nm | 163–386 | 35–41 | 337–593 | 1.9× | 30 | SkyWater, IHP |
| 90 nm | 200–521 | 41–50 | 404–773 | 4× | 55 | None we confirmed |
| 65 nm | 642–1,330 | 74–99 | 1,014–1,826 | 7.7× | 55 | [ICsprout, 55 nm](https://icsprout55-pdk-en.readthedocs.io/en/latest/) |
| 40 nm | 886–1,691 | 93–123 | 1,352–2,306 | 20× | 55 | None we found |
| 28 nm | 1,373–2,803 | 129–179 | 2,016–3,698 | 41× | 55 | None we found |

Logic is ideal scaling, which overstates the gain. Analog circuits, sensors and pads shrink much less.

## Where the fab prices come from

| Node | Low to high, $M | Anchor |
|---|---:|---|
| 180 nm | 70–100 | [`governance.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/governance.md); similar sales in [`fab-deals-and-targets.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-deals-and-targets.md) |
| 130 nm | 70–130 | SilTerra, about $67M in 2021 |
| 90 nm | 87–200 | Infineon's Austin fab, 65–130 nm on 200 mm wafers, $86.5M in 2025 |
| 65 nm | 430–700 | [East Fishkill](https://www.eetasia.com/GlobalFoundries-Sells-Ex-IBM-Fab/), $430M, plus about $270M in planned spending |
| 40 nm | 600–900 | [Mie, Japan](https://www.taipeitimes.com/News/biz/archives/2019/09/26/2003722908): $506M for 84.1%, or about $602M for all of it |
| 28 nm | 930–1,500 | No used sale found. Based on new-fab costs from [CSET](https://cset.georgetown.edu/publication/ai-chips-what-they-are-and-why-they-matter/), raised 1.9 times for a small fab |

The upper ends at 130, 90, 40 and 28 nm are guesses.

**The Austin fab is an exception worth studying.** It reaches 65 nm on 200 mm wafers and sold for under $90M. But it came with a long supply contract, about 1,000 staff, and more than six times the capacity we want.

## Why finer is not cheaper for us

Masks for one shared run, split across 42 paid designs:

| Node | Mask cost per design | For the same amount of logic |
|---|---:|---:|
| 180 nm, our own masks | $219 | $219 |
| 130 nm, our own masks | $438 | $229 |
| 90 nm, bought | $3,600–14,300 | $900–3,600 |
| 65 nm, bought | $4,800–21,400 | $600–2,800 |
| 28 nm, bought | $19,000–95,200 | $500–2,300 |

Finer nodes pay off in large production volumes, where masks are spread over many wafers. We plan small runs of many designs. **What a finer node really buys is ability:** faster chips, lower power, and designs too big for 180 nm.

Our own masks here exclude the mask shop's yearly fixed cost, about $320 a design at 250 runs. Published mask prices disagree by two to five times.

## What this means

**These figures are for comparing nodes.** They predate the [reviews that raised our main budget](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md), and are probably too low at every node.

- **Around $150–320M:** open at 180 nm. This gives the fastest turnaround and the lowest entry price.
- **Around $200–520M:** choose 200 mm tools that can reach 90 nm. Start at 180 nm and add finer steps later.
- **Above about $650M:** 65 nm on 300 mm wafers becomes possible. This is a different project, with more than double the yearly cost.
- **Above about $1.4B:** 28 nm.

There is a real case for the larger step. A [2026 conference keynote](https://www.pulp-platform.org/docs/date2026/DATE2026_luca_keynote.pdf) from an open hardware group says an open kit between 65 and 28 nm "would be a game changer", and mentions an open letter with over 300 signatures. If a government or major donor offered that scale of money, it would deserve its own plan.

## Limits

- **"180 nm" can mean different things.** The same keynote describes GlobalFoundries' open 180 nm kit as a high-voltage process that uses 500 nm transistors. If we used those, the gain from moving to a true 180 or 130 nm process would be larger than shown here. We need to choose which 180 nm we mean.
- **Below 180 nm, staff and running costs are guesses.** So are qualification costs at every node.
- **The used fabs sold are much larger than ours.** We assume we could not buy a small part of one for a small part of the price.
- **We assume bought masks from 90 nm down.** Owning finer mask tools would cut the days but cost more to open.
- **Mask counts for 90 nm and below are set to 37,** the middle of our 90 nm range. Finer nodes may need more.
- **We have not checked export rules** for publishing finer recipes.

```bash
python3 models/node_tradeoff.py
```


---

<!-- Chapter 43. Which Fab Could We Actually Get — docs/fab-shortlist.md -->

# Which Fab Could We Actually Get?

> **Status: Draft (22 December 2026).** A check of which 200 mm fabs can reach 180, 130 or 90 nm, and whether any is available. From public sources only; we have not contacted anyone. It updates parts of [`fab-deals-and-targets.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-deals-and-targets.md).

## What we found

1. **We found no running fab for sale that fits our plan.** The ones that reach 130 or 90 nm are six to ten times our size, and none is openly listed. The ones that are listed are too coarse, closed, or empty buildings.
2. **The market has tightened.** Used 200 mm fabs are fuller than last year, so our $70–100M price may be too low.
3. **Tools may be easier to get than a fab.** Samsung is leaving 200 mm chipmaking by 2030, and sold about 300 tools from one closed line this autumn.
4. **South Korea is giving used 200 mm tools to public chip labs for free.** That is the closest thing we have seen to our own idea.

## The candidates

| Fab | Finest process | Size, wafers a month | Available? | Fit |
|---|---|---:|---|---|
| **LFoundry**, Avezzano, Italy | [90 nm in volume](https://lfoundry.com/en/company) | 40,000 | Not listed. Told unions in October it is [open to partners](https://www.fim-cisl.it/2026/10/08/lfoundry-annunciati-investimenti-per-100mln-per-il-sito-di-avezzano-disponibilita-ad-una-partnership-con-aziende-italiane-dei-semiconduttori-preoccupazioni-per-i-90-lavoratori-in-somministrazione-i/) in Italy | **Best partner lead** |
| **NXP ATMC**, Austin, US | 90 nm, from secondary sources | Not found | Not listed. NXP is reported to be leaving 200 mm over about ten years | Watch |
| **Magnachip**, Gumi, South Korea | [130 nm](https://www.sec.gov/Archives/edgar/data/1325702/000119312526108435/mx-20251231.htm) | 36,000 | Whole company was for sale in 2025; no deal found | Partner lead; about 20% was reported idle in 2026 |
| **SilTerra**, Kulim, Malaysia | [110 nm](https://www.silterra.com/technology) | About 46,000 | No. Owners [settled in October](https://theedgemalaysia.com/node/821148) and plan to expand | Partner lead, right location |
| **Microchip Fab 2**, Tempe, US | 250 nm | Not found | Yes, but shut since May 2025 | Too coarse |
| **LA Semiconductor**, Pocatello, US | 180 nm; [sellers say](https://www.semiconductor-digest.com/la-semiconductor-launches-sale-process-for-domestic-wafer-fabrication-facility/) its lithography can reach 130 nm | Not found | In receivership; closed in 2026 | Right process, but idle; tools and ownership unclear ([more](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md)) |
| **Former SK hynix**, Eugene, US | None; no process tools confirmed | – | [Yes](https://evertiq.com/design/2026-10-14-former-sk-hynix-200mm-fab-in-oregon-up-for-sale) | A shell, for used tools ([compared with Pocatello](https://github.com/universalfoundries/universalfoundries/blob/main/docs/eugene-and-brownfield-costs.md)) |

**Canada and Mexico:** we found no empty 200 mm cleanroom in either ([comparison](https://github.com/universalfoundries/universalfoundries/blob/main/docs/north-america-sites.md)).

**Size is the real problem.** LFoundry has about 1,300 employees. Our budget assumes about 189 operating staff (up to 275 during build-up), plus an open-data team. We could not afford to run a fab like that, even if someone gave it to us.

## The market has moved

- Samsung's S7 line stopped this autumn, removing about 50,000 wafers a month. It [reportedly plans to close](https://www.thelec.net/news/articleView.html?idxno=15285) its last two 200 mm lines by the end of 2030.
- TSMC told customers in August 2025 that it will phase out 150 mm (6-inch) production and "further consolidate 8-inch capacity" ([Reuters / The Star](https://www.thestar.com.my/tech/tech-news/2025/08/12/tsmc-to-phase-out-6-inch-wafer-production-over-two-years)), closing 150 mm Fab 2 and 200 mm Fab 5 by the end of 2027 ([TrendForce](https://www.trendforce.com/news/2025/08/13/news-tsmc-reportedly-phases-out-legacy-production-closing-6-inch-fab-2-and-8-inch-fab-5-by-2027/)). Some 200 mm work and tools may move to its affiliate VIS ([TrendForce](https://www.trendforce.com/news/2026/02/10/news-tsmc-reportedly-set-to-shift-80-of-8-inch-output-to-affiliate-vis-doubling-its-capacity/)) rather than the open market.
- The average 200 mm fab was [expected to run](https://www.thelec.net/news/articleView.html?idxno=5549) 85–90% full in 2026, up from 75–80% in 2025. Some foundries planned price rises of 5–20%.

Closures free up tools, but strong demand means others want them too.

## Three ways forward

| | How it works | For | Against |
|---|---|---|---|
| **A. A line inside a large fab** | Partner with LFoundry, SilTerra or Magnachip, and run our service on their tools | Uses trained staff and working tools; fastest start | We do not control the queue. Publishing recipes needs their consent |
| **B. Used tools in a smaller cleanroom** | Fit out a building with 85 used 200 mm tools from closing lines | Right size; 130 nm possible later; full control | About $213–671M in an existing cleanroom ($297–895M in a new building) and three to five years, less if AI delivers ([estimate](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md)); we must prove our own process |
| **C. Buy a small, coarse fab** | A site like the ones onsemi sold | A working team from day one | Little chance of going finer. Several such buyers went bankrupt |

**B looks like the best match for the fab we describe.** It is the only one that gives us control and the right size. It also lets us develop our own open process. A could start sooner and avoid most of the opening cost, but we would depend on the partner to publish.

## What about a 150 mm fab?

TSMC's exit from 150 mm (6-inch) wafers, and slack demand elsewhere — X-FAB ran its 150 mm lines about half full in 2025 while its 200 mm lines were nearly full ([`economics-benchmarks.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/economics-benchmarks.md)) — raise the question of going smaller.

- **For:** an intact 150 mm line or cleanroom may be easier to get than a 200 mm one. At roughly half the area (about 13–14 full scanner fields per wafer instead of 26), a 5-wafer shared run still prints 65–70 raw full-size dies per slot (or 650–700 on a 50-wafer run), enough for prototypes.
- **Against:** used 200 mm tools are only $10–32M of a $170–671M existing-cleanroom budget ($240–895M with a new building, [`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md)); buildings, gases, water, the 6025 mask shop and round-the-clock staff shrink little with wafer size. Most KrF scanners and polishers for 180 and 130 nm were built for 200 mm, as were the open design kits and the partner foundries that would take production orders. Two 150 mm fabs sold by onsemi (Oudenaarde and Niigata) also went bankrupt ([`fab-deals-and-targets.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-deals-and-targets.md)).
- **When to reconsider:** if an equipped, working 150 mm line is offered cheaply or donated intact, or if a coarser 250–350 nm i-line process turns out to serve our customers well enough.

## Why South Korea stands out

- **Tools:** Samsung's lines reportedly [run 65 to 180 nm processes](https://www.vlsi.kr/en/samsung-8inch-foundry-exit-2030-en/). Two are still open and due to close by 2030.
- **A public program:** in August, DB HiTek [gave used 200 mm tools](https://www.digitaltoday.co.kr/en/view/89896/db-hitek-to-transfer-used-equipment-free-of-charge-to-public-nanofabs) to public research fabs at no cost, under a government scheme running to 2033. Samsung has [made a similar transfer](https://view.asiae.co.kr/en/article/2026111017340386941).
- **People:** experienced 200 mm engineers may become available as lines close.

Against it: wages are well above Southeast Asia's, and tools given to national labs may not be open to a foreign nonprofit. Our budget does not include South Korea yet.

## What tools might cost

Korean press puts the Samsung sale at several tens of billions of won for about 300 tools, as they stood. At a rough 1,450 won to the dollar, 30–90 billion won is **$20–60M, or about $70,000–200,000 a tool.** That excludes moving, refurbishing and installing them, which could cost more than the tools. The price is a press estimate; neither company has confirmed it.

## Limits

- Process nodes for NXP and Samsung come from secondary sources.
- Reports disagree on the size of the Korean program by a factor of ten, so we do not quote it.
- "Not listed" means we found no public listing. Fab sales are often private.

## What to do next

1. **Check the cost of route B.** [`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md) has a first estimate, which needs a fab engineer's review.
2. **Talk to ATREG,** the broker for the Eugene site and several past fab sales.
3. **Ask people who know Korea** whether a foreign nonprofit could join its public fab program.
4. **Approach LFoundry and SilTerra** about hosting an open line.


---

<!-- Chapter 44. An Empty 180 nm Fab in Pocatello, Idaho — docs/pocatello-site.md -->

# An Empty 180 nm Fab in Pocatello, Idaho

> **Status: Draft (25 December 2026).** From public sources only. No offer has been made. It expands one entry in [`fab-shortlist.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-shortlist.md) and grounds the `1:1` brownfield building view in [`fab-walkthrough.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-walkthrough.md) and the [3D fab tour](https://universalfoundries.org/fab-tour.html?site=pocatello).

**This is the best match we have found for an existing cleanroom.** Located at **2300 W. Buckskin Road, Pocatello, Idaho**, it already made 180 nm chips on 200 mm wafers, and it is empty. We don't know whether its tools are still there, so we treat it as a building, not a working fab.

## What is there

From the [September 2025 sale notice](https://www.semiconductor-digest.com/la-semiconductor-launches-sale-process-for-domestic-wafer-fabrication-facility/), the [November 1997 AMI Fab 10 opening release](https://www.wirelessdesignonline.com/doc/ami-opens-8-inch-wafer-fab-facility-0001), historical AMI/onsemi SEC filings, and [OpenStreetMap building geometry](https://www.openstreetmap.org/way/610295141):

| Feature | Public record | How it compares with our 85-tool plan |
|---|---|---|
| **Process heritage** | 200 mm (8-inch) wafers, 0.18–1.5 µm CMOS/BCD/analog/mixed-signal; sellers say lithography can reach **0.13 µm** | Exact match for our **180 nm → 130 nm** roadmap |
| **`Fab 10` (200 mm core)** | Opened Nov 1997 ([`way/610295141`](https://www.openstreetmap.org/way/610295141), ~95 × 112 m, 93,700 sq ft ground footprint); ~175,000 sq ft across two levels (`L1` cleanroom + `B1` sub-fab) with a **40,000 sq ft** 200 mm cleanroom, **clean-linked** to `Fab 9` | Our 85 wafer tools + `Bay 0` mask shop draw **~35,000–38,000 sq ft** — fitting inside `Fab 10` alone |
| **Combined wafer cleanroom** | **Over 57,000 sq ft** across `Fab 10` + clean-linked `Fab 9` ([`way/610295139`](https://www.openstreetmap.org/way/610295139), 144,900 sq ft ground footprint), plus **16,000 sq ft** for cleanroom expansion | Leaves ~19,000+ sq ft of built cleanroom (plus 16,000 sq ft expansion shell) in reserve for donor spare tools or expanding to 111 tools |
| **Back-end test & packaging rooms** | A dedicated **7,000 sq ft probe and test lab cleanroom** plus an on-site **prototype assembly lab** | Direct physical match for `Bay 7` (shared-padring KGD probe + tartan saw) and `Bay 8` (0.1" castellated COB packaging) |
| **Power & campus utilities** | Dedicated 46,400 sq ft **dual-line 138 kV electrical substation** ([`way/591053340`](https://www.openstreetmap.org/way/591053340)) 470 m WNW, plus ~35,600 sq ft of central utility and gas/chemical outbuildings (`way/610295142`–`45`) | Heavy semiconductor power feed and utility shells are already sited; working condition is unverified |
| **Total buildings & land** | **Over 554,000 sq ft** of buildings on **31 acres** (AMI reported 443,000 sq ft on 33 acres in 2003 SEC filings; onsemi later reported ~575,000 gross sq ft) | **~11× larger** than the ~47,500 sq ft compact building our 12 bays need — creating real upkeep and mothballing overhead |

*(In the [3D tour's Pocatello view](https://universalfoundries.org/fab-tour.html?site=pocatello), exterior building shells follow public OpenStreetMap polygons at 1:1 meter scale; internal bay partitions are an illustrative fit because interior blueprints are not public.)*

## How it got here

- **1970s–1997:** American Microsystems, Inc. (AMI) built the Buckskin Road campus (`Fab 9` and older lines) and in November 1997 opened **`Fab 10`**, a 175,000 sq ft 8-inch submicron building clean-linked to `Fab 9`. ON Semiconductor (onsemi) acquired AMI in 2008.
- **October 2022:** onsemi sold the fab to LA Semiconductor [for $80M](https://www.idahostatejournal.com/freeaccess/after-months-of-uncertainty-la-semiconductors-april-10-layoff-date-arrives/article_192c8ba1-bf34-4c75-a9b0-6ae79891fd1d.html).
- **December 2024:** onsemi sued, and a court put FTI Consulting in charge as receiver.
- **September 2025:** the fab went up for sale through Macquarie.
- **Spring 2026:** the staff, about 342 people, were laid off.
- **September 2026:** there were [no qualified bids](https://www.idahostatejournal.com/news/local/nearly-a-year-into-receivership-la-semiconductors-pocatello-plant-sits-empty-as-sale-stalls-and/article_99afe0a5-ebbc-4d3a-84ef-505ba7c38417.html). The receiver was arranging to hand the property to the lender, Evergreen Advantage. We found no later news.

The mayor calls reopening it the city's top economic development priority. Idaho State University's accelerator center and advanced technical education complex sit right next door on Alvin Ricken Drive.

## Are the tools still there?

The evidence points both ways:

- **Gone:** in December 2024 [a federal court](https://www.courtlistener.com/opinion/10178220/macquarie-equipment-capital-inc-v-la-semiconductor-llc/) ordered LA Semiconductor to return leased equipment that Macquarie valued at about $118M.
- **Still there, at least in part:** the 2025 sale notice offered "installed equipment", and in September 2026 a county commissioner said the "type of equipment" was making a buyer harder to find.

If they are gone, the site still offers a two-level 200 mm cleanroom, sub-fab, test cleanroom, and prototype assembly lab that we could fit out with [85 used tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md) — saving much of the $84–224M greenfield building premium.

## What would worry us

- **Decay.** Idle tools, ultra-pure water loops, chillers, scrubbers, and air systems get worse quickly once a plant is cold.
- **Pollution.** Chips have been made there since 1970. We found no public record of Superfund or major off-site contamination at this address, but we have not seen a Phase I/II environmental survey.
- **Size and carrying cost.** Over 554,000 sq ft of buildings is ~11× the ~47,500 sq ft floor area our lean 12-bay plant needs. Heating, roof and fire-system upkeep, security, and property taxes on ~450,000+ sq ft of unused halls could weigh heavily unless older wings can be cleanly mothballed or shared ([modeled alongside Eugene, Oregon](https://github.com/universalfoundries/universalfoundries/blob/main/docs/eugene-and-brownfield-costs.md)).
- **US operating costs.** In [`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md), running an 85-tool fab in the US costs **$54–74M a year** with a conventional 189-person crew ($24M a year more than Malaysia) — dropping to **$36–61M a year** if AI does most of the desk work and the crew falls to [61–91](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai). Replacing inherited coastal/5,000-wafer US benchmarks with 2025 Pocatello MSA wages, Idaho cleanroom tax exemptions, and detached warehouse subleasing brings that floor to **$27.5–53.1M a year** — and donated or in-place tools cut opening capital by **$15–86M** (modeled alongside six go/no-go overseas gates in [`pocatello-breakeven.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-breakeven.md)).
- **It has failed once** as an independent commercial foundry. Multi-year operating support ([`public-fab-budget.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/public-fab-budget.md)) would have to be secured before taking title.
- **Jobs.** The town lost about 342. Our plan relies on AI and automation, and would employ far fewer people on site (roughly 189 at today's methods, or 61–91 with AI, mostly in repair and safety). Any honest pitch to local leaders has to say so upfront.
- **Process rights.** The old recipes and PDKs may belong to onsemi or others. We plan to develop and publish our own open process.

## What we need to find out

1. Who owns the building and any remaining tools today?
2. Is the campus still available, and on what terms?
3. Were `Fab 10`'s air handlers, UPW loop, chillers, gas lines, and waste treatment laid up wet/purged or shut off cold?
4. What do environmental surveys show, and who holds historical liability?
5. Could unused office and warehouse buildings outside `Fab 10` and the `Fab 9` test/assembly wing be mothballed or leased to university/industrial tenants so they do not burden fab operating costs?

If you worked there or know the site, please [open an issue](https://github.com/universalfoundries/universalfoundries/issues) (public knowledge only — please do not share NDA or confidential broker material, per [`SCOPE.md`](https://github.com/universalfoundries/universalfoundries/blob/main/SCOPE.md)).


---

<!-- Chapter 45. Two Empty US Fabs, and What Oversized Buildings Cost to Keep — docs/eugene-and-brownfield-costs.md -->

# Two Empty US Fabs, and What Oversized Buildings Cost to Keep

> **Status: Draft (25 December 2026).** From public sources only. We have contacted neither seller and hold no confidential broker materials ([`SCOPE.md`](https://github.com/universalfoundries/universalfoundries/blob/main/SCOPE.md)). Compares the two empty US 200 mm semiconductor shells on [`fab-shortlist.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-shortlist.md) — [Pocatello, Idaho](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md) and the former Hyundai / SK hynix plant in Eugene, Oregon — against a right-sized new building and a leased bay, using [`models/brownfield_sites.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/brownfield_sites.py).

Our main budget ([`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md)) saves **$84–224M** in Southeast Asia (**$102–247M** in the United States at today's 189 staff, or **$75–211M** with AI and [61–91 staff](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai)) by fitting 85 used tools into an existing cleanroom instead of building a new one. That baseline assumes an idealized shell: free to acquire, warm enough to refit without replacing core utilities, and no bigger than the **~55,000 sq ft** plant our 12 bays need. Real empty 200 mm fabs on the US market break all three assumptions.

## What we found

1. **Both available US 200 mm shells are far larger than we need — Pocatello by 10×, Eugene by 21×.** Our 85 wafer tools, mask shop, probe/saw bay, COB packaging line, and vaults fit inside **55,000–55,500 sq ft** (**38,000–40,500 sq ft** of active cleanroom). Pocatello spans **554,000+ sq ft** on 31 acres; Eugene spans **~1.19–1.20M sq ft** across three floors on **197 acres**.
2. **Pocatello still beats building new by $70–148M in 10-year NPV ($51–135M with AI); Eugene is roughly a wash or worse.** Discounted at 5% real over ten operating years, Pocatello costs **$710–1,453M** at 189 US staff (**$490–1,151M** with AI) against **$780–1,601M** (**$541–1,286M**) for a brand-new 55,000 sq ft building. Buying and mothballing Eugene costs **$768–1,626M** at 189 staff (**+$12M to −$25M** versus building new, and **$58–173M worse than Pocatello**).
3. **Eighteen years cold costs more than three times as much to wake up as one year cold.** Pocatello stopped running wafers in spring 2026 (<1 year ago); sanitizing or rebuilding its water loop, recommissioning chillers and air handlers, and partitioning off unused halls adds an estimated **$9–31M** (with 25–40% contingency). Eugene closed in September 2008: replacing 18-year-dead DRAM utilities and walling off a slice of a 21-foot-high, 120,000 sq ft ballroom adds **$34–104M** and 9–18 months.
4. **Cheap Pacific Northwest hydro power cannot pay for 1.1 million empty square feet when the fab only draws 2.2–3.5 MW.** Eugene's EWEB Schedule G-3 hydro rate (**7.7–8.0 ¢/kWh** all-in) saves **$0.15–1.06M a year** against an 8.5–11.5 ¢/kWh US industrial benchmark — covering less than a quarter of Eugene's **$2.28–5.08M a year** mothballed shell upkeep (**6.3–8.4%** of our AI-case budget). Pocatello's Idaho Power Schedule 19 rate (**7.1–7.5 ¢/kWh**) is slightly cheaper still, saving **$0.27–1.23M a year**.
5. **Even if Eugene were donated for $0, leaving its empty halls conditioned would cost $36–153M more than building a brand-new fab.** That carrying burden explains why a $1.5B 1998 DRAM complex traded down from **$21M** (2015) to **$13.39M** (2017) to **$6.3M** (2020) as three corporate owners walked away.

## Two empty US 200 mm shells, side by side

The table below records **cited primary facts** from public listings and news reports — [Evertiq](https://evertiq.com/design/2026-10-14-former-sk-hynix-200mm-fab-in-oregon-up-for-sale) and [Cleanroom Technology](https://cleanroomtechnology.com/former-sk-hynix-semiconductor-fab-with-170-000-sqft) (October 2026), [OPB](https://www.opb.org/article/2026/09/25/eugene-stratacache-hynix-building-sale/) and [KLCC](https://www.klcc.org/politics-government/2026-09-09/eugene-says-zoning-doesnt-allow-data-centers-at-former-hyundai-hynix-campus) (September 2026), the [Bend Bulletin](https://bendbulletin.com/2020/03/03/shuttered-hynix-factory-in-eugene-again-up-for-auction/), the [September 2025 Pocatello sale notice](https://www.semiconductor-digest.com/la-semiconductor-launches-sale-process-for-domestic-wafer-fabrication-facility/), the [November 1997 AMI Fab 10 release](https://www.wirelessdesignonline.com/doc/ami-opens-8-inch-wafer-fab-facility-0001), the [Idaho State Journal](https://www.idahostatejournal.com/news/local/nearly-a-year-into-receivership-la-semiconductors-pocatello-plant-sits-empty-as-sale-stalls-and/article_99afe0a5-ebbc-4d3a-84ef-505ba7c38417.html), published [Idaho Power Schedule 19](https://www.idahopower.com/accounts-service/understand-your-bill/pricing/idaho-pricing/business/schedule-19/) and [EWEB Schedule G-3](https://www.eweb.org/documents/board-meetings/2025/12-02-25/m12c_no_2522_2026_electric_prices.pdf) tariffs, and public OpenStreetMap building polygons:

| Feature | Pocatello, ID (`2300 W. Buckskin Rd`) | Eugene, OR (`1830 Willow Creek Circle`) | Our 85-tool plan ([`fab-walkthrough.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-walkthrough.md)) |
|---|---|---|---|
| **Original builder & era** | AMI campus (1970s); **`Fab 10` opened Nov 1997**; later onsemi → LA Semiconductor | Hyundai Electronics (**built 1995–1998** for ~$1.5B; opened 1998); later Hynix / SK hynix | Built for 200 mm tools of the late 1990s–2000s |
| **When wafer fab went cold** | **Spring 2026** (~342 staff laid off in receivership; **<1 year cold**) | **September 2008** (~1,400 laid off; **~18 years cold** for wafer making) | Cold duration sets utility replacement risk |
| **Process heritage & tools** | 200 mm, 180 nm–1.5 µm CMOS/BCD/analog (litho reaches **130 nm**); tool status uncertain, modeled as shell | 200 mm high-volume DRAM; **stripped shell** with zero wafer tools confirmed | 85 used 200 mm tools for 180 nm → 130 nm |
| **Gross building floor & land** | **554,000+ sq ft** on **31 acres** (onsemi filings cited ~575,000 gross sq ft) | **~1.19–1.20M sq ft** across **3 floors** on **197 acres** (~200 acres) | **~55,000 sq ft** compact building (**10×** smaller than Pocatello; **21×** smaller than Eugene) |
| **OSM mapped building ground footprint** | **385,588 sq ft** (`35,822 m²` across 9 building ways; ~1.4 effective floors — sprawling 1–2 story campus) | **345,150 sq ft** (`32,065 m²` across 9 building/connector ways; ~3.5 effective floors — vertically stacked) | ~47,500–55,000 sq ft ground slab + `B1` sub-fab |
| **OSM core fab polygon** | [`way/610295141`](https://www.openstreetmap.org/way/610295141) (`Fab 10`: **93,704 sq ft** footprint, `95.5 × 112.0 m`, ~175,000 gross sq ft across `L1 + B1`) + [`way/610295139`](https://www.openstreetmap.org/way/610295139) (`Fab 9`: **144,979 sq ft**, `97.9 × 206.4 m`) | [`way/417514357`](https://www.openstreetmap.org/way/417514357) (3-story ballroom fab block: **243,887 sq ft** footprint, `98.3 × 254.6 m`, ~730,000+ gross sq ft across sub-fab, ballroom & interstitial fan deck) | `Fab 10` alone matches our wafer bays; Eugene's main block has 2.6× `Fab 10`'s ground area |
| **OSM CUP, offices & outbuildings** | CUP [`way/610295144`](https://www.openstreetmap.org/way/610295144) (`10,539 sq ft`), gas/chem [`way/610295142`](https://www.openstreetmap.org/way/610295142)–[`43`](https://www.openstreetmap.org/way/610295143) (`11,109 sq ft`), annexes [`way/610295140`](https://www.openstreetmap.org/way/610295140)/[`45`](https://www.openstreetmap.org/way/610295145) (`25,245 sq ft`), standalone SE warehouses [`way/610295153`](https://www.openstreetmap.org/way/610295153) (`42,101 sq ft`) & [`way/610295149`](https://www.openstreetmap.org/way/610295149) (`57,911 sq ft`) | South CUP [`way/417514355`](https://www.openstreetmap.org/way/417514355) (`51,237 sq ft`, `46.3 × 103.3 m`), north admin wing [`way/417514360`](https://www.openstreetmap.org/way/417514360) (`37,387 sq ft`, `37.6 × 102.3 m`) + skybridge [`way/417514362`](https://www.openstreetmap.org/way/417514362) (`905 sq ft`) & canopy [`way/417514366`](https://www.openstreetmap.org/way/417514366) (`3,029 sq ft`), gas yard [`way/417514369`](https://www.openstreetmap.org/way/417514369) (`5,145 sq ft`), west waste pads [`way/1151607985`](https://www.openstreetmap.org/way/1151607985)–[`87`](https://www.openstreetmap.org/way/1151607987) (`3,560 sq ft`) | Pocatello's 100,000 sq ft SE warehouses sit detached; Eugene's ~1.2M sq ft is one coupled 3-story complex |
| **Cleanroom area & layout** | **64,000 sq ft built** (**40,000 sq ft** in `Fab 10` + **17,000+ sq ft** clean-linked `Fab 9` + **7,000 sq ft** probe cleanroom) + **16,000 sq ft** expansion shell | **~170,000 sq ft potential** (**120,000 sq ft** single ballroom with ~21-ft waffle-to-interstitial height + **50,000 sq ft** secondary space) | **38,000–40,500 sq ft** active cleanroom (`Fab 10` fits naturally; Eugene's ballroom must be walled up 21 ft) |
| **Substation & grid geometry** | Dual-line **138 kV** yard [`way/591053340`](https://www.openstreetmap.org/way/591053340) (`46,449 sq ft`, 470 m WNW) on Idaho Power | On-site **115 kV, 84 MW** EWEB `Hyundai Substation` [`way/982440460`](https://www.openstreetmap.org/way/982440460) (`36,723 sq ft`), fed by dual underground 115 kV cables ([`way/982649028`](https://www.openstreetmap.org/way/982649028), [`way/982649029`](https://www.openstreetmap.org/way/982649029)) from `Willow Creek Substation` [`way/116419650`](https://www.openstreetmap.org/way/116419650) (`56,602 sq ft`, BPA 115 kV tie) | Our 85-tool fab averages **2.2–3.5 MW** (2.6–4.1 MW peak) — under **5%** of Eugene's 84 MW yard |
| **Public industrial electric rate** | Idaho Power Schedule 19 Primary TOU: **7.1–7.5 ¢/kWh** all-in (**$1.37–2.29M/yr** for 19.3–30.7 GWh/yr) | EWEB Schedule G-3 Primary (hydro-heavy): **7.7–8.0 ¢/kWh** all-in (**$1.49–2.46M/yr** for 19.3–30.7 GWh/yr) | Both beat an 8.5–11.5 ¢/kWh US industrial baseline ($1.64–3.53M/yr) |
| **Public sale trail & zoning** | Sold operating for **$80M** (Oct 2022); **no qualified bids** in Sept 2026 receivership ($37.5M lender claim) | Sold empty for **$21M** (Avago/Broadcom, 2015) → **$13.39M** (Corning, 2017) → **$6.3M** (Stratacache, 2020); **Sept 2026 E-1 zoning ruling bars data centers**; listed Oct 2026 via ATREG (no price stated) | Precedents are not cost estimates or asking prices for either site ([`SCOPE.md`](https://github.com/universalfoundries/universalfoundries/blob/main/SCOPE.md)) |

## What empty halls cost each year

Everything below separates **public site and tariff facts** from **illustrative engineering cost ranges** modeled in [`models/brownfield_sites_assumptions.json`](https://github.com/universalfoundries/universalfoundries/blob/main/models/brownfield_sites_assumptions.json).

Fitting our 12 bays into either campus uses **40,500 sq ft** of active cleanroom (`Bay 0` mask shop + `Bays 1–6` wafer tools + `Bay 7` probe/saw) and **15,000 sq ft** of active docks, `N₂`/cold vaults, donor-spares storage, and `Bay 8` COB assembly — **55,500 sq ft** in all:

- **At Pocatello (`554,000 sq ft`):** `55,500 sq ft` is active (**10.0%** of the campus), leaving **23,500 sq ft** of built cleanroom in `Fab 9` and spare `Fab 10` bays plus **475,000 sq ft** of legacy offices, sub-fab/support halls, and detached southeast warehouses.
- **At Eugene (`1,190,000 sq ft`):** `55,500 sq ft` is active (**4.7%** of the campus), leaving **129,500 sq ft** of unused cleanroom shell (`79,500 sq ft` inside the same 120,000 sq ft ballroom plus `50,000 sq ft` secondary space) and **1,005,000 sq ft** of three-story sub-fab, CUP, interstitial, and administrative halls across **197 acres**.

An unused building never costs zero. Standard commercial policies strip vandalism and water-damage cover after 30–60 days of vacancy, property taxes continue until assessments are appealed, flat industrial roofs leak if ignored, and pipes burst without winter freeze protection. Worse, an unpartitioned cleanroom left on 24/7 recirculation and humidity control draws **150–450 kWh/sq ft/yr** in fan and chiller power alone ([LBNL cleanroom benchmark](https://eta-publications.lbl.gov/sites/default/files/lbnl-50219.pdf)), costing an illustrative **$18–38/sq ft/yr** even with zero wafer tools inside. Turning FFUs down behind modular bulkheads to a 5–10% positive-pressure trickle cuts idle cleanroom upkeep to an illustrative **$4–9/sq ft/yr**, while draining and winterizing non-clean halls drops upkeep to **$1.50–3.40/sq ft/yr** in Pocatello and **$1.75–3.90/sq ft/yr** on Eugene's three-story, 197-acre parcel:

| Campus & unused floor area | Disciplined mothball | Conditioned (un-mothballed) | Mothball + partial sublease | Active-fab hydro/grid power saving vs. US ref |
|---|---:|---:|---:|---:|
| **Pocatello, ID** (`23.5k` clean + `475k` non-clean = **498,500 sq ft** excess) | **$0.81–1.83M/yr**<br>*(1.5–2.5% of 189-staff US budget;<br>2.2–3.0% with AI)* | **$3.04–5.88M/yr**<br>*(5.7–8.0% today;<br>8.4–9.7% with AI)* | **$0.41–1.13M/yr**<br>*(leasing 200k sq ft of detached SE warehouses & offices)* | **−$0.27 to −$1.23M/yr**<br>*(Idaho Power Sch. 19: 7.1–7.5 ¢/kWh)* |
| **Eugene, OR** (`129.5k` clean + `1,005k` non-clean = **1,134,500 sq ft** excess) | **$2.28–5.08M/yr**<br>*(4.3–6.9% of 189-staff US budget;<br>**6.3–8.4% with AI**)* | **$7.86–15.47M/yr**<br>*(14.7–21.0% today;<br>**21.7–25.6% with AI**)* | **$2.00–4.59M/yr**<br>*(110k admin wing only; **data centers barred by E-1 zoning**)* | **−$0.15 to −$1.06M/yr**<br>*(EWEB Sch. G-3: 7.7–8.0 ¢/kWh)* |

Two structural differences stand out:

1. **Pocatello's power rate nearly pays for its mothballed halls; Eugene's does not.** At `2.2–3.5 MW` average demand (`19.3–30.7 GWh/yr`), Idaho Power Schedule 19 saves **$0.27–1.23M/yr** versus an 8.5–11.5 ¢/kWh US industrial site, offsetting roughly a third to two-thirds of Pocatello's **$0.81–1.83M/yr** mothballed shell drag (leaving just **+$0.54–0.59M/yr** net site penalty before any warehouse sublease). Eugene's EWEB hydro savings (**$0.15–1.06M/yr**) cover less than a quarter of its **$2.28–5.08M/yr** mothballed carry.
2. **Eugene's September 2026 zoning ruling blocks the obvious co-tenant for its 84 MW substation.** Sharing Eugene with an AI data center could otherwise absorb 50–80 MW of idle 115 kV capacity and most of the property tax. The City of Eugene's formal determination that **E-1 Campus Employment zoning prohibits data centers** closes that path unless the city rezones the parcel.

## Restarting a fab after one year cold vs. eighteen

A closed semiconductor plant decays nonlinearly with time. Below one year cold — particularly if maintenance crews drained or circulated water loops during receivership — most distribution piping and rotating machinery can be sanitized, resealed, and recertified. After eighteen years cold (2008–2026), mechanical obsolescence and stagnant-fluid damage turn "recommissioning" into selective greenfield replacement inside an old hull:

| Recommissioning & partitioning line (illustrative, pre-contingency) | Pocatello, ID (<1 yr cold) | Eugene, OR (~18 yrs cold) | Why 18 years cold is qualitatively different |
|---|---:|---:|---|
| **Ultra-pure water (UPW) loop & PVDF piping** | $1.5–5.0M | $8.0–22.0M | At <1 yr, HP-PVDF piping usually survives aggressive ozone/peroxide biofilm sanitization plus new RO/EDI resins, sensors, and point-of-use filters. After 18 yrs, dry-cracked gaskets, dead-leg diaphragm valves, and obsolete skids force a new right-sized UPW plant and active-zone PVDF loop. |
| **Chillers, boilers, air handlers, scrubbers & switchgear** | $2.5–8.0M | $12.0–32.0M | 1998 centrifugal chillers sized for a 120k–170k sq ft DRAM plant use phased-out refrigerants, suffer 18-yr seal/tube/control obsolescence, and surge at 15% part-load — requiring new modular chillers/MAUs and fresh EC-FFU/ULPA grids. |
| **Cleanroom partitions & unused-wing mothballing** | $2.0–5.5M | $6.0–16.0M | Pocatello's `Fab 10` is already a 40,000 sq ft room. Carving 40,500 sq ft out of Eugene's 120,000 sq ft ballroom requires full-height walls from the waffle slab across a **21-foot plenum** plus sub-fab air isolation and roof/system winterization across 1.13M sq ft. |
| **Environmental baseline (AAI / PFAS) & permits** | $1.0–3.5M | $1.5–4.5M | Both need ASTM E1527-21 Phase I/II surveys and PFAS/AWN ring-fencing; Eugene must also re-establish air and wastewater permits after an 18-year operating gap. |
| **Pre-contingency total** | **$7.0–22.0M** | **$27.5–74.5M** | — |
| **With 25–40% contingency** (matching [`used_tool_fab.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/used_tool_fab.py)) | **$8.8–30.8M** | **$34.4–104.3M** | Matches the repository's **$30–100M** cold-fab restart precedent ([`fab-deals-and-targets.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-deals-and-targets.md)) |
| **Extra physical restart schedule** | **3–6 months** *(1.5–3 mo w/ AI)* | **9–18 months** *(4.5–9 mo w/ AI)* | Chiller lead times, ballroom construction, and permit sign-offs cannot shrink much with software |

## When an oversized shell still beats a new building

Putting acquisition, cold-restart capital, build-phase carrying costs, electricity tariffs, and ten years of operating costs (discounted at **5% real**, annuity factor `7.72`) onto the same footing compares all four US facility choices for our 85-tool fab:

### A. United States, Today's Staffing (189 operating staff; base US running cost $53.5–73.8M/yr)

| Facility option | Upfront to open, $M | Annual US cost, $M/yr | Excess-shell drag, $M/yr | 10-yr total cost NPV, $M | 10-yr NPV saving vs. new | Max break-even buy price vs. new, $M |
|---|---:|---:|---:|---:|---:|---:|
| **1. New right-sized building (`55k sq ft`)** | 367–1,031 | 53.5–73.8 | 0.00 | 780–1,601 | Baseline | — |
| **2. Right-sized leased bay (`70k sq ft`, if rent is only $16–30/sq ft NNN)** | **271–804** | 54.6–75.9 | 1.12–2.10 | **693–1,389** | **+$87 to +$211M** | +$87 to +$211M *(lease cap)* |
| **3. Pocatello, ID (`554k sq ft`, <1 yr cold, mothballed)** | **292–878** | **54.0–74.4** | 0.81–1.83 | **710–1,453** | **+$70 to +$148M** | **+$78 to +$173M** |
| **4. Eugene, OR (`1.19M sq ft`, ~18 yrs cold, mothballed)** | 338–1,025 | 55.6–77.8 | 2.28–5.08 | 768–1,626 | **+$12 to −$25M** | **+$18 to −$5M** |
| *4b. Eugene donated FREE ($0), mothballed* | *332–1,005* | *55.6–77.8* | *2.28–5.08* | *762–1,606* | *+$18 to −$5M* | *+$18 to −$5M* |
| *4c. Eugene donated FREE ($0), un-mothballed* | *353–1,073* | *61.2–88.2* | *7.86–15.47* | *826–1,754* | **−$46 to −$153M** | **−$46 to −$153M** *(dowry needed)* |

*(**The leased-bay rent is a guess at ordinary industrial rent, not a cleanroom quote.** Real fitted cleanroom may cost far more. Leasing beats Pocatello only below about $39–101 per sq ft a year, and a new building below about $132–267. See [what we know about cleanroom rent](https://github.com/universalfoundries/universalfoundries/blob/main/docs/north-america-sites.md#what-does-it-cost-to-rent-cleanroom).)*

### B. United States, With AI (61–91 operating staff; base US running cost $36.2–60.5M/yr)

| Facility option | Upfront to open, $M | Annual US cost, $M/yr | Excess-shell drag, $M/yr | 10-yr total cost NPV, $M | 10-yr NPV saving vs. new | Max break-even buy price vs. new, $M |
|---|---:|---:|---:|---:|---:|---:|
| **1. New right-sized building (`55k sq ft`)** | 261–819 | 36.2–60.5 | 0.00 | 541–1,286 | Baseline | — |
| **2. Right-sized leased bay (`70k sq ft`, if rent is only $16–30/sq ft NNN)** | **190–621** | 37.3–62.6 | 1.12–2.10 | **478–1,105** | **+$63 to +$181M** | +$63 to +$181M *(lease cap)* |
| **3. Pocatello, ID (`554k sq ft`, <1 yr cold, mothballed)** | **206–678** | **36.8–61.1** | 0.81–1.83 | **490–1,151** | **+$51 to +$135M** | **+$59 to +$160M** |
| **4. Eugene, OR (`1.19M sq ft`, ~18 yrs cold, mothballed)** | 237–779 | 38.3–64.6 | 2.28–5.08 | 533–1,278 | **+$8 to +$9M** | **+$14 to +$29M** |
| *4b. Eugene donated FREE ($0), mothballed* | *231–759* | *38.3–64.6* | *2.28–5.08* | *527–1,258* | *+$14 to +$29M* | *+$14 to +$29M* |
| *4c. Eugene donated FREE ($0), un-mothballed* | *238–792* | *43.9–75.0* | *7.86–15.47* | *577–1,371* | **−$36 to −$84M** | **−$36 to −$84M** *(dowry needed)* |

*(Illustrative purchase assumptions included in rows 3 and 4: $8–25M for Pocatello and $6–20M for Eugene. "Max break-even buy price" is the purchase price at which 10-year NPV equals a brand-new 55,000 sq ft building; negative numbers mean the buyer would need an upfront cash grant/dowry on top of a free deed just to break even against building new.)*

**What this means for site selection:**

- **Carved-out leased bay (`70,000 sq ft`):** Cheapest only if rent stays near ordinary industrial levels, [which two real deals make doubtful](https://github.com/universalfoundries/universalfoundries/blob/main/docs/north-america-sites.md#what-does-it-cost-to-rent-cleanroom), and if an operating semiconductor campus will lease a 60,000–80,000 sq ft cleanroom bay with sub-fab exhaust, acid-waste treatment, and toxic-gas permits while letting us publish every process recipe openly. Standalone commercial industrial parks rarely have H-occupancy silane/chlorine bunkers or waffle sub-fabs.
- **Pocatello (`554,000 sq ft`, <1 yr cold):** Strongest standalone US brownfield fit. Even with 498,500 sq ft of unused space, `Fab 10` is already sized to our cleanroom need, the plant has been cold less than a year, and Idaho Power's tariff offsets much of the mothballed shell upkeep — preserving **$70–148M** (**$51–135M** with AI) of greenfield savings over ten years. Every extra year Pocatello sits cold without wet/inerted layup erodes that lead toward Eugene's curve.
- **Eugene (`1.19M sq ft`, ~18 yrs cold):** Built for a 30,000–50,000 wafer-a-month memory manufacturer or multi-company consortium that fills 120,000–170,000 sq ft of ballroom and draws 30–80 MW. For an 85-tool, 2.2–3.5 MW open prototype foundry, 18-year utility replacement and 1.13M sq ft of carrying costs consume virtually the entire greenfield building saving — trailing Pocatello by **$58–173M** (**$43–127M** with AI).

## Limits

- **No physical inspection or private data.** We have not walked either site, contacted ATREG or the Pocatello receiver, or seen mechanical logs, roof surveys, or Phase I/II environmental reports.
- **Layup and renovation history are unverified.** We do not know whether Pocatello's UPW loop and chillers were drained and purged during the spring 2026 shutdown, nor how much mechanical or cleanroom work Stratacache completed in Eugene between 2020 and 2025.
- **Tax and insurance figures are generic industrial ranges.** Actual Bannock County, Idaho and Lane County, Oregon industrial tax bills depend on post-sale assessed-value appeals and enterprise-zone exemptions.
- **No demolition credit modeled.** Tearing down detached older wings can cut long-term tax and insurance drag, at an upfront demolition and asbestos/chemical-decommissioning cost we have not priced.

## Run it

```bash
python3 models/brownfield_sites.py          # human-readable comparison & 10-year NPV tables
python3 models/brownfield_sites.py --json   # structured JSON output (OSM geometry, tariffs, scenarios)
```


---

<!-- Chapter 46. Could We Build in Canada or Mexico — docs/north-america-sites.md -->

# Could We Build in Canada or Mexico?

> **Status: Draft for critique (25 December 2026).** Web research and rough costs from [`models/north_america_sites.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/north_america_sites.py), done by AI. We have contacted nobody, and no fab engineer, trade lawyer or local expert has checked it.

**We have since looked harder at Mexico,** beside Malaysia: see [Malaysia or Mexico, up close](https://github.com/universalfoundries/universalfoundries/blob/main/docs/malaysia-and-mexico.md).

**The question:** we have studied [two empty fabs in the US](https://github.com/universalfoundries/universalfoundries/blob/main/docs/eugene-and-brownfield-costs.md). Is there a better place outside the US, but close by, where we can use AI freely and ship chips without heavy tariffs?

## What we found

1. **Pocatello is still the site to beat.** We found no empty 200 mm cleanroom in Canada or Mexico, so either would probably need a new building. That wipes out most of what lower pay saves.
2. **Bromont, Quebec has the best neighbors.** It has a shared 200 mm center and a working chip foundry. But a new fab there costs about the same as Pocatello, and the center's published terms do not fit an open process.
3. **Mexico is cheapest on paper at today's staffing,** but no company makes wafers there now. One [small plant](https://github.com/universalfoundries/universalfoundries/blob/main/docs/malaysia-and-mexico.md) is due to open in 2027. If AI cuts staff to 61–91, much of the saving goes.
4. **AI services work in both.** Neither country is named in the new US rule on advanced AI chips.
5. **Tariffs look manageable for 180 nm chips today,** but they changed many times in 2026.
6. **Leasing space in a working fab may not be cheap.** We had assumed ordinary industrial rent.

## The places compared

| | Bromont, Quebec | Mexico | Pocatello, Idaho |
|---|---|---|---|
| **What is there** | [C2MI](https://www.c2mi.ca/en/), a shared center with [MEMS and packaging lines on 200 mm wafers](https://www.c2mi.ca/wp-content/uploads/2018/05/Discover-C2MI.pdf). Teledyne's foundry nearby offers [MEMS, high-voltage CMOS and CCDs](https://www.c2mi.ca/en/partenaire/teledyne-dalsa/) | Chip design, packaging and testing. [No company makes wafers](https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/02/promoting-the-development-of-the-semiconductor-ecosystem-in-mexico_ab1c92e8/02c81dec-en.pdf) (OECD, 2026) | [An idle 180 nm fab](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md), probably without its tools |
| **Empty 200 mm cleanroom** | None found | None found | Yes |
| **People who know wafer fabs** | Some | Few. Motorola moved its wafer work to Asia in 1999 | Some, laid off in 2026 |
| **Power, all in** | About 5 US cents a kWh | About 11 to 12 (Monterrey) | About 7 |
| **Water** | Not checked | Scarce in the north and center (OECD) | Not checked |
| **Possible public partner** | Canada and Quebec fund C2MI | The government [hopes for a fab by 2030](https://www.gob.mx/presidencia/prensa/presidenta-claudia-sheinbaum-anuncia-creacion-del-centro-nacional-de-diseno-de-semiconductores-kutsari), owner undecided | Not checked |

Power prices are our sums from [published rates](https://calderandvale.com/en/insights/manufacturing-mexico-vs-canada-cost-2026) and assume a steady load.

**C2MI's rules clash with ours.** [It says](https://www.c2mi.ca/en/services/intellectual-property/) that it "owns all intellectual property relating to the manufacturing processes developed or operated at C2MI." We want to publish our process. We would need different terms before doing process work there. It does not say whether outsiders may install their own tools or rent space.

## What it might cost

$M, for 85 tools. "Ten years" adds the cost to open and ten years of running, at a 5% discount rate:

| | To open | Each year | Ten years | Ten years, with AI |
|---|---:|---:|---:|---:|
| **Pocatello, existing cleanroom** | 292–878 | 54–74 | 710–1,453 | 490–1,151 |
| New building in the US | 367–1,031 | 54–74 | 780–1,601 | 541–1,286 |
| New building in Quebec | 334–999 | 42–66 | 655–1,510 | 505–1,243 |
| New building in Mexico | 289–901 | 25–48 | 479–1,272 | 415–1,117 |
| *Existing cleanroom in Quebec, if one appears* | 240–758 | 42–66 | 561–1,269 | 430–1,033 |
| *Existing cleanroom in Mexico, if one appears* | 207–676 | 25–48 | 396–1,047 | 342–912 |

- **Quebec and Pocatello are too close to call.**
- **Mexico's lead is less solid than it looks.** Part of it is our budget's older assumption that a US fab costs about $9M a year more to run, apart from pay. We gave Quebec the US figure and Mexico our overseas one. That gap is a benchmark, not a quote.
- **Training is missing.** We did not price training a wafer workforce from scratch, which would raise Mexico's cost.
- **Buildings, tools and permits cost the same everywhere here.** That is a guess.
- **"With AI" means [61 to 91 staff](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai).** That is our belief, and no fab has shown it.

Pay is $75,000–105,000 a person in Quebec and $25,000–45,000 in Mexico, with benefits. These are our guesses from [Canadian manufacturing pay](https://calderandvale.com/en/insights/manufacturing-mexico-vs-canada-cost-2026) and [Mexican engineers' salaries](https://www.salary.com/research/mx-salary/benchmark/electronics-engineer-ii-salary/mx/guadalajara), raised for experienced staff.

## Using AI there

- **Cloud AI is available.** [Anthropic](https://www.anthropic.com/supported-countries), [OpenAI](https://developers.openai.com/api/docs/supported-countries) and [Google](https://aistudio.google.com/docs/available-regions) all list Canada and Mexico. They also list Malaysia, Singapore, Thailand, Taiwan, South Korea and Japan.
- **Buying AI servers is harder in parts of Southeast Asia.** Since 19 November 2026, [a US rule](https://www.gtlaw.com/en/insights/2026/11/bis-interim-final-rule-targets-remote-access-to-advanced-semiconductors-rescinds-ai-diffusion-rule) requires a license to send advanced AI chips to Indonesia, Malaysia, Singapore, Thailand or Brazil. There is an exception for users with a US headquarters or parent, which might cover a US nonprofit. The list can grow.
- **Our main budget assumes Southeast Asia,** so this matters for the main plan too.

## Tariffs into the US

| | Canada | Mexico |
|---|---|---|
| **The 50% tariff on listed Canadian goods** | Applies [even to goods that qualify under the USMCA trade deal](https://www.everycrsreport.com/reports/R49349.html). Chips (8541, 8542) and chipmaking tools (8486) are **not** on the [official August list](https://content.govdelivery.com/attachments/USDHSCBP/2026/08/21/file_attachments/3754630/Section%20338%20Canada%20HTS%20LIST%20Final.pdf). It has changed since, and we have not checked every change | Does not apply |
| **The 25% chip tariff** | [Covers certain advanced chips](https://globaltaxnews.ey.com/news/2026-0209-us-section-232-proclamation-imposes-25-percent-tariff-on-certain-semiconductors), not chips like ours as we read it. It could widen | The same |
| **USMCA trade deal** | In force, but the US [declined to extend it](https://micromex.com/usmca-joint-review-2026/) in July 2026, so it is reviewed every year | The same. Goods that qualify enter free |

A US fab avoids these tariffs on chips for US customers. It would still pay any tariffs on imported tools, and foreign customers could face their own. We have not checked either.

## What does it cost to rent cleanroom?

Our [earlier study](https://github.com/universalfoundries/universalfoundries/blob/main/docs/eugene-and-brownfield-costs.md) said a leased bay would be cheapest, at $16–30 per square foot a year. That is a guess at ordinary industrial rent. Two real deals suggest that fitted cleanroom costs more:

- **Micron at Wolfspeed, New York, December 2026.** [Micron paid $275M up front](https://www.sec.gov/Archives/edgar/data/0000895419/000119312526500457/d77365d8k.htm) for about 40,000 square feet of cleanroom for five years, plus about 23 acres of land for far longer. It covers ground rent and shared running costs. If it were all for the cleanroom, that is $1,375 per square foot a year. It was part of a $600M partnership, so treat it as a ceiling, not a price.
- **A customer at SkyWater, Minnesota, 2020.** It leased part of the fab for its own equipment for [about $21M over 4.5 years](https://www.sec.gov/Archives/edgar/data/0001819974/000181997426000014/skyt-20260329.htm). The filing gives no area that we found.

**At today's staffing, a leased bay beats Pocatello only below about $39–101 per square foot a year.** It beats a new US building below about $132–267. So we should not call leasing the cheapest choice until someone quotes a rent.

## What we suggest

1. **Keep Pocatello as the lead site.** The first question there is still who owns it and what is left inside.
2. **Treat C2MI as a possible partner, not a home.** It could package chips or make MEMS parts for us, under terms that leave our process open.
3. **Watch Mexico's plan for a public fab.** If the government wants a partner for an open 180 nm fab, that would change the picture. Without one, we would not go first.
4. **Ask any working fab three things before leasing:** the rent with gas, water and waste included, whether we can run our own tools, and whether we can publish everything.

## Limits

- **"None found" is not proof.** Fab sales and spare cleanroom are often private.
- **We did not study specific plots, taxes, grants, permits or building costs.**
- **C2MI's brochure is from about 2018.** Its equipment and rules may have changed.
- **Trade rules change quickly.** Check them again, with a trade lawyer, before any decision.

## Run it

```bash
python3 models/north_america_sites.py
python3 models/brownfield_sites.py     # section 5 has the break-even rents
```


---

<!-- Chapter 47. Idaho, Southeast Asia or India — docs/where-to-build.md -->

# Idaho, Southeast Asia or India?

> **Status: Draft for critique (25 December 2026).** Web research and rough costs from [`models/north_america_sites.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/north_america_sites.py), done by AI. We have contacted nobody. We have not chosen a place, so this gives the best case for each.

**The question:** our [main budget](https://github.com/universalfoundries/universalfoundries/blob/main/docs/public-fab-budget.md) assumes Southeast Asia, but our [best building lead](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md) is in Pocatello, Idaho. India is another serious option. What does each choice really trade?

**Our planning case is that AI does most of the desk work and robots load the tools.** The repair and safety people stay. That means [61 to 91 staff](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai), not 189. We used to plan on 19, which is not practical. Today's staffing is shown as the fallback.

## What we found

1. **With AI, Idaho costs about $40–70M more than Southeast Asia over ten years.** That is for a new building in Asia, because we found no empty one. It is about $4–7M a year.
2. **If the AI savings come only after we open, the gap grows** to about $110–120M, or about $160M if they take five more years.
3. **If they never come, Idaho costs about $200M more.**
4. **Only Idaho has a building we can point to.** We found no empty 200 mm cleanroom in Southeast Asia or India, though [one large plant in Malaysia](https://github.com/universalfoundries/universalfoundries/blob/main/docs/malaysia-and-mexico.md) wants someone to share or buy it. If the right space appeared, Asia would win on cost.
5. **India's largest chip grant is not open to a fab like ours.** It asks for 300 mm wafers and at least 40,000 wafers a month. We plan about 300 a month on 200 mm wafers.
6. **India already runs a public 180 nm line.** It could be a rival or our best partner.
7. **The big US tax credit is about to close.** It needs construction to begin by 31 December 2026, and we cannot do that.

## Side by side

| | Pocatello, Idaho | Southeast Asia (Malaysia first) | India |
|---|---|---|---|
| **Building** | [Idle 180 nm fab](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md), probably without its tools | None found; assume new | None found; assume new |
| **Chip workers** | About 342 laid off in 2026. A small town | Deepest: Malaysia has several working 200 mm fabs | Many engineers and designers. Few have run a wafer fab, but that is growing |
| **Pay assumed, with benefits** | $135,000 | $40,000 | $20,000–40,000 (our guess) |
| **Cloud AI** | Yes | [Yes](https://www.anthropic.com/supported-countries) | Yes |
| **Buying advanced AI servers** | No export license | [US license needed](https://www.gtlaw.com/en/insights/2026/11/bis-interim-final-rule-targets-remote-access-to-advanced-semiconductors-rescinds-ai-diffusion-rule) for Malaysia, Singapore, Thailand and Indonesia, with an exception that might cover a US nonprofit | Not named in that rule |
| **Tariffs on chips sold to the US** | None | Malaysia's minister saw [no sign of a chip tariff](https://borneobulletin.com.bn/malaysias-semiconductor-exports-to-us-remain-exempt-from-tariffs/) in October. Could change | An [interim deal at 17%](https://www.econiti.org/daily-news/2026-12-15/2026-12-15-india-us-interim-trade-deal-17-percent-tariff/) for covered goods was reached on 14 December. We do not know how chips are treated |
| **Public money** | [35% US tax credit](https://uscode.ecfr.io/title/26/section/48d), about to end | [Tax breaks](https://wpf.com.my/articles/nif-semiconductor-companies/), worth little to a nonprofit | [Large, but aimed at far bigger fabs](https://www.prameyanews.com/semicon-20-sets-investment-thresholds-offers-40-fab-subsidy-rs-15-crore-startup-funding) |

## What it might cost

$M, for 85 tools. "Ten years" adds the cost to open and ten years of running, at a 5% discount rate:

| | **Ten years, with AI** | Ten years, today | To open, today | Each year, today |
|---|---:|---:|---:|---:|
| **Pocatello, existing cleanroom** | 490–1,151 | 710–1,453 | 292–878 | 54–74 |
| New building in Southeast Asia | 418–1,112 | 504–1,259 | 297–895 | 27–47 |
| New building in India | 407–1,112 | 464–1,259 | 286–895 | 23–47 |
| *Existing cleanroom in Southeast Asia, if one appears* | 345–908 | 420–1,035 | 213–671 | 27–47 |
| *Existing cleanroom in India, if one appears* | 335–908 | 382–1,035 | 204–671 | 23–47 |

The cost to open is close in both places at today's staffing. The difference is mostly in running costs, so it depends on staff:

| Staff running the fab | Southeast Asia, compared with Pocatello | India, compared with Pocatello |
|---:|---:|---:|
| **61 (AI, smaller crew)** | $4–72M cheaper | $4–82M cheaper |
| **91 (AI, larger crew)** | $38–99M cheaper | $38–116M cheaper |
| 126 | $84–134M cheaper | $84–158M cheaper |
| 189 (today) | $193–205M cheaper | $193–246M cheaper |
| *19 (later goal, if robots can repair tools)* | *$36M cheaper to $39M dearer* | *$39M cheaper to $39M dearer* |

That table assumes the build speeds up as well. The main table pairs the smaller crew with our low costs and the larger with our high ones, which gives $38–72M.

### If the AI savings come late

Here the fab is built at today's pace, and the smaller crew comes later. Ten-year cost of Pocatello, compared with a new building in Southeast Asia:

| Smaller crew starts | Pocatello costs more by |
|---|---:|
| On opening day | $112–121M |
| 2 years after opening | $134–139M |
| 5 years after opening | $162–164M |
| Not within ten years | $193–205M |

Robots that can also repair tools would cut the gap further. To be ready for them, we wrote [design rules for a robot-ready fab](https://github.com/universalfoundries/universalfoundries/blob/main/docs/robot-ready-fab.md).

- **These gaps are smaller than our uncertainty.** Each total could be off by hundreds of millions of dollars.
- **Part of the gap is an old benchmark.** Our budget assumes a US fab costs about $9M a year more, apart from pay. Without that, Asia's lead at today's staffing falls to about $92–121M.
- **Buildings, tools and permits cost the same everywhere here.** New buildings in Asia are probably cheaper, which would help Asia.
- **Pocatello's figures include a guessed purchase price and restart cost.** Nobody has inspected it.
- **No fab has shown the AI savings.** Robot prices are not included. At [about $4M at most](https://github.com/universalfoundries/universalfoundries/blob/main/docs/robot-ready-fab.md) for loading, they are small beside these totals.

## The best case for each

**Idaho.** There is a real 180 nm building, already sized for us, in a town that wants it reopened. AI servers need no export license, and chips for US customers pay no import tariff. With AI it costs about $4–7M a year more than a new building in Asia, which real quotes for power, taxes and upkeep could shrink or widen.

**Southeast Asia.** It has people who run 200 mm fabs today, along with suppliers and repair shops. That is the scarcest thing for a new team with old tools. It also stays affordable if the AI savings never come, which makes it the safer bet on cost.

**India.** It has a huge number of chip designers and students, and a government that pays for chips. [SCL Mohali](https://aitecharchive.com/articles/semiconductor-laboratory-india-scl-mohali-4500-crore-180nm-upgrade) already makes 180 nm chips on 200 mm wafers and has run [122 student designs from 46 institutions](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jan/doc2026117760001.pdf). An agreement to share an open process and design kit there might reach users years before our own fab.

## Public money, more closely

**India**
- [The 40% fab grant](https://www.prameyanews.com/semicon-20-sets-investment-thresholds-offers-40-fab-subsidy-rs-15-crore-startup-funding) needs 300 mm wafers, 40,000 wafers a month, ₹20,000 crore of investment and ₹7,500 crore of past yearly revenue. We meet none of these.
- A 35% grant for sensor, power and similar fabs needs at least 500 wafers a month and ₹200 crore of revenue. We would miss both as planned.
- **Research support of up to 75% is the one to ask about.** We could not find who may apply.
- Gujarat [adds up to 30%](https://engineering.industry-report.net/2026/12/18/viksit-gujarat-semiconductor-policy-2-0-capex-support-land-power/) on top of central support. If we cannot get the first, we probably cannot get the second.
- Used tools may need [about 80% of their life left](https://carnegieendowment.org/india/research/2025/10/revisiting-the-usage-of-refurbished-equipment-in-indias-semiconductor-ecosystem) to count under older rules. Most of ours would be over 20 years old.

The thresholds come from one press report. The official documents would not open for us.

**United States**
- The [35% credit](https://uscode.ecfr.io/title/26/section/48d) covers only property whose construction begins by 31 December 2026. A [Senate bill](https://www.govinfo.gov/bulkdata/BILLS/119/2/s/BILLS-119s5809is.xml) would extend it to 2031. We found no sign that it has passed.
- Even then, **the price of a used tool or an old building would not count.** Money we spend ourselves to recondition them [could](https://www.govinfo.gov/content/pkg/FR-2024-10-23/pdf/2024-23857.pdf). Every $100M that counted would be worth $35M.
- We did not find a clear answer on whether a nonprofit can receive it as cash. A tax lawyer should say.
- We have not yet found what Idaho or Pocatello would offer.

## What would change our minds

| If we learned that… | It points to |
|---|---|
| Pocatello's cleanroom is badly decayed, polluted or no longer for sale | Asia |
| The US credit is extended and a nonprofit can use it | Idaho |
| An Asian fab would lease us space and let us publish everything | That country |
| Malaysia will not let us import [tools over five years old](https://github.com/universalfoundries/universalfoundries/blob/main/docs/malaysia-and-mexico.md#the-five-year-rule) | Idaho, or another Asian country |
| India's research support is open to us, or SCL wants an open process | India, at least as a partner |
| Our first pilots show that AI does not cut staff much | Asia |
| The US widens its license rule or its chip tariffs | Idaho |

## What we suggest

1. **Do not pick a country yet.** Nothing we are doing now depends on it. The open process, the design kit and the models work anywhere.
2. **Show Idaho beside Southeast Asia in the budget,** so nobody mistakes the cheaper number for our only plan.
3. **Settle Pocatello first.** Who owns it, what is inside, and what condition is it in? It is the only real building we have, and those answers could end its case or make it.
4. **Talk to SCL Mohali about the open process,** whatever we decide about the fab.
5. **Ask one experienced person in each place** to attack this page.

## Limits

- **"None found" is not proof.** Spare fabs are often sold privately.
- **"Southeast Asia" is mostly Malaysia here.** We did not study Vietnam, Thailand or the Philippines.
- **We left out** local taxes, land, power prices in Asia, water, earthquakes, shipping times, visas, and how freely we could publish.
- **Trade and grant rules change quickly.** Check them again before any decision.

See also [what it takes to break even in Pocatello (and what would force us overseas)](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-breakeven.md), [Malaysia or Mexico, up close](https://github.com/universalfoundries/universalfoundries/blob/main/docs/malaysia-and-mexico.md), [Canada and Mexico](https://github.com/universalfoundries/universalfoundries/blob/main/docs/north-america-sites.md) and [the two empty US fabs](https://github.com/universalfoundries/universalfoundries/blob/main/docs/eugene-and-brownfield-costs.md).

## Run it

```bash
python3 models/north_america_sites.py
```


---

<!-- Chapter 48. Malaysia or Mexico, Up Close — docs/malaysia-and-mexico.md -->

# Malaysia or Mexico, Up Close

> **Status: Draft for critique (25 December 2026).** Web research and rough costs from [`models/north_america_sites.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/north_america_sites.py), done by AI. We have contacted nobody, and no local expert, trade lawyer or fab engineer has checked it. We checked the points marked ✓ in the official text ourselves.

**The question:** Malaysia and Mexico both look cheaper than [Pocatello, Idaho](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md). Could we really build our [85-tool fab](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md) in either one, and where?

## What we found

1. **Malaysia is the stronger place for a fab.** It has several working 200 mm fabs, so it has the repair people, suppliers and services we need.
2. **Mexico is the stronger place for easy rules, but it lacks people.** Used tools enter free of duty, and AI servers need no US license. But no 200 mm fab runs there.
3. **We found no empty 200 mm cleanroom ready for us in either.** One large plant in Malaysia is looking for someone to share or buy it.
4. **They cost about the same.** Each is about $415M to $1.1B over ten years with AI, for a new building. Local pay hardly changes that.
5. **One Malaysian rule could stop us.** It limits some used equipment to five years old, and our tools are 20 or more. We cannot tell if it covers fab tools.
6. **Neither beats Pocatello yet.** Pocatello costs about $35–75M more over ten years, but it has a building.

## Side by side

| | Malaysia | Mexico |
|---|---|---|
| **Working wafer fabs** | At least five companies, including 200 mm at [SilTerra](https://theedgemalaysia.com/node/826590), [X-FAB](https://smttoday.com/2025/09/16/x-fab-opens-new-cleanroom-at-its-malaysian-site/) and [Infineon](https://www.infineon.com/assets/row/public/documents/corporate/media-book-kulim-3.pdf) | None yet. [QSM](https://expansion.mx/carrera/2026/12/11/alejandro-franco-qsm-semiconductores-mexico) ✓ is moving a small California plant to Querétaro |
| **Importing 20-year-old tools** | **Unclear** (see below) | No duty on chipmaking tools ([tariff law](https://www.diputados.gob.mx/LeyesBiblio/pdf/LIGIE_2022.pdf) ✓). The [permit list](https://www.snice.gob.mx/~oracle/SNICE_DOCS/ACUERDO-REGLAS-SE-02ABRIL2026-BIBLIOTECA_20260520-20260520.pdf) does not name them |
| **Buying advanced AI servers** | US license, [except for buyers with a US headquarters or US parent](https://www.govinfo.gov/content/pkg/FR-2026-11-19/html/2026-23529.htm) ✓. It does not mention nonprofits | Not named in that rule |
| **US tariff on our chips today** | None that we found | None that we found |
| **What could change that** | A [new tariff of up to 18%, or 25% if talks fail](https://www.govinfo.gov/content/pkg/FR-2026-12-03/pdf/2026-24542.pdf). Chips and chipmaking tools are on its exemption list ✓ | The US [ruled against Mexico's factory policies](https://ustr.gov/about/policy-offices/press-office/press-releases/2026/december/ustr-makes-determinations-section-301-investigation-mexico-relating-structural-excess-capacity-and) ✓ in December. No tariff is set |
| **Power, all in** | About 11.5 US cents a kWh | About 10 to 12, or 8 in Baja California, where the grid is weak |
| **Pay with benefits** | About $9,000–26,000 for local staff | About $13,500–32,000 |
| **Owning a fab** | [100% foreign ownership allowed](https://mida.gov.my/setting-up-content/equity-policy-protect-foreign-investment) | A foreign nonprofit can own a Mexican company |
| **Main local worries** | Water in Penang and Kulim, and rivals for technicians | Slow power connections, water in the north, and crime |

Pay figures come from public job sites, not from fabs, so they are weak. We use $25,000–40,000 a person for Malaysia and $25,000–45,000 for Mexico, because we need senior people.

## What it might cost

$M, for 85 tools, with [61 to 91 staff](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai). "Ten years" adds the cost to open and ten years of running, at a 5% discount rate:

| | To open | Each year | Ten years |
|---|---:|---:|---:|
| New building in Malaysia | 250–779 | 21–43 | 415–1,112 |
| New building in Mexico | 250–780 | 21–44 | 415–1,117 |
| *Existing cleanroom in Malaysia, if one appears* | 177–574 | 21–43 | 342–908 |
| *Existing cleanroom in Mexico, if one appears* | 177–575 | 21–44 | 342–912 |
| **Pocatello, existing cleanroom** | 206–678 | 37–61 | 490–1,151 |

- **A cleanroom is worth far more than cheap labor.** An existing one saves about $70–200M. Halving local pay would save about $1–2M a year.
- **Buildings, tools and permits cost the same everywhere here.** That is a guess.
- **Training is not included.** It would cost more in Mexico.

## Malaysia: where exactly

1. **Kulim 2, a shared corner.** This is a new 200 mm LED plant in Kulim that ams OSRAM no longer fully needs.
   - In November its finance chief said they want "[either to share it or to sell it](https://stockanalysis.com/quote/swx/AMS/transcripts/778968-q3-2026-fixed-income/)". Nothing is ready to sign, and he hopes to finish in 2027.
   - Pension funds [own the building](https://www.digitalnewsasia.com/business/after-losing-major-customer-osram-scales-back-micro-led-dream-sell-plant-malaysia-owned-pnb). The lease is a [€457 million liability](https://inside.lighting/news/26-11/samsung-pays-60-premium-ams-osram-stake), so the whole plant is far beyond us.
   - Samsung has reserved some of its capacity. Nobody has said the building could be divided.
2. **MIMOS, for early experiments.** This government lab in Kuala Lumpur has [most of a 200 mm tool set](https://www.mimos.my/wafer-fabrication-prototyping/) and [takes outside users](https://www.mimos.my/services/shared-facilities/). It also [put some fab equipment up for disposal](https://www.mimos.my/mf-cb1-s-2026-d-disposal-of-wafer-fab-assets-4-based-on-as-is-where-is-basis-for-mimos-berhad/) ✓ in April 2026. We found no rules on who owns processes developed there.
3. **Kulim Hi-Tech Park, a new or converted building.** It has [four wafer fabs and its own power provider](https://www.khtp.com.my/wp-content/uploads/2026/09/KHTP-Company-Profile-July-2026.pdf). Its next phase has no completion date.

**A good technical partner:** Universiti Sains Malaysia, whose chip design center [runs designs at SilTerra](https://www.silterra.com/news/announcements/silterra-signs-collaboration-agreement-ca-with-universiti-sains-malaysia-usm-through-the-center-of-excellence-for-microelectronics-design-collaboration-cedec/) on 180 nm.

### The five-year rule

Malaysia's environment department [says](https://www.doe.gov.my/wp-content/uploads/2021/09/1.-Guidelines-for-the-Transboundary-Movement-of-Used-Electrical-and-Electronic-in-Malaysia.pdf) ✓ that imported used electrical and electronic equipment must be five years old or less.

- **It may not cover us.** Its definitions of reuse, repair and refurbishment speak only of "computing equipment".
- **But it does not exclude us.** The policy itself says "equipment", with no list and no exception for factory machines.
- **The trade ministry also has a five-year limit,** for heavy machinery. A [freight company](https://dnelogistics.com.my/importing-used-machinery-malaysia.html) says it covers cranes and vehicles, and most other machines need no approval.
- **There may be a route.** MIMOS has [asked for bids on a refurbished wafer bonder](https://www.mimos.my/mf-cb1-trd-2025-provision-of-supply-delivery-installation-testing-commissioning-and-acceptance-of-one-1-unit-of-refurbished-wafer-bonding-system-for-mimos-berhad/).

**We need a written answer before spending anything in Malaysia.**

## Mexico: where exactly

1. **Puebla, as a research partner.** The national lab INAOE has a [small 6-inch line, mostly donated by Motorola](https://www-elec.inaoep.mx/~jmolina/2010_Laboratorio%20Nacional%20de%20Nanoelectronica.pdf). That description is from 2010. It also hosts the government's [new chip test lab](https://inaoe.gob.mx/noticias/?anio=2026&noticia=1494).
2. **Querétaro, for users and neighbors.** The research center CIDESI helps run [shared wafers of student designs, made in Mexico](https://microfabmx.com/en-cidesi-impulsamos-la-segunda-edicion-del-proyecto-oblea-multiproyecto/). QSM's plant will be nearby. It has slipped to the first half of 2027.
3. **Infineon's Tijuana plant, if it is sold.** Infineon is [moving production out over the next few years](https://evertiq.com/design/2026-06-08-infineon-to-transfer-backend-production-out-of-tijuana-over-coming-years). The plant packages and tests chips and never made wafers. Tijuana gets [about 90% of its water](https://zetatijuana.com/2026/11/tijuana-cuando-el-agua-se-convierte-en-presion-diplomatica/) from the shrinking Colorado River.

**The government's own fab is still an idea.** Its chip program, [Kutsari](https://kutsari.innovabienestar.mx/), trains designers. We found no fab budget, site, wafer size or technology.

**Chips made there should count as Mexican** under the US trade deal, because the rule asks for [no change of tariff class](https://ustr.gov/sites/default/files/files/agreements/FTA/USMCA/Text/04-Rules-of-Origin.pdf) ✓. That is our reading. Only US customs can confirm it. The US [declined to extend the deal](https://ustr.gov/about/policy-offices/press-office/press-releases/2026/july/ambassador-greer-issues-statement-usmca-joint-review) in July 2026, but it stays in force.

**Two smaller costs:** import sales tax is 16%, which can be credited with the right certificate. The working week also falls from 48 hours to [40 by 2030](https://www.diputados.gob.mx/LeyesBiblio/legis/reflxvi/096_LFT_01may26.doc), so round-the-clock shifts will need about 20% more people.

## What we suggest

1. **Keep Pocatello first, and Malaysia as the backup.** Mexico is a partner, not a first site.
2. **Get two answers from Malaysia first.** May we import 20-year-old fab tools to use ourselves? Would Kulim 2 or anyone else rent us 40,000 square feet and let us publish our process? A no to the first ends the case.
3. **Offer [UF180](https://github.com/universalfoundries/uf180), our open design kit, to partners later.** The university in Penang and the shared-wafer program in Mexico look like the best fits.
4. **Use a normal company owned by the nonprofit** in either country. Selling chips could cost a charity its tax status in Mexico, and Malaysia's nonprofit form is slow to approve.

## Limits

- **"None found" is not proof.** Spare fabs are often sold privately.
- **Not settled:** Malaysia's limits on toxic gases, real pay inside fabs, water prices in Kulim, and power connection times in Mexico.
- **Some sites refused our tools,** including the US State Department and Malaysia's trade ministry. We did not work around them.
- **Trade rules change quickly.** Two of the US actions here are less than a month old.

See also [Idaho, Southeast Asia or India](https://github.com/universalfoundries/universalfoundries/blob/main/docs/where-to-build.md) and [Canada and Mexico](https://github.com/universalfoundries/universalfoundries/blob/main/docs/north-america-sites.md).

## Run it

```bash
python3 models/north_america_sites.py
```


---

<!-- Chapter 49. What It Takes to Break Even in Pocatello — and What Would Force Us Overseas — docs/pocatello-breakeven.md -->

# What It Takes to Break Even in Pocatello — and What Would Force Us Overseas

> **Status: Draft for critique (25 December 2026).** Decomposes the annual operating gap and opening-capital gap at [Pocatello, Idaho](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md) against [Kulim, Malaysia](https://github.com/universalfoundries/universalfoundries/blob/main/docs/malaysia-and-mexico.md) under our [61–91 person AI crew by role](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai), tests discounted and donated 200 mm equipment, and sets explicit go/no-go thresholds for staying in the United States versus moving overseas, from [`models/pocatello_breakeven.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/pocatello_breakeven.py). Public sources and explicit assumptions only ([`SCOPE.md`](https://github.com/universalfoundries/universalfoundries/blob/main/SCOPE.md)); no fab engineer, tax lawyer, or Bannock County assessor has checked it.

**The question:** once we replace our old 19-person `10×` staffing guess with a realistic **61–91 person AI crew** (keeping tool-repair and gas-safety technicians on every shift), our default model puts Pocatello at **$36.8–$61.1M a year** to run — leaving even our strongest product-ladder sales case **$5.0M a year short at the low end and $29.4M short at the high end** ([`product-ladder.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/product-ladder.md)). What would actually have to change to reach a break-even operating point in Idaho, how much do discounted or donated tools help, and if we ultimately have to go overseas, **what exact numbers will tell us Pocatello could not work?**

## What we found

1. **About $8.0–$9.3M a year of Pocatello's apparent deficit is coastal/big-fab benchmark padding, not Idaho reality.** Our default US budget inherits `$135,000` coastal fab pay and `$24.0–$39.3M/yr` of non-staff fixed cost backed out of a 5,000-wafer-a-month commercial US foundry (`+$8.7M/yr` above Southeast Asia before counting a single salary). Yet at 300–375 wafers a month, Pocatello's [Idaho Power Schedule 19](https://www.idahopower.com/accounts-service/understand-your-bill/pricing/idaho-pricing/business/schedule-19/) electricity (**7.1–7.5 ¢/kWh**) is **cheaper than Malaysia's 11.5 ¢/kWh industrial tariff** ([`malaysia-and-mexico.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/malaysia-and-mexico.md)), [2025 Idaho Department of Labor OEWS wages for Pocatello](https://lmi.idaho.gov/wp-content/uploads/2025/08/Pocatello_ID_2025.pdf) put our role-weighted 61–91 crew at **$102–$119k loaded**, and [Idaho's cleanroom sales-tax exemption (§ 63-3622NN)](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH36/SECT63-3622NN/) plus 501(c)(3) / [county property-tax exemption (§ 63-602NN)](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH6/SECT63-602NN/) and subleasing the detached southeast warehouses bring Pocatello's bottom-up running cost down to **$27.5–$53.1M/yr** — leaving a **true structural US gap of +$6.1–$9.9M/yr** over Malaysia (`$21.4–$43.2M/yr`).
2. **Donated or discounted 200 mm tools cut opening capital by $15–$86M (making Pocatello cheaper to open than a new building in Malaysia), but barely move yearly running costs.** Keeping capital and yearly costs strictly separate: 80% donated US IDM wafer tools and donor carcasses cut Pocatello's opening budget (including [deep spares](https://github.com/universalfoundries/universalfoundries/blob/main/docs/spare-parts.md)) from **$209–$688M** to **$194–$640M** (**−$15–$48M**), and if ~35% of tools (~30 machines) are still hooked up inside `Fab 10` from receivership, skipping `$250–500k/tool` rigging and hookup drops opening to **$180–$602M** (**−$29–$86M**, below Malaysia's `$250–$779M` new-building cost). Because used tools are a small slice of capital and ongoing pump/laser/quartz rebuilds still cost cash, donated tools trim annual running cost by **at most $0.5–$1.4M/yr** (and we count **$0/yr** in our main operating table).
3. **At the low end of bottom-up Idaho costs ($27.5M/yr), Pocatello reaches operating break-even at 360 runs/yr and 70% fill — either on our current 10-wafer standard plan at $3,000 a full tile (+$3.2M/yr) or on the 5-wafer / 20-COB product ladder at $2,500–$3,000 (+$2.0–$11.1M/yr) — while keeping $500 quarter tiles, $100 student boards, and 2,160 free open-experiment tiles/yr untouched.** `$3,000` for a 30-day full tile is still less than a third of the `$9,750–$15,000` price of 4-to-9-month commercial 180/130 nm shuttles ([`ecosystem.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ecosystem.md)).
4. **Pocatello does NOT break even if demand stalls at mid-ramp (240 runs/yr, 55% fill: −$12 to −$41M/yr), if old tools force 189 staff (+$14.5–$15.0M/yr payroll penalty vs. Malaysia), if non-staff upkeep lands at the high end ($53.1M/yr), or if private investors require capital payback (+$23–$89M/yr).** Clearing the 91-staff high-end floor without raising student/maker prices would require **$14.6–$23.5M/yr in net margin from US research contracts** (such as DoE / Idaho National Laboratory, NSF, or NASA open-process awards) — an unproven revenue stream that exists only in the US, and whose absence would point us to Malaysia.

---

## 1. Separating Real US Costs From 5,000-WSPM Benchmark Padding

Why does our default model charge Pocatello **$36.8–$61.1M a year** against **$21.4–$43.2M a year** for a new building in Malaysia (`61` staff at the low end, `91` at the high end)? Putting every line side by side exposes two very different gaps:

| Annual operating cost bucket (`61` low / `91` high AI crew) | Malaysia (`new building`) | Pocatello (`default model`) | Pocatello (`bottom-up Idaho`) | Where the bottom-up Idaho figure comes from |
|---|---:|---:|---:|---|
| **Loaded pay per person** | $25–$40k | $135k | **$102–$119k** | [2025 Idaho Dept. of Labor OEWS for Pocatello MSA](https://lmi.idaho.gov/wp-content/uploads/2025/08/Pocatello_ID_2025.pdf) (`SOC 17-3023` electronics techs `$81.0k` mean / `$92.5k` 75th pct; `SOC 49-9041` mechanics `$65.5k` / `$78.3k`; `SOC 49-9021` HVAC/chillers `$54.5k`; `SOC 17-2112` engineers `$110.7k` / `$135.4k`) × ~1.32 benefits/shift load across the [61–91 role mix](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai) |
| **Staff payroll (61–91 staff)** | $1.5–$3.6M | $8.2–$12.3M | **$6.2–$10.9M** | Saves **$2.0M/yr** (61 staff) to **$1.4M/yr** (91 staff at 75th-pct wages) versus coastal `$135k` |
| **Non-staff fab fixed (before grid Δ)** | $15.3–$30.5M | $24.0–$39.3M | **$17.2–$33.8M** | Default adds `+$8.7M/yr` from a 5,000-WSPM US foundry benchmark ([`economics-benchmarks.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/economics-benchmarks.md)). Bottom-up keeps `+$2.2–$3.8M/yr` for higher US insurance, RCRA hazmat disposal, and vendor day rates, less `$0.25–$0.55M/yr` from [Idaho Code § 63-3622NN](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH36/SECT63-3622NN/) (6% cleanroom sales-tax exemption) |
| **Electric tariff Δ vs. US industrial ref** | +$0.6M to −$0.0M | −$0.3M to −$1.2M | **−$0.3M to −$1.2M** | Idaho Power Schedule 19 (**7.1–7.5 ¢/kWh**) saves **$0.8–$1.2M/yr** against Malaysia's TNB medium-voltage rate (**11.5 ¢/kWh**, [`malaysia-and-mexico.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/malaysia-and-mexico.md)) at 19.3–30.7 GWh/yr |
| **Excess-shell carry (498,500 sq ft unused)** | $0 | $0.81–$1.83M | **$0.28–$0.68M** | 501(c)(3) / Bannock County [Idaho Code § 63-602NN](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH6/SECT63-602NN/) property-tax exemption + subleasing the 100,000 sq ft detached SE warehouses ([`eugene-and-brownfield-costs.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/eugene-and-brownfield-costs.md)) |
| **Tool replacement ($2–5M) + open team ($2–4M)** | $4.0–$9.0M | $4.0–$9.0M | **$4.0–$9.0M** | Kept identical across all three columns so capital tool donations are not double-counted in opex |
| **Total annual running cost** | **$21.4–$43.2M** | **$36.8–$61.1M** | **$27.5–$53.1M** | **Removes $8.0–$9.3M/yr of benchmark padding; +$6.1–$9.9M/yr real US premium remains** |

**What this means:** Pocatello is genuinely more expensive to run than Malaysia — by **+$6.1–$9.9M a year** once both run a 61–91 person AI crew, almost entirely because US repair technicians earn `$102–$119k` loaded instead of `$25–$40k` and US liability/hazmat services cost more. That `$6–$10M/yr` gap is real, understandable, and small enough to test against concrete revenue and equipment levers.

---

## 2. Discounted & Donated Equipment: Big Opening Relief, Small Yearly Relief

Staying in the United States makes discounted or donated equipment **substantially easier to secure** than shipping 20-year-old tools overseas, for three concrete legal and logistical reasons:

1. **Zero export-control or foreign age-cap friction:** Transferring used 200 mm KrF scanners, high-current implanters, and plasma etchers from a retiring US IDM line (TI, Intel, NXP, onsemi, Analog Devices, Microchip) to a domestic 501(c)(3) in Idaho requires **no BIS EAR export license** and faces **no 5-year used-equipment import restriction** like Malaysia's DOE rule ([`malaysia-and-mexico.md#the-five-year-rule`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/malaysia-and-mexico.md#the-five-year-rule)).
2. **Tax treatment differs sharply between old IDM tools and new OEM hardware:** Under [26 U.S.C. § 170(e)(4)](https://www.law.cornell.edu/uscode/text/26/170), C-corporations donating *newly manufactured* scientific research equipment (<2 years old, original use with the donee) get an enhanced deduction up to **2× cost basis** — **strictly provided the research takes place within the United States**. That helps us solicit OEM educational discounts or donations on new `Bay 0` mask/inspection subsystems, OES/RF sensor kits, and cleanroom robots. By contrast, 20-year-old used IDM wafer tools already have a **$0 depreciated tax basis**, so US IDMs donate or deep-discount them to avoid `$15–$50k/tool` decommissioning, rigging-out, storage, and auction fees while gaining open-PDK and workforce-training value.
3. **In-place tools inside `Fab 10` save the $250–$500k/tool hookup bill too:** As [`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md) showed, moving and hooking up 85 tools (`$21–$42M` before contingency) costs more than buying them (`$10–$32M`). If even a third of our 85 tools (~30 machines — wet benches, furnaces, tracks, metrology, scrubbers not pulled under Macquarie's lease order, [`pocatello-site.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/pocatello-site.md)) remain installed inside `Fab 10`, we save purchase, rigging, and toxic-gas/exhaust hookup together.

Effect on Pocatello's opening budget (including [Strategy B donor carcasses & module pool](https://github.com/universalfoundries/universalfoundries/blob/main/docs/spare-parts.md), `$3.1–$9.6M` with contingency), keeping opening capital strictly separate from base annual operating cost:

| Equipment-sourcing tier at Pocatello (61–91 AI crew) | Opening budget *(w/ deep spares)* | Upfront capex saved vs. `E0` | Implied 10-yr capital charge `@ 5%` *(if unsubsidized)* | Optional yearly replacement-buy saving *(not counted below)* |
|---|---:|---:|---:|---:|
| **`E0`:** Full secondary-market price + deep spares | **$209–$688M** | $0 | $27.1–$89.1M/yr | $0 |
| **`E1`:** 50% liquidation/bulk discount on used tools & donors | **$202–$663M** | **−$7–$25M** | $26.2–$85.9M/yr | −$0.28–$0.70M/yr |
| **`E2`:** 80% donated US IDM wafer tools & donors *(pay refurb + hookup)* | **$194–$640M** | **−$15–$48M** | $25.1–$82.9M/yr | −$0.49–$1.23M/yr |
| **`E3`:** 35% tools intact in `Fab 10` + 80% donated rest + 25% `§170(e)(4)` OEM | **$180–$602M** | **−$29–$86M** | $23.3–$78.0M/yr | −$0.56–$1.40M/yr |

Two lessons stand out:
- **`E2` and `E3` make Pocatello $56–$177M cheaper to open than a brand-new building in Malaysia (`$250–$779M`).**
- **Even nearly free tools leave $180–$602M to open.** Refurbishment, cleanroom recommissioning, gas/water systems, the `$12–$25M` mask shop, `$20–$50M` process qualification, contingency, and build-phase payroll still dominate. If private investors demanded a 5% 10-year return on that `$180–$602M` (`+$23–$78M/yr`), no open shuttle pricing could pay it — **opening capex still has to come from public/philanthropic grants in any country.**

---

## 3. Getting Closer to Operating Break-Even: Demand, Mix & Pricing Matrix

To avoid flattering Pocatello, the matrix below **caps prototype slot fill at 70%** (`42` of `60` customer slots sold, keeping **6 free open-experiment full tiles on every shuttle**), takes **$0 annual opex credit from donated tools**, and leaves **$0 of unproven R&D contracts** in the numbers. It shows **mid-demand (`240` runs/yr, `55%` fill)** alongside **full cadence (`360` runs/yr, `70%` fill)**, for **both** our **current 10-wafer standard baseline** ([`speed-curve.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md)) and the **5-wafer / 20-COB four-rung product ladder** ([`product-ladder.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/product-ladder.md)), testing a **+20% price move on Full (`$2,500 → $3,000`) and Half (`$1,250 → $1,500`) tiles** while holding **`$500` Quarter tiles and `$100` Student boards fixed**:

| Demand, plan & full-tile price *(fill ≤ 70%; $500 Quarter & $100 Small unchanged)* | Annual net contribution | vs. Pocatello **default** (`$36.8–$61.1M`) | vs. Pocatello **bottom-up** (`$27.5–$53.1M`) | vs. Malaysia **new** (`$21.4–$43.2M`) |
|---|---:|---:|---:|---:|
| **Mid-demand:** `240` runs, `55%` fill, Access mix, `$2,500` Full + `24` bg | **$12.3M** | −$24.4M / −$48.8M | −$15.1M / −$40.8M | −$9.0M / −$30.8M |
| **Mid-demand:** `240` runs, `55%` fill, Access mix, `$3,000` Full + `24` bg | **$15.1M** | −$21.6M / −$46.0M | −$12.3M / −$38.0M | −$6.3M / −$28.1M |
| **Current 10w standard:** `360` runs, `70%` fill, Startup mix, `$2,500` Full (`0` bg) | **$23.8M** | −$12.9M / −$37.3M | −$3.6M / −$29.3M | **+$2.5M** / −$19.3M |
| **Current 10w standard:** `360` runs, `70%` fill, Startup mix, `$3,000` Full (`0` bg) | **$30.6M** | −$6.1M / −$30.5M | **+$3.2M** / −$22.5M | **+$9.3M** / −$12.5M |
| **5w/20-COB ladder:** `360` runs, `70%` fill, Access mix, `$2,500` Full + `48` bg | **$24.3M** | −$12.5M / −$36.8M | −$3.2M / −$28.8M | **+$2.9M** / −$18.9M |
| **5w/20-COB ladder:** `360` runs, `70%` fill, Access mix, `$3,000` Full + `48` bg | **$29.6M** | −$7.2M / −$31.5M | **+$2.1M** / −$23.5M | **+$8.2M** / −$13.6M |
| **5w/20-COB ladder:** `360` runs, `70%` fill, Startup mix, `$2,500` Full + `72` bg | **$29.5M** | −$7.3M / −$31.6M | **+$2.0M** / −$23.6M | **+$8.1M** / −$13.7M |
| **5w/20-COB ladder:** `360` runs, `70%` fill, Startup mix, `$2,500` Full + `108` bg | **$31.7M** | −$5.0M / −$29.4M | **+$4.3M** / −$21.4M | **+$10.4M** / −$11.4M |
| **5w/20-COB ladder:** `360` runs, `70%` fill, Startup mix, `$3,000` Full + `108` bg | **$38.5M** | **+$1.8M** / −$22.6M | **+$11.1M** / −$14.6M | **+$17.2M** / −$4.6M |

### What this table proves

1. **There is a real, non-magical low-end break-even path in Pocatello:** If bottom-up Idaho costs hold near the low end (`$27.5M/yr`, 61 staff), Pocatello runs **+$2.0M to +$4.3M/yr in the black at `$2,500`** on the startup-led product ladder, and **+$2.1M to +$11.1M/yr in the black at `$3,000`** across **every** full-cadence 360-run plan — **including the current 10-wafer standard baseline (`+$3.2M/yr`) and the access-heavy nonprofit mix (`+$2.1M/yr`)** — without touching `$500` Quarter tiles or `$100` Student boards. At `$3,000` Full + 108 background cassettes (`$38.5M` net), Pocatello even clears the unadjusted `$36.8M` default US benchmark (`+$1.8M/yr`), breaks even down to **256 runs/yr**, or absorbs up to **169 staff** before losing money.
2. **Neither Pocatello nor Malaysia breaks even at mid-demand (`240` runs/yr, `55%` fill) or at the high cost end (`$43–$53M/yr`) on shuttle sales alone.** If tool maintenance, specialty gases, and spare rebuilds land near the high end (`$53.1M/yr` bottom-up in Pocatello), shuttle and production-cassette revenue still leaves a **−$14.6M to −$23.5M/yr** gap even at `$3,000` Full.
3. **The US-only lever that could close the high-end gap (unproven):** Sitting on US soil 50 miles south of **Idaho National Laboratory (INL)** makes Pocatello eligible for domestic DoE, NSF, NASA, and university microelectronics research contracts (rad-hard-by-process splits, harsh-environment sensors, power/high-voltage modules, and reserved domestic fast-turn shuttles). SkyWater's commercial precedent earns tens of millions a year from similar "Technology-as-a-Service" contracts ([`economics-benchmarks.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/economics-benchmarks.md)), **but we have zero committed contracts**, and any award that forbade open publication would violate [`governance.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/governance.md). Treat US R&D contracts as the high-end upside test for Idaho, not money in the bank.

---

## 4. Why We Would Go Overseas: Six Falsifiable Go / No-Go Gates

If we ultimately conclude we cannot build in the United States and must go to Malaysia (or host inside a partner foundry), we will know **exactly which assumption broke**. These six measurable checks settle the US-vs.-overseas decision before we commit capital:

| Decision gate | What keeps Pocatello viable (Stay in US) | What breaks Pocatello and forces us overseas (Go to Malaysia / Partner) |
|---|---|---|
| **1. `Fab 10` condition & environmental liability** | Cleanroom, sub-fab, chillers, and UPW were laid up cleanly (<`$31M` restart), environmental Phase I/II ring-fences pre-2026 liability, and ≥20–30 usable tools or skids remain on site | Wet/unpurged decay, stripped switchgear, or unringfenced TCE/PFAS cleanup pushes facility restart past **`~$55–$65M`**, wiping out Pocatello's brownfield capex lead over a new Malaysian shell |
| **2. Shuttle demand volume** ([`demand-test.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/demand-test.md)) | Phase-1 bought-wafer shuttles and waitlists show a credible ramp past **`260–335` runs/yr** (`11,000–14,000` paid full-slot equivalents/yr) | Steady-state demand plateaus at **`≤ 200–240` runs/yr** (`55%` fill), where Pocatello burns **`$12–$41M/yr`** — `$6–$10M/yr` worse than Malaysia every year |
| **3. `$2,500–$3,000` full-tile price acceptance** | Startup, university-grant, and commercial prototype buyers readily pay **`$3,000`** for 30-day packaged full tiles (~1/3 of commercial MPW prices), letting `$500` Quarter and `$100` Student tiers stay at cost | Demand collapses above `$2,000–$2,500` *and* >60% of reticle area goes to `$500`/`$100` access tiers, capping net contribution near `$21–$24M/yr` (viable at Malaysia's `$21.4M` low end, **−$3.5 to −$6.5M/yr** short in Pocatello) |
| **4. AI + repair crew headcount** ([`fab-staffing.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md)) | Standardized chassis families, donor modules, and AI desk automation hold operating staff to **`61–91`** (or `≤ 120–165` if `$3,000` Full + low-end non-staff costs hold) | 25-year-old tools require **`180+` full-time staff** indefinitely. At `189` staff, Pocatello pays **+$14.5–$15.0M/yr more payroll** than Malaysia forever — swamping cheap Idaho power |
| **5. High-end upkeep vs. US open-R&D contracts** | Either non-staff upkeep stays near the **`$27.5M/yr`** bottom-up low end, **or** DoE/INL, NSF, NASA, and university programs fund **`$15–$24M/yr`** in open-published R&D runs | Upkeep lands near **`$53M+/yr`** (91 staff + heavy OEM laser/scanner service) **and** federal agencies refuse to fund open-published R&D (demanding proprietary/ITAR restrictions we must decline) |
| **6. Years 1–3 ramp-up bridge & capex grants** | Grants cover the `$180–$209M+` opening budget **plus** a pre-committed **`$45–$80M` 3-year operating reserve** before taking title to 554,000 sq ft | Funders offer partial capex or require commercial debt/equity payback (`+$23–$89M/yr`), leaving an under-funded 554k sq ft US plant exposed to the exact cash crunch that felled LA Semiconductor |

## Limits

- **Bottom-up non-staff US costs (`+$2.2–$3.8M/yr` above Asia) are still an engineering estimate, not vendor quotes.** Real quotes for semiconductor all-risk property insurance on 554,000 sq ft in Bannock County, RCRA solvent/fluoride waste hauling, ultra-pure bulk nitrogen/oxygen delivery in eastern Idaho, and ASML `PAS 5500` support are the only way to confirm whether `$27.5M/yr` is reachable.
- **Pocatello OEWS technician supply is thin.** The [2025 Pocatello MSA report](https://lmi.idaho.gov/wp-content/uploads/2025/08/Pocatello_ID_2025.pdf) counts only ~50 employed `SOC 17-3023` electronics technicians and ~50 `SOC 49-9041` industrial mechanics after LA Semiconductor's ~342-person spring 2026 layoff. Hiring 55–84 technicians in Pocatello means rehiring laid-off `Fab 10` alumni before they leave town and training new cohorts with Idaho State University next door; waiting two years could force relocation bonuses closer to `$135k` coastal pay.
- **501(c)(3) property-tax exemption on mixed shuttle sales needs Idaho tax-counsel review.** While [Idaho Code § 63-3622NN](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH36/SECT63-3622NN/) applies to for-profit and nonprofit cleanrooms alike, Bannock County property-tax exemption under `§ 63-602` / `§ 63-602NN` depends on how commercial prototype and production-cassette sales are structured between the 501(c)(3) and any taxable operating subsidiary ([`governance.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/governance.md)).

## Run it

```bash
python3 models/pocatello_breakeven.py
python3 models/pocatello_breakeven.py --json
```


---

<!-- Chapter 50. A Fab Ready for Robots — docs/robot-ready-fab.md -->

# A Fab Ready for Robots

> **Status: Draft for critique (25 December 2026).** Our plan assumes that AI does most of the desk work and robots load the tools, while people still repair tools and keep the site safe. Humanoid robots may help with repairs within about five years. This page lists what to build in from the start. Web research and rough numbers from [`models/robot_ready.py`](https://github.com/universalfoundries/universalfoundries/blob/main/models/robot_ready.py), done by AI. We have contacted no robot maker.

**The question:** opening the fab takes three to five years, so the robots may arrive around opening day. What must the building, the tools and the software have ready for them?

## What we found

1. **Robots that only carry wafers save few people.** Loading takes about 11 of 182 staff. Repairs take about 59, and desk work about 80.
2. **With AI, we plan on 61 to 91 staff.** Most of them repair tools or keep the site safe. Going much lower would need robots that can repair old machines, and we do not count on that.
3. **Loading needs few robots:** about 3 to 13, including a spare. They might cost $0.1–3.9M to buy and up to $2.3M a year.
4. **Start with wheeled robots.** They already load 200 mm wafers. Humanoids should take the jobs that wheels cannot do.
5. **Most of the preparation is cheap if done early:** clear aisles, one kind of cassette, and tools that software can start and stop.

## Where the people are

Our middle estimate for 85 tools and today's way of working:

| Work | People | What could replace most of it |
|---|---:|---|
| Loading and moving wafers | 11 | Wheeled robots, available now |
| Repairing tools | 59 | Fewer failures first, then humanoids guided by AI |
| Power, gas and water; mask shop; test and packaging | 31 | A mix of robots and ordinary automation |
| Engineers, planning, management, shift leaders, safety | 80 | AI, with a few people deciding. The nine safety people stay |
| **Total** | **182** | |

Rows may not add up exactly because of rounding. The [staffing study](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md) explains the method. The budget uses 189.

**AI at the desks saves far more than robots on the floor.** The [staffing study](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md#with-ai) shows who stays, job by job.

## What exists today

| Robot | What is known | What is not |
|---|---|---|
| [Fabmatics HERO Fab](https://www.fabmatics.com/products/transport/automated-guided-vehicle-agv/hap-hero-fab/), wheeled with an arm | Loads open cassettes from 200 to 1,500 mm high, places them within 1 mm, and is sold for very clean rooms | Price, aisle width |
| [Fabmatics HERO Scout](https://www.fabmatics.com/news-2/future-of-lithography-logistics-hero-scout-proven-in-real-world-cleanroom-operations/), smaller | Tried in Infineon's 200 mm fab in Dresden with dummy wafers. About 66 × 56 cm, lifts up to 20 kg, charges without a plug | The maker gave no failure rates |
| [Fortrend mobile robot](https://www.fortrend.com/1/200mm-300mm-xx-amr.html) | Needs a passage of at least 1 m, runs 6–8 hours, talks to tools and fab software | Cleanroom class |
| [Boston Dynamics Atlas](https://www.techtimes.com/articles/331062/20261119/globalfoundries-test-boston-dynamics-atlas-humanoid-robot-chip-fabs-no-task-named.htm), humanoid | GlobalFoundries plans trials in its fabs from early 2027 | Which jobs, how many robots |
| [Samsung's humanoids](https://en.sedaily.com/finance/2026/11/08/robots-take-over-photoresist-swaps-wafer-tests-at-korean) | Reported to be in testing for swapping photoresist containers | When they would do it for real |

These are mostly makers' claims or press reports. We found no public example of a humanoid repairing a chip tool.

**Two gaps matter for humanoids.** The [safety standard for robots that balance](https://www.iso.org/standard/91469.html) is still a draft. And a German institute found that one small humanoid had only [potential suitability](https://www.computer-automation.de/robotics-en/humanoid-robots-in-the-test--6-criteria-for-an-objective-comparison-of-humanoid-robots-in-industry.htm) for an ISO Class 5 cleanroom, the class we plan.

## Design rules

"Published" means a robot maker gives the number. "Ours" is a starting guess.

| | Rule | Basis |
|---:|---|---|
| 1 | **Keep at least 1.5 m clear in every aisle robots use,** with room to pass and no dead ends | One maker needs 1 m plus 0.2 m of margin. The rest is ours |
| 2 | **Put every loading point between 200 and 1,500 mm high,** with nothing in front of it | Published |
| 3 | **Use one kind of open 200 mm cassette everywhere,** each with a tag robots can read | Ours |
| 4 | **Let software do the talking.** Tools report "ready", "done" and "fault", and start on command. A robot should never need to read a screen or press a button | Ours; follows our [plan for controlling tools](https://github.com/universalfoundries/universalfoundries/blob/main/docs/agent-architecture.md) |
| 5 | **Keep floors level and bare:** no hoses, cables or raised sills. Get the robot's weight limit checked | Ours |
| 6 | **Use doors and airlocks that open by software** and are big enough for a robot carrying a load | Ours |
| 7 | **Leave space and power for charging in every bay** | Ours |
| 8 | **Leave room behind each tool** for a person or a robot to remove a pump, with lifting points | Ours |
| 9 | **Buy parts that swap quickly:** quick connectors, captive screws, labels a camera can read | Ours |
| 10 | **Test each robot for particles** before it goes near open wafers | Ours |
| 11 | **Keep safety hardwired.** Gas shut-offs and emergency stops never depend on a robot, a network or AI | Ours; standard practice |
| 12 | **Record the work from day one:** each repair and each load, with video where staff agree. That is how robots will learn it | Ours |

**When we choose tools, rules 2, 4 and 8 should count in the score.** A cheap tool that a robot cannot load or service may cost more later.

## Emergencies

A toxic gas release takes about five trained people under [US rules](https://www.law.cornell.edu/cfr/text/29/1910.120). Keeping the repair crew solves most of this: about 6 to 12 of them are on every shift, and they can train as the emergency team. Six is tight, because one may be away or busy.

Robots could shut valves, look and measure, but we should not count them as rescuers. A local fire service or neighboring plant that agrees to respond would still help. Ask about it early at any site, including Pocatello.

## Order of work

| When | What |
|---|---|
| **Now** | Put these rules into the tool list and the layout. No spending |
| **Before opening** | Build a practice bay: one old tool, dummy wafers, no cleanroom. Try a wheeled robot, then a humanoid |
| **Opening** | People run the fab. Wheeled robots move cassettes at night |
| **Once proven** | Robots load every tool. Humanoids take simple repairs: pumps, filters, wipe-downs, chemical swaps |
| **Later** | Harder repairs, as the robots earn it |

## If the robots are late

The fab still works, with more people. That costs more, and matters most in a country with high pay: see [where to build](https://github.com/universalfoundries/universalfoundries/blob/main/docs/where-to-build.md). None of these rules is wasted, because they also make the work easier for people.

## Limits

- **Robot numbers are averages.** Busy hours would need more, and we have not simulated them.
- **We guessed** at robot prices, speed, reliability and life.
- **The AI crew is our planning assumption,** not a result. No fab has shown it.

## Run it

```bash
python3 models/robot_ready.py
```


---

<!-- Chapter 51. Questions for a Fab Engineer — docs/engineer-questions.md -->

# Questions for a Fab Engineer

> **Status: Draft (25 December 2026).** The answers that would change [our plan](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md) most, for anyone who has run or maintained a 200 mm line. Rough numbers from memory are welcome. Please share only public or general experience: nothing confidential, under NDA or export-controlled ([`SCOPE.md`](https://github.com/universalfoundries/universalfoundries/blob/main/SCOPE.md)).

**The plan in brief:** a nonprofit, open 180 nm fab built from about 85 used 200 mm tools in an existing cleanroom ([`small-fab-evidence.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md), [`used-tool-fab.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/used-tool-fab.md)). It would run up to 360 shared runs a year, of 10 wafers or 5 for express, — starting with 3.3 V chips, promising 60 days first and aiming for 30. The [second-draft flow](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md) has 130 steps, 25 exposures and five aluminum metal layers (114 steps and 20 exposures for 3.3 V only). Questions Q1 to Q8 also cite our earlier [90- to 111-tool, 50-wafer study](https://github.com/universalfoundries/universalfoundries/blob/main/docs/optimized-plan.md), which tests the same tool groups under heavier load.

**The question we most want answered:** how often is an old tool down for more than a week, and which part usually causes it? Our [latest evidence](https://github.com/universalfoundries/universalfoundries/blob/main/docs/small-fab-evidence.md) says this could decide the plan.

**If you have ten minutes, answer Q1 to Q3.** We have also collected [what public sources say](https://github.com/universalfoundries/universalfoundries/blob/main/docs/engineer-question-research.md).

## Keeping used tools running

**Q1. How much of the time is a well-kept used tool ready to run?** We assume 75% for every type. With 111 tools, dropping to 65% takes our average run from 52 days to 73. Which types are much better or worse?

**Q2. How long does a typical repair take, including getting parts and requalifying the tool?** We assume 24 hours. At 72 hours, only about a third of our runs make 60 days. At 10 hours, with tools ready 80% of the time, 90 tools would be enough.

**Q3. Which used tools should we avoid,** because parts are gone, the software is locked, or only the maker can fix them? Which models would you buy?

**Q4. How many hours of hands-on work does an old tool need each week, and how many maintenance people would 90 to 111 tools need?** Our assumptions imply 28 to 43 breakdowns a day.

## The tool list

**Q5. Which tools can safely share work, and which must stay apart?** Our 85-tool plan has 5 wet benches (8 in the 50-wafer study), split only into before metal and after metal. We suspect that is too simple.

**Q6. Is anything missing, or badly short?** The 85-tool bay list is in [`fab-walkthrough.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-walkthrough.md) (and the 50-wafer list in [`optimized-plan.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/optimized-plan.md)). For example, do we need a tool to clean the back of the wafer?

**Q7. How much time goes to things we left out?** We allow one hour each time an implanter changes element. We leave out scheduled maintenance, first-wafer checks, and time limits between cleaning and furnace steps.

**Q8. Is 30 minutes a visit fair for moving and loading a lot** without automated handling? Could more operators halve it? Each run makes 301 tool visits in our model.

## The process

**Q9. Can 5, 6 and 10 V PMOS share one extension and pocket implant with 1.8 V and 3.3 V?** [Two published processes](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md#what-the-sources-say-about-each-choice) share an extension mask up to 3.3 V. Would the pocket hurt leakage or breakdown at 5 to 10 V?

**Q10. Can the well implants set every turn-on voltage,** with no threshold masks, across three gate oxides? GF180MCU uses two masks for this. Which transistor most needs its own?

**Q11. How would you protect a 4 nm gate oxide** from boron, and from the oxide etches before it is grown?

**Q12. How would you build the 10 V transistors** without adding masks?

## Small, fast runs

These are for our newer goal: [50 chips in 30 days](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fifty-chips-thirty-days.md), in runs of 5 wafers, which are now our express option. Standard runs are [10 wafers](https://github.com/universalfoundries/universalfoundries/blob/main/docs/speed-curve.md).

**Q13. How long does a 5-wafer lot tie up each kind of tool before and after its wafers run?** Count loading, pumping down, recipe changes and first-wafer checks. We assume 15 minutes everywhere. At 30, our nine-in-ten time grows from 24 days to 28.

**Q14. How many test wafers does each kind of tool need a day when it runs few customer wafers?** How many times can each be used?

**Q15. In a calm, uncrowded fab, how much time do lots spend on hold?** We hope for 10% on top. We found no published figure.

**Q16. Has anyone run every lot at about 0.8 days a mask layer,** not just rushed ones? What broke first?

**Q17. From the end of writing, how many hours until a 180 nm mask plate is ready to use?** Count developing, etching, measuring, inspecting and cleaning.

**Q18. How many seconds does a basic test of a small mixed-signal chip take,** and how long does it take to set up a new design on the tester?

## What we will do with the answers

We will change the assumptions, rerun the [simulation](https://github.com/universalfoundries/universalfoundries/blob/main/models/fab_line_sim.py), and publish what moved. We will credit you or leave you out, as you prefer.

**To reply:** open a [GitHub issue](https://github.com/universalfoundries/universalfoundries/issues), which is public, or use the form on [universalfoundries.org](https://universalfoundries.org).


---

<!-- Chapter 52. What Public Sources Say About Those Questions — docs/engineer-question-research.md -->

# What Public Sources Say About Our Engineer Questions

> **Status: Draft (25 December 2026).** A web search on the first twelve [questions for a fab engineer](https://github.com/universalfoundries/universalfoundries/blob/main/docs/engineer-questions.md), done by AI. It narrows some guesses and does not replace an engineer. The [main plan](https://github.com/universalfoundries/universalfoundries/blob/main/docs/optimized-plan.md) now uses these results.

## What we found

1. **Our uptime and repair guesses look cautious.** Real 200 mm fabs mostly reported tools ready about 75–95% of the time. We had assumed 75%.
2. **That could remove the need for many extra tools.** At 80% and 10-hour repairs, our simulation needs 90 tools to meet our goal, not 111. We cannot assume old tools will do that well.
3. **Our turnaround is still ambitious.** The plan needs about 1.5 days per mask layer. Most fabs in the same survey took 2 to 2.5, which would be about 70–85 days for us.
4. **We may have too many staff.** Two 200 mm fabs offered for sale had about one person per tool. We assume about three.
5. **The 1.8 V PMOS needs a closer look.** A published 1.8 V and 3.3 V process gives each PMOS its own extension mask.

## Keeping tools running (Q1–Q4)

**Uptime.** Berkeley [surveyed ten 200 mm fabs](https://people.eecs.berkeley.edu/~hodges/CSM_final_rept.pdf) between 1996 and 2000. Its figures also count maintenance, engineering work and requalification as time a tool is not ready. We read these from its charts, using each fab's latest year:

| Tool | Ready, most fabs | Worst fab |
|---|---:|---:|
| Metal etch | 82–90% | 74% |
| Oxide etch | 85–95% | 80% |
| Insulator and other CVD | 83–94% | 74% |
| Metal deposition | 86–96% | 69% |
| Medium-current implanter | 85–94% | 80% |
| High-current and high-energy implanter | 78–91% | 64% |
| Polisher | 74–85% | 65% |

The best steppers reached about 95%. **Those tools were nearly new, in large fabs with vendor support.** Ours would be about 25 years older. University labs show the risk: one [reported](https://www.wnf.uw.edu/wp-content/uploads/2018/11/WNF-Annual-Report.pdf) more than 95% on many tools, but 66% on an aging etcher that then stayed down for three months.

**Repairs.** We found no measured repair times for used 200 mm tools. A [public test model of a modern fab](https://github.com/prosysscience/PySCFabSim-release) assumes each tool breaks once a week, for these average times:

| Tool | Average repair, hours |
|---|---:|
| Lithography | 12 |
| Implant, insulator deposition | 10 |
| Metal deposition | 8 |
| Etch, wet clean, polish | 3–4 |
| Furnace | 2.5 |

At that rate 111 tools would break about 16 times a day, not the 28 our cautious case implies. Waiting for parts could make our repairs much longer.

**What it does to turnaround.** Average days, with the share of runs back within 60 days:

| Tools ready | Average repair | 84 tools, our budget corrected | 90 tools | 111 tools |
|---:|---:|---:|---:|---:|
| 75% | 24 hours | 114 (0%) | 90 (0%) | 52 (92%) |
| 75% | 10 hours | 74 (0%) | 66 (10%) | 47 (100%) |
| 80% | 24 hours | 82 (0%) | 68 (12%) | 46 (99%) |
| 80% | 10 hours | 61 (48%) | 55 (91%) | 43 (100%) |
| 85% | 10 hours | 51 (99%) | 47 (100%) | 40 (100%) |

**Buying reliable tools and stocking parts may be worth more than buying 21 extra tools.**

**Which tools to buy.**

- **ASML PAS 5500 scanners look like the safer lithography choice.** A [news report](https://www.tomshardware.com/tech-industry/russia-bypasses-sanctions-and-keeps-making-chips-on-decades-old-asml-litho-machines-report) says ASML plans to support them through 2035. We have not confirmed that with ASML.
- **They may cost more than our low estimates.** One used-tool dealer lists them at [$450,000 as is and $750,000 refurbished](https://caladansemi.com/blog/used-semiconductor-equipment-price-index-q2-2026), and [$0.8–1.5M](https://caladansemi.com/blog/state-of-used-semiconductor-equipment-market-2026) elsewhere. We allow $450,000–1.4M for a KrF scanner and $300,000–1M for an i-line, refurbished. The dealer is selling, so treat its figures with care.
- **Implanter parts are sold by independent suppliers,** such as [Plansee](https://ionimplant.plansee.com/). We found no official end-of-support dates.

**Staff.**

| Fab | Staff | Front-end tools | Staff per tool |
|---|---:|---:|---:|
| [Greenock, Scotland](https://atreg.com/wp-content/uploads/2016/07/TI-Greenock-Scotland-fab-brochure.pdf), 150 and 200 mm | 321 | 269 | 1.2 |
| [A US 200 mm fab for sale, 2024](https://atreg.com/newsletters/atreg-fab-disposition-newsletter-and-semi-update-q3-2024/) | about 200 | about 200 | 1.0 |
| Our plan, today's staffing | about 283–318 | 90–111 | 2.9–3.1 |
| Our plan, with AI | 61–91 | 85 | 0.7–1.1 |

Both fabs run simpler processes than ours, and the figures come from a sales agent. Our staff also run the mask shop, test and packaging. Even so, **our staffing at today's pace looks high, and the AI case is about as lean as these fabs, or somewhat leaner.**

## The tool list (Q5–Q8)

- **Sharing tools (Q5).** Sources agree on keeping metal away from gate oxide steps, but mostly discuss copper, which we do not use. We found no rule for how many wet benches to keep apart. **This still needs an engineer.**
- **Cleaning the back of the wafer (Q6).** Particles there [lift the wafer and blur the image](https://patents.google.com/patent/US7045019). We already list scrubbers, but a wet bench alone may not be enough.
- **Changing implant species (Q7).** The same public test model charges 60 to 80 minutes a change on some implanters. We now charge one hour and run matching lots together, which adds less than a day.
- **Cleaning before gate oxide (Q7).** One engineer [recalls a 30-minute limit](https://mtl.mit.edu/pipermail/labnetwork/2015-March/001784.html) at a production fab. If ours is similar, the furnace must be free before cleaning starts.
- **Moving lots (Q8).** Models assume [one minute each to load and unload a cart](https://informs-sim.org/wsc00papers/208.PDF), plus walking, or 5 to 10 minutes a move by robot. Our 30 minutes allows for waiting for a person. Cutting it to 15 would save about 4 days a run.

## The process (Q9–Q12)

- **Sharing the PMOS extension (Q9): good evidence up to 3.3 V, little above it.** [Motorola's 180 nm process](https://lage.physics.ucdavis.edu/support_files/electronics_papers/Yeap_2000_00852805.pdf) and a [2005 thesis](https://repository.rit.edu/theses/7154/) both use one mask for 1.8 V and 3.3 V. An [NEC patent](https://patents.google.com/patent/US6217357B1/en) gives each its own, and warns that a pocket implant raises leakage in 3.3 V PMOS. GF180MCU's [mask list](https://gf180mcu-pdk.readthedocs.io/en/latest/physical_verification/design_manual/drm_04_3.html) has no PMOS extension mask, which suggests its 3.3 to 10 V PMOS share one.
- **Dropping the threshold masks (Q10): the same pattern.** Motorola and the thesis both do it for 1.8 V and 3.3 V. GF180MCU keeps two masks to set its 3.3 V transistors apart from 5 to 10 V. A [Texas Instruments application](https://patents.google.com/patent/US20020052083A1/en) shows another way: threshold implants after the gate, through the extension masks.
- **What we did:** the [second draft](https://github.com/universalfoundries/universalfoundries/blob/main/docs/process-flow.md) shares both, and prices three fallback masks in case 5 to 10 V transistors cannot.
- **Protecting the 4 nm oxide (Q11): add nitrogen.** [One patent](https://patents.google.com/patent/US5880040A/en) says growing the oxide in N₂O and then annealing it in NO strongly slows boron. It says N₂O alone may not be enough. This needs an NO gas supply, which we have not costed.
- **10 V transistors (Q12): promising.** Texas Instruments [reported](https://manuscript.isc.ac/Inventory/49/1514330.htm) transistors in a 0.18 µm process that break down above 10 V, with no process changes. The n-type uses the n-well as its drain, and the p-type an isolated p-well. **But they were rated for 5 V.** Running at 10 V needs a higher breakdown voltage and thicker gate oxide.

Patents may still be in force or may limit what we can use. We cite them as public descriptions, and have not checked their status.

## What we changed

1. **The plan now has two cases:** 90 tools with good upkeep, and 111 on cautious assumptions.
2. **The simulation now includes implanter changeovers.** It still leaves out the gate-oxide time limit.
3. **The flow gained one mask plate,** for the PMOS extension. The second draft has since removed it.

**Since then** we have [counted staff by role](https://github.com/universalfoundries/universalfoundries/blob/main/docs/fab-staffing.md). Do not promise 60 days yet. Few fabs in the survey were that quick per layer.

## What we could not find

- Measured repair times for used 200 mm tools, or uptime for tools as old as ours will be.
- How many technicians a small fab needs per tool.
- Which wet benches can safely share work.
- A published process that shares wells and extensions between 3.3 V and 5 to 10 V, with its settings.

**These are the questions to put to an engineer first.**


---

<!-- Chapter 53. Reviewing This Whitepaper with an LLM — docs/review-guide.md -->

# Reviewing the Whitepaper with an LLM

> **Status: Process note (December 2026).** How we are collecting feedback on v1 so it can be merged into a v2 plan.

The fastest way to find where reviewers disagree is for each reviewer to argue with the whitepaper privately, then send back a short structured memo. Memos in the same shape can be laid side by side, and the places where they conflict become the v2 agenda.

**Invited reviewers:** if you were sent an invite code, the same interview is hosted at <https://universalfoundries.org/review> with the whitepaper and prompt already loaded. That interview is recorded for the authors. The steps below are for running the review privately in your own LLM.

## 1. Load the whitepaper

To read the paper yourself, use the PDF. To load it into an LLM, use the single-file Markdown edition, which reads better in a chat. Both are built from the same sources in one step and contain every chapter and the live model outputs:

- **PDF (for people):** <https://universalfoundries.org/downloads/Universal-Foundries-Whitepaper.pdf>
- **Markdown (for LLMs):** <https://universalfoundries.org/downloads/Universal-Foundries-Whitepaper.md>

If your tool can read a repository, point it at <https://github.com/universalfoundries/universalfoundries> instead so it can run the models.

## 2. Start with this prompt

```text
I've attached the Universal Foundries whitepaper, a draft plan for an open-access
200 mm semiconductor foundry. I am reviewing it as someone with experience in
[your background: fab operations / chip design / shuttle programs / finance /
nonprofit law / policy].

Interview me before you summarize anything. Ask me one question at a time about:
 1. what I think the fab is for and who its first 100 customers are;
 2. who should own it and how the first $100M should be raised;
 3. what keeps it loaded in the years it loses money;
 4. which numbers in the models I believe, and which I know to be wrong;
 5. what I would do in the first 90 days.

Ask exactly one short question per turn. Start from my own experience and numbers;
if I have not read the paper closely, do not ask me to find its errors. Say my
numbers back in my units before you build on them, and show any arithmetic you do
with them so I can correct it. Tell me plainly where my experience conflicts with
the paper, without arguing the paper's side. Do not flatter the plan. If I change
the subject or just want to talk the plan through, follow me and drop the list.

When I say "write it up", produce the feedback memo in the format I give you. Put
in it only what I said: nothing you inferred, no totals you computed, and "Not
discussed." for anything I skipped.
```

Then argue with it for as long as is useful. The two decisions we most want pressure on are in [`ownership-and-early-loading.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/ownership-and-early-loading.md). Since the second review round we also want pressure on the customer model: the three segments and prices in [`subtile-carrier-plan.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/subtile-carrier-plan.md), and the example products and part prices in [`build-cost-comparison.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/build-cost-comparison.md). A real part list for a real product is worth more than any opinion on ours.

## 3. Ask for the memo in this shape

```markdown
# v2 feedback — [handle or "anonymous"], [background in five words]

## The plan in my own words (3 sentences)

## Where I agree (and why it matters)

## Where I disagree
For each: the claim in the paper (chapter), my position, what evidence would settle it.

## Numbers I would change
For each: file and parameter, current value, my value, source or reasoning.

## Ownership and funding
Preferred structure (A/B/C/D or other), capital sources I could help reach,
terms that would make me walk away.

## Early loading
Would I or my organization sign a purchase commitment? At what size, after what milestone?

## What is missing from the paper

## First 90 days: the one thing I would do

## Anything else
```

Edit the memo until it says what you think, and delete anything you did not say. In our first hosted interview the draft memo credited the reviewer with the interviewer's own arithmetic and with a conclusion they had not drawn. The LLM's wording is not the point.

## 4. Send it back

Open a GitHub issue using the **v2 feedback** template, or send the memo to whoever shared the paper with you. Before posting publicly, check it against [`SCOPE.md`](https://github.com/universalfoundries/universalfoundries/blob/main/SCOPE.md): no confidential quotes, no non-public deal terms, no names of donors or companies that have not agreed to be named.

## 5. What happens next

Memos are merged into a disagreement map ([`v2-disagreement-map.md`](https://github.com/universalfoundries/universalfoundries/blob/main/docs/v2-disagreement-map.md)): one row per contested claim, with each reviewer's position and the evidence that would settle it. Claims where reviewers agree go into v2 as settled. Claims where they split become the agenda for the next working session, and v2 will state both positions where no evidence settles them.


---

# Appendix: Live Python Model Outputs

## A. Standardized-Tile MPW Unit Economics, Scale Ramp & KGD Yield Tolerance

```text
Universal Foundries — Standardized-Tile MPW ('JLCPCB of Semiconductors') Unit Economics
Reticle: 63 tiles (3.48x3.48 mm) | 60 customer slots + 3 PCM | 25 wafers/shuttle → ~325 good dies/tile @ $2,500/tile (70% paid fill)

Per-Shuttle Metric                     Merchant Full Set       Merchant 4x MLM   In-House SLX (Full)
----------------------------------------------------------------------------------------------------
Mask turnaround (days)                              21 d                  10 d                   2 d
Paid customer tiles                                   42                     9                    42
Self-improvement exp. tiles                           21                     5                    21
Shuttle gross revenue                           $105,000               $22,500              $105,000
Effective revenue / wafer                         $4,200               $900.00                $4,200
Photomask cost / shuttle                         $75,000               $16,800                $9,200
Internal wafer cost (25w)                        $11,250               $11,250               $11,250
Tape-out + probe/pack cost                       $24,180                $6,360               $24,180
Experiment metrology cost                         $5,250                $1,250                $5,250
Total direct shuttle cost                       $115,680               $35,660               $49,880
Shuttle contribution                            -$10,680              -$13,160               $55,120
Direct contribution margin                        -10.2%                -58.5%                 52.5%
Photomask cost / paid tile                        $1,786                $1,867               $219.05
Direct cost / paid tile                           $2,754                $3,962                $1,188
Breakeven paid tiles (of slots)                 47 of 60              15 of 13              18 of 60
Free R&D shadow value / shuttle                  $42,000               $10,000               $42,000

--- Scale-Up Ramp (In-House Laser Mask Writer + Frozen Layers + Small-Batch Graduation Reorders) ---
Shows physical WSPM consumed vs. contribution margin against right-sized 5k WSPM fab fixed-opex floors:

Shuttles/yr Tapeouts/yr ExpTiles/yr Total WSPM   Total Rev     Contrib  vs OS 5kFab  vs US 5kFab
------------------------------------------------------------------------------------------------
         12         504         252        101      $3.44M   -$587,040     -$28.59M     -$65.59M
         26       1,092         546        218      $7.45M      $1.88M     -$26.12M     -$63.12M
         52       2,184       1,092        436     $14.89M      $6.46M     -$21.54M     -$58.54M
        150       6,300       3,150       1258     $42.97M     $23.04M      -$4.96M     -$41.96M
        250      10,500       5,250       2096     $71.61M     $40.65M      $12.65M     -$24.35M
        500      21,000      10,500       4192    $143.22M     $84.67M      $56.67M      $19.67M

--- Captive Mask-Shop TCO Crossover ($/plate, 180 nm binary 6025) ---
Note: 1 Mycronic SLX covers up to 1,850 plates/yr on 1 shift (4 FTEs); ALTA needs 24/7 (7 FTEs) above 700 plates/yr.

Demand Tier          Plates/yr   Merch Std  Merch Rush   Used ALTA     New SLX
------------------------------------------------------------------------------
12/yr (4x MLM, 14 tiles)        84      $1,600      $2,400     $23,407     $32,653
12/yr (Full set)           300      $1,600      $2,400      $6,950      $9,510
52/yr (4x MLM, 14 tiles)       364      $1,600      $2,400      $5,825      $7,928
52/yr (Full set)         1,300      $1,600      $2,400      $2,581      $2,587
250/yr (4x MLM, 14 tiles)     1,750      $1,600      $2,400      $2,059      $2,053
120/yr (Full set)        3,000      $1,600      $2,400      $1,833      $1,633
250/yr (Full set)        6,250      $1,600      $2,400      $1,166      $1,049

--- KGD Yield Tolerance (3.48x3.48 mm Tile, Target = 50 Tested Known-Good Dies/Customer) ---
Standardized on 1 full 200 mm cassette (25 wafers) or 2 cassettes (50 wafers) per shuttle:

   Yield   1 Cass (25w)   2 Cass (50w)   Min Wafers  Surplus (25w)
------------------------------------------------------------------
      5%             32             65           39           0.6x
     10%             65            130           20           1.3x
     20%            130            260           10           2.6x
     35%            227            455            6           4.5x
     50%            325            650            4           6.5x
     80%            520          1,040            3          10.4x
```

## B. Standardized Square Die-Size & QFN Packaging Trade Study

```text
Universal Foundries — Standardized Square Die Trade Study (Saw Street = 80 um, 25-Wafer Cassette)

 Die (mm)  Core mm2  Pads      22x22      25x33      26x33        Best QFN (WB)  Y(D0=5)  KGD(25w)  BE $/tile
-------------------------------------------------------------------------------------------------------------
  2.00 sq      2.07    56  100 (83%)  180 (87%)  180 (84%)  QFN-32 (5x5) 1.56mm    82.6%       537     $1,108
  2.50 sq      3.76    76   64 (83%)  108 (82%)  120 (87%)  QFN-32 (5x5) 1.20mm    74.8%       486     $1,198
  3.00 sq      5.95    96   49 (91%)   80 (87%)   80 (84%)  QFN-48 (7x7) 2.26mm    66.6%       433     $1,335
* 3.48 sq      8.53   116   36 (90%)   63 (92%)   63 (89%)  QFN-48 (7x7) 1.92mm    58.9%       383     $1,450
  3.50 sq      8.64   116   36 (91%)   54 (80%)   63 (90%)  QFN-48 (7x7) 1.91mm    58.6%       381     $1,450
  4.00 sq     11.83   136   25 (83%)   48 (93%)   48 (90%)  QFN-48 (7x7) 1.56mm    51.0%       332     $1,636
  4.50 sq     15.52   156   16 (67%)   35 (86%)   35 (83%)  QFN-48 (7x7) 1.20mm    44.1%       286     $1,911
  5.00 sq     19.71   176   16 (83%)   24 (73%)   30 (87%)  QFN-64 (9x9) 2.26mm    37.9%       246     $2,048
  6.00 sq     29.59   216    9 (67%)   20 (87%)   20 (84%)  QFN-64 (9x9) 1.56mm    27.7%       180     $2,650

* Recommended global cross-fleet optimum: 3.48 x 3.48 mm (3.56 mm step pitch) in JEDEC QFN-48 (7x7 mm, 0.5 mm pitch).

--- Sub-Tiles on One Step Pitch, 40-Pin Chip-on-Board Carrier (no package bound on die size) ---
Tile          Die (mm) Per tile  Core std  Core slim  40-pad pitch  Y(D0=5)  Y(D0=0.3)
--------------------------------------------------------------------------------------
full       3.48 x 3.48        1      8.53      10.11        318 um    58.9%      96.5%
half       1.70 x 3.48        2      3.33       4.45        229 um    75.9%      98.2%
quarter    1.70 x 1.70        4      1.30       1.96        140 um    87.0%      99.1%
Core std = 0.28 mm IO/ESD ring per side. Core slim = 0.15 mm ring (placeholder) with
system-level ESD parts on the carrier. Mixed sizes share a reticle by splitting whole
columns and rows, e.g. 7x9 grid with 2 split columns and 3 split rows:
  30 full + 54 half + 24 quarter dies per reticle
```

## C. Complete Cost per Delivered QFN-48 Die (<30-Day Turn)

```text
Universal Foundries — Complete Cost per Delivered QFN-48 Die (<30-Day Turn, 3.48x3.48 mm)
Fleet: scanner_26x33 (63 tiles/reticle, 26 shots/w) | Cadence: 250 shuttles/yr | Raw Yield: 50% | 70% Paid Fill

--- 1. Cost per Delivered QFN-48 Chip by Customer Order Quantity ---
 Order Qty  Cass  Direct/Slot  Direct/Die  Hybrid/Die   OS 5k/Die   US 5k/Die
-----------------------------------------------------------------------------
        10     1       $1,004     $100.38     $165.22     $399.14     $751.53
        25     1       $1,035      $41.41      $67.34     $160.91     $301.86
        50     1       $1,086      $21.72      $34.69      $81.48     $151.95
       100     1       $1,190      $11.90      $18.38      $41.78      $77.01
       250     1       $1,500       $6.00       $8.59      $17.95      $32.04
       350     2       $2,000       $5.71       $8.50      $14.25      $24.32
       500     2       $2,310       $4.62       $6.57      $10.59      $17.64

--- 2. Itemized Per-Slot Cost Breakdown (50 vs. 100 Packaged QFN-48 Chips) ---
Cost Bucket                                   50 Chips     100 Chips
--------------------------------------------------------------------
Masks (SLX) + automated MDP                       $355          $355
Front-end wafer fab (25w)                         $268          $268
Self-improvement exp. metrology                   $125          $125
Universal probe (KGD) + blade saw                  $78           $87
Zero-NRE QFN-48 pack, test & ship                 $260          $356
TOTAL DIRECT COST / SLOT                        $1,086        $1,190
  + Captive SLX fixed OpEx                        $321          $321
  + Hybrid anchor fab fixed (pro-rata)            $327          $327
FULLY LOADED (HYBRID) / SLOT                    $1,734        $1,838
FULLY LOADED (OVERSEAS 5k) / SLOT               $4,074        $4,178

--- 3. Yield Sensitivity (100 Packaged QFN-48 Chips, 250 Shuttles/yr) ---
 Raw Yield  Cassettes  KGD Avail   Direct/Die   Hybrid/Die    OS 5k/Die
-----------------------------------------------------------------------
       10%          2        130       $15.53       $25.28       $45.40
       20%          1        130       $12.15       $18.64       $42.03
       35%          1        227       $11.97       $18.46       $41.85
       50%          1        325       $11.90       $18.38       $41.78
       59%          1        384       $11.87       $18.36       $41.75
       80%          1        520       $11.84       $18.32       $41.71

--- 4. Scale Sensitivity (50 Packaged QFN-48 Chips, 50% Raw Yield) ---
 Shuttles/yr   Slots/yr   Direct/Die   Hybrid/Die    OS 5k/Die    US 5k/Die
---------------------------------------------------------------------------
          52      2,184       $21.72       $53.00      $302.86      $641.69
         100      4,200       $21.72       $44.32      $171.10      $347.29
         150      6,300       $21.72       $38.97      $121.31      $238.77
         250     10,500       $21.72       $34.69       $81.48      $151.95
         375     15,750       $21.72       $32.55       $61.56      $108.54
         500     21,000       $21.72       $34.18       $54.29       $89.53

--- 5. Fulfilment & Test Options (1,000 Working Chips from One Tile) ---
Fulfilment  Foundry test   Raw yield  Cass  Shipped  Direct/Chip  Hybrid/Chip  OS 5k/Chip
-----------------------------------------------------------------------------------------
qfn48       probe + KGD          35%     5    1,000        $4.30        $6.25       $7.28
qfn48       probe + KGD          50%     4    1,000        $3.93        $5.56       $6.92
qfn48       probe + KGD          90%     2    1,000        $3.27        $4.24       $6.25
qfn48       none                 35%     5    2,858        $5.58        $7.54       $8.57
qfn48       none                 50%     4    2,000        $4.25        $5.88       $7.23
qfn48       none                 90%     2    1,112        $2.58        $3.56       $5.57
bare_die    probe + KGD          35%     5    1,000        $2.41        $4.37       $5.40
bare_die    probe + KGD          50%     4    1,000        $2.04        $3.67       $5.03
bare_die    probe + KGD          90%     2    1,000        $1.38        $2.36       $4.37
bare_die    none                 35%     5    2,858        $2.25        $4.20       $5.23
bare_die    none                 50%     4    2,000        $1.90        $3.53       $4.89
bare_die    none                 90%     2    1,112        $1.26        $2.23       $4.24
wlcsp       probe + KGD          35%     5    1,000        $2.77        $4.73       $5.76
wlcsp       probe + KGD          50%     4    1,000        $2.34        $3.97       $5.33
wlcsp       probe + KGD          90%     2    1,000        $1.55        $2.53       $4.54
wlcsp       none                 35%     5    2,858        $2.59        $4.55       $5.58
wlcsp       none                 50%     4    2,000        $2.19        $3.82       $5.17
wlcsp       none                 90%     2    1,112        $1.42        $2.40       $4.41
cob_module  probe + KGD          35%     5    1,000        $4.05        $6.00       $7.03
cob_module  probe + KGD          50%     4    1,000        $3.68        $5.31       $6.67
cob_module  probe + KGD          90%     2    1,000        $3.02        $3.99       $6.01
cob_module  none                 35%     5    2,858        $6.54        $8.49       $9.52
cob_module  none                 50%     4    2,000        $4.92        $6.55       $7.90
cob_module  none                 90%     2    1,112        $2.95        $3.93       $5.94
Costs are per expected working chip. With no foundry test, 'Shipped' untested parts go to the
customer, who finds the dead ones at board test. Bare-die and WLCSP inputs are placeholders.

--- 6. Sub-Tiles on a 40-Pin Chip-on-Board Carrier (Probed, Module-Tested) ---
Tile      Slots/ret     Defects  Yield    Qty  Cass  Direct/Slot  Direct/Mod  Hybrid/Mod
----------------------------------------------------------------------------------------
full             63        D0=5    59%    100     1       $1,163      $11.63      $18.11
full             63        D0=5    59%  1,000     3       $3,361       $3.36       $4.66
full             63      D0=0.3    96%    100     1       $1,157      $11.57      $18.06
full             63      D0=0.3    96%  1,000     2       $3,012       $3.01       $3.99
half            126        D0=5    76%    100     1         $801       $8.01      $11.25
half            126        D0=5    76%  1,000     3       $2,677       $2.68       $3.33
half            126      D0=0.3    98%    100     1         $799       $7.99      $11.23
half            126      D0=0.3    98%  1,000     2       $2,505       $2.50       $2.99
quarter         252        D0=5    87%    100     1         $620       $6.20       $7.82
quarter         252        D0=5    87%  1,000     2       $2,262       $2.26       $2.51
quarter         252      D0=0.3    99%    100     1         $619       $6.19       $7.81
quarter         252      D0=0.3    99%  1,000     2       $2,251       $2.25       $2.49
Yield from the Stapper model at each die area. Loaded cost assumes the extra slots sell at the
same 70% fill. The carrier price is reviewer-reported, not a quote.

--- 7. Ship Every Good Chip for $2,500 (Full Tile, 180 nm) ---
Wafers  Delivered as  Yield   Chips  Price each  Direct each  Direct/slot
    25      bare_die    59%     377       $6.63        $2.86       $1,078
    25      bare_die    80%     512       $4.88        $2.12       $1,086
    25         qfn48    59%     362       $6.91        $4.94       $1,787
    25         qfn48    80%     492       $5.08        $4.13       $2,032
    50      bare_die    59%     757       $3.30        $1.91       $1,447
    50      bare_die    80%   1,027       $2.43        $1.43       $1,464
    50         qfn48    59%     726       $3.44        $3.89       $2,823
    50         qfn48    80%     986       $2.54        $3.36       $3,315
Bare-die handling costs are placeholders. Fab running costs are not included.
```

## D. Go-To-Market Small-Volume Production Ladder (10k-Drone Benchmark)

```text
Universal Foundries — Go-To-Market Small-Volume Production Ladder
Example Customer: 10,000-unit drone maker @ $100 BOM | 3.48x3.48 mm QFN-48 | 50% Raw Yield

GTM Fulfillment Tier                  Turnaround             Direct/Chip Loaded/Chip    Price   % BOM  Foundry GP
-----------------------------------------------------------------------------------------------------------------
Tier 2: Trickle-Fill (Unsold MPW Slots)~6 wks (9 shuttles)          $1.38       $1.73    $4.00    4.0%     $26,182
Tier 3: Shared Prod Reticle (4 Grads) ~26 days (<1 mo)             $2.53       $3.90    $4.50    4.5%     $19,731
Tier 4a: Dedicated Reticle (1st 10k)  ~26 days (<1 mo)             $3.66       $6.38    $5.50    5.5%     $18,387
Tier 4b: Re-Order Full Cass (19,451)  ~23 days (no mask)           $2.03       $2.74    $3.25    3.2%     $23,766

--- Foundry P&L Impact: Selling 10 of 21 Unsold Shuttle Slots as Trickle-Fill (250 shuttles/yr) ---
Remaining free R&D/PCM slots/shuttle : 11 (2,750 free exp tiles/yr!)
Annual packaged GTM chips shipped    : 771,875 QFN-48 chips/yr (0 extra wafers!)
Annual Trickle-Fill revenue (@ $4)   : $3.09M / yr
Annual incremental profit            : +$2.03M / yr pure contribution!
```

## E. Early-Loading Gap & Member Minimum-Purchase Commitments

```text
Universal Foundries — Early-Loading Gap & Member Minimum-Purchase Commitments
Illustrative 5-year ramp (assumptions in mpw_assumptions.json → early_loading)

--- 1. Ramp: MPW + graduation contribution vs. fab fixed-cost floors ---
Year Shuttles  Fill Tapeouts ExpTiles    Revenue    Contrib  @100% fill  Gap OS 5k  Gap US 5k Gap Hybrid
--------------------------------------------------------------------------------------------------------
   1       12   40%      288      468     $1.96M    -$1.69M    $512,400    $29.69M    $66.69M    $36.69M
   2       52   55%    1,716    1,560    $11.70M     $4.07M     $11.22M    $23.93M    $60.93M    $30.93M
   3      150   70%    6,300    3,150    $42.97M    $23.04M     $36.78M     $4.96M    $41.96M    $11.96M
   4      250   70%   10,500    5,250    $71.61M    $40.65M     $63.55M      $0.00    $24.35M      $0.00
   5      500   70%   21,000   10,500   $143.22M    $84.67M    $130.48M      $0.00      $0.00      $0.00

'@100% fill' is the contribution if every customer slot sold. Where it is still below the
floor, no tile-level purchase commitment can close the gap: the shortfall is fab fixed cost,
not empty slots.

--- 2. Member minimum-purchase commitments that cover the gap ---
Members pre-commit to production wafers at $2,400/wafer; 67% of each committed dollar is left after marginal wafer + back-end cost.

Floor                       Fixed/yr   5-yr gap Breakeven   Y1 commit   Y2 commit   Y3 commit   Y4 commit   Y5 commit
---------------------------------------------------------------------------------------------------------------------
Overseas 5k WSPM             $28.00M    $58.57M    Year 4     $44.53M     $35.89M      $7.44M       $0.00       $0.00
US 5k WSPM                   $65.00M   $193.92M    Year 5    $100.03M     $91.39M     $62.94M     $36.52M       $0.00
US hybrid 20k (WSA gap)      $35.00M    $79.57M    Year 4     $55.03M     $46.39M     $17.94M       $0.00       $0.00

--- 3. Peak-year commitment per member, and the fab capacity it occupies ---
Floor                      Peak commit  Wafers/yr  % of fab    5 members   10 members   20 members
--------------------------------------------------------------------------------------------------
Overseas 5k WSPM               $44.53M     18,554       31%       $8.91M       $4.45M       $2.23M
US 5k WSPM                    $100.03M     41,679       69%      $20.01M      $10.00M       $5.00M
US hybrid 20k (WSA gap)        $55.03M     22,929       10%      $11.01M       $5.50M       $2.75M
```

## E2. Sub-Tiles on a Chip-on-Board Carrier: Effect on the Plan

```text
Universal Foundries — Sub-Tiles on a Chip-on-Board Carrier: Effect on the Plan
Tile mix implied by the segments: 13% full, 22% half, 65% quarter. Yields at D0 = 5/cm2.
Every share, price and rate below is an assumption.

--- 1. Three customer segments ---
Segment                            Tape-outs Per cust/yr Proto qty   Price  Direct To product Units/yr  $/unit  Direct  Margin/yr Wafers/yr
-------------------------------------------------------------------------------------------------------------------------------------------
Hobbyists, universities, clubs           55%           3        25    $500    $488         1%    1,000   $3.25   $2.26       $988       0.3
Startups and small businesses            42%           2       100  $1,700    $873        12%    4,000   $4.15   $2.80     $5,403       4.2
Volume products (toys, consumer)          3%           2       100  $1,250    $711        25%   30,000   $0.93   $0.54    $11,691      10.3
Price/Direct are averages over the segment's tile mix. 'To product' is the share of tape-outs that
reach production; Margin/yr and Wafers/yr are per product in production.

--- 2. The five-year ramp, same shuttle cadence, by scenario ---
Scenario                                   Y5 tape-outs Y5 shuttles  Y5 fill  Y5 revenue  Y5 contrib  Y5 wafers
---------------------------------------------------------------------------------------------------------------
v1: full tile, QFN-48, wafer graduation          21,000         500      70%    $143.22M     $84.67M     50,300
Sub-tiles + carrier, demand x1                   21,000         500      28%     $43.87M     $-0.10M     18,567
Sub-tiles + carrier, demand x2                   42,000         500      56%     $87.74M     $23.48M     24,634
Sub-tiles + carrier, demand x4                   84,000         624      90%    $175.49M     $65.61M     39,867

--- 3. Five-year cash gap against each fab fixed-cost floor (breakeven year) ---
Scenario                                             Overseas 5k                 US 5k            Hybrid 20k
------------------------------------------------------------------------------------------------------------
v1: full tile, QFN-48, wafer graduation             $58.57M (Y4)         $193.92M (Y5)          $79.57M (Y4)
Sub-tiles + carrier, demand x1                   $149.98M (none)       $334.98M (none)       $184.98M (none)
Sub-tiles + carrier, demand x2                   $105.28M (none)       $290.28M (none)       $140.28M (none)
Sub-tiles + carrier, demand x4                      $65.71M (Y4)         $210.59M (Y5)          $90.59M (Y5)
Five-year gap per tape-out served (Overseas 5k floor), i.e. the subsidy each one needs:
  v1: full tile, QFN-48, wafer graduation       39,804 tape-outs   $1,471 each
  Sub-tiles + carrier, demand x1                39,804 tape-outs   $3,768 each
  Sub-tiles + carrier, demand x2                79,608 tape-outs   $1,322 each
  Sub-tiles + carrier, demand x4               159,216 tape-outs   $413 each
Demand multiplier at which the sub-tile plan is no worse than v1 (Overseas 5k floor):
  on subsidy per tape-out   1.9x the v1 tape-out count
  on total five-year gap    5.0x

--- 4. Who carries the fixed cost: year 5 by segment ---
Scenario / segment                          Customers  Tape-outs  Products    Revenue     Margin  Share
-------------------------------------------------------------------------------------------------------
Sub-tiles + carrier, demand x1
  Hobbyists, universities, clubs                3,850     11,550       116     $6.15M     $2.32M    11%
  Startups and small businesses                 4,410      8,820     1,058    $32.56M    $16.81M    78%
  Volume products (toys, consumer)                315        630       158     $5.16M     $2.35M    11%
Sub-tiles + carrier, demand x2
  Hobbyists, universities, clubs                7,700     23,100       231    $12.30M     $4.64M    11%
  Startups and small businesses                 8,820     17,640     2,117    $65.13M    $33.61M    78%
  Volume products (toys, consumer)                630      1,260       315    $10.32M     $4.70M    11%
Sub-tiles + carrier, demand x4
  Hobbyists, universities, clubs               15,400     46,200       462    $24.60M     $9.28M    11%
  Startups and small businesses                17,640     35,280     4,234   $130.25M    $67.23M    78%
  Volume products (toys, consumer)              1,260      2,520       630    $20.63M     $9.40M    11%
Margin is before shuttle costs (masks, wafers, experiment tiles), the mask shop and fab fixed cost.

--- 5. Sensitivities (demand needed to match v1's total five-year gap, Overseas 5k floor) ---
  as modelled                                             5.0x   105,656 tape-outs in Y5,  19,370 active hobby/edu customers
  hobby quarter tile at $750                              4.3x    90,543 tape-outs in Y5,  16,600 active hobby/edu customers
  hobby quarter tile at $1,000                            3.8x    79,653 tape-outs in Y5,  14,603 active hobby/edu customers
  hobbyists tape out 6x a year (customers, not demand)    5.0x   105,656 tape-outs in Y5,   9,685 active hobby/edu customers
  volume segment 6% of tape-outs (from startups)          4.7x    98,615 tape-outs in Y5,  18,079 active hobby/edu customers
  volume products at 60,000 units a year                  4.5x    94,701 tape-outs in Y5,  17,362 active hobby/edu customers
  volume products at 100,000 units a year                 4.0x    83,361 tape-outs in Y5,  15,283 active hobby/edu customers
  volume products at 300,000 units a year                 2.6x    54,676 tape-outs in Y5,  10,024 active hobby/edu customers
  volume products at 1,000,000 units a year               1.2x    25,693 tape-outs in Y5,   4,710 active hobby/edu customers
  no volume products reach production                     5.6x   118,178 tape-outs in Y5,  21,666 active hobby/edu customers

--- 6. Products in production needed to carry a fab from one segment alone ---
Floor            Fixed/yr  Hobbyists, universitie  Startups and small bus  Volume products (toys,
-------------------------------------------------------------------------------------------------
Overseas 5k       $28.00M                  28,353                   5,182                   2,395
US 5k             $65.00M                  65,820                  12,029                   5,560
Hybrid 20k        $35.00M                  35,441                   6,477                   2,994
```

## E3. Custom Chip vs. Off-the-Shelf Build, by Customer

```text
Universal Foundries — Custom Chip vs. Off-the-Shelf Build, by Customer
Design engineering is assumed to cost the customer nothing (AI + free tested IP). Part lists are illustrative.

--- 1. Total build cost per unit ---
Product                                      Units/yr  Catalogue   Custom   Saving           Parts      Joints
--------------------------------------------------------------------------------------------------------------
Class or club project (one-off)                    25      $4.00   $20.00  $-16.00 -400%    1 -> 1      0 -> 0
Sensor instrument (mixed-signal)                4,000      $8.01    $5.18   $+2.82  +35%   33 -> 7   142 -> 16
Product that ships an FPGA today                4,000      $8.37    $4.98   $+3.38  +40%   21 -> 2    106 -> 4
Light-and-sound toy                           300,000      $0.39    $0.97   $-0.58 -148%   12 -> 5     46 -> 8
Consumer sensor device (scale, thermometer)   300,000      $0.97    $1.03   $-0.05   -6%   19 -> 6   125 -> 10
Custom = our chip at its modelled price + what is still on the board + prototype spins spread over the product's life.

--- 2. Where the catalogue build's cost sits, and what the custom build leaves ---
Product                                          ICs  Passives   Board  Assembly  Part nos  Program  | Rest of custom
---------------------------------------------------------------------------------------------------------------------
Class or club project (one-off)                $4.00     $0.00   $0.00     $0.00     $0.00    $0.00             $0.00
Sensor instrument (mixed-signal)               $6.54     $0.10   $1.00     $0.23     $0.04    $0.10             $0.81
Product that ships an FPGA today               $7.40     $0.06   $0.60     $0.17     $0.03    $0.10             $0.61
Light-and-sound toy                            $0.22     $0.02   $0.10     $0.04     $0.00    $0.02             $0.21
Consumer sensor device (scale, thermometer)    $0.68     $0.03   $0.14     $0.10     $0.00    $0.02             $0.27

--- 3. The chip price that wins ---
Product                                      Must be under  Our price  Our direct  Spins/unit                       Verdict
---------------------------------------------------------------------------------------------------------------------------
Class or club project (one-off)                    $-16.00      $0.00       $0.00     $20.000           not a cost decision
Sensor instrument (mixed-signal)                     $6.82      $4.00       $2.68      $0.375             wins at our price
Product that ships an FPGA today                     $7.38      $4.00       $2.68      $0.375             wins at our price
Light-and-sound toy                                  $0.17      $0.75       $0.36      $0.005                 loses on cost
Consumer sensor device (scale, thermometer)          $0.70      $0.75       $0.36      $0.005    wins only near direct cost

--- 4. Which free IP blocks remove the most from catalogue builds ---
IP block                                     Products  $ removed  Parts removed
-------------------------------------------------------------------------------
LDO + power-on reset                                3      $0.43             11
sigma-delta / SAR ADC                               2      $3.04             10
RISC-V core + SRAM + ROM/flash interface            2      $1.06             10
high-current output drivers                         2      $0.39              8
trimmed RC oscillator                               2      $0.38              5
customer logic as standard cells                    1      $6.54             11
programmable-gain front end                         1      $1.22              5
bandgap reference                                   1      $0.51              3
USB full-speed PHY                                  1      $0.46              4
mask ROM / carrier flash                            1      $0.30              2
LCD segment driver                                  1      $0.12              3
capacitive touch sensing                            1      $0.08              3
class-D speaker driver                              1      $0.08              4
small controller + mask ROM                         1      $0.03              2
$ and parts removed are summed over one unit of each product that uses the block.
```

## E4. Design Starts to Fill a Fab

```text
=== Filling a Fab from Design Starts ===
Source: Tim 'mithro' Ansell, 'GF Wafer Amounts & Potential Revenue Calculations' (Google Sheets), read 2026-12-21

--- 1. The Sheet, Reconstructed (rough estimates, not GlobalFoundries data) ---
Fab                  Wafers/yr   Rev $M  Customers  Starts/yr  MPWs/yr  MPW waf.   MPW %
Fab 1 Module 1         420,000    1,680        420     42,000    1,050    26,250   6.25%
Fab 1 Module 2         300,000    1,200        300     30,000      750    18,750   6.25%
Fab 1 Module 3          72,000      288         72      7,200      180     4,500   6.25%
Fab 2                  672,000      672        672     67,200    1,680    42,000   6.25%
Fab 3-5 (GigaFab)      648,000    1,296        648     64,800    1,620    40,500   6.25%
Fab 7                  600,000    1,800        600     60,000    1,500    37,500   6.25%
Fab 8                  720,000    5,040        720     72,000    1,800    45,000   6.25%
Fab 9                  600,000    1,800        600     60,000    1,500    37,500   6.25%
Total                4,032,000   13,776

--- 2. Cross-Check Against Reported FY2025 (300 mm equivalent) ---
                                  Sheet    Reported   Ratio
Revenue $M                       13,776       6,791   2.03x
Capacity, wafers/yr           2,965,333   2,758,824   1.07x
Revenue per wafer $               4,646       2,896   1.60x
Reported capacity is shipments / utilization. Reported revenue includes non-wafer revenue.

--- 3. Design Starts a Year to Fill a Fab (MPW wafers counted inside capacity) ---
Funnel                      Waf/start     WSPM  Starts/yr  Customers  MPWs/yr   MPW %
Sheet: 1% x 1,000 wafers         10.0    5,000      5,647         56      141    5.9%
Sheet: 1% x 1,000 wafers         10.0   20,000     22,588        226      565    5.9%
Sheet: 1% x 1,000 wafers         10.0   54,000     60,988        610    1,525    5.9%
Sheet: 1% x 100 wafers            1.0    5,000     36,923        369      923   38.5%
Sheet: 1% x 100 wafers            1.0   20,000    147,692      1,477    3,692   38.5%
Sheet: 1% x 100 wafers            1.0   54,000    398,769      3,988    9,969   38.5%
Ours: 12% x 15 wafers             1.8    5,000     25,050      3,006      596   24.9%
Ours: 12% x 15 wafers             1.8   20,000    100,199     12,024    2,386   24.9%
Ours: 12% x 15 wafers             1.8   54,000    270,537     32,464    6,441   24.9%

--- 4. Starts a Year to Fill 5,000 WSPM, by Conversion and Customer Size (our shuttle) ---
Conversion        15 w/yr      50 w/yr     100 w/yr     300 w/yr   1,000 w/yr
1%                 80,511       54,783       37,612       16,689        5,663
3%                 57,403       28,636       16,689        6,253        1,961
12%                25,050        9,097        4,764        1,640          498

--- 5. If a Product Reorders for Several Years: Starts a Year to Fill 5,000 WSPM ---
Funnel                            1 yr       3 yr       5 yr
Sheet: 1% x 1,000 wafers         5,647      1,959      1,185
Sheet: 1% x 100 wafers          36,923     16,552     10,667
Ours: 12% x 15 wafers           25,050     10,008      6,253
```

## E5. Customer Mix & Break-Even Slot Price

```text
=== Customer Mix: Who Pays for the Fab? ===
Prices net of packaging and test. The discount curve is an assumption.

--- 1. Contribution per Customer per Year, by Size ---
Wafers/yr  Western $/waf       $/yr    Asian $/waf       $/yr
       15          2,050     24,000          2,050     24,000
       50          1,692     62,111          1,441     49,569
      100          1,515    106,530          1,177     72,682
      300          1,272    246,601            853    121,003
    1,000          1,050    600,000            600    150,000

--- 2. Customers Needed to Cover the Floor Alone (share of total fab capacity) ---
Prices   Wafers/yr       Overseas 5k             US 5k        Hybrid 20k
Western         15       1,167 (29%)       2,709 (68%)        1,459 (9%)
Western        100         263 (44%)        611 (102%)         329 (14%)
Western      1,000          47 (78%)        109 (182%)          59 (25%)
Asian           15       1,167 (29%)       2,709 (68%)        1,459 (9%)
Asian          100         386 (64%)        895 (149%)         482 (20%)
Asian        1,000        187 (312%)        434 (723%)         234 (98%)
Over 100% cannot be done. The hybrid fab's anchor customer already uses most of its capacity.

--- 3. Break-Even Slot Price with N Larger Customers ---
List price $2,500; direct cost $1,188 a slot. x = wafers do not fit the fab.

Overseas 5k, Western volume prices
Shuttles/yr         none    10 x 100    50 x 100  10 x 1,000  25 x 1,000  40 x 1,000
52               12,364      11,877       9,926       9,617       5,496       1,375 
150               3,287       3,118       2,442       2,335         906        -523 
250               1,295       1,194         788         724        -133        -990x

Overseas 5k, Asian volume prices
Shuttles/yr         none    10 x 100    50 x 100  10 x 1,000  25 x 1,000  40 x 1,000
52               12,364      12,032      10,700      11,678      10,647       9,617 
150               3,287       3,172       2,710       3,049       2,692       2,335 
250               1,295       1,226         949       1,152         938         724x

US 5k, Western volume prices
Shuttles/yr         none    10 x 100    50 x 100  10 x 1,000  25 x 1,000  40 x 1,000
52               29,306      28,818      26,867      26,559      22,438      18,317 
150               9,160       8,991       8,315       8,208       6,779       5,350 
250               4,819       4,718       4,312       4,248       3,390       2,533x

US 5k, Asian volume prices
Shuttles/yr         none    10 x 100    50 x 100  10 x 1,000  25 x 1,000  40 x 1,000
52               29,306      28,973      27,642      28,619      27,589      26,559 
150               9,160       9,045       8,583       8,922       8,565       8,208 
250               4,819       4,750       4,473       4,676       4,462       4,248x

Hybrid 20k, Western volume prices
Shuttles/yr         none    10 x 100    50 x 100  10 x 1,000  25 x 1,000  40 x 1,000
52               15,570      15,082      13,131      12,822       8,701       4,581 
150               4,398       4,229       3,553       3,446       2,017         589 
250               1,962       1,860       1,455       1,390         533        -324 

Hybrid 20k, Asian volume prices
Shuttles/yr         none    10 x 100    50 x 100  10 x 1,000  25 x 1,000  40 x 1,000
52               15,570      15,237      13,906      14,883      13,852      12,822 
150               4,398       4,283       3,821       4,160       3,803       3,446 
250               1,962       1,893       1,616       1,819       1,605       1,390 

--- 4. If Fewer Designs Reorder: Break-Even Slot Price, Overseas 5k, 250 Shuttles ---
Conversion          none  25 x 1,000 Western    25 x 1,000 Asian
12%                1,295                -133                 938
6%                 2,735               1,307               2,378
3%                 3,455               2,027               3,098
1%                 3,935               2,507               3,578
```

## E6. Five-Year Ramp with Multi-Year Reorders

```text
=== Five-Year Ramp with Multi-Year Reorders ===
Evidence scenarios: first order a year after tape-out, 85% of products reorder each year.

--- 1. Contribution by Year and Five-Year Gap, $M (* = production limited by fab capacity) ---
Scenario                          Y1      Y2      Y3      Y4      Y5  Overseas gap  even        US gap  even
v1: 12%, same year, once        -1.7     4.1    23.0    40.6    84.7          58.6    Y4         193.9    Y5
v1, orders a year later         -2.5    -0.0     9.8    28.6    54.4          76.7    Y4         234.7 never
Evidence: 4.5%, 15 wafers       -2.5    -0.6     7.0    19.0    42.8          89.0    Y5         259.2 never
Evidence: 4.5%, 50 wafers       -2.5    -0.2     9.3    28.2    62.7          77.5    Y4         227.6 never
Evidence: 4.5%, 150 wafers      -2.5     0.3    12.8   42.4*   52.5*          73.5    Y4         219.6 never

--- 2. Five-Year Gap if Demand Falls Short, Overseas 5k (break-even year) ---
Scenario                           100% demand        50% demand        25% demand        10% demand
v1: 12%, same year, once          $58.57M (Y4)      $84.36M (Y5)  $112.61M (never)  $136.92M (never)
v1, orders a year later           $76.71M (Y4)  $101.95M (never)  $127.73M (never)  $142.96M (never)
Evidence: 4.5%, 15 wafers         $89.04M (Y5)  $114.18M (never)  $133.82M (never)  $145.41M (never)
Evidence: 4.5%, 50 wafers         $77.47M (Y4)     $100.04M (Y5)  $125.90M (never)  $142.29M (never)
Evidence: 4.5%, 150 wafers        $73.45M (Y4)      $90.92M (Y5)  $113.58M (never)  $137.43M (never)

--- 3. Five-Year Gap if Demand Falls Short, US 5k (break-even year) ---
Scenario                           100% demand        50% demand        25% demand        10% demand
v1: 12%, same year, once         $193.92M (Y5)  $256.71M (never)  $297.61M (never)  $321.92M (never)
v1, orders a year later       $234.73M (never)  $286.95M (never)  $312.73M (never)  $327.96M (never)
Evidence: 4.5%, 15 wafers     $259.20M (never)  $299.18M (never)  $318.82M (never)  $330.41M (never)
Evidence: 4.5%, 50 wafers     $227.57M (never)  $283.37M (never)  $310.90M (never)  $327.29M (never)
Evidence: 4.5%, 150 wafers    $219.59M (never)  $261.52M (never)  $298.58M (never)  $322.43M (never)

Paid tape-outs a year, years 1-5:
  100% demand: 288, 1,716, 6,300, 10,500, 21,000
   50% demand: 144, 858, 3,150, 5,250, 10,500
   25% demand: 72, 429, 1,596, 2,604, 5,250
   10% demand: 24, 165, 630, 1,050, 2,100
```

## E7. Merchant-Foundry Demand Test & Fab Gate

```text
=== Demand Test on Merchant Wafers ===
4 runs over 2 years; setup $350,000, overhead $650,000 a year.

--- 1. Net Cost of the Whole Test, $M, by Paid Designs per Run (Wafers at $1,500) ---
Paid/run     standard masks, $2,500   standard masks, $1,000       rush masks, $2,500       rush masks, $1,000
0                              1.97                     1.97                     2.11                     2.11
10                             1.89                     1.95                     2.03                     2.09
20                             1.81                     1.93                     1.95                     2.07
30                             1.73                     1.91                     1.87                     2.05
42                             1.64                     1.89                     1.78                     2.03
Paid designs at $2,500 that cover a run's direct cost: standard masks 41, rush masks 59 (of 60).

--- 2. Designs a Year at Which Owning Beats Buying (share of fab capacity used) ---
Merchant terms                           Overseas 5k               US 5k
standard masks, $1,500 wafers            9,860 (38%)        21,489 (84%)
standard masks, $1,000 wafers           15,562 (60%)       33,918 (132%)
rush masks, $1,500 wafers                7,813 (30%)        17,029 (66%)
rush masks, $1,000 wafers               11,011 (43%)        23,997 (93%)
Counts 1.74 production wafers a year per yearly design. Over 100% does not fit.

--- 3. Contracted Wafers a Year That Justify the Overseas Fab with Fewer Designs ---
Merchant terms                       500 designs   1,000 designs   2,000 designs   4,000 designs
standard masks, $1,500 wafers             28,361          26,846          23,816          17,756
standard masks, $1,000 wafers             55,204          53,371          49,706          42,376
rush masks, $1,500 wafers                 27,964          26,052          22,229          14,581
rush masks, $1,000 wafers                 54,446          51,856          46,676          36,316
x = does not fit a 5,000 wafer-a-month fab.

--- 4. What Openness Costs: Owning Minus Buying, $M a Year, Wafers at $1,500 ---
Fab, merchant masks                  500 designs   1,000 designs   2,000 designs   4,000 designs
Overseas 5k, standard masks                 29.8            28.2            25.0            18.6
Overseas 5k, rush masks                     29.4            27.4            23.3            15.3
US 5k, standard masks                       66.8            65.2            62.0            55.6
US 5k, rush masks                           66.4            64.4            60.3            52.3

--- 5. Can the Test Tell 4.5% Conversion from 12%? ---
 Designs  Pass mark  Passes if 4.5%  Passes if 12%
      60          5             13%            86%
     120         10              4%            92%
     168         14              2%            95%
```

## E8. Own the Mask Shop, Rent the Wafer Line

```text
=== Own the Mask Shop, Rent the Wafer Line ===
20 new plates and 42 paid designs a run; 25 wafers a run at $1,500 if bought.

--- 1. Volume at Which Our Own Mask Shop Beats Buying Masks ---
Bought mask price           Shop           Set-up  Plates/yr  Runs/yr  Designs/yr
180 nm standard, $1,600     used ALTA        3.8M      2,515      126       5,282
180 nm standard, $1,600     new SLX         12.0M      3,092      155       6,493
180 nm rush, $2,400         used ALTA        3.8M      1,428       71       2,999
180 nm rush, $2,400         new SLX         12.0M      1,429       71       3,001
130 nm blended, $3,000      used ALTA        3.8M      1,078       54       2,264
130 nm blended, $3,000      new SLX         12.0M      1,085       54       2,278

--- 2. Masks and Wafers per Paid Design, $ (New SLX) ---
Designs/yr (runs)     A: buy, standard  A: buy, 130 nm  B: own masks  C: own both
504 (12)                         1,655           2,321         6,493       61,423
1,092 (26)                       1,655           2,321         3,608       28,624
2,184 (52)                       1,655           2,321         2,372       14,567
4,200 (100)                      1,655           2,321         1,938        7,980
6,300 (150)                      1,655           2,321         1,671        5,490
10,500 (250)                     1,655           2,321         1,457        3,498
14,700 (350)                     1,655           2,321         1,365        2,645
Used ALTA in place of the SLX, option B: 1,092 designs $2,913, 2,184 designs $2,364, 4,200 designs $1,783.

--- 3. With Our Own Mask Shop, When Does Owning the Fab Also Pay? ---
At $1,500 a bought wafer: 26,667 wafers a year of our own demand, or about 11,437 designs a year if production orders follow as planned.
At $1,000 a bought wafer: 50,909 wafers a year of our own demand, or about 21,834 designs a year if production orders follow as planned.

--- 4. Selling Masks to Others, With No Chips of Our Own ---
used ALTA: plates a year to cover full cost: 180 nm standard 2,515; 180 nm rush 1,428; 130 nm blended 1,078
new SLX: plates a year to cover full cost: 180 nm standard 3,092; 180 nm rush 1,429; 130 nm blended 1,085

--- 5. Days From a Run Closing to Chips ---
Masks                          Mask days  Line at 2 days/layer  Line at 0.75
Bought masks, standard                35                    89            59
Bought masks, rush                    21                    75            45
Our masks, shipped (2 days)            4                    58            28
Our masks, our fab                     2                    56            26
Includes 1 day of checks and 5 of test and packaging; 24 layers. No queue is included.
```

## E9. The Plan: Small Fab from Used Tools

```text
=== Building from Used 200 mm Tools: 85 Tools, 360 Runs of 10 Wafers a Year, 180 nm, Southeast Asia ===
                                                 85-tool  82-ref
KrF scanner                                            2       3
i-line scanner, full field                             2       2
Coat and develop track                                 2       4
Line-width microscope                                  2       2
Overlay metrology                                      3       2
Dry etcher                                             8       7
Resist strip                                           4       3
Wet bench                                              5       8
Medium-current implanter                               2       2
High-current implanter                                 2       1
High-energy implanter                                  2       2
Furnace tube                                          11      11
Rapid heating                                          4       3
Metal deposition                                       4       4
General insulator deposition                           4       3
Gap-fill oxide deposition                              4       3
Tungsten deposition                                    3       2
Polisher                                               6       5
Film thickness metrology                               2       2
Defect inspection                                      2       2
Defect review microscope and particle counter          2       2
Wafer sorters, laser marker and scrubbers              5       5
Resistance, stress and electrical test                 4       4
Total                                                 85      82

$M (existing cleanroom vs. new cleanroom)
Item                                    Existing    New site
Used tools                                 10-32       10-32
Refurbish                                   5-32        5-32
Move and install                           21-42       21-42
First spare parts                           5-15        5-15
Gas and chemical systems                   12-36       12-36
Cleanroom                                   6-31       25-89
Water, power and waste treatment            5-18       20-51
Building                                    5-16       20-45
Site, design and permits                     2-9        8-25
Fab total                                 72-231     127-368

Change in the money to open, $M, from an existing cleanroom at today's staffing
Build a new cleanroom instead                +84    +224
The AI crew and a shorter build              -35     -97
All tools donated, still refurbished         -12     -45
Ten fewer tools                               -5     -18
A cleanroom one fifth smaller                 -2      -9

                                               All capital     To open   Each year  Staff
Southeast Asia
  Existing cleanroom                               167-507     213-671       27-47    189
  Existing cleanroom, with AI                      167-507     178-574       22-43  61-91
  Existing cleanroom, and labor-heavy capital      126-410     137-477       22-43  61-91
  New cleanroom                                    237-698     297-895       27-47    189
  New cleanroom, with AI                           237-698     250-779       22-43  61-91
  New cleanroom, and labor-heavy capital           191-590     204-670       22-43  61-91
Japan
  Existing cleanroom                               167-507     231-712       35-56    189
  Existing cleanroom, with AI                      167-507     180-583       24-47  61-91
  Existing cleanroom, and labor-heavy capital      126-410     139-487       24-47  61-91
  New cleanroom                                    237-698     322-944       35-56    189
  New cleanroom, with AI                           237-698     253-790       24-47  61-91
  New cleanroom, and labor-heavy capital           191-590     207-681       24-47  61-91
United States
  Existing cleanroom                               167-507     265-785       54-74    189
  Existing cleanroom, with AI                      167-507     186-607       36-61  61-91
  Existing cleanroom, and labor-heavy capital      126-410     145-511       36-61  61-91
  New cleanroom                                    237-698   367-1,031       54-74    189
  New cleanroom, with AI                           237-698     261-819       36-61  61-91
  New cleanroom, and labor-heavy capital           191-590     216-710       36-61  61-91
```

## E9b. Draft Process Flow and Optional Modules

```text
=== Draft 180 nm-Class Process Flow: 1.8, 3.3, 5, 6, 10 V Transistors ===
130 steps, 25 exposures, 24 mask plates
With every fallback mask: 139 steps, 28 exposures, 28 mask plates
First draft, still used for tools and budgets: 146 steps, 30 exposures, 27 mask plates
Against SKY130: 86 kept, 21 changed, 23 new; 47 of its 171 steps left out

Module                                         Steps  Exposures  Tool visits
Isolation                                         11          1           18
Wells                                             12          3           19
Gate                                              12          3           23
Source and drain                                  26          6           41
Silicide                                           7          1           11
Contact                                            9          1           13
Metal 1                                           11          2           17
Metal 2                                           11          2           17
Metal 3                                           11          2           17
Metal 4                                           11          2           17
Metal 5                                            3          1            6
Passivation and test                               6          1            8
Fallback: 3.3 V threshold masks                    6          2           10
Fallback: own extension for 5 to 10 V PMOS         3          1            5
Optional: 20 V transistors                         4          1            6
Optional: Precision capacitors                     4          1            7
Optional: High-value resistors                     3          1            5

Visits to each tool, per wafer      Main  All options
Wet bench                             42           48
Coat and develop track                25           31
Resist strip                          25           31
Dry etcher                            16           17
i-line scanner, full field            14           20
Furnace tube                          12           12
KrF scanner                           11           11
Polisher                              11           11
Metal deposition                      11           12
General insulator deposition          10           11
Gap-fill oxide deposition              6            6
Medium-current implanter               6           12
Rapid heating                          5            5
High-current implanter                 5            5
Tungsten deposition                    5            5
High-energy implanter                  3            3
```

## E9c. Cheapest Tool Set for a Turnaround Goal

```text
=== Cheapest Tool Set for 45 Days by the Formula, 1,500 Wafers a Month ===
The formula runs optimistic. fab_line_sim.py gives the turnaround to expect.
'Start' needs tools ready 80% of the time and 10-hour repairs. 'Full' is the cautious case.
                                                  Now  Start  Full
KrF scanner                                         3      2     3
i-line scanner, full field                          2      2     4
Coat and develop track                              4      3     5
Line-width microscope                               2      2     3
Overlay metrology                                   2      2     3
Dry etcher                                          7      8    10
Resist strip                                        4      5     7
Wet bench                                           8      6     8
Medium-current implanter                            2      3     4
High-current implanter                              2      2     3
High-energy implanter                               2      2     2
Furnace tube                                       11     12    14
Rapid heating                                       3      4     4
Metal deposition                                    4      5     6
General insulator deposition                        3      5     6
Gap-fill oxide deposition                           3      4     5
Tungsten deposition                                 2      2     3
Polisher                                            5      6     6
Film thickness metrology                            2      2     2
Defect inspection                                   2      2     2
Defect review microscope and particle counter       2      2     2
Wafer sorters, laser marker and scrubbers           5      5     5
Resistance, stress and electrical test              4      4     4
Total                                              84     90   111

--- Cheapest Set for Each Formula Goal, second mask writer included ---
  Days  Tools   To open, $M
    55     98       318-964
    50    104       326-988
    47    108     332-1,006
    45    111     336-1,020
    43    117     344-1,048
    41    126     356-1,084
    39    145     381-1,165
    37   Cannot reach 37 days; the floor is about 37.4

--- What 1.8 V Costs ---
With 1.8 V  27 plates, 30 exposures, 111 tools, 288 runs a year from one mask writer
Without     23 plates, 25 exposures, 101 tools, 341 runs a year from one mask writer
Without reusing the three threshold plates: 259 runs a year
The plan needs 360 runs a year, so it needs a second mask writer

Start: about 18 tools down at a time, and 43 new breakdowns a day
Full: about 28 tools down at a time, and 28 new breakdowns a day

--- Donations: expected gifts among the full set ---
Few          15 tools, saving $2-7M
Likely       31 tools, saving $4-14M
Many         49 tools, saving $6-22M
A free tool saves only 28%-30% of its installed cost
Expected saving, before contingency              Tools  Chance     $k
Furnace tube                                        14     45%    709
Wet bench                                            8     30%    660
Dry etcher                                          10     35%    542
Polisher                                             6     20%    414
Wafer sorters, laser marker and scrubbers            5     35%    376
Resistance, stress and electrical test               4     40%    344
Metal deposition                                     6     15%    315
Coat and develop track                               5     20%    275
High-current implanter                               3     15%    270
Gap-fill oxide deposition                            5     20%    270
General insulator deposition                         6     20%    240
Medium-current implanter                             4     15%    240
Resist strip                                         7     40%    238
i-line scanner, full field                           4     15%    210
Rapid heating                                        4     25%    175
High-energy implanter                                2     10%    160
Film thickness metrology                             2     40%    160
Defect review microscope and particle counter        2     35%    150
Line-width microscope                                3     25%    150
Tungsten deposition                                  3     20%    135
Overlay metrology                                    3     30%     90
Defect inspection                                    2     10%     80
KrF scanner                                          3      5%     75

--- Money to Open, $M ---
                                             Today   With AI
Now, new cleanroom                         296-894   250-777
Now, existing cleanroom                    212-671   178-574
Start, one writer, new cleanroom           304-918   256-798
Start, one writer, existing cleanroom      218-689   182-589
Start, new cleanroom                       307-930   259-810
Start, existing cleanroom                  221-702   185-602
Full, new cleanroom                      336-1,020   283-889
Full, existing cleanroom                   243-772   203-663
```

## E9d. Simulated Turnaround

```text
=== Days From Run Close to Chips, Simulated ===
                                 Tools  Formula  Average  9 in 10 by  Within 60
Current tools                       84       99      115         130         0%
Current, good upkeep                84       55       61          66        48%
Start set, good upkeep              90       48       55          59        92%
Start set, cautious                 90       73       92         103         0%
Full set, cautious                 111       45       52          59        92%
Full set, good upkeep              111       39       43          47       100%
Full, no changeovers               111       44       51          58        95%
Full, runs not split               111       58       60          67        55%
Full, tools ready 65%              111       56       74          85         2%
Full, repairs take 72 hours        111       58       64          81        40%
Full, both                         111       82      116         141         0%
Full, tools ready 85%              111       38       41          46       100%
Start set, 1,200 wafers a month     90       43       49          53       100%
Fewer tools (formula 50 days)      104       49       56          64        75%
More tools (formula 40 days)       133       40       45          52        99%
```

## E9d2. Can We Beat 60 Days?

```text
Our plan runs at 1.56 days a mask layer. Average days, with nine in ten back by:

                                             Simulated      At 2.0      At 2.5
Our plan: 50 wafers, five metals               55 / 59     68 / 74     83 / 91
50 wafers, better habits                       41 / 45     52 / 57     64 / 70
50 wafers, three metals, better habits         32 / 36     40 / 45     49 / 55
25 wafers, same number of runs                 37 / 41     46 / 50     55 / 61
25 wafers, twice as many runs                117 / 141   148 / 179   183 / 222
25 wafers, better habits                       26 / 29     33 / 37     40 / 45
25 wafers, three metals, better habits         23 / 26     28 / 32     34 / 39
Our plan, tools as in the cautious case       92 / 103   116 / 131   142 / 161
25 wafers, tools as in the cautious case       49 / 58     61 / 72     75 / 88
```

## E9d3. A Menu by Voltage

```text
Option           Metals  Steps  Exposures  New plates  Full tile, 25 wafers
1.8 V only            5    116         20          19                $1,001
1.8 V only            3     94         16          15                  $957
3.3 V only            5    114         20          18                  $990
3.3 V only            3     92         16          14                  $946
1.8 and 3.3 V         5    131         25          22                $1,034
1.8 and 3.3 V         3    109         21          18                  $990
3.3 to 10 V           5    129         25          22                $1,034
3.3 to 10 V           3    107         21          18                  $990
Everything            5    146         30          26                $1,078
Everything            3    124         26          22                $1,034

Average days / nine in ten back by, 50-wafer runs, five metals (in brackets, average at 2.0 days a layer)
Option               Whole fab on it    All side by side        Three metals
1.8 V only              44 / 48 (54)        45 / 49 (55)        34 / 37 (41)
3.3 V only              44 / 48 (54)        45 / 49 (55)        33 / 37 (41)
1.8 and 3.3 V           49 / 53 (61)        49 / 53 (60)        38 / 41 (46)
3.3 to 10 V             48 / 53 (60)        47 / 52 (59)        38 / 41 (46)
Everything              55 / 59 (68)        52 / 57 (65)        43 / 47 (53)

Average days / nine in ten back by, 25-wafer runs, five metals (in brackets, average at 2.0 days a layer)
Option               Whole fab on it    All side by side        Three metals
1.8 V only              31 / 34 (38)        32 / 35 (38)        27 / 30 (32)
3.3 V only              31 / 34 (38)        31 / 35 (38)        27 / 29 (32)
1.8 and 3.3 V           34 / 38 (42)        34 / 38 (42)        30 / 33 (36)
3.3 to 10 V             34 / 37 (41)        34 / 37 (41)        29 / 32 (36)
Everything              37 / 41 (46)        37 / 41 (45)        33 / 36 (40)
```

## E9d4. Run Size

```text
=== 3.3 V only: 18 new plates, one mask writer supplies 417 runs a year ===
                             Average days / nine in ten back by, at this many runs a year                      Full tile        Quarter tile   
Wafers        360, no setup     360, habits              52             360             540             720    Chips     Cost    Chips     Cost
50                  44 / 48         46 / 50         40 / 44         58 / 63      overloaded      overloaded      757   $1,360    1,117     $639
25                  31 / 34         28 / 31         33 / 36         39 / 42         51 / 56      overloaded      377     $990      557     $479
10                  27 / 30         21 / 24         29 / 31         31 / 34         33 / 37         64 / 84      149     $768      221     $384
5                   25 / 27         19 / 21         27 / 30         28 / 31         31 / 34         62 / 81       73     $694      109     $352

=== Everything: 26 new plates, one mask writer supplies 288 runs a year ===
                             Average days / nine in ten back by, at this many runs a year                      Full tile        Quarter tile   
Wafers        360, no setup     360, habits              52             360             540             720    Chips     Cost    Chips     Cost
50                  54 / 59         90 / 97         48 / 52       109 / 118      overloaded      overloaded      757   $1,447    1,117     $661
25                  37 / 41         39 / 43         39 / 43         51 / 56      overloaded      overloaded      377   $1,078      557     $501
10                  32 / 35         26 / 29         34 / 37         37 / 40         43 / 48        96 / 109      149     $856      221     $406
5                   29 / 32         24 / 26         32 / 35         34 / 37         39 / 43        92 / 103       73     $782      109     $374
```

## E9d5. Fifty Chips in Thirty Days

```text
=== Fewest Tools for 3.3 V Chips in 30 Days, Nine Runs in Ten (two or more in every group) ===
                                                                               Tools  Average  9 in 10
5 wafers, 52 runs, good upkeep, better habits                                     81       19       22
5 wafers, 52 runs, good upkeep, usual habits                                      83       27       30
5 wafers, 52 runs, cautious, better habits                                        81       24       28
5 wafers, 52 runs, cautious, usual habits                                       not reached with 14 more tools
5 wafers, 360 runs, good upkeep, better habits                                    82       22       24
5 wafers, 360 runs, good upkeep, usual habits                                     94       27       30
5 wafers, 360 runs, cautious, better habits                                       89       25       30
5 wafers, 360 runs, cautious, usual habits                                      not reached with 14 more tools
5 wafers, 720 runs, good upkeep, better habits                                    89       24       27
5 wafers, 720 runs, good upkeep, usual habits                                   not reached with 14 more tools
5 wafers, 720 runs, cautious, better habits                                     not reached with 14 more tools
5 wafers, 720 runs, cautious, usual habits                                      not reached with 14 more tools
10 wafers, 52 runs, good upkeep, better habits                                    81       21       24
10 wafers, 52 runs, good upkeep, usual habits                                   not reached with 14 more tools
10 wafers, 52 runs, cautious, better habits                                       84       25       29
10 wafers, 52 runs, cautious, usual habits                                      not reached with 14 more tools
10 wafers, 360 runs, good upkeep, better habits                                   82       24       27
10 wafers, 360 runs, good upkeep, usual habits                                  not reached with 14 more tools
10 wafers, 360 runs, cautious, better habits                                    not reached with 14 more tools
10 wafers, 360 runs, cautious, usual habits                                     not reached with 14 more tools
10 wafers, 720 runs, good upkeep, better habits                                   90       27       30
10 wafers, 720 runs, good upkeep, usual habits                                  not reached with 14 more tools
10 wafers, 720 runs, cautious, better habits                                    not reached with 14 more tools
10 wafers, 720 runs, cautious, usual habits                                     not reached with 14 more tools
5 wafers, 52 runs, good upkeep, better habits, EVERY option in time               81       24       26
5 wafers, 360 runs, good upkeep, better habits, EVERY option in time              84       27       30

=== Opening With Single Tools ===
57 tools: 24 of 35 groups have one tool. Average 25 days, nine in ten by 29
Groups that keep two: KrF scanner, i-line scanner, Coat and develop track, Resist strip, before metal, Resist strip, after metal, Wet bench, before metal, Wet bench, after metal, Metal deposition: wiring, General insulator, after metal, Line-width microscope, Overlay metrology
If each tool had a 2% chance a year of a 30-day outage, the line would stop in 38% of years

=== Money, $M, Existing Cleanroom, Southeast Asia, Today's Staffing ===
                                 Tools  Staff     To open   A year  Opening, with AI A year, with AI
90-tool plan, 360 runs of 50        90    207     218-689    28-49           182-589           22-44
Suggested set, 360 runs of 5        83    188     211-666    27-47           176-569           22-43
Suggested set, 52 runs of 5         83    172     211-666    26-46           176-569           21-42
Single tools, 52 runs of 5          57    154     185-576    23-41           155-492           19-37

=== Cost of One Full-Tile Design ===
                                 Slots sold  Chips  Direct  Running the fab          Total    With opening   A chip
90-tool plan, 360 runs of 50            70%    757   1,447      1,854-3,225    3,301-4,672     4,742-9,229      4-6
                                        40%    757   2,443      3,244-5,644    5,687-8,087    8,209-16,060     8-11
Suggested set, 360 runs of 5            70%     73     694      1,759-3,088    2,453-3,782     3,847-8,184    34-52
                                        40%     73   1,226      3,078-5,404    4,305-6,630    6,745-14,333    59-91
Suggested set, 52 runs of 5             70%     73     694    11,888-21,087  12,582-21,781   22,234-52,254  172-298
                                        40%     73   1,226    20,803-36,902  22,030-38,129   38,921-91,456  302-522
Single tools, 52 runs of 5              70%     73     694    10,465-18,576  11,160-19,270   19,623-45,656  153-264
                                        40%     73   1,226    18,315-32,508  19,541-33,734   34,353-79,910  268-462
Quarter tile, 5 wafers: 109 good chips, $352 direct

=== Masks ===
18 plates take 14 to 26 hours to write. First plate needed 0.6 days after wafers start, even with no waiting.
One writer supplies 417 quick runs a year, or 288 with every voltage

=== Test Wafers and Testing ===
360 runs: $57,600 to $540,000 a year at the usual ratios, $4 to $36 a design. One a day for every tool: $1,211,800, $80 a design
52 runs: $8,320 to $78,000 a year at the usual ratios, $4 to $36 a design. One a day for every tool: $1,211,800, $555 a design
Hours for one tester to test 7,800 chips: 3 s each 9, 5 s each 13, 10 s each 24

=== Days Per Exposure, With 20 Exposures ===
At the pace of best fabs in a 1990s survey, 1.5: 35 days in all
At the pace of most fabs in it, low, 2.0: 45 days in all
At the pace of most fabs in it, high, 2.5: 55 days in all

=== What If (360 runs of 5 with good upkeep and better habits, unless it says otherwise) ===
                                                               Average  9 in 10  9 in 10, line 30% slower
82 tools, as planned                                                22       24                        30
82 tools, 60% more wafers in the line                              175      232                       300
83 tools, as planned                                                21       23                        29
83 tools, 60% more wafers in the line                               25       28                        35
83 tools, half the runs use every voltage: quick runs               22       24                        30
83 tools, half the runs use every voltage: the others               26       29                        36
83 tools, every run uses every voltage                              28       31                        38
83 tools, setup takes 30 minutes a lot, not 15                      25       28                        35
83 tools, usual habits                                              29       32                        40
83 tools, cautious upkeep                                           28       34                        42
83 tools, 10-wafer runs                                             23       26                        32
83 tools, 10-wafer runs of every voltage                            31       34                        43
83 tools, 52 runs                                                   19       22                        27
83 tools, 52 runs, four test wafers for each customer wafer         20       22                        28
Single tools, 52 runs, four test wafers for each                    31       36                        46
Single tools, 52 runs, cautious upkeep                              39       48                        60
83 tools, runs close at random, not evenly                          22       25                        30
```

## E9d6. The 30-Day Plan with Safer Inputs

```text
=== 83 Tools, 5 Wafers, 3.3 V ===
                                             Average  9 in 10
As planned                                      20.9     23.5
Setup 30 minutes, not 15                        24.9     27.9
Holds add 25%, not 10%                          23.1     26.1
50% extra wafers, not 25%                       21.7     24.4
Ready time by type, 8-hour repairs              19.4     21.4
Long outages                                    23.6     28.3
Long outages, with spares on the shelf          21.5     24.3
All of them                                     30.1     35.2
All of them, with spares on the shelf           27.2     30.4
All of them, 180 runs a year                    27.2     29.9
All of them, 52 runs a year                     24.9     27.7
All of them, 52 runs, with spares               23.7     26.1

=== Buying Tools, All Changes, 360 Runs, with spares ===
83 tools: 27.5, 30.8
85 tools: 26.3, 29.2
Added: Tungsten deposition +1, Overlay metrology +1
To open, $M: 213-671
360 runs: staff 189-189; open 213-671; year 27-47; open, AI 178-574; year, AI 22-43; existing cleanroom saves 84-224; design, share 1,775-3,116; design 2,469-3,810; chip 34-52; design, opening 1,407-4,441
52 runs: staff 173-173; open 213-671; year 26-46; open, AI 178-574; year, AI 22-43; existing cleanroom saves 84-224; design, share 11,997-21,280; design 12,691-21,974; chip 174-301; design, opening 9,739-30,745
goal 26.2/29.0; 52 runs 23.5/26.0; every voltage 39.9/46.5; redraft, 1.8 V only 26.2/29.0; redraft, 3.3 V only 26.4/29.3; redraft, 1.8 and 3.3 V 28.6/32.0; redraft, 3.3 to 10 V 29.2/32.7; redraft, Everything 33.4/38.4; with fallbacks, 3.3 to 10 V 32.3/36.3; with fallbacks, Everything 37.6/43.7

=== Buying Tools, All Changes, 360 Runs, without spares ===
83 tools: 31.2, 38.2
85 tools: 30.4, 36.6
87 tools: 29.4, 34.5
89 tools: 26.8, 30.3
91 tools: 26.1, 29.3
Added: Coat and develop track +1, Etch: silicon +1, Resist strip, after metal +1, Wet bench, before metal +1, Rapid heating, silicide +1, Line-width microscope +1, Overlay metrology +2
To open, $M: 218-690
360 runs: staff 193-193; open 218-690; year 28-48; open, AI 182-590; year, AI 22-44; existing cleanroom saves 86-230; design, share 1,822-3,200; design 2,516-3,894; chip 34-53; design, opening 1,444-4,563
52 runs: staff 177-177; open 218-690; year 27-48; open, AI 182-590; year, AI 22-44; existing cleanroom saves 86-230; design, share 12,325-21,860; design 13,019-22,554; chip 178-309; design, opening 9,995-31,587
goal 26.5/30.0; 52 runs 23.9/26.4; every voltage 43.5/69.6; redraft, 1.8 V only 28.5/33.5; redraft, 3.3 V only 27.0/30.7; redraft, 1.8 and 3.3 V 30.7/37.1; redraft, 3.3 to 10 V 29.7/34.7; redraft, Everything 36.5/52.2; with fallbacks, 3.3 to 10 V 33.7/42.0; with fallbacks, Everything 45.7/78.4
```

## E9d7. Spare Parts, Donor Carcasses & Pre-Tested Module Pool

```text
=== 1. Standardized Chassis Families: 85 Live Tools -> 15 Families & 18 Donor Carcasses ===
Chassis family                                        Live  Donors         As-is        Landed
ASML PAS 5500 scanner platform                           4       2     $195–600k     $235–690k
TEL Clean Track ACT 8                                    2       1      $40–150k      $60–195k
Lam TCP / Rainbow 200 mm plasma etcher                   8       2      $65–190k     $105–280k
Gasonics L3510 microwave resist stripper                 4       1       $15–50k       $35–95k
Automated polypropylene / PTFE wet bench                 5       0            $0            $0
Varian E500 medium-current implanter                     2       1      $60–220k      $80–265k
Axcelis GSD 200 mm high-current / high-energy implanter     4       2     $210–740k     $250–830k
TEL Alpha-8SE vertical furnace                          11       1       $15–70k      $35–115k
Steag / Mattson Heatpulse 8108 rapid heater              4       1       $30–95k      $50–140k
Applied Materials Endura 5500 PVD mainframe              4       1      $65–210k      $85–255k
Applied Materials Centura 5200 CVD mainframe            11       2      $95–270k     $135–360k
Ebara F-REX200 rotary CMP polisher                       6       1      $35–200k      $55–245k
Hitachi S-9220 CD and defect-review SEM                  4       1      $35–120k      $55–165k
KLA / Soluris optical metrology and defect inspection     7       1      $65–240k      $85–285k
200 mm prober, scrubber and wafer-handling support       9       1       $15–75k      $35–120k
Total standardized fleet                                85      18   $0.94–3.23M   $1.30–4.04M
Unstandardized auction mix (38 models): 36 donors needed ($2.60–8.08M landed) -> standardization avoids 18 carcasses.

=== 2. Strategy B Pre-Tested Critical Subassembly Pool (Above $5.1–15.3M First Spares) ===
Subassembly / test kit                                  Qty            Unit           Total       Basis
Sub-fab dry roughing pumps                               10         $14–26k       $140–260k     sourced
Mag-lev turbomolecular pumps and controllers              8          $8–18k        $60–144k     sourced
Cryopumps and helium compressors                          8          $8–12k         $60–96k     sourced
RF/DC generators and motorized matchboxes                12         $10–32k       $114–384k     sourced
Wafer-handling robots and servo controllers               8         $10–22k        $80–176k     sourced
KrF excimer laser chamber, LNM and scanner kit            1       $350–950k       $350–950k  assumption
Implanter Bernas ion sources and HV supplies              9         $10–25k        $90–225k     sourced
Cleanliness-dedicated furnace quartz tubes and heaters    5         $22–52k       $110–260k     sourced
Board test rigs, leak detector and N2 dry cabinets        1       $150–355k       $150–355k  assumption
Subassembly pool subtotal                                62                     $1.15–2.85M
Donor carcasses landed (18 units)                        18                     $1.30–4.04M
Strategy B extra capital (direct)                                               $2.45–6.89M
Strategy B extra capital (with 25–40% contingency)                              $3.07–9.65M
Annual rebuild & KrF laser replenishment (42.5 swaps/yr): $0.48–1.29M/yr (existing budget already carries $2–5M/yr tool replacement).
Dry gray-space storage: 4,510–5,885 sq ft (0.8%–1.1% of Pocatello's 554,000 sq ft buildings, 0 sq ft of ISO 5 cleanroom).

=== 3. Three Spare-Parts Strategies Compared (360 Runs/Yr, 3.3 V, Existing Cleanroom, SE Asia) ===
Strategy                                    Tools Donors    Extra open     To open     Extra/yr  5w avg/p90  10w avg/p90
A. Baseline shelf spares only                  85      0            $0   $213–671M           $0   29 / 34 d    34 / 41 d
B. 85 tools + donor carcasses & module pool    85     18    +$3.1–9.6M   $216–681M +$0.48–1.29M   26 / 29 d    30 / 33 d
C. 91 live tools, no deep spares               91      0   +$5.6–18.4M   $218–690M +$0.72–1.27M   27 / 31 d    31 / 36 d

=== 4. Cost Added per Full-Tile Design over 10 Years (42 Paid Slots/Run at 70% Fill) ===
Strategy & volume                  Designs/yr   Cap/design  Rebuild/design   Total/design   5w (73 chips)  10w (149 chips)
Strategy B, 360 runs/yr                15,120      $20–$64         $32–$86       $52–$149     $0.71–$2.05      $0.35–$1.00
Strategy B, 180 runs/yr                 7,560     $41–$128        $63–$171      $104–$299     $1.42–$4.09      $0.70–$2.00
Strategy B, 52 runs/yr                  2,184    $140–$442       $219–$592    $359–$1,034    $4.92–$14.17      $2.41–$6.94
Strategy C, 360 runs/yr                15,120     $37–$122         $47–$84       $84–$205     $1.16–$2.81      $0.57–$1.38
Strategy C, 180 runs/yr                 7,560     $74–$243        $95–$167      $169–$411     $2.31–$5.63      $1.13–$2.76
Strategy C, 52 runs/yr                  2,184    $256–$842       $328–$579    $584–$1,421    $8.01–$19.47      $3.92–$9.54
```

## E9d8. Four-Way Wet Benches & Three Omitted Auxiliary Tool Groups

```text
=== 4-Way Wet-Bench Partition (Stanford SNF / EE410 Classes) ===
Pool                              SNF           3.3 V  All (draft 1)  All (draft 2)  Case 3 (3.3 V)
Wet bench: pre-furnace clean      wbdiff            6              8              8               6
Wet bench: front-end strip        wbnonmetal       15             25             20              15
Wet bench: salicide               wbsilicide        2              2              2               2
Wet bench: after metal            wbmetal          12             12             12               7
Solvent spray, after metal        PRX/EKC           0              0              0               5
Total post-step wet/solvent cleans                 35             47             42              35
Inline UV resist cure visits per wafer: 9 (3.3 V), 11 (all voltages)

=== Turnaround at 360 Runs a Year, 3.3 V, With Spare Parts (goal: 9 in 10 <= 30 days) ===
Scenario                                         Tools  5w avg  5w p90  10w avg  10w p90
Case 0: 85 tools, 2-way wet (3+2 = 5)               85    26.2    29.0     29.3     32.7
Case 1a: 85 tools, 4-way wet (2+1+1+1 = 5)          85   123.7   174.2    124.6    171.1
Case 1b: 85 tools, 4-way wet (1+2+1+1 = 5)          85    33.8    43.7     39.0     53.7
Case 2a: 88 tools, 4-way wet (2+2+2+2 = 8)          88    26.6    29.5     29.5     32.9
Case 2b: 89 tools, 4-way wet (3+2+2+2 = 9)          89    26.3    29.1     29.5     33.0
Case 2c: 89 tools, 4-way wet (2+3+2+2 = 9)          89    25.8    28.6     28.9     32.0
Case 3a: 94 tools, 4-way wet (2+2+2+2) + 6 aux      94    26.7    29.7     29.9     33.1
Case 3b: 95 tools, 4-way wet (2+3+2+2) + 6 aux      95    26.2    29.0     29.4     32.6
  Lone salicide (2+3+1+2), with spares              88    26.4    29.2        –        –
  Lone salicide (2+3+1+2), without spares           88    30.6    36.8        –        –

=== Three Omitted Auxiliary Tool Groups (Intel 200 mm Surplus List) ===
  Solvent spray, after metal (x2, inline): SEMITOOL WST 308 — SOLVENT SPRAY PROCESSOR (SSPli, 200mm) | $60-180k each | 0.91 x 0.99 m (similar)
  UV resist cure (x2, inline): AXCELIS TECHNOLOGIES INC 200 PCU — DUV CURE (DUVxx, 200mm) | $50-150k each | 1.10 x 1.60 m (similar)
  Cassette and box washer (x2, support): SEMITOOL STORM II — BOAT BOX CLEAN (BBCxx, 200mm, FAB SUPPORT) | $40-120k each | 1.68 x 1.52 m (similar)
    Used tools (6 aux)             $0.30-0.90M
    Refurbish (50-100%)            $0.15-0.90M
    Move and install (6 aux)       $1.50-3.00M
    Direct tool subtotal           $1.95-4.80M
    With 25-40% contingency        $2.44-6.72M

=== Cost & Cleanroom Space (Existing Cleanroom, Southeast Asia, 360 Runs of 5 Wafers) ===
Plan                               Tools  Staff    To open    With AI   Each yr       Design    Budget sq ft  Fab 10 sq ft
Case 0: Baseline (5 wet)              85    189  $213-671M  $178-574M   $27-47M $2,469-3,810   25,457-35,640 37,870 (fits)
Case 2a: 4-way wet (8 wet)            88    191  $216-682M  $180-583M   $27-48M $2,493-3,852   25,915-36,280 37,870 (fits)
    Delta vs. 85-tool baseline: +3.1 to +10.4 $M to open | schematic strip 36,029 sq ft | Fab 10 Bay 3+5 packed width 64.9 m / 76 m aisle
Case 2c: 4-way wet (9 wet)            89    192  $217-685M  $181-586M   $27-48M $2,501-3,866   26,067-36,494 37,870 (fits)
    Delta vs. 85-tool baseline: +4.2 to +13.9 $M to open | schematic strip 36,100 sq ft | Fab 10 Bay 3+5 packed width 65.1 m / 76 m aisle
Case 3a: 8 wet + 6 aux                94    195  $221-698M  $184-597M   $28-49M $2,540-3,936   26,829-37,561 37,870 (fits)
    Delta vs. 85-tool baseline: +8.3 to +27.0 $M to open | schematic strip 36,317 sq ft | Fab 10 Bay 3+5 packed width 65.7 m / 76 m aisle
Case 3b: 9 wet + 6 aux                95    196  $222-702M  $185-600M   $28-49M $2,548-3,949   26,982-37,774 37,870 (fits)
    Delta vs. 85-tool baseline: +9.3 to +30.5 $M to open | schematic strip 39,014 sq ft | Fab 10 Bay 3+5 packed width 73.7 m / 76 m aisle
```

## E9d9. Four-Rung 5-Wafer / 20-COB Product Ladder & Fab Profitability

```text
=== 1. Rung 1 — Priority 5-Wafer / 20-Castellated-COB Prototyping vs. 10-Wafer Options (70% Fill) ===
Prototype offer                                         Units  Avail KGD  Probe/run   Direct    Price  Net/full slot
5w Full tile (3.48×3.48 mm) — 20 COB modules               20         77      2.5 h     $761   $2,500        +$1,739
5w Half tile (1.70×3.48 mm) — 20 COB modules               20         99      3.9 h     $531   $1,250        +$1,439
5w Quarter tile (1.70×1.70 mm) — 20 COB modules            20        113      7.0 h     $416     $500          +$338
5w Small slice (1/40 full tile) — 1 COB + demo kit          1         77      4.8 h      $99     $100           +$40
5w Full tile + all-71 COB upgrade (+$200)                  71         77      9.1 h     $853   $2,700        +$1,847
10w Full tile — all 149 bare dies (current baseline)      149        153     18.2 h     $768   $2,500        +$1,732
10w Full tile — all 146 COB modules at $2,500             146        153     18.2 h   $1,046   $2,500        +$1,454

=== 2. Rung 2 — Daily 5-Wafer Shuttle Infill ($0 Mask NRE, $0 Extra Wafers) ===
Tier                         Copies  Chips/full slot (early->mat)  Slots/1k    Direct/chip   Price     Net/full slot
Full tile (3.48×3.48 mm)         1x                     74 -> 106       9.4   $1.68->$1.53   $4.50      +$208->+$315
Half tile (1.70×3.48 mm)         2x                    189 -> 228       4.4   $1.42->$1.37   $3.25      +$346->+$429
Quarter tile (1.70×1.70 mm)      4x                    434 -> 477       2.1   $1.31->$1.30   $2.50      +$516->+$575

=== 3. Rungs 3 & 4 — Background 25-Wafer Shared & Dedicated Production Cassettes ===
Production option                                           Mask/cust  Chips/cust (mat)  Direct (mat)   Price   Fab net/cass
Shared 25w (4× Full, 15 copies each)                           $2,070             7,956         $2.01   $3.50       +$47,344
Shared 25w (8× Half, 15 copies each)                           $1,035             8,564         $1.62   $2.50       +$60,078
Shared 25w (16× Quarter, 15 copies each)                         $518             8,939         $1.45   $1.95       +$72,084
Dedicated 25w Full (60 copies) — First cassette (new SLX masks)     $8,280            31,824         $1.97   $2.75       +$24,976
Dedicated 25w Full (60 copies) — Vault re-order ($0 masks)         $0            31,824         $1.71   $2.50       +$25,300
Dedicated 25w Quarter (240 copies) — First cassette (new SLX masks)     $8,280           143,021         $1.39   $1.55       +$22,370
Dedicated 25w Quarter (240 copies) — Vault re-order ($0 masks)         $0           143,021         $1.34   $1.45       +$16,347
Dedicated 25w Quarter bare KGD (240 copies, consumer COB)          $0           147,490         $0.24   $0.65       +$59,775

=== 4. Mixed-Queue Turnaround: 360 Priority 5w Prototypes + Background 25w Cassettes (85 Tools) ===
Bay 0 single SLX mask-writer budget: 360 x 18 = 6,480 proto plates/yr -> 1,020 spare plates/yr (56 new 18-plate prod reticles/yr; Bay 1 N2-vault re-orders use 0 plates).
 Bg 25w/yr  Wafers/yr   5w bare (avg/p90)    5w 20-COB smart    25w pkg (avg/p90)  SLX plates (50% reord)
         0      1,800       26.4 / 29.4 d      28.4 / 31.4 d                    —              6,480 (OK)
        24      2,400       26.8 / 29.9 d      28.8 / 31.9 d        42.8 / 48.2 d              6,696 (OK)
        48      3,000       27.2 / 30.2 d      29.2 / 32.2 d        45.2 / 52.0 d              6,912 (OK)
        72      3,600       27.8 / 30.8 d      29.8 / 32.8 d        48.1 / 56.8 d              7,128 (OK)
       108      4,500       28.5 / 31.7 d      30.5 / 33.7 d        53.7 / 65.2 d              7,452 (OK)
       144      5,400       29.4 / 32.5 d      31.4 / 34.5 d        65.8 / 84.6 d          7,776 (>1 SLX)

=== 5. Annual Fab Revenue, Net Contribution & Operating Break-Even ($M/yr) ===
85-tool annual running cost floors: SE Asia today $26.8–47.1M | SE Asia with AI $21.7–43.2M | Pocatello today $54.0–74.4M | Pocatello with AI $36.8–61.1M
Operating scenario                                           Rev  Proto net  Prod net  Total net        vs SEA w/ AI        vs SEA today        vs Poc w/ AI
Stage 1: Early ramp (120 runs/yr, 40% fill, access mix     $8.6M      $3.2M     $0.5M      $3.7M   −$18.0M / −$39.5M   −$23.1M / −$43.4M   −$33.0M / −$57.4M
Stage 2: Mid ramp (240 runs/yr, 55% fill, access mix +    $25.0M     $10.2M     $2.1M     $12.3M    −$9.4M / −$30.8M   −$14.5M / −$34.8M   −$24.4M / −$48.8M
Stage 3a: Full 360 runs/yr, 70% fill — Prototypes ONLY    $38.6M     $21.0M     $0.0M     $21.0M    −$0.7M / −$22.1M    −$5.8M / −$26.1M   −$15.7M / −$40.1M
Stage 3b: Full 360 runs/yr, 70% fill — Access mix + Inf   $46.4M     $21.0M     $3.3M     $24.3M    +$2.6M / −$18.9M    −$2.5M / −$22.8M   −$12.5M / −$36.8M
Stage 3c: Full 360 runs/yr, 70% fill — Startup mix + In   $47.6M     $25.2M     $4.3M     $29.5M    +$7.8M / −$13.7M    +$2.7M / −$17.6M    −$7.3M / −$31.6M
Stage 3d: Full 360 runs/yr, 70% fill — Startup mix + In   $51.2M     $25.2M     $6.5M     $31.7M   +$10.0M / −$11.4M    +$4.9M / −$15.4M    −$5.0M / −$29.4M
```

## E9e. Staff by Role

```text
Lots loaded a day: 669

=== 90 tools, good upkeep ===
                                                      Lean  Middle   Heavy
Operators                                               19      33      62
Maintenance technicians                                 26      63     128
Shift leaders                                            4       5      10
Facilities: power, gas, water, air                       9      10      16
Mask shop                                                4       7      10
Test and packaging                                       9      14      26
Process engineers                                       14      20      28
Integration, yield and device engineers                  6       9      14
Equipment engineers and parts                            6      10      16
Facilities and safety                                    6       9      12
Planning, software and tool control                      6       9      14
Customers, quality, buying, finance, management         12      18      26
Total                                                  122     207     362
Staff per tool                                         1.4     2.3     4.0

=== 111 tools, cautious ===
                                                      Lean  Middle   Heavy
Operators                                               19      33      62
Maintenance technicians                                 35      97     197
Shift leaders                                            4       5      10
Facilities: power, gas, water, air                       9      10      16
Mask shop                                                4       7      10
Test and packaging                                       9      14      26
Process engineers                                       14      20      28
Integration, yield and device engineers                  6       9      14
Equipment engineers and parts                            6      10      16
Facilities and safety                                    6       9      12
Planning, software and tool control                      6       9      14
Customers, quality, buying, finance, management         12      18      26
Total                                                  131     242     431
Staff per tool                                         1.2     2.2     3.9

Mask layers a day: 1,479
At the survey's productivity: 33-148 staff, of whom 17-74 operators
Budget: 270 staff, 5.5 layers per person a day
The emergency team needs 5 people on site, or 24 staff. robot_ready.py has the AI crew

Middle case, change in staff from one change at a time:
  Tools ready 85%                                    -16
  Tools ready 75%                                    +16
  Tools ready 90%                                    -31
  Five lots a run, not two                           +45
```

## E9e2. How Many Repair People

```text
Repair people for 85 tools                                     People  On shift  All staff, AI case
Our staffing model, busy-fab downtime                              59      12.4                  91
Berkeley model, average technicians per tool                       52      10.9                  84
Our staffing model, with the best AI result seen                   48       9.9                  79
Berkeley model by tool type, plus a share of its fixed crew        47       9.8                  79
Ten tools per technician per shift                                 41       8.5                  72
One technician in each of six areas, every shift                   29       6.0                  60
Berkeley model, only the part tied to tools                        18       3.7                  49
NIST's lab, maintenance hours per tool                             11       2.3                  43

Our model assumes 15 hands-on hours a tool a week
Busiest tools, share of the week on customer wafers: Line-width microscope 16%, Coat and develop track 8%, Metal deposition 8%, Overlay metrology 7%
```

## E9f. Robots in the Fab

```text
Lots loaded a day: 224
Robots busy or charging, average: 1.6-11.2
Fleet with a spare: 3-13, $0.1-3.9M to buy, $0.0-2.3M a year
Staff, middle case: 182; loading 11; repairs 59; all hands-on work 102; the rest 80

With AI: desk work mostly AI, robots load the tools, repair and safety people stay
Smaller: 61 staff, of whom 30 repair tools, about 6 of them on every shift
  Maintenance technicians 30; Facilities: power, gas, water, air 5; Mask shop 4; Test and packaging 7; Process engineers 2; Integration, yield and device engineers 1; Equipment engineers and parts 1; Facilities and safety 9; Planning, software and tool control 1; Customers, quality, buying, finance, management 2
Larger: 91 staff, of whom 59 repair tools, about 12 of them on every shift
  Maintenance technicians 59; Facilities: power, gas, water, air 5; Mask shop 4; Test and packaging 7; Process engineers 2; Integration, yield and device engineers 1; Equipment engineers and parts 1; Facilities and safety 9; Planning, software and tool control 1; Customers, quality, buying, finance, management 2
```

## E10. Open Fab Budget at Today's Pace

```text
=== Open Fab as a Public Good: Budget and What It Buys ($M) ===
Up to 360 runs of 10 wafers a year (300 customer wafers a month)

--- 1. Capital to Open (* = our guess, no source yet) ---
Cleanroom and used tools*                     72     231
Working capital*                              10      18
Environmental reserve                          5       8
Sensors and open control software             10      15
Mask shop                                     12      25
Test and packaging line*                       5      15
Bring up and qualify the open process*        20      50
Contingency*                                 25%     40%
Total capital                                167     507
Guesses are 80%-87% of capital before contingency.

--- 2. Running Cost a Year, by Location ---
Location              Base   With tools and open team
Southeast Asia          23                      27-47
Taiwan                  28                      32-52
Japan                   31                      35-56
Western Europe          38                      42-62
United States           50                      54-74

--- 3. Money Needed Before the First Customer Run (capital + build-phase running) ---
Southeast Asia         213-671
Taiwan                 224-697
Japan                  231-712
Western Europe         246-743
United States          265-785

--- 4. Yearly Support, Southeast Asia, Operating Years 1-5 ---
Demand vs plan         Y1       Y2       Y3       Y4       Y5   Five years
100%                29-49    27-47    19-40    12-32     4-24       91-193
50%                 29-50    28-48    24-44    21-41    12-32      115-216
25%                 29-50    29-49    27-47    25-45    21-41      131-233
10%                 30-50    29-50    28-49    28-48    26-46      141-242

--- 5. Whole Ask: Opening Plus Five Operating Years ---
Location              100% demand     50% demand     25% demand     10% demand
Southeast Asia            304-864        328-888        344-904        354-914
Taiwan                    342-916        366-939        382-956        392-965
Japan                     365-947        389-970        405-987        415-996
Western Europe          413-1,011      436-1,035      453-1,051      462-1,061
United States           490-1,111      513-1,134      530-1,151      539-1,160

--- 6. What It Buys in Five Operating Years, Southeast Asia ---
Demand      Paid designs  Open tiles   Yearly support per design   With opening cost
100%              33,924      15,516                $2,695-5,683       $8,965-25,477
50%               19,902       9,018               $5,768-10,862      $16,456-44,601
25%                9,951       4,509              $13,189-23,376      $34,564-90,855
10%                3,969       1,791              $35,489-61,029     $89,080-230,211

--- 7. Design Tries a Year for One Team ---
Today, 6-13 months, quarterly runs: 0.8-1.4
60 days, weekly runs, no queue: 3.9
30 days, weekly runs, no queue: 5.7

--- 8. Users of Open Data Needed Each Year to Justify the Support, Southeast Asia ---
Counts each paid design at $9,762 and each data user at $2,573-4,500 a year.
Demand       Yearly support only   With opening cost
100%                         0-0             0-2,293
50%                      0-1,701            0-14,750
25%                 1,516-10,530        3,879-23,579
10%                 4,538-15,817        6,902-28,865
```

## E11. Open Fab Budget with AI, 61 to 91 Staff

```text
=== Open Fab as a Public Good: Budget and What It Buys ($M) ===
Up to 360 runs of 10 wafers a year (300 customer wafers a month)

--- 1. Capital to Open (* = our guess, no source yet) ---
Cleanroom and used tools*                     72     231
Working capital*                              10      18
Environmental reserve                          5       8
Sensors and open control software             10      15
Mask shop                                     12      25
Test and packaging line*                       5      15
Bring up and qualify the open process*        20      50
Contingency*                                 25%     40%
Total capital                                167     507
Guesses are 80%-87% of capital before contingency.

--- 2. Running Cost a Year, by Location ---
Location              Base   With tools and open team
Southeast Asia          18                      22-43
Taiwan                  19                      23-46
Japan                   20                      24-47
Western Europe          23                      27-50
United States           32                      36-61

--- 3. Money Needed Before the First Customer Run (capital + build-phase running) ---
Southeast Asia         178-574
Taiwan                 179-580
Japan                  180-583
Western Europe         181-591
United States          186-607

--- 4. Yearly Support, Southeast Asia, Operating Years 1-5 ---
Demand vs plan         Y1       Y2       Y3       Y4       Y5   Five years
100%                24-46    22-43    14-36     7-28     0-20       67-173
50%                 24-46    23-45    19-40    16-37     7-28       89-197
25%                 24-46    24-45    22-43    20-41    16-37      106-213
10%                 24-46    24-46    23-45    23-44    21-42      115-223

--- 5. Whole Ask: Opening Plus Five Operating Years ---
Location              100% demand     50% demand     25% demand     10% demand
Southeast Asia            245-747        267-771        283-787        293-797
Taiwan                    253-766        277-789        293-806        303-815
Japan                     259-777        283-800        299-817        309-827
Western Europe            271-800        295-824        311-840        321-850
United States             324-867        348-891        364-907        374-917

--- 6. What It Buys in Five Operating Years, Southeast Asia ---
Demand      Paid designs  Open tiles   Yearly support per design   With opening cost
100%              33,924      15,516                $1,973-5,105       $7,210-22,029
50%               19,902       9,018                $4,481-9,876      $13,409-38,723
25%                9,951       4,509              $10,615-21,405      $28,471-79,099
10%                3,969       1,791              $29,036-56,088     $73,804-200,737

--- 7. Design Tries a Year for One Team ---
Today, 6-13 months, quarterly runs: 0.8-1.4
60 days, weekly runs, no queue: 3.9
30 days, weekly runs, no queue: 5.7

--- 8. Users of Open Data Needed Each Year to Justify the Support, Southeast Asia ---
Counts each paid design at $9,762 and each data user at $2,573-4,500 a year.
Demand       Yearly support only   With opening cost
100%                         0-0                 0-0
50%                        0-177            0-11,333
25%                    377-9,006        2,352-20,162
10%                 3,400-14,292        5,374-25,449
```

## E11b. Five-Year Donor Operating Plan: Idaho vs. Overseas

```text
=== Universal Foundries: 5-Year Donor Operating Plan — Version A (Idaho) vs. Version B (Overseas) ===
Phase 0 Demand & Site Validation Gate (Months 1–12): $2.0M (4 merchant shuttles + Fab 10 inspection + Malaysia DOE import ruling)

--- 1. Year-by-Year Operating Plan (Primary 10-Wafer Standard Shuttle Baseline, Full Ramp) ---
Line item                                   Pre-Open       Year 1       Year 2       Year 3       Year 4       Year 5      5-Yr Total
Shuttles / yr (10-wafer runs)                  Build           12           52          150          250          360             824
Paid shuttle fill rate                             —          40%          55%          70%          70%          70%      70% steady
Paid full-tile design equivalents                  —          288        1,716        6,300       10,500       15,120          33,924
Free open-experiment full tiles                    —          432        1,404        2,700        4,500        6,480          15,516

[Version A — Idaho: Pocatello Fab 10 + E3 Donated/In-Place US Tools, $3,000 Full / $500 Quarter / $100 Student]
Gross fab + open-team opex                         — $27.5–$53.1M $27.5–$53.1M $27.5–$53.1M $27.5–$53.1M $27.5–$53.1M      $137–$266M
Earned chip net contribution                       —        $0.5M        $3.3M       $12.8M       $21.3M       $30.6M          $68.5M
Net donor grant required                  $180–$602M $27.0–$52.6M $24.2–$49.8M $14.7–$40.3M  $6.2–$31.8M  $0.0–$22.5M      $252–$799M
  (5-yr operating grant alone: $72.0–$197.1M; Year-5 low-end operating surplus: +$3.2M; op grant/design: $2,122–$5,810)

[Version B — Overseas: Kulim, Malaysia New Cleanroom + Market Tools, $2,500 Full / $500 Quarter / $100 Student]
Gross fab + open-team opex                         — $21.4–$43.2M $21.4–$43.2M $21.4–$43.2M $21.4–$43.2M $21.4–$43.2M      $107–$216M
Earned chip net contribution                       —        $0.4M        $2.5M        $9.9M       $16.6M       $23.8M          $53.2M
Net donor grant required                  $253–$788M $21.0–$42.8M $18.9–$40.7M $11.4–$33.3M  $4.8–$26.6M  $0.0–$19.3M      $309–$951M
  (5-yr operating grant alone: $56.2–$162.7M; Year-5 low-end operating surplus: +$2.5M; op grant/design: $1,655–$4,797)

--- 2. All Eight 5-Year Donor Scenarios Compared ($M) ---
Scenario                                                         Pre-Open   5-Yr Op Grant   Whole 5-Yr Ask  Y5 Low Surp.   All-In / Design
Version A — Idaho (Primary US Donor Case)                      $180–$602M   $72.0–$197.1M       $252–$799M        +$3.2M    $7,431–$23,566
Version A (Conservative) — Idaho E2 Shipped-In Tools, $2,50    $194–$640M   $84.1–$212.4M       $278–$852M             —    $8,201–$25,127
Version A (Graduation Option) — Idaho E3 + 4-Rung Product L    $180–$602M   $72.2–$196.2M       $252–$799M        +$4.3M    $7,436–$23,538
Version A (Half-Demand Downside) — Idaho E3, 50% Demand        $180–$602M   $97.1–$225.4M       $277–$828M             —   $13,927–$41,590
Version B — Overseas / Malaysia (Primary New-Build Case)       $253–$788M   $56.2–$162.7M       $309–$951M        +$2.5M    $9,100–$28,033
Version B (Existing-Shell Upside) — Malaysia Carve-Out Clea    $180–$584M   $56.2–$162.7M       $236–$746M        +$2.5M    $6,964–$22,005
Version B (Graduation Option) — Malaysia New Cleanroom + 4-    $253–$788M   $48.1–$146.5M       $301–$935M       +$10.4M    $8,864–$27,556
Version B (Half-Demand Downside) — Malaysia New Cleanroom,     $253–$788M   $75.6–$184.7M       $328–$973M             —   $16,492–$48,887
```

## E12. Demand from the Top Down

```text
=== Who Could Fill the Open Fab ===
People who already build software or hardware, or study it: about 65M after removing overlap.

--- 1. How Few People It Takes (full-size $2,500 designs, two tries a year each) ---
Designs a year                               People   Of that group  Of those needing a custom chip
Plan, five-year average: 6,785                3,392     1 in 19,197                      1 in 1,920
All the fab can make: 15,120                  7,560      1 in 8,615                        1 in 861

--- 2. Small Designs a Year, All Services ---
Growth case                             2030      2031      2032      2033      2034
Slowest year seen (1.29x a year)       7,343     9,430    12,099    15,505    19,840
Its own 2027 forecast (1.49x a year)    13,029    19,229    28,248    41,221    59,584
Three-year average (1.86x a year)     30,745    54,958    95,312   157,473   242,490
Latest year (2.18x a year)            55,369   109,566   199,088   318,719   440,248

--- 3. Full-Size Designs We Would Get ---
Growth case                             2030      2031      2032      2033      2034
Slowest year seen (1.29x a year)         220       283       363       465       595
Its own 2027 forecast (1.49x a year)       391       577       847     1,237     1,788
Three-year average (1.86x a year)        922     1,649     2,859     4,724     7,275
Latest year (2.18x a year)             1,661     3,287     5,973     9,562    13,207

--- 4. Runs a Year Needed (* = more than the fab can make, 360) ---
Growth case                             2030      2031      2032      2033      2034
Slowest year seen (1.29x a year)          11        14        18        23        29
Its own 2027 forecast (1.49x a year)        20        29        42        61        88
Three-year average (1.86x a year)         45        81       140       230       355
Latest year (2.18x a year)                81       160       291      466*      643*

--- 5. Yearly Support, Southeast Asia, Low End, $M ---
Growth case                             2030      2031      2032      2033      2034
Slowest year seen (1.29x a year)          30        29        29        29        28
Its own 2027 forecast (1.49x a year)        29        28        27        26        25
Three-year average (1.86x a year)         27        25        23        18        11
Latest year (2.18x a year)                25        22        15        11        11

--- 6. Support per Design of Any Size ---
Growth case                             2030      2031      2032      2033      2034
Slowest year seen (1.29x a year)      $3,561    $2,753    $2,126    $1,640    $1,262
Its own 2027 forecast (1.49x a year)    $1,968    $1,305      $860      $564      $369
Three-year average (1.86x a year)       $783      $406      $211      $100       $41
Latest year (2.18x a year)              $402      $174       $65       $39       $39

--- 7. What Moves the Answer (runs needed in the last year, three-year average growth) ---
As modeled                                       355
Our share of the market, 20% / 80%          142 / 567
Extra tries from speed, 1x / 3.5x           178 / 620
Step up to full size, 1% / 5%               239 / 470
Step up to quarter size, 2% / 20%           239 / 499
Growth stops at 0.1% / 5% of the group      82 / 503
```

## E13. Three Chip Offers

```text
=== Three Chip Offers, 10-Wafer Runs at 180 nm (18 new plates) ===
Offer                                          Price   Chips  Direct cost  Left over  Price a chip
Full tile, all good chips, bare               $2,500     149         $768     $1,732        $16.78
Full tile, all good chips, mature yield       $2,500     203         $772     $1,728        $12.32
Quarter tile, bare                              $500     100         $365       $135         $5.00
Quarter tile, packaged                          $500      10         $415        $85        $50.00
Quarter tile, packaged                          $500     100         $595       $-95         $5.00
Quarter tile, all good chips, bare              $500     221         $384       $116         $2.26
Small design, with demo board                   $100       1          $87        $13       $100.00
Small design, chip on small board               $100       1          $47        $53       $100.00

Small design, direct cost by how many designs share the chip:
Designs sharing     With demo board  Small board only
20                             $120               $80
40                             $101               $61
80                              $91               $51
158                             $87               $47
300                             $84               $44
```

## E14. Money by Process Node

```text
=== Money Needed by Process Node (5,000 wafers a month, Southeast Asia, $M) ===
Node           To open   Each year   Open + 5 years   Logic    Masks per design  ...per unit of logic  Days  Open kit
180 nm         155-322       32-37          315-506    1.0x                $219                  $219    27  GlobalFoundries
130 nm         163-386       35-41          337-593    1.9x                $438                  $229    30  SkyWater, IHP
90 nm          200-521       41-50          404-773    4.0x       $3,571-14,286            $893-3,571    55  None we confirmed
65 nm        642-1,330       74-99      1,014-1,826    7.7x       $4,762-21,429            $621-2,794    55  ICsprout, 55 nm
40 nm        886-1,691      93-123      1,352-2,306   20.2x      $11,905-47,619            $588-2,352    55  None we found
28 nm      1,373-2,803     129-179      2,016-3,698   41.3x      $19,048-95,238            $461-2,305    55  None we found

Costs are before income from chips. Days exclude any queue.

New 300 mm fab at the same size, large-fab cost and with a small-fab penalty ($M):
90 nm: 279-531
65 nm: 327-623
40 nm: 384-731
28 nm: 489-930
```

## E15. Two Empty US 200 mm Shells & Excess-Building Costs

```text
=== US 200 mm Brownfield Shells, Excess-Hall Mothballing & Cold-Restart Cost Model ===
Public sources only (OpenStreetMap polygons, ATREG/Evertiq/ISJ/OPB notices, Idaho Power & EWEB tariffs).

--- 1. Real US 200 mm Shells: Public Specs & OpenStreetMap Building Footprints ---
  Former AMI / onsemi / LA Semiconductor 200 mm Campus (2300 W. Buckskin Road, Pocatello, ID 83201)
    Gross buildings: 554,000 sq ft on 31 acres | Cleanroom: 64,000 sq ft | Idle: 0.7 yrs
    OSM ground footprint (9 ways): 385,588 sq ft (35,822 m^2 -> ~1.4 effective floors) | Core way/610295141 (93,704 sq ft) | Substation way/591053340 (138 kV, 46,449 sq ft)
  Former Hyundai / Hynix / SK hynix 200 mm DRAM Campus (1830 Willow Creek Circle, Eugene, OR 97402)
    Gross buildings: 1,190,000 sq ft on 197 acres | Cleanroom: 170,000 sq ft | Idle: 18.2 yrs
    OSM ground footprint (9 ways): 345,150 sq ft (32,065 m^2 -> ~3.5 effective floors) | Core way/417514357 (243,887 sq ft) | Substation way/982440460 (115 kV, 36,723 sq ft)

--- 2. Active Foundry Electricity (2.2-3.5 MW avg, 19.3-30.7 GWh/yr, 85% load factor) ---
  US industrial average / multi-tenant park reference                  $1.64-3.53M/yr (8.5-11.5 c/kWh; vs. US ref: +0.00 to +0.00M)
  Idaho Power Schedule 19 (Large Power Service, Primary TOU >= 1 MW)   $1.37-2.29M/yr (7.1-7.5 c/kWh; vs. US ref: -0.27 to -1.23M)
  Eugene Water & Electric Board (EWEB) Schedule G-3 Primary (501-10,000 kW) $1.49-2.46M/yr (7.7-8.0 c/kWh; vs. US ref: -0.15 to -1.06M)

--- 3. Annual Excess-Shell Carrying Cost by Operating Posture ($M/yr) ---
  Site                        Disciplined mothball   Conditioned (un-mothballed)   Mothball + partial sublease
  Pocatello (498.5k excess)            $0.81-1.83M                   $3.04-5.88M                   $0.41-1.13M
  Eugene (1,134.5k excess)             $2.28-5.08M                  $7.86-15.47M                   $2.00-4.59M

--- 4A. United States, Today's Staffing (189 operating staff) | 10-Year NPV at 5% real (annuity factor 7.72) ---
  Option                                                  To open   Annual US   Shell drag   10-yr NPV     NPV vs New     Max Buy $M
  1. New right-sized building (55k sq ft)               367-1,031   53.5-73.8    0.00-0.00   780-1,601       +0 to +0       +0 to +0
  2. Right-sized leased / carved-out shell (70k sq ft)    271-804   54.6-75.9    1.12-2.10   693-1,389    +87 to +211    +87 to +211
  3. Pocatello, ID (554k sq ft, <1 yr cold)               292-878   54.0-74.4    0.81-1.83   710-1,453    +70 to +148    +78 to +173
  4. Eugene, OR (1.19M sq ft, ~18 yrs cold)             338-1,025   55.6-77.8    2.28-5.08   768-1,626     +12 to -25      +18 to -5
  4b. Eugene donated FREE ($0), mothballed              332-1,005   55.6-77.8    2.28-5.08   762-1,606      +18 to -5      +18 to -5
  4c. Eugene donated FREE ($0), un-mothballed           353-1,073   61.2-88.2   7.86-15.47   826-1,754    -46 to -153    -46 to -153

--- 4B. United States, With AI (61-91 operating staff) | 10-Year NPV at 5% real (annuity factor 7.72) ---
  Option                                                  To open   Annual US   Shell drag   10-yr NPV     NPV vs New     Max Buy $M
  1. New right-sized building (55k sq ft)                 261-819   36.2-60.5    0.00-0.00   541-1,286       +0 to +0       +0 to +0
  2. Right-sized leased / carved-out shell (70k sq ft)    190-621   37.3-62.6    1.12-2.10   478-1,105    +63 to +181    +63 to +181
  3. Pocatello, ID (554k sq ft, <1 yr cold)               206-678   36.8-61.1    0.81-1.83   490-1,151    +51 to +135    +59 to +160
  4. Eugene, OR (1.19M sq ft, ~18 yrs cold)               237-779   38.3-64.6    2.28-5.08   533-1,278       +8 to +9     +14 to +29
  4b. Eugene donated FREE ($0), mothballed                231-759   38.3-64.6    2.28-5.08   527-1,258     +14 to +29     +14 to +29
  4c. Eugene donated FREE ($0), un-mothballed             238-792   43.9-75.0   7.86-15.47   577-1,371     -36 to -84     -36 to -84

--- 5. Highest Rent at Which a Leased Bay Still Wins ($ per sq ft a year) ---
The $16-30 rent above is a guess at ordinary industrial rent. Real cleanroom may cost far more.
  against pocatello_id, today's staffing      39-101
  against new_greenfield, today's staffing    132-267
  against pocatello_id, with AI               36-95
  against new_greenfield, with AI             120-286
```

## E16. The Fab in Other Countries

```text
=== 85-Tool Fab by Place, Today's Staffing ($M) ===
                                           To open   Each year     Ten years
Pocatello, Idaho                           292-878       54-74     710-1,453
Quebec, new building                       334-999       42-66     655-1,510
Quebec, existing cleanroom                 240-758       42-66     561-1,269
Mexico, new building                       289-901       25-48     479-1,272
Mexico, existing cleanroom                 207-676       25-48     396-1,047
Malaysia, new building                     289-895       25-47     479-1,259
Malaysia, existing cleanroom               207-671       25-47     396-1,035
India, new building                        286-895       23-47     464-1,259
India, existing cleanroom                  204-671       23-47     382-1,035
Southeast Asia, new building               297-895       27-47     504-1,259
Southeast Asia, existing cleanroom         213-671       27-47     420-1,035
United States, new building              367-1,031       54-74     780-1,601
United States, existing cleanroom          265-785       54-74     678-1,354

=== 85-Tool Fab by Place, With AI, 61 to 91 Staff ($M) ===
                                           To open   Each year     Ten years
Pocatello, Idaho                           206-678       37-61     490-1,151
Quebec, new building                       258-811       32-56     505-1,243
Quebec, existing cleanroom                 183-601       32-56     430-1,033
Mexico, new building                       250-780       21-44     415-1,117
Mexico, existing cleanroom                 177-575       21-44       342-912
Malaysia, new building                     250-779       21-43     415-1,112
Malaysia, existing cleanroom               177-574       21-43       342-908
India, new building                        249-779       20-43     407-1,112
India, existing cleanroom                  177-574       20-43       335-908
Southeast Asia, new building               250-779       22-43     418-1,112
Southeast Asia, existing cleanroom         178-574       22-43       345-908
United States, new building                261-819       36-61     541-1,286
United States, existing cleanroom          186-607       36-61     466-1,075

=== Ten Years in a New Building Abroad, Less Pocatello ($M; negative means abroad is cheaper) ===
 Staff    Southeast Asia         India   SE Asia, US-level other costs
   189      -205 to -193  -246 to -193                     -121 to -92
    61         -72 to -4     -82 to -4                       +1 to +75
    91        -99 to -38   -116 to -38                      -24 to +45
   126       -134 to -84   -158 to -84                       -55 to +6
    19        -36 to +39    -39 to +39                     +33 to +110

=== Pocatello's Extra Ten-Year Cost Over a New Building in Southeast Asia, by Years of Running Before the AI Crew ($M) ===
   0 years: 112 to 121
   2 years: 134 to 139
   5 years: 164 to 162
  10 years: 205 to 193

Power, US cents a kWh: Quebec 5.3, Monterrey 11.5, Malaysia 11.5
```

## E17. Pocatello Operating Break-Even, Donated Tools & Overseas Decision Gates

```text
=== 1. Pocatello Annual Cost Anatomy vs. Malaysia (61–91 AI Crew, $M/yr) ===
Cost bucket                                 Malaysia (new)    Pocatello (default)   Pocatello (bottom-up)
Loaded pay per person                               $25–$40k                 $135k             $102–$119k
Staff payroll (61–91 staff)                       $1.5–$3.6M           $8.2–$12.3M            $6.2–$10.9M
Non-staff fab fixed (excl. grid Δ)              $15.3–$30.5M          $24.0–$39.3M           $17.2–$33.8M
Electric tariff Δ vs. US ref                +$0.6M to −$0.0M      −$0.3M to −$1.2M       −$0.3M to −$1.2M
Excess-shell carry (498.5k sq ft)                         $0          $0.81–$1.83M           $0.28–$0.68M
Tool replacement ($2–5M) + open team ($2–4M)        $4.0–$9.0M            $4.0–$9.0M             $4.0–$9.0M
TOTAL ANNUAL RUNNING COST                       $21.4–$43.2M          $36.8–$61.1M           $27.5–$53.1M

=== 2. Discounted & Donated 200 mm Equipment Tiers (Opening Capex Kept Separate From Base Opex) ===
Equipment tier                                                           To open   Capex saved  10y capex/yr @5%    Opt. repl/yr
E0: Full secondary-market price + deep spares (baseline)              $209–$688M            $0      $27.1–$89.1M              $0
E1: 50% bulk/liquidation discount on used tools & donors              $202–$663M      −$7–$25M      $26.2–$85.9M   −$0.28–$0.70M
E2: 80% donated US IDM wafer tools & donors (still pay refurb + h     $194–$640M     −$15–$48M      $25.1–$82.9M   −$0.49–$1.23M
E3: 35% tools intact inside Fab 10 + 80% donated rest + 25% §170(     $180–$602M     −$29–$86M      $23.3–$78.0M   −$0.56–$1.40M

=== 3. Operating Surplus / Deficit Matrix Across Demand, Pricing & Cost Floors ($M/yr, Excl. R&D Contracts) ===
Demand & pricing case (fill capped at <=70%)                         Net      vs Poc default    vs Poc bottom-up     vs Malaysia new
Mid-demand: 240 runs/yr, 55% fill, Access mix, $2,500 Full + 24   $12.3M   −$24.4M / −$48.8M   −$15.1M / −$40.8M    −$9.0M / −$30.8M
Mid-demand: 240 runs/yr, 55% fill, Access mix, $3,000 Full + 24   $15.1M   −$21.6M / −$46.0M   −$12.3M / −$38.0M    −$6.3M / −$28.1M
Current 10w standard: 360 runs/yr, 70% fill, Startup mix, $2,50   $23.8M   −$12.9M / −$37.3M    −$3.6M / −$29.3M    +$2.5M / −$19.3M
Current 10w standard: 360 runs/yr, 70% fill, Startup mix, $3,00   $30.6M    −$6.1M / −$30.5M    +$3.2M / −$22.5M    +$9.3M / −$12.5M
5w/20-COB ladder: 360 runs/yr, 70% fill, Access mix, $2,500 Ful   $24.3M   −$12.5M / −$36.8M    −$3.2M / −$28.8M    +$2.9M / −$18.9M
5w/20-COB ladder: 360 runs/yr, 70% fill, Access mix, $3,000 Ful   $29.6M    −$7.2M / −$31.5M    +$2.1M / −$23.5M    +$8.2M / −$13.6M
5w/20-COB ladder: 360 runs/yr, 70% fill, Startup mix, $2,500 Fu   $29.5M    −$7.3M / −$31.6M    +$2.0M / −$23.6M    +$8.1M / −$13.7M
5w/20-COB ladder: 360 runs/yr, 70% fill, Startup mix, $2,500 Fu   $31.7M    −$5.0M / −$29.4M    +$4.3M / −$21.4M   +$10.4M / −$11.4M
5w/20-COB ladder: 360 runs/yr, 70% fill, Startup mix, $3,000 Fu   $38.5M    +$1.8M / −$22.6M   +$11.1M / −$14.6M    +$17.2M / −$4.6M

=== 4. Quantitative Gates That Would Force Us Overseas ===
  Bottom-up Idaho removes $9.3–$8.0M/yr of coastal/5k-WSPM benchmark padding, leaving a real US structural gap of +$6.1–$9.9M/yr vs. Malaysia.
  Min runs/yr (low-end break-even): 335 runs (Pocatello $2,500 Startup) | 334 runs (Pocatello $3,000 Access) | 256 runs (Pocatello $3,000 Startup) | 261 runs (Malaysia $2,500 Startup)
  Max Pocatello headcount (low-end break-even, $0 R&D contracts): 81 staff at $2,500 Full | 169 staff at $3,000 Full (at 189 staff, Pocatello payroll is +$14.5–$15.0M/yr vs. Malaysia)
  Unproven US R&D / INL contract net margin needed if costs hit the 91-staff HIGH end ($53.0M/yr): $14.6M/yr (Startup $3,000) to $23.5M/yr (Access $3,000)
```

## F. 200 mm Fab Archetype Comparison & Sensitivity Sweeps

```text
Universal Foundries — Operating Model Comparison (Baseline (Pre-AI Retrofit))
Standard experiment lot size: 12 wafers

Metric                                    Hosted Shuttle     US Acquired 200mm    Overseas Sovereign
----------------------------------------------------------------------------------------------------
Total upfront capital                           $500,000              $113.00M              $108.00M
Private/non-gov upfront capital                 $500,000              $113.00M               $21.60M
Annual fixed opex                               $650,000              $114.70M               $62.60M
Annual variable opex (+ATS)                     $976,000               $58.52M               $71.78M
Annual sustaining CapEx                            $0.00               $13.87M               $13.20M
Annual total cost                                 $1.63M              $187.09M              $147.57M
Commercial wafers / yr                                 0               153,000               151,200
Open-research wafers / yr                             48                27,000               100,800
Open-research lots / yr (12w)                        4.0               2,250.0               8,400.0
Commercial wafer revenue / yr                      $0.00              $160.65M              $109.62M
ATS / NRE revenue / yr                             $0.00               $20.00M               $10.00M
Open-track user fees / yr                       $600,000               $17.55M               $45.36M
Gov subsidies + grants / yr                       $1.10M                $4.00M               $20.00M
Net annual surplus / (deficit)                   $74,000               $15.11M               $37.41M
Cash fab COGS / wafer                            $33,875               $901.22               $511.41
Earned cost-recovery ratio                         36.9%                105.9%                111.8%
Allocated full cost / open lot                  $406,500               $12,651                $7,289
Implied subsidy / open lot                      $256,500                 $0.00                 $0.00
Breakeven utilization                                n/a                 65.4%                 35.7%

--- Sensitivity 1: US Acquired 200 mm (20k WSPM) — Net Annual Surplus ($M) ---
Rows = total utilization | Columns = commercial wafer ASP ($/wafer)
    Util      $850/w      $950/w     $1050/w     $1250/w     $1450/w
     45%      -49.3M      -40.7M      -32.2M      -15.1M       +2.0M
     55%      -37.3M      -26.9M      -16.4M       +4.5M      +25.3M
     65%      -25.3M      -13.0M       -0.7M      +24.0M      +48.7M
     75%      -13.4M       +0.9M      +15.1M      +43.6M      +72.0M
     85%       -1.4M      +14.7M      +30.9M      +63.1M      +95.4M

--- Sensitivity 2: Sovereign Public Fab (30k WSPM) — Regional Labor vs. Gov OpEx Subsidy ($M) ---
Rows = region (loaded $/FTE) | Columns = annual gov opex subsidy ($M)
          Region         $0M        $10M        $18M        $25M        $35M
  SE Asia ($40k)      +19.4M      +29.4M      +37.4M      +44.4M      +54.4M
   Taiwan ($68k)       -0.8M       +9.2M      +17.2M      +24.2M      +34.2M
    Japan ($85k)      -13.0M       -3.0M       +5.0M      +12.0M      +22.0M
   W. EU ($120k)      -38.2M      -28.2M      -20.2M      -13.2M       -3.2M

--- Sensitivity 3: AI Instrumentation & Control-Plane Impact (Phase 1-2 Retrofit) ---
Archetype                   Baseline Net     With AI Net   Annual Uplift   BE Util Shift
US Acquired 200mm                $15.11M         $23.04M         +$7.94M         -4.3 pp
Overseas Sovereign               $37.41M         $43.66M         +$6.25M         -3.7 pp

--- Sensitivity 4: Hosted Shuttle — Direct & Full Cost per Team ---
 Teams/run     Direct/team       Full/team
         4         $61,000        $101,625
         6         $40,667         $67,750
         8         $30,500         $50,812
        10         $24,400         $40,650
        15         $16,267         $27,100
        20         $12,200         $20,325
```

## G. Phase 1–2 AI Instrumentation & Control-Plane Uplift

```text
Universal Foundries — Operating Model Comparison (WITH Phase 1-2 AI Retrofit Uplift)
Standard experiment lot size: 12 wafers

Metric                                    Hosted Shuttle     US Acquired 200mm    Overseas Sovereign
----------------------------------------------------------------------------------------------------
Total upfront capital                           $500,000              $113.00M              $108.00M
Private/non-gov upfront capital                 $500,000              $113.00M               $21.60M
Annual fixed opex                               $650,000              $112.74M               $60.38M
Annual variable opex (+ATS)                     $976,000               $58.52M               $71.78M
Annual sustaining CapEx                            $0.00               $14.32M               $13.55M
Annual total cost                                 $1.63M              $185.58M              $145.71M
Commercial wafers / yr                                 0               153,000               151,200
Open-research wafers / yr                             48                27,000               100,800
Open-research lots / yr (12w)                        4.0               2,250.0               8,400.0
Commercial wafer revenue / yr                      $0.00              $167.08M              $114.00M
ATS / NRE revenue / yr                             $0.00               $20.00M               $10.00M
Open-track user fees / yr                       $600,000               $17.55M               $45.36M
Gov subsidies + grants / yr                       $1.10M                $4.00M               $20.00M
Net annual surplus / (deficit)                   $74,000               $23.04M               $43.66M
Cash fab COGS / wafer                            $33,875               $890.33               $502.62
Earned cost-recovery ratio                         36.9%                110.3%                116.2%
Allocated full cost / open lot                  $406,500               $12,520                $7,183
Implied subsidy / open lot                      $256,500                 $0.00                 $0.00
Breakeven utilization                                n/a                 61.1%                 32.0%
```
