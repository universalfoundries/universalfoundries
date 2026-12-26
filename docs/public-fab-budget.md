# Open Fab Budget: What It Costs and What It Buys

> **Status: Draft (updated 25 December 2026).** One budget for the open fab, from [`models/public_fab_budget.py`](../models/public_fab_budget.py). **The plan is now an 85-tool, 180 nm fab in an existing cleanroom,** running up to 360 ten-wafer runs a year ([`speed-curve.md`](speed-curve.md), [`small-fab-evidence.md`](small-fab-evidence.md), [`used-tool-fab.md`](used-tool-fab.md)), not a 5,000-wafer fab we buy. These are planning ranges, not quotes. Over 80% of the capital is our own estimate, with no quotes behind it. Starting runs are 10 wafers of 3.3 V chips (about 149 good full-tile chips per slot), and customers get every good chip.

## What we found

Universal Foundries is a nonprofit. We treat yearly support as funding for a public resource, not as a gap that has to close. The question is what the support buys.

1. **Opening the fab in an existing cleanroom takes about $213–671M in Southeast Asia** at today's staffing and speed, including part of the running costs during a three- to five-year refit. If AI does most of the desk work and speeds up the build, that falls to [about $178–574M](used-tool-fab.md#what-ai-would-change). Building a new cleanroom instead would cost **$297–895M** ($250–779M with AI).
2. **Running the fab takes about $27–47M a year in Southeast Asia** (about $29–49M of net support in year 1 while early weekly runs fly partly empty), or **$22–43M** with AI and [61 to 91 staff](fab-staffing.md#with-ai). That includes replacing old tools and the people who publish data and support contributors.
3. **Location matters, and we have not chosen one.** We use Southeast Asia as the main case, but our best building lead is in Idaho ([comparison](where-to-build.md)). The base running cost is at least $23M a year in Southeast Asia, $31M in Japan, $38M in Western Europe and $50M in the United States, before those extras.
4. **Demand sets the value for money.** Yearly support per design ranges from about **$2,700 to $61,000** ($9,000 to $230,000 including opening cost over five years).

## Money to open

| Item | Low, $M | High, $M | Basis |
|---|---:|---:|---|
| Cleanroom refit and 85 used tools | 72 | 231 | Our estimate for an existing cleanroom: [`used-tool-fab.md`](used-tool-fab.md) |
| Working capital | 10 | 18 | Guess |
| Environmental reserve | 5 | 8 | [`assumptions.json`](../models/assumptions.json) |
| Sensors and open control software | 10 | 15 | [`governance.md`](governance.md) |
| Mask shop | 12 | 25 | Low end from [`mask-shop-first.md`](mask-shop-first.md); high end is a guess |
| Test and packaging line | 5 | 15 | Guess; never priced before |
| Bring up and qualify the open process | 20 | 50 | Guess; never priced before |
| Contingency | 25% | 40% | Guess |
| **Capital** | **167** | **507** | |
| **With running costs before opening, Southeast Asia** | **213** | **671** | |

**This budget is for 85 tools and one mask writer in an existing cleanroom.** In our [evidence-checked simulation](small-fab-evidence.md), those 85 tools bring nine 5-wafer express runs in ten back within 30 days, and [standard 10-wafer runs](speed-curve.md) by day 33 — provided we hold extra spare parts or donor machines on site so long outages last a week instead of three. Those extra spares are left out of the totals here (our [first spare-parts estimate](spare-parts.md) adds $3.1–9.6M to open and $0.48–1.29M a year); without them, meeting the 30-day goal takes 91 tools ($218–690M to open).

**Building a new cleanroom instead would raise this to $297–895M** ($237–698M of capital), so finding an existing cleanroom saves about $84–224M.

The earlier plan was to buy a running 5,000-wafer fab for $70–100M, which we put at $155–322M to open and $32–37M a year to run. That estimate has not had the same review and is probably too low as well. We found [no suitable running fab for sale](fab-shortlist.md) at our size.

## Running cost a year

| Location | Base, $M | With tool replacement and open team, $M |
|---|---:|---:|
| Southeast Asia | 23 | 27–47 |
| Taiwan | 28 | 32–52 |
| Japan | 31 | 35–56 |
| Western Europe | 38 | 42–62 |
| United States | 50 | 54–74 |

The base is the low end. It assumes **189 operating staff** from our [role-by-role count](fab-staffing.md) for 85 tools running 360 ten-wafer runs a year, plus the open-data team ($2–4M) and tool replacement ($2–5M), and the same non-staff cost everywhere outside the US. Energy prices and local rules would change that.

## The whole ask

Opening plus five operating years, $M, after income from chips. "Full demand" is the shuttle ramp in [`ownership-and-early-loading.md`](ownership-and-early-loading.md), capped at **360 runs a year** (what our 85-tool wafer line is sized for; one mask writer can supply up to 416 runs of 3.3 V chips at 18 new plates a run, or 326 runs with every voltage).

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
- **For access alone, bought wafers are far cheaper at low volume.** The four-run test in [`demand-test.md`](demand-test.md) costs about $9,800 a design at 42 designs a run, including set-up. Compare that with the lower rows here.
- **So the public case rests on what only the fab can give:** open recipes and production data, a line to test ideas on, and speed.

**No income from production orders is counted.** Shared runs keep the 85-tool line busy enough that we plan for larger production orders to go to a partner fab.

**These figures assume 10-wafer runs sell at the old prices.** A $2,500 design now gets about 149 chips instead of about 760 ([`maker-demand.md`](maker-demand.md)). If fewer people buy at that price, we need more support.

**Full demand is optimistic.** It averages about 6,800 full-size designs a year. Our fastest growth case in [`maker-demand.md`](maker-demand.md) averages about 4,600.

**Speed.** With 30 days to redesign, one team gets about one try a year today (0.8–1.4). At 60 days and weekly runs it gets 3.9, and at 30 days 5.7, if there is no queue.

## What we have not valued

We have no measured value for what open recipes and data save other people, how much faster they make process work, or the value of people trained. [`public-value-evidence.md`](public-value-evidence.md) collects the evidence so far and estimates how many users we would need. The model shows the bar: at half demand, each design and the open knowledge that comes with it must be worth about $16,000–45,000 to the public.

## What to find out next

1. **A price for the test and packaging line, spare-parts stock, and qualifying an open process on used tools.** These are among the largest unquoted pieces.
2. **Real technician hours on old tools.** Our [staffing plan by role](fab-staffing.md) estimates 189 operating staff for 85 tools, but technicians could be half or twice our middle figure. Every 50 people add $2M a year in Southeast Asia and $6M in Western Europe.
3. **An existing-cleanroom shortlist.** Both the building and the country change the ask far more than demand does.
4. **A survey of open design kit users:** what they used, and what it saved them. The [first look](public-value-evidence.md) found many designs but few published measurements.

```bash
python3 models/public_fab_budget.py              # the plan: 85 used tools, up to 360 ten-wafer runs a year
python3 models/public_fab_budget.py --ai         # AI does most desk work: 61 to 91 staff
python3 models/public_fab_budget.py --buy-5000   # the earlier 5,000-wafer bought-fab plan
```
