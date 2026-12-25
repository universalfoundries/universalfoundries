# The "JLCPCB of Semiconductors": Standardized-Tile MPW & Self-Improving Foundry Model

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [5-wafer runs on about 83 tools](fifty-chips-thirty-days.md).

> **Status: Draft / Core Business Model Hypothesis**

**The 26-day turnaround here is a goal, not a forecast.** Our [simulation](optimized-plan.md) averages about 55 days with 90 tools, if they prove reliable. On cautious assumptions it takes 111 tools to average 52, and the 82 in our budget average about 114.

## The Core Thesis

Most independent 200 mm fab acquisitions fail because they try to sell **commodity wafers** ($600–$1,200/wafer) into a market dominated by scaled Asian foundries and suffer catastrophic losses if utilization dips below ~65% (see [`docs/fab-deals-and-targets.md`](fab-deals-and-targets.md)).

**Universal Foundries explores a fundamentally different business model:** optimize the entire foundry — PDK, tooling, mask-making, wafer flow, probe, dicing, and packaging — for **high-frequency, standardized-tile Multi-Project Wafer (MPW) shuttles** serving long-tail semiconductor demand, while **filling every unused reticle slot with automated experiments that continuously improve the foundry.**

Just as JLCPCB turned custom PCBs from a slow, human-brokered, high-NRE ordeal into a fast, standardized, clockwork automated pipeline, an open-PDK standardized-tile foundry can turn custom silicon prototyping and small-batch production into a high-margin, self-service utility.

---

## 1. How Standardized Tiles Unlock Long-Tail Silicon Demand

Traditional foundries dislike small MPW customers because every custom tape-out requires manual CAD review, custom floorplanning, bespoke scribe/dicing maps, custom probe cards, and custom packaging — making sub-$20k orders uneconomic to service.

Standardization collapses per-customer onboarding cost toward zero:

1. **Fixed Tile Grid & Multi-Tile Spanning:** One canonical tile, **`3.48 × 3.48 mm`** (3.56 mm step pitch with the saw street), packed deterministically **7 × 9 = 63 to a reticle** on 25×33 mm and 26×33 mm scanner fields (36 on a 22×22 mm stepper). Sub-mm² projects share a carrier tile, and larger designs span 2×1 or 2×2 adjacent tiles. [`die-size-trade-study.md`](die-size-trade-study.md) shows why this size is the optimum across the tool fleet.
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
  The order of work for this library, and the case for publishing an FPGA model with every block, are in [`build-cost-comparison.md`](build-cost-comparison.md).
- **Open-PDK Model Calibration:** Device arrays closing missing SPICE/BSIM corners, mismatch statistics, RF/noise parameters, and temperature drift (e.g., unmodeled thin-oxide or native transistor variants).
- **Process-Window & Yield Learning:** Focus-exposure matrices (FEM), CD uniformity monitors, via/contact chain arrays, and defectivity monitors linked directly to wafer-level tool sensor traces (OES, RF V/I, RGA).
- **Chamber Matching & Drift Detection:** Standardized calibration macros tracking tool-to-tool and lot-to-lot drift across the fab's AI Unified Namespace.
- **Open Process R&D Forks:** Reserved tiles for community-proposed process variations (thin-film resistors, antifuse OTP memory, photonic/MEMS post-processing layers) validated by independent replication.

**Why this flywheel is structurally asymmetric:**
- **When commercial demand is still ramping (e.g., 40%–60% paid fill):** The foundry gets massive free experimental bandwidth, rapidly driving up yield, PDK accuracy, and process capability.
- **When commercial demand is high (80%–95% paid fill):** Unit economics throw off high gross margin, funding dedicated R&D wafer splits and additional shuttle cadence.

---

## 3. Solving the Three Real Bottlenecks of a "JLCPCB of Chips"

Running the actual physics and accounting (see [`models/mpw_model.py`](../models/mpw_model.py)) exposes three hard engineering constraints that must be solved deliberately:

### Bottleneck 1: Photomask Cost & Lead Time (The #1 Unit-Economics Lever)
- An external commercial 180 nm / 130 nm 25-layer mask set costs **$40k–$110k+** and takes **1–5 weeks**. Paying full external rush prices on every shuttle breaks low-cost weekly MPW economics.
- **Engineering solution (phased — full technical & TCO analysis in [`docs/mask-shop.md`](mask-shop.md)):**
  1. **Phase 1 — Merchant Full Mask Sets + Frozen Layers:** Buy full sets ($40k at standard 180 nm prices, $75k at rush or 130 nm prices) and reuse permanent frozen-layer masks for standardized passivation/pad/seal-ring layers (15–25% of plates in our early estimate, but only 1 of 27 in our [current flow](process-flow.md); up to 50–70% on an optional structured-ASIC frozen-FEOL tier). *Corrected:* 4-in-1 masks (~$16.8k) fit only about 14 tiles, not 63, so they cost no less per design and suit small pilots only ([`mask-shop-first.md`](mask-shop-first.md)). *Note:* physical two-pass "template" masks fail on raster laser writers (0% write-time savings + resist/overlay penalties); use **software pre-fractured templates + frozen reusable layers + quartz blank reclamation** instead.
  2. **Phase 2 (>1,200–1,750 plates/yr) — Captive Automated Mycronic SLX Mask Cell:** At ~1,300–1,750 plates/yr, a **single new Mycronic SLX running 1 shift (4 FTEs)** ties a **24/7 used ALTA (7 FTEs)** on full TCO (~$2,055/plate) without Ar-ion gas-laser obsolescence, and scales to 7,500+ plates/yr at **~$1,050/plate** (marginal ~$385–$535/plate with quartz blank reclamation, AI Automatic Defect Classification, and scrap-and-rewrite instead of FIB repair).

### Bottleneck 2: Back-End Singulation, Test, KGD Selection & Packaging per Customer
- Front-end wafer processing is amortized across all 63 tiles on a shuttle, but **back-end fulfillment scales per customer**: dicing, automated wafer probe, Known-Good-Die (KGD) sorting, standard package assembly (or bare-die waffle packing), and shipping.
- Standardizing on **1–2 fixed package/padring options + a shared test/BIST harness** keeps per-customer fulfillment low (~$440/tile for a 100-chip QFN-48 order) **and** unlocks a major CapEx lever: because one full 25-wafer cassette prints **650 raw dies/tile** (1,300 on 50 wafers) while most long-tail customers only need 25–100 chips, strong automated KGD testing lets the fab launch at **20%–35% raw yield** (a 50-chip order still ships from one cassette at 10%) on donated heterogeneous tools while striving to climb toward 50%–80%+ over time (see [`docs/lean-fab-strategy.md`](lean-fab-strategy.md)).

> **Challenged in review (v2):** a shuttle operator disputes the QFN default, mandatory probe, and the 25–100 chip order as the centre of demand. See [`v2-disagreement-map.md`](v2-disagreement-map.md) and the 1,000-chip costs in [`cost-per-die.md`](cost-per-die.md) §5.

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

1. **The long tail is the profit engine, not the loss leader.** v1 treated MPW as the high-margin sliver and assumed an anchor wafer contract carries the fab. JLC's numbers say the large-batch business barely pays for itself. An anchor agreement is still needed to cover fixed cost in the early years ([`ownership-and-early-loading.md`](ownership-and-early-loading.md)), but it should be treated as a bridge that tapers, not as the business.
2. **Graduation should stay small-batch.** v1 said JLC earns its core profit when prototype customers reorder in volume. The filing does not support that. The ladder in [`gtm-production-ladder.md`](gtm-production-ladder.md) tops out at one or two cassettes per order, which is the right side of the line; pushing graduates toward commodity-priced volume would move them into the 2.76% segment.
3. **Customer concentration is a design target.** JLC's largest customer is 0.28% of revenue. TSMC's ten largest are about 78% of its revenue, per the same collection. An open-access fab wants the first shape, and member commitments should be written so that no member becomes the second.

**Where the analogy stops**, per `foundry.api`'s own caveats:

- PCBs are not chips. The evidence is about the shape of the margin curve across order sizes, not a measurement of any foundry.
- The same collection finds two contract drug manufacturers where the small end loses. The difference is whether a small order repeats a frozen process or is new development each time. A shuttle on which every design needs process work resembles the losing case. This is the strongest argument for the fixed tile, fixed pad ring, fixed package, and frozen baseline flow: they are what make a small silicon order a repeat of a frozen process.
- A long tail is necessary, not sufficient. Whether US$70 tape-out participants become US$300,000-a-year wafer customers is, in that project's words, "the load-bearing unknown". Our graduation conversion rate (12% in [`mpw_assumptions.json`](../models/mpw_assumptions.json)) is the same unknown and has no measured basis yet. [`filling-a-fab.md`](filling-a-fab.md) compares it with an outside estimate of 1% at 1,000 wafers a year.

`foundry.api` also explores selling every machine-hour by open auction through a public API. That is a different allocation mechanism from the fixed-price shuttle here and is worth a separate comparison.

---

## Quantitative Exploration

Run the dedicated standardized-tile MPW model to inspect shuttle unit economics, mask-strategy comparison, self-improvement slot value, and scale-up curves:

```bash
python3 models/mpw_model.py
python3 models/mpw_model.py --scale
python3 models/mpw_model.py --json
```

See [`models/mpw_assumptions.json`](../models/mpw_assumptions.json) to edit tile size, reticle packing, pricing, mask-shop economics, graduation conversion rates, or fab fixed-cost floors.
