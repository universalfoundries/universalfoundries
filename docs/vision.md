# Vision: A Fab Everyone Can Improve

> **Status: Draft / Exploratory (rewritten 22 December 2026).** The thesis below is a belief to test, not a result.

> **Current plan:** a nonprofit, 200 mm, 180 nm fab [built from about 85 used tools in an existing cleanroom](small-fab-evidence.md), running shared runs of 10 wafers, with [5-wafer express runs](speed-curve.md), on an open process we develop ourselves.

## The thesis

> **A fab that is open, nonprofit and run with AI can learn faster and deliver chips sooner than a closed one, because everyone can help improve it.**

We also believe nobody else is likely to build one. The closest we found is IHP in Germany, which has an open design kit but does not publish its recipe settings ([`ecosystem.md`](ecosystem.md)).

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

The v1 plan assumes 0.75 days a mask layer and gives no source for it. IHP's fact sheet gives about two. **We should aim for 60 days first and treat 30 as the ambition.** The [biggest levers](turnaround-levers.md) are express runs, wafers partly made in advance, and less waiting. These figures count 24 layers. The [first draft of our process](process-flow.md) needs 30 exposures, and our [simulation](optimized-plan.md) of it averages about 55 days in our own fab with 90 reliable tools, or 52 with 111 less reliable ones. Those averages leave out setup time, which makes 50-wafer runs much slower. [Runs of 5 wafers](fifty-chips-thirty-days.md) could reach 30 days on paper for 3.3 V chips, if we also cut handling and holds; with [safer inputs and spare parts](small-fab-evidence.md), about 85 tools bring nine 3.3 V runs in ten back in 29 days, and all-voltage runs in 38 to 44. All of this needs runs to close often, or people wait for the next one to start. One route to 60 days without owning a fab is our own mask shop feeding a rented line ([`mask-shop-first.md`](mask-shop-first.md)).

### 2. Open process data and free IP are scarce

Designers and their AI tools need accurate device models, real measurements and proven blocks: regulators, oscillators, converters, memory. We would publish these, including the failures. Faster turnaround helps here too, because each block improves by being made, measured and fixed.

**The goal is access, and a fab is one means to it.** University labs, public institutes and shared shuttles already serve parts of this need. [`ecosystem.md`](ecosystem.md) sets out what they do and which gaps need a new fab.

## Why open could work better

Large chipmakers also use AI, with more data and money than we will have. AI alone is not our advantage. Being open could be:

1. **More people on each problem.** Outside engineers, students and AI agents can study the data and propose fixes.
2. **Customers can help.** Designers who see real process data can design around problems and report what failed.
3. **Freedom to optimize for speed.** Commercial fabs are paid to keep tools full, which makes wafers queue. A nonprofit can keep spare capacity so chips move quickly. That costs money, and someone has to fund it.
4. **Control software anyone can fix.** We want to replace the software on every tool with open software that people and AI can read and improve ([`agent-architecture.md`](agent-architecture.md)).

5. **Old tools brought back to life.** Much 200 mm equipment is retired because its controls are obsolete or parts are scarce, not because the machine is worn out. Open software and shared repair knowledge could return it to use, here and at other labs.
6. **Room to try robots early.** We would design the floor, tool software and data for robots from the start, and share what we learn.

Points 5 and 6 are set out, with their limits, in [`lean-fab-strategy.md`](lean-fab-strategy.md).

**Our models do not show this yet.** They credit AI with about $6–8M a year at an acquired fab, around 4% of its costs, mostly from better yield. They put no value on openness, faster turnaround, revived tools or robots. Our newer model adds a scenario, not a result, in which AI does most desk work and cuts staff two to three times ([`used-tool-fab.md`](used-tool-fab.md)).

## What would prove us wrong

- Outsiders look at the data but contribute little that helps.
- Tool vendors, a seller's licences or customer confidentiality keep the important data closed.
- Old tools, not slow decisions, turn out to limit the line.
- A closed fab matches our turnaround at a similar price.

**The first test needs no fab.** Publish a process dataset from a partner lab, then see whether outside teams and AI agents beat the lab's own engineers at predicting or improving the next run. See [`experiments.md`](experiments.md).

## How it works

1. **Shared shuttles on standard tiles,** closing on a fixed schedule ([`mpw-business-model.md`](mpw-business-model.md)).
2. **Unused space does useful work:** test structures, process experiments and free IP blocks.
3. **Published recipes others can copy and change,** with wafer data and independent checks.
4. **AI agents plan and analyze; people and hardware keep control.** Engineers approve limits, operators can always stop the line, and safety interlocks stay independent ([`agent-architecture.md`](agent-architecture.md)).

**Process development belongs here when it cuts the wait or improves the open data.** Research on new devices and materials may be worth supporting as a separate track. Whether it is a goal of this project is undecided.

## Three Paths to Physical Capacity

Owning a 200 mm fab is a multi-year capital undertaking, not a prerequisite for proving the workflow. This repository models three progressive (and potentially complementary) capacity archetypes:

1. **Hosted / Shuttle Process Runs (Near-term, 90-day validation):** Partner with existing open-silicon shuttle coordinators and academic/commercial prototyping labs to run bounded shared process experiments with public metrology and replication.
2. **Acquired 200 mm Legacy Fab (~100–180 nm planar CMOS):** Acquire an operating mature-node line with its existing staff and anchor commercial wafer contracts, reserving a defined share of wafer starts for open process research.
3. **Sovereign / Overseas Government-Backed Public R&D Facility:** Partner with a national or multilateral public R&D initiative willing to fund capital acquisition and baseline operating subsidies in exchange for open scientific infrastructure, workforce training, and domestic/international researcher access.

These were our first three options. **We now plan a fourth:** build a smaller fab from used tools.

See [`models/README.md`](../models/README.md) for the quantitative comparison across all three paths, and [`docs/governance.md`](governance.md) for the governance and publication trade-offs of each.
