# What Would Shorten Turnaround Most

> **Status: Draft for critique (25 December 2026).** Simulated with [`models/turnaround_levers.py`](../models/turnaround_levers.py) on the 90-tool plan with good upkeep, which averages 55 days. It was written by AI, and no fab engineer has checked it. Our simulated line is faster than most real fabs, so trust the order of the levers more than the exact days.

## What we found

1. **Tools work on the wafers for only about 23% of the time.** The rest is waiting, moving, holds and work outside the line.
2. **The biggest lever is making part of the chip before the run closes.** It cuts about 24 days, but only suits designs that can use ready-made transistors.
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
| Wafers finished up to the wiring in advance | 30 | 24 | Designers get fixed transistors and choose only the wiring |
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
| **Wafers made in advance, on top of that instead** | **15** | **18** |

Most fabs in a [Berkeley survey](https://people.eecs.berkeley.edu/~hodges/CSM_final_rept.pdf) were about 30–60% slower per mask layer than our starting case. If we are like them, these totals would be longer too.

## What we recommend

1. **Offer three speeds from the start:**

| Service | Aim, once proven | Good for |
|---|---|---|
| Wiring only, on ready-made wafers | About 2–4 weeks | First tries, digital logic, teaching |
| Express full process, one run in ten | About 4–6 weeks | Teams on a second or third try |
| Standard | 60 days | Everyone else |

2. **Start with a wiring-only tile.** It needs only about 10 new plates a run, not 26, so one mask writer could supply over twice as many runs. The transistors are laid out in advance, as in a gate array. We have a [first design](wiring-only-tile.md), which passes the public design rules and costs little space.
3. **Pay for people before tools.** Two more operators on every shift is about 10 staff. That costs about $0.4M a year in Southeast Asia. If it brings moves down to 15 minutes, it saves about four days, far more per dollar than extra tools. We should test this as soon as tools are running.
4. **Start wafers before all the masks are done.** The first steps need only the first few plates.
5. **Track waiting time from the first day,** by tool and by cause.
6. **Keep the fab a little empty.** At 80% full, everyone's chips come back about six days sooner. That fits a nonprofit better than a business.

## What this leaves out

- Express runs also need spare capacity at mask, test and shipping, which we have not simulated.
- The cost of each lever is our judgment, except tools.
- Scheduled maintenance, and the time limit between cleaning and gate oxide, are not in the simulation.
- Wafers made in advance would sit in storage. We have not checked how long they stay good.

```bash
python3 models/turnaround_levers.py   # about half a minute on a fast desktop
```
