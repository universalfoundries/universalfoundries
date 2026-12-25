# What Would Shorten Turnaround Most

> **Status: Draft for critique (25 December 2026).** Simulated with [`models/turnaround_levers.py`](../models/turnaround_levers.py) on the 90-tool plan with good upkeep, which averages 55 days. It was written by AI, and no fab engineer has checked it. Our simulated line is faster than most real fabs, so trust the order of the levers more than the exact days.

**Correction:** this page leaves out setup time for each lot at each tool. With 15 minutes of it, our 50-wafer plan averages 107 days, not 55, while 10-wafer runs average 37. See [how small a run should be](run-size.md).

## What we found

1. **Tools work on the wafers for only about 23% of the time.** The rest is waiting, moving, holds and work outside the line.
2. **The biggest lever for the full process is smaller runs.** Runs of 25 wafers save about 17 days, but each chip then carries twice the mask cost.
3. **The cheapest big lever is an express lane.** Letting one run in ten go first saves it about 10 days and costs the others about one.
4. **Better habits could do almost as much as buying tools.** Faster moves and fewer holds save about 9 days. The 21 extra tools in our cautious plan save about 12, for $22–70M.
5. **Thirty days looks possible on paper.** It takes five changes working together to average 30, and we should not promise it.

## Where the days go

| | Days | Share |
|---|---:|---:|
| Waiting for a tool, a repair or the other half of the run | 19 | 34% |
| Tools working on the wafers | 12 | 23% |
| Holds, reviews and staffing gaps | 9 | 17% |
| Outside the line: checks, masks, test, shipping | 8 | 15% |
| Moving and loading | 6 | 11% |

## Each lever alone

| Change | Average, days | Saves | What it costs |
|---|---:|---:|---|
| 25-wafer runs, same number of runs | 37 | 17 | Half the chips for the same mask cost |
| Three metal layers, not five | 43 | 12 | Less room for wiring, so bigger chips |
| 21 more tools | 43 | 12 | About $22–70M, and $4–5M a year |
| Express: one run in ten goes first | 45 | 10 | About one day more for the other nine |
| Tools ready 85%, not 80% | 47 | 8 | Better tools, more spare parts |
| Leave out 1.8 V | 48 | 6 | Loses dense logic. We have decided to keep it |
| Fill the fab to only 80% | 49 | 6 | A fifth fewer runs |
| Repairs take 5 hours, not 10 | 49 | 6 | Technicians and parts always on site |
| Holds add 10%, not 25% | 49 | 6 | Engineers on every shift, or automatic checks |
| Five lots of 10 wafers, not two of 25 | 50 | 5 | Over twice the loading work, about 45 more staff |
| Moving a lot takes 15 minutes, not 30 | 51 | 4 | More operators, or robots |
| Test wafers and rework add 10%, not 25% | 51 | 4 | A stable process, so probably not in the first years |
| Four days outside the line, not eight | 51 | 4 | Start wafers while later masks are written; ship chips untested or tested faster |
| Furnace batches take 4 hours, not 6 | 53 | 2 | Smaller batches or hotter ramps |

**The early years should be faster.** At one run a week the line is nearly empty, and runs average about 42 days. But people then wait up to a week for the next run to close, 3.5 days on average. A full fab closes about one run a day.

## Adding them up

| Changes, one after another | Average, days | Nine in ten back by |
|---|---:|---:|
| 90 tools, good upkeep | 55 | 60 |
| Add 15-minute moves and fewer holds | 45 | 50 |
| Add four days outside the line | 41 | 46 |
| Add five small lots a run | 37 | 41 |
| Add tools ready 85% of the time | 30 | 33 |
| **Express runs on top of that** | **25** | **28** |

Most fabs in a [Berkeley survey](https://people.eecs.berkeley.edu/~hodges/CSM_final_rept.pdf) were about 30–60% slower per mask layer than our starting case. If we are like them, these totals would be longer too.

## Can we beat 60 days?

**Yes, probably, even at the pace of real fabs, but not with the plan as it stands.** Our plan assumes about 1.6 days for each mask layer. Most fabs in the Berkeley survey took 2 to 2.5. So we asked what each version of the plan would do at those slower paces.

| Average days / nine in ten back by | As simulated | At 2 days a layer | At 2.5 days a layer |
|---|---:|---:|---:|
| Our plan: 50 wafers, five metals | 55 / 60 | 68 / 74 | 83 / 91 |
| 50 wafers, better habits | 41 / 46 | 52 / 57 | 64 / 71 |
| 50 wafers, three metals, better habits | 32 / 35 | 40 / 44 | 49 / 54 |
| 25 wafers, same number of runs | 37 / 41 | 46 / 50 | 55 / 61 |
| **25 wafers, better habits** | **26 / 29** | **33 / 37** | **40 / 45** |
| 25 wafers, three metals, better habits | 23 / 26 | 28 / 32 | 34 / 39 |
| 25 wafers, tools as in the cautious case | 49 / 57 | 61 / 71 | 74 / 87 |

*Better habits means 15-minute moves, fewer holds, and four days outside the line instead of eight.*

- **Small runs help mostly because they leave the fab half as busy.** The number of runs, designs and masks stays the same. If we ran twice as many 25-wafer runs instead, the average would be 118 days.
- **They cost less per design but more per chip.** A full tile costs us about $1,080 instead of $1,450 in direct costs, for 377 good chips instead of 757. That is about $2.90 a chip, not $1.90. The fab's fixed costs per design do not change.
- **Reliable tools still matter most.** If tools are ready only 75% of the time and repairs take a day, small runs alone do not reliably beat 60 days at real fabs' pace.

The slower columns simply stretch the time in the line. They are a stress test, not a second simulation.

## What we recommend

1. **Offer two speeds, both on the full process:**

| Service | Aim, once proven | Good for |
|---|---|---|
| Express full process, one run in ten | About 4–6 weeks | Teams on a second or third try |
| Standard, 5 or 10 wafers | Promise 60 days, aim for 45 | Everyone else |

2. **Make 5 wafers the normal run,** with 10 as an option, then let customers order more from the same masks. See [fifty chips in thirty days](fifty-chips-thirty-days.md). Promise 60 days, aim for 45, and shorten the promise only when our own records support it.
3. **Pay for people before tools.** Two more operators on every shift is about 10 staff. That costs about $0.4M a year in Southeast Asia. If it brings moves down to 15 minutes, it saves about four days, far more per dollar than extra tools. We should test this as soon as tools are running.
4. **Offer a quick option for chips that need only 3.3 V.** It could average about 31 days in 10-wafer runs, or about 20 with [5 wafers and better habits](fifty-chips-thirty-days.md). See [a menu by voltage](voltage-menu.md).
5. **Start wafers before all the masks are done.** The first steps need only the first few plates.
6. **Track waiting time from the first day,** by tool and by cause.
7. **Keep the fab a little empty.** At 80% full, everyone's chips come back about six days sooner. That fits a nonprofit better than a business.

## What this leaves out

- Express runs also need spare capacity at mask, test and shipping, which we have not simulated.
- The cost of each lever is our judgment, except tools.
- Scheduled maintenance, and the time limit between cleaning and gate oxide, are not in the simulation.
- Making transistors in advance, so a run adds only the wiring, would save about 24 days. We [studied it and postponed it](wiring-only-tile.md): it gives up most of what makes a custom 180 nm chip worth having, and we have no evidence of demand.

```bash
python3 models/turnaround_levers.py    # about half a minute on a fast desktop
python3 models/turnaround_outlook.py   # can we beat 60 days?
```
