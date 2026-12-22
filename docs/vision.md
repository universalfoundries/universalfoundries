# Vision: An Agent-Native Open Foundry

> **Status: Draft / Exploratory**

## Why Now: AI Is Democratizing Silicon Engineering

For four decades, semiconductor engineering was too expensive and specialized for anyone outside large chip companies, so foundries evolved to serve a small number of massive-volume customers on 4–9 month turnaround cycles.

**AI is inverting that constraint.** As AI-assisted EDA, verification, and layout tools collapse the barrier to designing real analog, mixed-signal, digital, and sensor chips, a huge **long tail of silicon creativity** is emerging — small teams, domain scientists, universities, and independent builders who can design custom silicon in days rather than years.

When design becomes abundant, **physical fabrication becomes the bottleneck**. Potentiating this long tail requires two missing pieces:
- **Fast, affordable, standardized-tile silicon (<30-day turnaround):** Full 25-wafer cassette MPW shuttles on an open PDK so designers can actually iterate and optimize on real hardware 10+ times per year.
- **Open-access process innovation:** The ability not only to tape out fixed baseline designs, but to propose fabrication step changes, run bounded experiments through versioned equipment APIs, verify results independently, and publish forkable process recipes.

The v2 working assumption follows from this: if AI does the design from a library of free, silicon-tested IP blocks, a customer's engineering cost approaches zero, and the decision to tape out comes down to whether a custom chip makes the whole product cheaper to build than off-the-shelf parts would. [`build-cost-comparison.md`](build-cost-comparison.md) tests that for three kinds of customer.

Meanwhile, the same wave of AI that democratizes chip *design* on the outside also transforms *operating the fab* on the inside — letting a lean, donated-tool 200 mm facility instrument legacy equipment, automate defect classification and KGD selection, and fill every unsold shuttle slot with self-improvement experiments.

**The goal is access, and a fab is one means to it.** University labs, public institutes and shared shuttles already serve parts of this need. [`ecosystem.md`](ecosystem.md) sets out what they do, what is missing, and which gaps need a new fab.

## What Universal Foundries Explores

Universal Foundries explores an open-access, public-interest foundry model built around four principles:

1. **Standardized-tile MPW aggregation ("the JLCPCB of semiconductors").** Optimize the open PDK, automated tape-out pipeline, reticle tiling, probe, and packaging around fixed die tiles so thousands of long-tail customers can tape out affordably on a predictable clockwork cadence — and graduate into small-batch production reorders. See [`docs/mpw-business-model.md`](mpw-business-model.md).
2. **Zero-idle-silicon flywheel (unsold slots improve the fab & build free open IP).** Never delay a shuttle waiting for 100% paid fill: automatically populate every unused reticle slot with AI-selected foundry self-improvement experiments (PDK compact-model extraction, process-window monitors, chamber calibration, shared process-variation splits) **and free, silicon-proven open IP blocks** (PLLs, ADCs, LDOs, SRAMs, I/O PHYs) that customers and AI EDA agents can drop straight into future tape-outs with zero IP royalties.
3. **Forkable, open process recipes.** Collective experiments publish process flows, site-by-site metrology, and statistical variation under open licenses so the next researcher can fork a working baseline, change one step, and submit a follow-on run.
4. **Agent-native experiment execution & independent replication.** Researchers submit versioned, machine-readable experiment plans. AI agents assist with DoE, pre-run prediction, bounded tool execution through fab-enforced APIs, and post-run analysis — while process engineers approve limits, hardware interlocks stay independent, operators retain halt authority, and independent teams verify key claims on held-out dies before baseline release.

## Three Paths to Physical Capacity

Owning a 200 mm fab is a multi-year capital undertaking, not a prerequisite for proving the workflow. This repository models three progressive (and potentially complementary) capacity archetypes:

1. **Hosted / Shuttle Process Runs (Near-term, 90-day validation):** Partner with existing open-silicon shuttle coordinators and academic/commercial prototyping labs to run bounded shared process experiments with public metrology and replication.
2. **Acquired 200 mm Legacy Fab (~100–180 nm planar CMOS):** Acquire an operating mature-node line with its existing staff and anchor commercial wafer contracts, reserving a defined share of wafer starts for open process research.
3. **Sovereign / Overseas Government-Backed Public R&D Facility:** Partner with a national or multilateral public R&D initiative willing to fund capital acquisition and baseline operating subsidies in exchange for open scientific infrastructure, workforce training, and domestic/international researcher access.

See [`models/README.md`](../models/README.md) for the quantitative comparison across all three paths, and [`docs/governance.md`](governance.md) for the governance and publication trade-offs of each.
