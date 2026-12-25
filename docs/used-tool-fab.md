# Building the Fab from Used Tools

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [5-wafer runs on about 83 tools](fifty-chips-thirty-days.md).

> **Status: Draft (revised 22 December 2026).** The cost of a 1,500 wafer-a-month, 180 nm fab built from used 200 mm tools, from [`models/used_tool_fab.py`](../models/used_tool_fab.py). This is our main plan, used in [`public-fab-budget.md`](public-fab-budget.md) and walked bay by bay in [`fab-walkthrough.md`](fab-walkthrough.md). Two AI reviews found our first estimate, $139–393M, much too low. No fab engineer has checked it, and we have no quotes.

## What we found

1. **At today's staffing and speed, opening would cost about $290–880M** in Southeast Asia, including running costs during a four- to six-year build.
2. **If AI cuts staff and build time tenfold, that falls to about $240–700M,** and the yearly cost from $30–50M to $18–36M.
3. **AI would also free us to choose the location.** With 27 staff, the US costs nearly the same to open as Southeast Asia.
4. **What AI does not cut is things:** tools, buildings, power and gases. These become almost the whole budget.
5. **An existing cleanroom is the other big saving:** about $210–660M today, or $170–510M with AI.

## Why this size

We found [no suitable running fab for sale](fab-shortlist.md) at our size. We first sized it to one mask writer, at 375 runs a year. The first draft of our flow needs more plates, so one writer now supports [about 288](optimized-plan.md). A larger fab would sit mostly idle at first.

288 runs carry about 12,100 full-size designs a year, twice our plan's five-year average of about 6,200. Shared runs would use most of the fab, so **production orders go to a partner fab.** Our process should match theirs closely enough to transfer.

## Our own open process

**We will develop our own process, not license one,** because a process anyone can study and improve is the point of the project. The small fabs we compared mostly licensed theirs, and one of our reviews reports that Angstrem-T in Russia, which also bought used tools, went bankrupt before reaching the process it planned. So this is our largest technical risk, and we plan for it with a longer build and $20–50M to prove the process.

It is also where AI could help most: planning experiments, reading measurements and tuning recipes. Publishing as we go lets others help too.

**We learn from many sources and follow no single one.** Public design kits, papers, patents and theses tell us what has worked elsewhere. Where they disagree, we test. [How this becomes our own process](process-flow.md#how-this-becomes-our-own-process) sets out the steps, and the [first experiment](experiments.md#first-step-toward-our-own-process-which-masks-can-transistors-share) could run at a university lab before we own a fab.

The first draft of the process flow lists 146 steps and 27 mask plates, for transistors from 1.8 to 10 V. Tool visits in the cost model come from it. A [second draft](process-flow.md) needs only 130 steps and 24 plates, but we keep the larger counts until it is proven. This tool list was sized for cost, not speed: **our [optimized plan](optimized-plan.md) recommends opening with 90 tools** to bring nine runs in ten back within 60 days, and growing to 111 if they prove less reliable than we hope.

## What a tenfold gain from AI would change

We plan around a tenfold gain in headcount and build time. No fab has shown that yet, but related work points the same way:

| Work | Reported gain | Source |
|---|---|---|
| Designing a Linux-capable processor | 12 hours, by AI agents | [Design Conductor](https://arxiv.org/abs/2605.05170), its authors, describing earlier work |
| Finding a deep etch recipe | 13 experiments, not 200+ | [SandBox Semiconductor](https://sandboxsemiconductor.com/research/case-studies/optimizing-high-aspect-ratio-channel-etch), a vendor |
| Collecting materials data in a self-driving lab | At least 10 times more | [NC State](https://www.sciencedaily.com/releases/2025/07/250714052105.htm), compared with earlier self-driving labs |
| Finding an etch recipe in a simulated contest | Half the cost | [Lam Research, *Nature*, 2023](https://www.nature.com/articles/s41586-023-05773-7) |

**Expect funders to raise the last one.** It is the most careful comparison with human engineers, and it found a twofold gain, with people starting the work and algorithms finishing it. It predates today's AI agents. We found no fab that has cut staff tenfold.

| $M | Staff | To open | Each year after |
|---|---:|---:|---:|
| **Southeast Asia, new cleanroom, today** | 270 | **294–884** | 30–50 |
| With 10× | 27 | **238–704** | 18–36 |
| With 10×, and labor-heavy capital also 10× cheaper | 27 | 178–518 | 18–36 |
| **Existing cleanroom, today** | 270 | 210–663 | 30–50 |
| With 10× | 27 | 168–513 | 18–36 |
| **United States, new cleanroom, today** | 270 | 362–1,018 | 64–84 |
| With 10× | 27 | **240–709** | 29–48 |

"Labor-heavy" means refurbishing and installing tools, design and permits, and proving the process. It is an upper bound, because those lines include parts, freight, fees and test wafers.

**Some limits are physical, not human:**

- A 50-wafer lot still spends hours in each furnace. Turnaround improves by removing waiting, not by shortening every step.
- Standard lifetime tests run about 1,000 hours, or six weeks, and a failed test starts again.
- Used tools have to be found, shipped and installed, and a new building takes time to build. A tenfold cut to four to six years would mean about five to seven months. We do not expect that with a new building.
- 27 people is about five or six a shift around the clock. Handling toxic gases safely may need more.

A slower build changes the cost little. With 27 staff, each extra year adds about $9–24M in Southeast Asia.

## Where the money goes

| Item | $M |
|---|---:|
| Used tools | 10–32 |
| Refurbishing them | 5–32 |
| Moving and installing | 20–41 |
| First spare parts | 5–15 |
| Gas and chemical systems | 12–35 |
| Cleanroom | 25–88 |
| Water, power and waste treatment | 20–50 |
| Building | 20–45 |
| Site, design and permits | 8–25 |
| **Fab** | **125–362** |

The rest is the mask shop ($12–25M), proving the process, test and packaging, software, working capital, a reserve, and 25–40% contingency.

## What would move the cost

Change in the money to open, one change at a time, from a new cleanroom at today's staffing:

| Change | Low, $M | High, $M |
|---|---:|---:|
| Use an existing cleanroom | −83 | −221 |
| A tenth of the staff and build time | −56 | −180 |
| All tools donated, but still refurbished | −12 | −44 |
| A cleanroom one fifth smaller | −6 | −24 |
| Ten fewer tools | −5 | −18 |

**The building and the build time matter far more than the tools.** Finding a cleanroom is still the most useful thing we can do.

**The tool set is uneven.** On speed alone we need 40 process and measurement tools. The rest of the 82 are spares, tools kept apart to avoid contamination, and support tools.

- **Tightest:** general insulator deposition could run about 1,800 wafers a month and resist strip only about 1,600, against our 1,500. Test wafers and rework would use up that margin.
- **Loosest:** 11 furnace tubes and 8 wet benches could run more than four times what we need. Some must stay apart, but this is the first place to look for savings.

The [optimized plan](optimized-plan.md) keeps most of these apart and adds tools where wafers wait longest. A fab engineer should say which can safely share work.

## How it compares with real projects

None is a close match. Conversions are approximate.

| Project | What it cost | Notes |
|---|---|---|
| [SCL Mohali, India](https://themachinemaker.com/news/scl-upgrade-%e2%82%b92000-crore-tender-set-to-enhance-fabrication-capabilities/), government-run 180 nm | ₹2,000 crore approved in 2024, about $230M | To upgrade a **working** fab, [from about 700 to 1,500 wafers a month](https://www.tribuneindia.com/news/punjab/centre-floats-tender-for-upgrade-of-mohali-chip-lab). A later [₹4,500 crore plan](https://www.tribuneindia.com/news/chipdesign/centre-to-chip-in-rs-4500-crore-over-3-years-for-mohali-semi-conductor-laboratory-upgrade) covers wider expansion |
| [Silex, Pennsylvania](https://evertiq.com/design/2026-07-07-silex-acquires-onsemi-fab-in-pennsylvania-for-40-million) | $40M purchase, about €166M in total | A 200 mm fab bought from onsemi and converted |
| [FT1, Thailand](https://www.nationthailand.com/business/tech/40041730) | 11.5 billion baht, about $350M | New silicon carbide fab; two years planned |
| [NeoCity, Florida](https://www.floridatrend.com/article/33244/osceola-county-lands-promising-new-business-partner-at-high-tech-hub-neocity/) | $75M building; $25M a year to run | A public research fab whose income fell short of its running cost |

**The Florida fab is a warning for us.** It was publicly built, expected contracts to cover its costs, and lost its university operator when they did not. Yearly support has to be secured before we build.

## What the reviews changed

- **Tools:** 58 became 82, mostly spares and tools kept apart to avoid contamination. We have since [split implanters and insulator tools by type](process-flow.md), which left the total at 82.
- **90 nm:** we removed two scanners bought for later. That step also needs a separate copper line and finer masks. 130 nm is the realistic next step.
- **Mask shop:** the low estimate used a writer that stops at about 145 runs a year, or 116 with the first draft of our flow. The budgeted one supports 300; the wafer line could make 360.
- **Build time:** two to three years became four to six, because we are developing our own process.
- **Turnaround:** one review expects about 33 days from run close, and 40–60 in the first two years. Our older model says 26–27; our [simulation](optimized-plan.md) gives about 114 for this tool list on cautious assumptions, and 55 for a set of 90 that proves reliable.

We used lower figures than the cost review in places. Its own range was $305–958M to open, and $30–55M a year.

## What we are least sure of

- **Installed cost of each tool.** We assume about $0.4–1.3M; one review suggests $0.6–1.5M.
- **Staffing.** We assume about 270, plus the open-data team. That is close to the minimum crew for any 200 mm fab ([`economics-benchmarks.md`](economics-benchmarks.md)).
- **Implanters.** Five are enough only if the high-energy ones can also do high-current work ([why](process-flow.md)).
- **Lithography field size.** Many used i-line machines cannot cover the full area our shared runs assume. We need specific models, or more of the finer KrF scanners.
- **Costs not counted:** import duty, construction insurance, export licenses, and interest.

## What to do next

1. **Look for an existing cleanroom,** now including the US, Europe and Japan.
2. **Have a fab engineer check the tool list,** and get a broker's view on prices. If AI cuts labor, tools and buildings are what matter.

```bash
python3 models/used_tool_fab.py
```
