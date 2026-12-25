# Fifty Chips in Thirty Days

> **Status: Draft for critique (25 December 2026).** Simulated with [`models/fast_fab.py`](../models/fast_fab.py). It rests on guesses about setup time, holds and repairs. It was written by AI, and no fab engineer has checked it.

**The goal:** at least 50 working chips, 30 days after a run closes, for nine runs in ten. We start with chips that use only 3.3 V, in runs of 5 wafers.

## What we found

1. **About 83 tools could do it.** On paper, nine runs in ten are back within 23 days, at 360 runs a year. That leaves a week of slack.
2. **It depends on better habits, not just tools.** That means moves within 15 minutes, fewer holds, and four days outside the line, not eight. With our usual habits, the same 83 tools take 32 days.
3. **It does not make the fab much cheaper.** Opening costs $211–666M, against $218–689M for our [90-tool plan](optimized-plan.md). Small runs need little capacity, but we want a spare in every group of tools, and that sets the size.
4. **Each design costs a bit less, but each chip costs far more.** A customer gets 73 full-tile chips, not 757, so each one costs us about 8 times as much.
5. **Few runs are very expensive.** At one run a week, each design costs $12,600–21,800, because so few customers share the fab.
6. **We should not promise 30 days yet.** If the line runs 30% slower than we simulate, nine in ten take 28 days, which leaves almost no slack. Repairs as slow as our cautious case would break the promise on their own.

## How many tools

This is the smallest set we found for 3.3 V chips, with at least two tools in every group. "Good upkeep" means tools are ready 80% of the time and repairs take 10 hours. "Cautious" means 75% and 24 hours.

| Runs a year | Upkeep | 5 wafers, better habits | 5 wafers, usual habits | 10 wafers, better habits |
|---:|---|---:|---:|---:|
| 52 | Good | 81 | 85 | 81 |
| 52 | Cautious | 81 | Not reached | 84 |
| 360 | Good | **82** | 94 | 82 |
| 360 | Cautious | 86 | Not reached | 96 |
| 720 | Good | 89 | Not reached | 90 |
| 720 | Cautious | 103 | Not reached | Not reached |

"Not reached" means that adding 14 tools was not enough. Runs of 10 wafers with usual habits never reached the goal. We tried tools in the order our formula liked best, so a slightly smaller set may exist. 720 runs a year also need a second mask writer.

**We suggest 83, not 82.** The 83rd is a third furnace tube for general oxides. Without it, 60% more wafers in the line, such as extra test wafers, push nine in ten from 23 days to 239. With it, they take 27.

**Every group of tools is still needed.** Chips that use only 3.3 V skip 32 of the 146 steps, but no whole group.

### Could we open with single tools?

**It works on paper, but we advise against it.** With one tool in 26 of the 35 groups, 55 tools just meet the goal at one run a week. That saves $28–97M. But:

- With cautious upkeep, nine in ten take 54 days.
- With four test wafers for each customer wafer, they take 37 days.
- One long repair stops everything. If each tool had a 2% chance a year of a 30-day outage, which is our guess, the line would stop in about 4 years out of 10.

It could be a stage on the way to 83, if we promise customers less until the spares arrive.

## What could go wrong

All rows use 83 tools and 5-wafer runs, at 360 runs a year unless stated. We checked four rows with longer simulations, and they moved by a day at most.

| | Average days | Nine in ten back by |
|---|---:|---:|
| **As planned** | **20** | **23** |
| Runs close at random times, not evenly | 21 | 24 |
| 60% more wafers in the line | 24 | 27 |
| Setup takes 30 minutes for each lot, not 15 | 24 | 27 |
| Usual habits | 29 | 32 |
| Cautious upkeep | 27 | 33 |
| 10-wafer runs | 22 | 25 |
| Every run uses every voltage | 27 | 30 |
| 10-wafer runs that use every voltage | 30 | 33 |
| 52 runs a year | 18 | 21 |

**Chips with every voltage could follow soon after.** They just reach 30 days, with nothing to spare. If they make up half the runs, the 3.3 V runs do not slow down.

## What it costs

Existing cleanroom, Southeast Asia, today's staffing:

| | Tools | Staff | To open | Each year |
|---|---:|---:|---:|---:|
| 90-tool plan, 360 runs of 50 wafers | 90 | 207 | $218–689M | $28–49M |
| **83 tools, 360 runs of 5** | **83** | **188** | **$211–666M** | **$27–47M** |
| 83 tools, 52 runs of 5 | 83 | 172 | $211–666M | $26–46M |
| 55 tools, 52 runs of 5 | 55 | 152 | $183–569M | $23–40M |

Staff are the middle estimate from our [staffing model](fab-staffing.md). The cost to open still uses our larger budget of 270 people, scaled by tools.

One full-tile design, with 70% of slots sold:

| | Good chips | Direct cost | Share of running the fab | Total | Each chip |
|---|---:|---:|---:|---:|---:|
| 90-tool plan, 360 runs of 50, every voltage | 757 | $1,447 | $1,900–3,200 | $3,300–4,700 | $4–6 |
| **83 tools, 360 runs of 5** | **73** | **$694** | **$1,800–3,100** | **$2,500–3,800** | **$34–52** |
| 83 tools, 52 runs of 5 | 73 | $694 | $11,900–21,100 | $12,600–21,800 | $172–298 |

- **These totals leave out the cost to open.** Spread over ten years, it adds about $1,400–4,400 to a design at 360 runs, and $9,700–30,500 at 52.
- **At 40% of slots sold,** a design costs $4,300–6,600 at 360 runs a year.
- **Our $2,500 price for a full tile would roughly cover the low end at 360 runs,** and nothing close to it at 52. The gap needs grants.
- **A quarter tile** gives 109 good chips for $352 in direct costs, plus about a quarter of the fab's share.

## The four days outside the line

| When | What | Days it adds | Basis |
|---|---|---:|---|
| Day 0 to 1 | Check designs and prepare mask data | 1 | [Our plan](vision.md), not tested |
| From day 1 | Write 18 plates, while wafers start | 0 | See below |
| After the line | Electrical test, then test every chip | 1.5 | Our guess |
| Next | Dice and pack in trays | 0.5 | Our guess |
| Last | Courier | 1 | Our guess: next-day only |
| | **Total** | **4** | |
| Optional | Put chips in packages | 3 | [Concept fab](fab-walkthrough.md), not tested |

**Masks can overlap with the line.** A new laser writer takes 45 to 85 minutes a plate ([mask shop](mask-shop.md)), so 18 plates take 14 to 26 hours. Developing, etching and inspecting them takes longer, and we have no source for how long. But only the first plate is urgent. Wafers need it about 14 hours after they start, and the line then uses about one plate a day.

**One writer is tight at 360 runs a year.** A run closes about every 24 hours, so writing all 18 plates the slow way, in 26 hours, would fall behind. Most plates must be written the fast way. An older used writer takes 60 to 210 minutes a plate, which is too slow for this many runs.

**Testing is the least certain part.** A run holds about 7,800 full-tile chips. At 5 seconds each, which is our guess, one tester needs 11 hours. Quarter tiles tested one at a time would take four times as long, so we would need to test four together or buy more testers.

**Is four days believable?** Yes for bare chips sent nearby, if nothing fails its checks. It is not for customers abroad, where couriers and customs can take most of a week. The week of slack covers that, or packaging, but perhaps not both. With packaging, nine in ten would take about 26 days.

## What we suggest

1. **Make 5 wafers the normal run,** and 3.3 V the first option. Losing one wafer of five still leaves about 58 full-tile chips. Losing two leaves about 44, and we would have to run again.
2. **Offer 10 wafers** to customers who need about 150 chips. They take about two more days.
3. **Buy 83 tools, and leave room for more.** They are all in the 90-tool plan. Those seven extra tools add room for follow-on orders.
4. **Design for the habits from the start.** Quick moves, fewer holds and overnight mask writing matter as much as the tools.
5. **Promise 60 days at first.** Move to 30 once our own records show nine runs in ten make it.

## What this leaves out

- **The wait for a run to close.** With one run a week, that adds 3.5 days on average.
- **Test wafers at low volume.** One run a week is only 5 customer wafers, and keeping the process steady may take many more. The 83 tools can handle four test wafers for each customer wafer, but we have not counted their cost.
- **Follow-on orders,** which would fill the line with more wafers.
- **Bad days for the whole fab,** such as a power cut or a lost process. The simulation breaks tools one at a time.
- **Demand.** 360 runs with 70% of slots sold means about 15,000 full tiles a year, or more customers sharing them. We [do not know](maker-demand.md) if they exist.
- **Fixed costs that shrink with the fab.** We left power, gases and parts at the same level for every size.

```bash
python3 models/fast_fab.py   # about a minute on a fast desktop
```
