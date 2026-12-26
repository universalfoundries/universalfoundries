# Fifty Chips in Thirty Days

> **Status: Draft for critique (25 December 2026).** Simulated with [`models/fast_fab.py`](../models/fast_fab.py). Some inputs now come from [public sources](#where-the-inputs-come-from). Setup time, holds, repairs and testing are still guesses. It was written by AI, and no fab engineer has checked it.

**The goal:** at least 50 working chips, 30 days after a run closes, for nine runs in ten. We start with chips that use only 3.3 V, in runs of 5 wafers.

> **Newer: these are our best-case numbers.** With [safer inputs from public sources](small-fab-evidence.md), 83 tools take 35 days for nine runs in ten. About 85 tools with a good stock of spare parts take 29. We now plan on those tools, with 5-wafer runs as the express option and [10 wafers as the standard run](speed-curve.md).

## What we found

1. **About 83 tools could do it.** On paper, nine runs in ten are back within 24 days, at 360 runs a year. That leaves six days of slack.
2. **It depends on better habits, not just tools.** That means moves within 15 minutes, fewer holds, and five days outside the line, not eight. With our usual habits, the same 83 tools take 32 days.
3. **It does not make the fab much cheaper.** Opening costs $211–666M, against $218–689M for our [90-tool plan](optimized-plan.md). Small runs need little capacity, but we want a spare in every group of tools, and that sets the size.
4. **Each design costs a bit less, but each chip costs far more.** A customer gets 73 full-tile chips, not 757, so each one costs us about 8 times as much.
5. **Few runs are very expensive.** At one run a week, each design costs $12,600–21,800, because so few customers share the fab.
6. **Real fabs have been slower.** We need about 0.8 days for each mask exposure. The best fabs in a [1990s survey](https://people.eecs.berkeley.edu/~hodges/CSM_final_rept.pdf) took just under 1.5, and most took 2 to 2.5. At those speeds our chips would take 35, or 45 to 55 days. Those fabs were busier and ran bigger lots, so we could be faster, but we found no fab that has shown it.
7. **We should not promise 30 days yet.** If the line runs 30% slower than we simulate, nine in ten take 29 days, which leaves only a day. Repairs as slow as our cautious case would break the promise on their own.

## How many tools

This is the smallest set we found for 3.3 V chips, with at least two tools in every group. "Good upkeep" means tools are ready 80% of the time and repairs take 10 hours. "Cautious" means 75% and 24 hours.

| Runs a year | Upkeep | 5 wafers, better habits | 5 wafers, usual habits | 10 wafers, better habits |
|---:|---|---:|---:|---:|
| 52 | Good | 81 | 85 | 81 |
| 52 | Cautious | 81 | Not reached | 84 |
| 360 | Good | **82** | 94 | 82 |
| 360 | Cautious | 89 | Not reached | Not reached |
| 720 | Good | 89 | Not reached | 90 |
| 720 | Cautious | Not reached | Not reached | Not reached |

"Not reached" means that adding 14 tools was not enough. Runs of 10 wafers with usual habits never reached the goal. We tried tools in the order our formula liked best, so a slightly smaller set may exist. 720 runs a year also need a second mask writer.

**We suggest 83, not 82.** The 83rd is a third furnace tube for general oxides. Without it, 60% more wafers in the line, such as extra test wafers, push nine in ten from 24 days to 240. With it, they take 28.

**Every group of tools is still needed.** Chips that use only 3.3 V skip 32 of the 146 steps in the first draft of our process, but no whole group.

### Could we open with single tools?

**It works on paper, but we advise against it.** With one tool in 24 of the 35 groups, 57 tools just meet the goal at one run a week. That saves $26–90M. But:

- With cautious upkeep, nine in ten take 52 days.
- With four test wafers for each customer wafer, they take 38 days.
- One long repair stops everything. If each tool had a 2% chance a year of a 30-day outage, which is our guess, the line would stop in about 4 years out of 10.

It could be a stage on the way to 83, if we promise customers less until the spares arrive.

## What could go wrong

All rows use 83 tools and 5-wafer runs, at 360 runs a year unless stated.

| | Average days | Nine in ten back by |
|---|---:|---:|
| **As planned** | **21** | **24** |
| Runs close at random times, not evenly | 22 | 25 |
| 60% more wafers in the line | 25 | 28 |
| Setup takes 30 minutes for each lot, not 15 | 25 | 28 |
| Usual habits | 29 | 32 |
| Cautious upkeep | 28 | 34 |
| 10-wafer runs | 23 | 26 |
| Every run uses every voltage | 28 | 31 |
| 10-wafer runs that use every voltage | 31 | 34 |
| 52 runs a year | 19 | 22 |

**Chips with every voltage could follow soon after.** With 83 tools they take 31 days, and one more tool just brings them in on time. If they make up half the runs, the 3.3 V runs do not slow down.

## What it costs

Existing cleanroom, Southeast Asia:

| | Tools | Staff | To open | Each year | To open, with AI | Each year, with AI |
|---|---:|---:|---:|---:|---:|---:|
| 90-tool plan, 360 runs of 50 wafers | 90 | 207 | $218–689M | $28–49M | $182–589M | $22–44M |
| **83 tools, 360 runs of 5** | **83** | **188** | **$211–666M** | **$27–47M** | **$176–569M** | **$22–43M** |
| 83 tools, 52 runs of 5 | 83 | 172 | $211–666M | $26–46M | $176–569M | $21–42M |
| 57 tools, 52 runs of 5 | 57 | 154 | $185–576M | $23–41M | $155–492M | $19–37M |

"With AI" means AI does most of the desk work, robots load the tools, and the repair and safety people stay. Staff fall two to three times ([how we count them](fab-staffing.md#with-ai)). That is our belief, and no fab has shown it. Staff numbers are for today's methods.

Staff are the middle estimate from our [staffing model](fab-staffing.md). The cost to open still uses our larger budget of 270 people, scaled by tools.

One full-tile design, with 70% of slots sold, at today's staffing:

| | Good chips | Direct cost | Share of running the fab | Total | Each chip |
|---|---:|---:|---:|---:|---:|
| 90-tool plan, 360 runs of 50, every voltage | 757 | $1,447 | $1,900–3,200 | $3,300–4,700 | $4–6 |
| **83 tools, 360 runs of 5** | **73** | **$694** | **$1,800–3,100** | **$2,500–3,800** | **$34–52** |
| 83 tools, 52 runs of 5 | 73 | $694 | $11,900–21,100 | $12,600–21,800 | $172–298 |

- **These totals leave out the cost to open.** Spread over ten years, it adds about $1,400–4,400 to a design at 360 runs, and $9,700–30,500 at 52.
- **At 40% of slots sold,** a design costs $4,300–6,600 at 360 runs a year.
- **Our $2,500 price for a full tile would roughly cover the low end at 360 runs,** and nothing close to it at 52. The gap needs grants.
- **Test wafers add about $4–80 to a design at 360 runs, and up to $560 at 52.** They are not in the totals. See [below](#test-wafers-when-there-are-few-runs).
- **A quarter tile** gives 109 good chips for $352 in direct costs, plus about a quarter of the fab's share.

### Test wafers when there are few runs

Fabs run extra wafers to check that tools still work. We estimated the cost two ways:

| | 360 runs of 5 a year | 52 runs of 5 a year |
|---|---:|---:|
| Usual ratio, 0.8 to 3 for each customer wafer | $58,000–540,000 | $8,000–78,000 |
| One reclaimed wafer a day for each of 83 tools | $1.2M | $1.2M |
| Added to each full-tile design | $4–80 | $4–555 |

The ratio comes from a [2003 patent](https://patents.google.com/patent/US6901342B2/en), which also says some test wafers cost more than $100. A [trade article](https://sst.semiconductor-digest.com/issue/?id=18659) from the late 1990s puts a reclaimed 200 mm wafer at about $40. Both are old prices.

**We think the second row is closer to the truth for us.** Tools need checking by the day, not by the customer wafer. One a day is our guess, and using each wafer several times would cut the bill.

## The five days outside the line

| When | What | Days it adds | Basis |
|---|---|---:|---|
| Day 0 to 1 | Check designs and prepare mask data | 1 | [Our plan](vision.md), not tested |
| From day 1 | Write 18 plates, while wafers start | 0.5 | Worked out below |
| After the line | Electrical test, then test every chip | 1.5 | Our guess |
| Next | Dice and pack in trays | 0.5 | Our guess. One dicing shop [offers same-day work](https://www.syagrussystems.com/wafer-dicing) on request |
| Last | Courier | 1.5 | FedEx says [1 to 2 business days](https://www.fedex.com/en-sg/shipping/services/international-priority.html) worldwide is typical |
| | **Total** | **5** | It was 4 |
| Optional | Put chips in packages | 3 | [Concept fab](fab-walkthrough.md), not tested |

**The first plate now holds up the wafers.** Writing takes 45 to 85 minutes a plate ([mask shop](mask-shop.md)), but it must then be developed, etched and inspected. We found no published hours for those steps. The quickest [mask supplier offer](https://universitywafer.com/photomasks.html) we found is 24 hours in all, for some layouts. Wafers need their first plate about 14 hours after they start, so at that speed they would wait about 10 hours. We allow half a day. After that, the line uses about one plate a day.

**One writer is tight at 360 runs a year.** A run closes about every 24 hours, so writing all 18 plates the slow way, in 26 hours, would fall behind. Most plates must be written the fast way. An older used writer takes 60 to 210 minutes a plate, which is too slow for this many runs.

**One tester may not be enough.** A run holds about 7,800 full-tile chips. With a second to move between chips, one tester needs:

| Test time for each chip | Hours for a run |
|---:|---:|
| 3 seconds | 9 |
| 5 seconds, our guess | 13 |
| 10 seconds | 24 |

At 10 seconds, one tester could not keep up with a run every day. We found only [worked examples](https://en.wikipedia.org/wiki/Probe_card) of test time, not measurements. It will depend on each customer's chip. Quarter tiles tested one at a time would take four times as long, so we would need to test four together or buy more testers.

**Is five days believable?** Yes, for bare chips that pass every check. Weekends and customs can still add days, and FedEx's figure is typical, not a promise. The six days of slack cover that, or packaging, but perhaps not both. With packaging, nine in ten would take about 27 days.

## Where the inputs come from

"Sourced" means a public source gives the figure. "Partly" means a source covers something similar.

| Input | Before | Now | What we found | Basis |
|---|---|---|---|---|
| Setup for each lot at each tool | 15 min | 15 min | A [public model of a modern fab](https://www.informs-sim.org/wsc19papers/232.pdf) uses 2 minutes to load and unload, plus 5 to 20 to change a mask plate. It assumes 25-wafer lots and robots | Partly |
| Moving a lot, better habits | 15 min | 15 min | The same model uses 5 to 10 minutes, by robot. Ours is by hand | Partly |
| Holds, better habits | +10% | +10% | No figure found | **Guess** |
| First mask plate | 0 days | 0.5 days | 24 hours is the quickest offer we found, and not for our kind of plate | Partly |
| Testing | 1.5 days | 1.5 days | Examples only | **Guess** |
| Dicing and packing | 0.5 days | 0.5 days | A supplier's claim | Partly |
| Courier | 1 day | 1.5 days | FedEx, typical | Sourced |
| Test wafers and rework in the line | +25% | +25% | A 2005 [industry roadmap](https://www.semiconductors.org/wp-content/uploads/2018/08/2005Factory-Integration.pdf) aimed for test wafers to be 10% of tool work, in large 300 mm fabs. Ours could need far more | Partly |

**Is the pace possible at all?** The same roadmap set a goal of about 0.3 days an exposure for rushed lots of about five wafers. But those were the top 1% of lots, and other lots waited for them. We need 0.8 on average for every lot, which only works if tools are often idle. That is why we plan so many spares.

## What we suggest

1. **Make 5 wafers the normal run,** and 3.3 V the first option. Losing one wafer of five still leaves about 58 full-tile chips. Losing two leaves about 44, and we would have to run again.
2. **Offer 10 wafers** to customers who need about 150 chips. They take about two more days.
3. **Buy 83 tools, and leave room for more.** They are all in the 90-tool plan. Those seven extra tools add room for follow-on orders.
4. **Design for the habits from the start.** Quick moves, fewer holds and overnight mask writing matter as much as the tools.
5. **Promise 60 days at first.** Move to 30 once our own records show nine runs in ten make it.

## What this leaves out

- **The wait for a run to close.** With one run a week, that adds 3.5 days on average.
- **Test wafers at low volume.** One run a week is only 5 customer wafers, and keeping the process steady may take many more. The 83 tools can handle four test wafers for each customer wafer. We give a rough cost above, but have not added it to the totals.
- **Follow-on orders,** which would fill the line with more wafers.
- **Bad days for the whole fab,** such as a power cut or a lost process. The simulation breaks tools one at a time.
- **Demand.** 360 runs with 70% of slots sold means about 15,000 full tiles a year, or more customers sharing them. We [do not know](maker-demand.md) if they exist.
- **Fixed costs that shrink with the fab.** We left power, gases and parts at the same level for every size.

```bash
python3 models/fast_fab.py   # about a minute on a fast desktop
```
