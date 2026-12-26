# Building the Fab from Used Tools

> **Status: Draft (updated 25 December 2026).** The cost of our 85-tool, 180 nm fab built from used 200 mm tools in an existing cleanroom, from [`models/used_tool_fab.py`](../models/used_tool_fab.py), with a new cleanroom compared alongside. Standard runs are 10 wafers, and express runs 5, up to 360 a year in all ([`speed-curve.md`](speed-curve.md)). This is our main plan, used in [`public-fab-budget.md`](public-fab-budget.md) and walked bay by bay in [`fab-walkthrough.md`](fab-walkthrough.md). Two AI reviews found our first estimate, $139–393M for a new building, much too low. No fab engineer has checked it, and we have no quotes.

## What we found

1. **In an existing cleanroom, opening would cost about $213–671M** in Southeast Asia at today's staffing and speed, including running costs during a three- to five-year refit. Building a new cleanroom adds $84–224M, to **$297–895M** over four to six years.
2. **If AI does most of the desk work, opening falls to about $178–574M** in an existing cleanroom ($250–779M in a new one), and the yearly running cost from **$27–47M** to **$22–43M**. That case has [61 to 91 staff](fab-staffing.md#with-ai).
3. **AI narrows the gap between places, but does not close it.** With AI, an existing cleanroom in the US costs **$186–607M** to open, close to Southeast Asia, but about $15–17M more a year to run.
4. **What AI does not cut is things:** tools, buildings, power and gases. These become almost the whole budget.
5. **The extra spare parts that protect 30-day runs are left out of the totals below** (+$3.1–9.6M to open and +$0.48–1.29M a year in our [first spare-parts estimate](spare-parts.md)). Our 85-tool simulation assumes shelf spares or donor machines so rare, multi-week outages last one week instead of three ([`small-fab-evidence.md`](small-fab-evidence.md)). Without them, meeting the same turnaround takes 91 tools ($218–690M to open).

## Why this size

We found [no suitable running fab for sale](fab-shortlist.md) at our size. Our 10-wafer runs use only 300 customer wafers a month at 360 runs a year — a fifth of the 1,500 wafers a month our earlier 50-wafer plan needed — **but we still buy 85 tools** because keeping at least two tools in every separated group, plus a third in the tightest queues, is what prevents breakdowns from stalling a 30-day run ([`fifty-chips-thirty-days.md`](fifty-chips-thirty-days.md), [`small-fab-evidence.md`](small-fab-evidence.md)).

At 18 new plates a run for 3.3 V chips, **one mask writer can supply up to 416 runs a year** (or 326 runs if every run uses all 23 new plates of our [all-voltage flow](process-flow.md)), so the 85-tool wafer line sets the 360-run limit.

360 runs carry about **15,100 full-size designs a year** at 70% fill, more than twice our plan's five-year average of about 6,800. Small-to-medium production orders (`100` to `35,000+` chips) can ride empty shuttle slots and background 25-wafer cassettes in the same line ([`product-ladder.md`](product-ladder.md)), while **large volume orders still go to a partner fab.** Our process should match theirs closely enough to transfer.

## Our own open process

**We will develop our own process, not license one,** because a process anyone can study and improve is the point of the project. The small fabs we compared mostly licensed theirs, and one of our reviews reports that Angstrem-T in Russia, which also bought used tools, went bankrupt before reaching the process it planned. So this is our largest technical risk, and we plan for it with a longer build and $20–50M to prove the process.

It is also where AI could help most: planning experiments, reading measurements and tuning recipes. Publishing as we go lets others help too.

**We learn from many sources and follow no single one.** Public design kits, papers, patents and theses tell us what has worked elsewhere. Where they disagree, we test. [How this becomes our own process](process-flow.md#how-this-becomes-our-own-process) sets out the steps, and the [first experiment](first-experiment.md) could run at a university lab before we own a fab.

The first draft of the process flow lists 146 steps and 27 mask plates, for transistors from 1.8 to 10 V. A [second draft](process-flow.md) needs 130 steps and 24 plates, and 3.3 V-only runs need 114 steps and 19 plates (18 new). Our earlier 82-tool reference list was sized for 50-wafer runs by cost alone, taking [90 to 111 tools](optimized-plan.md) to bring nine runs in ten back within 60 days. Moving to **[85 tools with spare parts](small-fab-evidence.md)** brings nine 3.3 V runs in ten back in 33 days in our simulation with [10-wafer runs](speed-curve.md), or 28 with 5-wafer express runs. Standard runs with every voltage take 43 to 48.

## What AI would change

**We used to plan on a tenfold cut, to 19 staff. That is not practical.** People still have to repair old tools and keep the site safe. So we now [count by role](fab-staffing.md#with-ai): AI does nine tenths of the desk work, robots load the tools, and the repair and safety people stay. That leaves 61 to 91 staff, two to three times fewer than today. We assume the build speeds up by the same ratio, to about 1 to 2.4 years.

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

Operating staff are the middle estimate from our [staffing model](fab-staffing.md) for 85 tools running 360 ten-wafer runs a year (five-wafer runs need the same number); the build-phase running allowance in "To open" keeps our larger 270-staff budget scaled by tools, and the open-data team ($2–4M a year) stays funded in every row. The smaller AI crew goes with the low end of each cost, and the larger with the high end. "Labor-heavy" means refurbishing and installing tools, design and permits, and proving the process. It is an upper bound, because those lines include parts, freight, fees and test wafers.

**Some limits are physical, not human:**

- Even a 5-wafer lot spends hours heating and cooling in each furnace. Turnaround improves by removing queues and setup delays, not by shortening every step.
- Standard lifetime tests run about 1,000 hours, or six weeks, and a failed test starts again.
- Used tools have to be found, shipped and installed, and even an existing cleanroom takes time to refit. With AI we allow about 1 to 2.4 years, not three to five.
- Answering a toxic-gas release safely takes about five trained people. The AI case has 6 to 12 repair people on every shift, who would double as that team ([`fab-staffing.md`](fab-staffing.md)).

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

- **Added for 30-day reliability:** an eighth dry etcher, fourth resist stripper, fourth rapid heater, fourth general-insulator and fourth gap-fill oxide tool, third tungsten tool, sixth polisher and third overlay microscope ([`small-fab-evidence.md`](small-fab-evidence.md)).
- **Still separated for cleanliness:** 11 vertical furnace tubes (gate oxide kept strictly apart from other oxides, nitride, polysilicon and final anneal) and 5 wet benches (3 before metal, 2 after; [public lab practice](small-fab-evidence.md#what-it-means-for-the-process) may justify splitting wet cleans four ways).

The bay-by-bay placement of all 85 tools is in [`fab-walkthrough.md`](fab-walkthrough.md). A fab engineer should check which chambers can safely share work.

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

- **Tools:** two AI reviews raised our first 58-tool list to 82 for 50-wafer runs. Simulating 5-wafer runs against [public uptime, setup and outage evidence](small-fab-evidence.md) moved the plan to **85 tools plus shelf spares** in an existing cleanroom (we keep the 82-tool table under `--82-tool` because [`fab_optimizer.py`](../models/fab_optimizer.py) scales facility services from it).
- **90 nm:** we removed two scanners bought for later. That step also needs a separate copper line and finer masks. 130 nm is the realistic next step.
- **Mask shop:** the budgeted $12–25M shop uses one writer capable of about 7,500 plates a year around the clock — enough for 416 runs of 3.3 V chips (18 new plates) or 326 runs with every voltage (23 new plates).
- **Build time:** three to five years in an existing cleanroom (four to six for a new building), because we are developing our own process.
- **Turnaround:** on standard 10-wafer runs of 3.3 V chips, our [evidence-checked simulation](speed-curve.md) averages 30 days from run close, with nine runs in ten back by day 33 (and 43 to 48 days with every voltage). Express runs of 5 wafers average 25, with nine in ten back by day 28. Because no 200 mm fab like ours has published sub-day-per-layer averages for every lot, we promise 60 days first and work toward 30.

We used lower figures than the cost review in places. For our earlier 82-tool plan in a new building, its own range was $305–958M to open and $30–55M a year, against our $294–884M and $30–50M.

## What we are least sure of

- **Installed cost of each tool, and extra spares.** We assume about $0.4–1.3M installed per tool (one review suggests $0.6–1.5M), and we have not yet priced the donor tools or extra spare parts that cap long outages at one week.
- **Staffing.** Operating years use 189 staff from [`fab-staffing.md`](fab-staffing.md) (against 270 in the older 50-wafer budget), plus the open-data team. Technician hours on 25-year-old tools could still be half or twice our middle estimate.
- **Lithography field size.** Many used i-line machines cannot cover the full 26 × 33 mm field our shared runs assume. We need full-field scanners (such as ASML PAS 5500 step-and-scan models) or a smaller reticle grid.
- **Costs not counted:** import duty, construction insurance, export licenses, and interest.

## What to do next

1. **Look for an existing cleanroom,** now including the US, Europe and Japan.
2. **Have a fab engineer check the 85-tool list and spare-parts plan,** and get a broker's view on prices. If AI cuts labor, tools and buildings are what matter.

```bash
python3 models/used_tool_fab.py             # current 85-tool plan
python3 models/used_tool_fab.py --82-tool   # earlier 82-tool, 1,500 wafer-a-month reference
```
