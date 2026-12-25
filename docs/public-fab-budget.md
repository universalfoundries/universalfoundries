# Open Fab Budget: What It Costs and What It Buys

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [5-wafer runs on about 83 tools](fifty-chips-thirty-days.md).

> **Status: Draft (updated 25 December 2026).** One budget for the open fab, from [`models/public_fab_budget.py`](../models/public_fab_budget.py). **The plan is now a 1,500 wafer-a-month fab built from used tools,** not a 5,000-wafer fab we buy ([why](used-tool-fab.md)). These are planning ranges, not quotes. Over 85% of the capital is our own estimate, with no quotes behind it. The figures were raised sharply after [two AI reviews](used-tool-fab.md). Runs are 50 wafers at 180 nm, and customers get every good chip ([`cost-per-die.md`](cost-per-die.md)).

## What we found

Universal Foundries is a nonprofit. We treat yearly support as funding for a public resource, not as a gap that has to close. The question is what the support buys.

1. **Opening the fab takes about $290–880M in Southeast Asia** at today's staffing and speed, including part of the running costs during a four- to six-year build. If AI cuts staff and build time tenfold, that is [about $240–700M](used-tool-fab.md).
2. **Early support is about $30–50M a year,** or $20–40M with the tenfold gain. That includes replacing old tools and the people who publish data and support contributors.
3. **Location matters.** The base running cost is at least $26M a year in Southeast Asia, $38M in Japan and $47M in Western Europe, before those extras.
4. **Demand sets the value for money.** Support per design ranges from about $4,000 to $65,000.

## Money to open

| Item | Low, $M | High, $M | Basis |
|---|---:|---:|---|
| Cleanroom and used tools | 125 | 362 | Our estimate: [`used-tool-fab.md`](used-tool-fab.md) |
| Working capital | 10 | 18 | Guess |
| Environmental reserve | 5 | 8 | [`assumptions.json`](../models/assumptions.json) |
| Sensors and open control software | 10 | 15 | [`governance.md`](governance.md) |
| Mask shop | 12 | 25 | Low end from [`mask-shop-first.md`](mask-shop-first.md); high end is a guess |
| Test and packaging line | 5 | 15 | Guess; never priced before |
| Bring up and qualify the open process | 20 | 50 | Guess; never priced before |
| Contingency | 25% | 40% | Guess |
| **Capital** | **234** | **690** | |
| **With running costs before opening, Southeast Asia** | **294** | **884** | |

**This budget is for 82 tools and one mask writer.** Our [simulation](optimized-plan.md) puts that at about 114 days a run on cautious assumptions. We now recommend opening with 90 tools, about $8–24M more, which should bring nine runs in ten back within 60 days if the tools prove reliable. If they do not, it takes 111 tools. With a second writer, that is about $40–126M more than this budget.

**An existing cleanroom would cut this to about $210–660M,** after paying to refit it.

The earlier plan was to buy a running 5,000-wafer fab for $70–100M, which we put at $155–322M to open and $32–37M a year to run. That estimate has not had the same review and is probably too low as well. We found [no suitable running fab for sale](fab-shortlist.md) at our size.

## Running cost a year

| Location | Base, $M | With tool replacement and open team, $M |
|---|---:|---:|
| Southeast Asia | 26 | 30–50 |
| Taiwan | 33 | 37–57 |
| Japan | 38 | 42–62 |
| Western Europe | 47 | 51–71 |
| United States | 60 | 64–84 |

The base is the low end. It assumes 270 staff plus the open team, close to the minimum for running every shift ([`economics-benchmarks.md`](economics-benchmarks.md)), and the same non-staff cost everywhere outside the US. Energy prices and local rules would change that.

## The whole ask

Opening plus five operating years, $M, after income from chips. "Full demand" is the ramp in [`ownership-and-early-loading.md`](ownership-and-early-loading.md). Shared runs stop at 288 a year, all that one mask writer can supply at 26 new plates a run.

| Location | Full demand | Half | A quarter | A tenth |
|---|---:|---:|---:|---:|
| Southeast Asia | 426–1,117 | 438–1,128 | 447–1,137 | 452–1,143 |
| Japan | 511–1,225 | 523–1,236 | 532–1,245 | 537–1,251 |
| Western Europe | 578–1,309 | 589–1,321 | 598–1,329 | 603–1,335 |
| United States | 666–1,421 | 677–1,433 | 686–1,442 | 691–1,447 |

**The total moves little with demand,** because most of the cost is having a fab at all. What changes is how many people it serves.

## What it buys

Southeast Asia, first five operating years:

| Demand | Paid designs | Open tiles | Yearly support per design | With opening cost |
|---|---:|---:|---:|---:|
| Full | 30,900 | 14,220 | $4,300–7,500 | $13,800–36,200 |
| Half | 19,902 | 9,018 | $7,200–12,300 | $22,000–56,700 |
| A quarter | 9,951 | 4,509 | $15,400–25,400 | $44,900–114,300 |
| A tenth | 3,969 | 1,791 | $39,900–65,100 | $113,900–287,900 |

Open tiles are slots left for experiments and circuit blocks. They exclude the three process monitors on each run.

- **A tenth of the plan is about 800 designs a year,** close to the 837 Europractice handled in 2024. It is the most cautious case and not a strange one.
- **For access alone, bought wafers are far cheaper.** The four-run test in [`demand-test.md`](demand-test.md) costs about $9,800 a design at 42 designs a run, including set-up. Compare that with the lower rows here.
- **So the public case rests on what only the fab can give:** open recipes and production data, a line to test ideas on, and speed.

**No income from production orders is counted.** At full demand, shared runs use four-fifths of the wafers by year 5. We plan for production orders to go to a partner fab.

**Full demand is optimistic.** It averages about 6,200 full-size designs a year. Our fastest growth case in [`maker-demand.md`](maker-demand.md) averages about 4,600.

**Speed.** With 30 days to redesign, one team gets about one try a year today (0.8–1.4). At 60 days and weekly runs it gets 3.9, and at 30 days 5.7, if there is no queue.

## What we have not valued

We have no measured value for what open recipes and data save other people, how much faster they make process work, or the value of people trained. [`public-value-evidence.md`](public-value-evidence.md) collects the evidence so far and estimates how many users we would need. The model shows the bar: at half demand, each design and the open knowledge that comes with it must be worth about $22,000–57,000 to the public.

## What to find out next

1. **A price for the test and packaging line,** and for qualifying an open process on used tools. These are among the largest guesses.
2. **Real technician hours on old tools.** Our first [staffing plan by role](fab-staffing.md) supports 270 staff, but technicians could be half or twice our estimate. Every 50 people add $2M a year in Southeast Asia and $6M in Western Europe.
3. **A location shortlist.** It changes the ask more than demand does.
4. **A survey of open design kit users:** what they used, and what it saved them. The [first look](public-value-evidence.md) found many designs but few published measurements.

```bash
python3 models/public_fab_budget.py              # the plan: 1,500 wafers a month
python3 models/public_fab_budget.py --speedup 10 # AI cuts staff and build time tenfold
python3 models/public_fab_budget.py --buy-5000   # the earlier plan
```
