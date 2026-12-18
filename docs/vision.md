# Vision: An Agent-Native Open Foundry

> **Status: Draft / Exploratory**

## The Missing Layer in Open Silicon

Open-source chip design has crossed a real threshold: open PDKs (such as SKY130, GF180MCU, and IHP SG13G2) and multi-project wafer (MPW) shuttles let dozens of independent teams fit designs onto a single reticle and publish both layouts and silicon results under open licenses.

What remains almost entirely closed is **process development** — the ability to propose a change to how a chip is fabricated, run controlled wafer splits, inspect wafer-level metrology, and publish a recipe another team can fork.

Today:
- Commercial foundries lock recipes behind NDAs and run fixed baseline flows; small teams cannot request a one-step process variation without multi-million-dollar commitments.
- University and national-lab nanofabs allow custom steps, but recipes are rarely versioned, machine-executable, statistically replicated across wafers, or published with full metrology provenance.
- Design-to-fab iteration is still slow and manual, leaving AI agents able to generate RTL and layouts far faster than physical experiments can be planned, approved, executed, and validated.

## What Universal Foundries Explores

Universal Foundries explores an open-access, public-interest foundry model built around four principles:

1. **Shared process-variation runs.** Just as MPW shuttles pool designers onto one reticle, a collective can pool teams who want to test the same fabrication step variation (e.g., an added thin-film layer, a modified implant, or a post-CMOS device) across split wafers with common calibration structures.
2. **Forkable, open process recipes.** Collective experiments publish process flows, site-by-site metrology, and statistical variation under open licenses so the next researcher can fork a working baseline, change one step, and submit a follow-on run.
3. **Agent-native experiment execution.** Researchers submit versioned, machine-readable experiment plans. AI agents assist with DoE (design of experiments), pre-run prediction, bounded tool execution through fab-enforced APIs, and post-run analysis — while process engineers approve limits, hardware interlocks stay independent, and operators retain halt authority.
4. **Independent replication before release.** Key claims (such as fitted device models or novel thin-film electrical properties) are verified on held-out dies or by an independent partner team before being promoted to shared baselines.

## Three Paths to Physical Capacity

Owning a 200 mm fab is a multi-year capital undertaking, not a prerequisite for proving the workflow. This repository models three progressive (and potentially complementary) capacity archetypes:

1. **Hosted / Shuttle Process Runs (Near-term, 90-day validation):** Partner with existing open-silicon shuttle coordinators and academic/commercial prototyping labs to run bounded shared process experiments with public metrology and replication.
2. **Acquired 200 mm Legacy Fab (~100–180 nm planar CMOS):** Acquire an operating mature-node line with its existing staff and anchor commercial wafer contracts, reserving a defined share of wafer starts for open process research.
3. **Sovereign / Overseas Government-Backed Public R&D Facility:** Partner with a national or multilateral public R&D initiative willing to fund capital acquisition and baseline operating subsidies in exchange for open scientific infrastructure, workforce training, and domestic/international researcher access.

See [`models/README.md`](../models/README.md) for the quantitative comparison across all three paths, and [`docs/governance.md`](governance.md) for the governance and publication trade-offs of each.
