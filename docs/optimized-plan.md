# The Optimized Fab Plan

> **Status: Draft for critique (revised 24 December 2026).** Our recommended tool set and choices, from [`models/fab_optimizer.py`](../models/fab_optimizer.py), tested in [`models/fab_line_sim.py`](../models/fab_line_sim.py). It rests on guesses about repairs and waiting, listed below. No fab engineer has checked it.

**The goal we optimized:** nine runs in ten back within 60 days of closing, at 1,500 wafers a month, for the least money to open. Turnaround is our [main measure of success](vision.md).

**Correction:** our first version, earlier the same day, promised 45 days from 99 tools and one mask writer. An AI review found that its formula was too optimistic, and that one writer cannot make enough masks. This version replaces it.

## The plan

| Choice | Recommendation | Effect |
|---|---|---|
| Site | An existing cleanroom | Saves about $92–247M |
| Tools | 110, not 82 | Average turnaround about 51 days, down from about 118 |
| Mask writers | Two, not one | One can supply only 300 of the 360 runs a year |
| Moving wafers | Split each 50-wafer run into two halves that move side by side | About 8 days faster, for no extra tools |
| Voltages | 1.8, 3.3, 5, 6 and 10 V together | Nine more tools than leaving out 1.8 V |
| Masks | 26 plates for 30 exposures, using four plates twice | About 32 more runs a year from each writer |
| Donations | Ask for them, but do not budget for them | Perhaps $4–13M |

**Money to open, $M:**

| | Today's staffing | With 10× AI |
|---|---:|---:|
| Current tools, new cleanroom | 295–888 | 239–707 |
| Best tools, new cleanroom | 334–1,014 | 270–809 |
| **Best tools, existing cleanroom** | **242–767** | **193–596** |

The extra tools and mask writer cost about $39–126M to open. **An existing cleanroom more than pays for them.** They also add about $4–7M a year and about 46 staff.

**The 10× AI column has a catch.** The turnaround assumes about 28 tools are down at any time, with 28 new breakdowns a day. About 32 people could not keep up with that. The AI case also needs tools that break less often, or robots that repair them.

## The current tool set is too slow

With today's 82 tools plus one resist stripper, which the load requires, runs average about 118 days. The worst queues are general insulator deposition after metal and resist strip before metal.

| Tool | Now | Best |
|---|---:|---:|
| KrF scanner | 3 | 3 |
| i-line scanner | 2 | 4 |
| Coat and develop track | 4 | 5 |
| Dry etcher | 7 | 10 |
| Resist strip | 4 | 7 |
| Wet bench | 8 | 8 |
| Medium-current implanter | 2 | 3 |
| High-current implanter | 1 | 2 |
| High-energy implanter | 2 | 2 |
| Furnace tube | 11 | 14 |
| Rapid heating | 3 | 4 |
| Metal deposition | 4 | 7 |
| General insulator deposition | 3 | 6 |
| Gap-fill oxide deposition | 3 | 5 |
| Tungsten deposition | 2 | 3 |
| Polisher | 5 | 6 |
| Measurement and inspection | 8 | 10 |
| Support tools | 11 | 11 |
| **Total** | **83** | **110** |

Every process and measurement group in the model has at least two tools. High-current implanters now have their own backup, because we have no proof that one machine type can do both jobs. Line width and overlay are sampled after every exposure.

## How sure is the turnaround?

We simulated every run through all 301 tool visits, with random breakdowns:

| Case | Average, days | Nine in ten back by | Within 60 days |
|---|---:|---:|---:|
| Current tools | 118 | 136 | 0% |
| 101 tools | 58 | 66 | 65% |
| **110 tools, recommended** | **51** | **58** | **94%** |
| 125 tools | 46 | 53 | 99% |
| 110 tools, runs not split | 59 | 66 | 61% |
| 110 tools, each ready 65% of the time, not 75% | 71 | 81 | 5% |
| 110 tools, repairs take 72 hours, not 24 | 63 | 79 | 44% |
| 110 tools, both | 111 | 133 | 0% |
| 110 tools, each ready 85% of the time | 41 | 46 | 100% |

**Reliability matters more than tool count.** Keeping tools ready 85% of the time saves about 10 days, twice what 15 more tools would. If repairs go badly, we miss the 60-day promise.

**So buy tools we can keep running:** common models, spare parts on the shelf, and people or partners who can fix them. We should not promise 60 days until we have measured our own tools.

**Thirty days is out of reach by adding tools.** It would take faster handling, fewer holds, smaller runs or fewer steps. The [26-day figure](vision.md) in our older plan needs replacing.

## Masks

At 360 runs a year and 25 new plates a run, we need about 9,000 plates. One writer tops out at about 7,500, running around the clock, and has no backup. We count only the pad plate as the same in every run.

- **Two writers** cover the plan. We allow $3–9M for the second, from a used writer to a new one.
- **With one writer,** the ceiling is 300 runs a year, or 1,250 wafers a month. Planning for less would be wise, because masks would queue.

Starting with one writer is reasonable while the fab fills up.

## Keeping 1.8 V

We keep 1.8 V in the main flow, so one process serves dense logic and higher voltages. Drawn simply it adds five plates.

**Reusing plates helps.** The plate that opens the 1.8 V NMOS areas for the threshold implant can open them again for the extension implant. The same works for 1.8 V PMOS and 3.3 V NMOS. Each writer can then supply 300 runs a year, not 268.

A process engineer should confirm the reuse, and the [shared PMOS extension](process-flow.md), which may hurt the 1.8 V PMOS.

## What might be donated

**We expect some gifts, but they change little.** A free tool saves only about 28–30% of its installed cost, because we still refurbish, move and install it.

| Case | Tools given, of 110 | Saves, $M |
|---|---:|---:|
| Few | 15 | 2–7 |
| **Likely** | **30** | **4–13** |
| Many | 49 | 6–21 |

These chances are our guesses, not data:

| Chance for each tool | Tools | Why |
|---|---|---|
| About 35–45% | Furnace tubes, resist strip, film measurement, electrical test, dry etchers, sorters | Low resale value, common in closing fabs. Furnace, etch and film-measurement tools have been given before |
| About 20–30% | Wet benches, tracks, insulator, tungsten, polishers, rapid heating, line-width and overlay measurement | Useful, but costly to move or worth selling |
| About 15% | i-line scanners, metal deposition, medium- and high-current implanters | Buyers compete for them |
| 10% or less | KrF scanners, high-energy implanters, defect inspection | Highest resale value. Plan to buy |

**What has been given before:**

- DB HiTek gave South Korean public labs [a heat-treatment tool and two etchers](https://www.thelec.net/news/articleView.html?idxno=12885), for research on tiny mechanical devices, in August 2026. A government program [pays for moving and installing](https://www.digitaltoday.co.kr/en/view/89896/db-hitek-to-transfer-used-equipment-free-of-charge-to-public-nanofabs).
- Samsung passed [a film-measurement tool](https://view.asiae.co.kr/en/article/2026111017340386941) for 200 mm wafers to another Korean public lab in November 2026.
- SPTS, a toolmaker, gave Virginia Tech [$3M of equipment in 2019](https://news.vt.edu/articles/2024/09/eng-ece-virginia-tech-semiconductor-fabrication-kevin-crofton.html). The article does not say whether it was used.

All three went to public labs or a university, a few tools at a time. We found no gift of a whole tool set, and we may not qualify for the Korean program.

**What to ask for:**

1. **Money to move and install tools,** as the Korean program provides. It is worth more to us than most of the tools.
2. **Wet benches, furnaces and etchers first.** They have the largest expected saving.
3. **Spare parts, manuals and a second machine for parts** with every tool.
4. **A whole line from a closing fab,** with its building if possible. That would be worth far more than single tools.

We should turn down a free tool that duplicates what we have or has no source of parts.

## What this rests on

These are all guesses, and none has a source:

- Tools are ready 75% of the time, and an average repair takes 24 hours.
- Moving and loading a lot takes 30 minutes a visit.
- Holds and staffing gaps add 25% to the time in the line.
- Test wafers and rework add 25% to the load.
- Half of the cleanroom, power, gas, spares and staff cost grows with the number of tools.

**The simulation leaves out things that would slow us down:** changing implant species, scheduled maintenance, checking a tool after repair, first-wafer checks for each new mask set, and time limits between cleaning and furnace steps. It also treats some groups as more interchangeable than they are, especially wet benches, and lets tracks run separately from scanners. So 110 tools is more likely too few than too many.

## What we have not changed yet

The [main budget](public-fab-budget.md) and the [fab tour](fab-walkthrough.md) still show 82 tools and one mask writer. We are keeping them as the lower-cost starting set until a fab engineer has checked this list. The budget, demand and price models now use 25 new plates a run, which stops one writer at 300 runs a year. Some older studies, marked in the text, still use 20.

## What to do next

1. **Pursue an existing cleanroom.**
2. **Ask a fab engineer** to check the tool groups, the repair guesses and the plate reuse. We have a [question list](engineer-questions.md).
3. **Collect real uptime and repair figures** for used 200 mm tools. Nothing else would improve this plan as much.
4. **Send a donation request** with the list above to companies closing 200 mm lines.

```bash
python3 models/fab_optimizer.py   # tool list, cost, masks and donations
python3 models/fab_line_sim.py    # simulated turnaround, about 20 seconds
```
