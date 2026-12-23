# Open Fab Budget: What It Costs and What It Buys

> **Status: Draft (updated 22 December 2026).** One budget for the open fab, from [`models/public_fab_budget.py`](../models/public_fab_budget.py). **The plan is now a 1,500 wafer-a-month fab built from used tools,** not a 5,000-wafer fab we buy ([why](used-tool-fab.md)). These are planning ranges, not quotes. Over 85% of the capital is our own estimate, with no quotes behind it. The figures were raised sharply after [two AI reviews](used-tool-fab.md). Runs are 50 wafers at 180 nm, and customers get every good chip ([`cost-per-die.md`](cost-per-die.md)).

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

Opening plus five operating years, $M, after income from chips. "Full demand" is the ramp in [`ownership-and-early-loading.md`](ownership-and-early-loading.md). Shared runs stop at 360 a year, all the wafers this fab can make.

| Location | Full demand | Half | A quarter | A tenth |
|---|---:|---:|---:|---:|
| Southeast Asia | 421–1,112 | 436–1,126 | 446–1,137 | 452–1,142 |
| Japan | 506–1,220 | 521–1,234 | 531–1,245 | 537–1,251 |
| Western Europe | 572–1,304 | 587–1,319 | 597–1,329 | 603–1,335 |
| United States | 660–1,416 | 675–1,431 | 685–1,441 | 691–1,447 |

**The total moves little with demand,** because most of the cost is having a fab at all. What changes is how many people it serves.

## What it buys

Southeast Asia, first five operating years:

| Demand | Paid designs | Open tiles | Yearly support per design | With opening cost |
|---|---:|---:|---:|---:|
| Full | 33,924 | 15,516 | $3,800–6,700 | $12,400–32,800 |
| Half | 19,902 | 9,018 | $7,100–12,200 | $21,900–56,600 |
| A quarter | 9,951 | 4,509 | $15,300–25,300 | $44,800–114,200 |
| A tenth | 3,969 | 1,791 | $39,800–65,000 | $113,800–287,800 |

Open tiles are slots left for experiments and circuit blocks. They exclude the three process monitors on each run.

- **A tenth of the plan is about 800 designs a year,** close to the 837 Europractice handled in 2024. It is the most cautious case and not a strange one.
- **For access alone, bought wafers are far cheaper.** The four-run test in [`demand-test.md`](demand-test.md) costs about $9,800 a design at 42 designs a run, including set-up. Compare that with the lower rows here.
- **So the public case rests on what only the fab can give:** open recipes and production data, a line to test ideas on, and speed.

**No income from production orders is counted.** At full demand, shared runs use every wafer by year 5, so those orders go to a partner fab.

**Full demand is optimistic.** It averages about 6,800 full-size designs a year. Our fastest growth case in [`maker-demand.md`](maker-demand.md) averages about 5,100.

**Speed.** With 30 days to redesign, one team gets about one try a year today (0.8–1.4). At 60 days and weekly runs it gets 3.9, and at 30 days 5.7, if there is no queue.

## What we have not valued

We have no measured value for what open recipes and data save other people, how much faster they make process work, or the value of people trained. [`public-value-evidence.md`](public-value-evidence.md) collects the evidence so far and estimates how many users we would need. The model shows the bar: at half demand, each design and the open knowledge that comes with it must be worth about $22,000–57,000 to the public.

## What to find out next

1. **A price for the test and packaging line,** and for qualifying an open process on used tools. These are among the largest guesses.
2. **A staffing plan by role.** Every 50 people add $2M a year in Southeast Asia and $6M in Western Europe.
3. **A location shortlist.** It changes the ask more than demand does.
4. **A survey of open design kit users:** what they used, and what it saved them. The [first look](public-value-evidence.md) found many designs but few published measurements.

```bash
python3 models/public_fab_budget.py              # the plan: 1,500 wafers a month
python3 models/public_fab_budget.py --speedup 10 # AI cuts staff and build time tenfold
python3 models/public_fab_budget.py --buy-5000   # the earlier plan
```
