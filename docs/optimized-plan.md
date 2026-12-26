# The Optimized Fab Plan

> **Status: Draft for critique (revised 25 December 2026).** Our recommended tool set and choices, from [`models/fab_optimizer.py`](../models/fab_optimizer.py), tested in [`models/fab_line_sim.py`](../models/fab_line_sim.py). It rests on guesses about repairs and waiting, listed below. No fab engineer has checked it.

**The goal we optimized:** nine runs in ten back within 60 days of closing, at 1,500 wafers a month, for the least money to open. Turnaround is our [main measure of success](vision.md).

**The change in this version:** we now plan around two cases, because [public sources](engineer-question-research.md) suggest our repair guesses were cautious. We also gave the higher-voltage PMOS their own mask plate and count the time implanters take to change over.

**A weakness we found later:** the days below leave out setup time for each lot at each tool. With 15 minutes of it, these 90 tools average 107 days on 50-wafer runs, but 37 days on [10-wafer runs](run-size.md). We now plan on [10 wafers as the normal run, and 5 for express](speed-curve.md). For 5-wafer runs, [83 tools](fifty-chips-thirty-days.md) could bring 3.3 V chips back in 30 days on optimistic inputs, and [85 tools with spare parts](small-fab-evidence.md) are our current plan.

## The plan

**Open with about 90 tools, and leave room for 111.** Buy the rest only if our own tools prove less reliable than we hope.

| | Good upkeep: start here | Cautious: the fallback |
|---|---:|---:|
| Tools ready | 80% of the time | 75% of the time |
| Average repair | 10 hours | 24 hours |
| **Tools needed** | **90** | **111** |
| Average turnaround | 55 days | 52 days |
| Back within 60 days | 91% | 92% |
| Extra staff over our 270, by this cost model | about 13 | about 48 |

**The risk is slow repairs.** If the 90 tools perform only as well as the cautious case, runs average 90 days and none make 60. Even at 80% ready, 24-hour repairs leave only 12% on time.

So the first months of running decide how many tools we need. All 90 are also in the set of 111, so nothing bought early is wasted. Used tools can take months to find, so we should know where the next ones would come from.

| Other choices | Recommendation | Effect |
|---|---|---|
| Site | An existing cleanroom | Saves about $86–229M |
| Mask writers | One to open, a second before the fab is full | One can supply 288 of the 360 runs a year |
| Moving wafers | Split each 50-wafer run into two halves that move side by side | About 8 days faster, for no extra tools |
| Voltages | 1.8, 3.3, 5, 6 and 10 V together | Ten more tools than leaving out 1.8 V |
| Masks | 27 plates for 30 exposures, using three plates twice | About 29 more runs a year from each writer |
| Donations | Ask for them, but do not budget for them | Perhaps $4–14M |

**Money to open, $M:**

| | Today's staffing | With AI |
|---|---:|---:|
| 82-tool budget, one writer, new cleanroom | 296–894 | 250–777 |
| **90 tools, one writer, existing cleanroom** | **218–689** | **182–589** |
| 90 tools, two writers, existing cleanroom | 221–702 | 185–602 |
| 111 tools, two writers, existing cleanroom | 243–772 | 203–663 |
| 111 tools, two writers, new cleanroom | 336–1,020 | 283–889 |

The first row includes two extra tools the load requires. **Starting with 90 instead of 111 defers about $22–70M.** Leaving room for the rest would use up part of that, and we have not priced it. The larger set also adds about $5–7M a year in running costs, against $1–2M for the smaller one.

**Repairs decide the AI column.** Either case means about 28 to 43 new breakdowns a day. So the AI case [keeps the repair crew](fab-staffing.md#with-ai), and its low end counts on [lightly used tools needing less repair](fab-staffing.md#how-many-repair-people).

## The tool list

The 82 tools in our budget cannot carry the load without one more resist stripper and one more high-current implanter, making 84. On cautious assumptions, those 84 average about 114 days. The worst queue is general insulator deposition after metal, followed by medium-current implanters.

| Tool | Budget, corrected | Start | Full |
|---|---:|---:|---:|
| KrF scanner | 3 | 2 | 3 |
| i-line scanner | 2 | 2 | 4 |
| Coat and develop track | 4 | 3 | 5 |
| Dry etcher | 7 | 8 | 10 |
| Resist strip | 4 | 5 | 7 |
| Wet bench | 8 | 6 | 8 |
| Medium-current implanter | 2 | 3 | 4 |
| High-current implanter | 2 | 2 | 3 |
| High-energy implanter | 2 | 2 | 2 |
| Furnace tube | 11 | 12 | 14 |
| Rapid heating | 3 | 4 | 4 |
| Metal deposition | 4 | 5 | 6 |
| General insulator deposition | 3 | 5 | 6 |
| Gap-fill oxide deposition | 3 | 4 | 5 |
| Tungsten deposition | 2 | 2 | 3 |
| Polisher | 5 | 6 | 6 |
| Measurement and inspection | 8 | 8 | 10 |
| Support tools | 11 | 11 | 11 |
| **Total** | **84** | **90** | **111** |

**If runs start to wait, add i-line scanners and tracks first,** then metal deposition. These save the most time per tool in our formula.

Every process and measurement group in the model has at least two tools. High-current implanters now have their own backup, because we have no proof that one machine type can do both jobs. Line width and overlay are sampled after every exposure.

## How sure is the turnaround?

We simulated every run through all 301 tool visits, with random breakdowns:

| Case | Average, days | Nine in ten back by | Within 60 days |
|---|---:|---:|---:|
| 84 tools, cautious | 114 | 127 | 0% |
| 84 tools, good upkeep | 61 | 66 | 48% |
| **90 tools, good upkeep** | **55** | **60** | **91%** |
| 90 tools, cautious | 90 | 101 | 0% |
| 90 tools, good upkeep, one mask writer's worth of runs | 49 | 53 | 100% |
| **111 tools, cautious** | **52** | **59** | **92%** |
| 111 tools, good upkeep | 43 | 47 | 100% |
| 111 tools, runs not split | 60 | 68 | 50% |
| 111 tools, each ready 65% of the time | 73 | 83 | 2% |
| 111 tools, repairs take 72 hours | 66 | 84 | 36% |
| 111 tools, both | 115 | 140 | 0% |

**Reliability matters more than tool count.** Good upkeep on 90 tools does as much as 21 extra tools with poor upkeep. **So buy tools we can keep running:** common models, spare parts on the shelf, and people or partners who can fix them.

**Opening with one mask writer gives us slack.** It caps us at 288 runs a year, and at that pace the 90 tools have time to spare.

**Real fabs were slower.** Our plan takes about 1.5 days a mask layer. Most fabs in a [Berkeley survey](https://people.eecs.berkeley.edu/~hodges/CSM_final_rept.pdf) took 2 to 2.5, which would put us at about 70–85 days. We should not promise 60 days until we have measured our own line.

**Tools are not the biggest lever.** [Runs of 10 wafers](run-size.md) save more, for much less money, and could bring the average well under 60 days. Chips that need only one voltage [could be quicker still](voltage-menu.md). See [what would shorten turnaround most](turnaround-levers.md). Adding tools alone will not reach thirty days. The [26-day figure](vision.md) in our older plan needs replacing.

## Masks

At 360 runs a year and 26 new plates a run, we need about 9,400 plates. One writer tops out at about 7,500, running around the clock, and has no backup. We count only the pad plate as the same in every run.

- **Two writers** cover the plan. We allow $3–9M for the second, from a used writer to a new one.
- **With one writer,** the ceiling is 288 runs a year, or 1,200 wafers a month. Planning for less would be wise, because masks would queue.

Starting with one writer is reasonable while the fab fills up.

## Keeping 1.8 V

We keep 1.8 V in the main flow, so one process serves dense logic and higher voltages. Drawn simply it adds six plates. Reuse cuts that to four.

**Reusing plates helps.** The plate that opens the 1.8 V NMOS areas for the threshold implant can open them again for the extension implant. The same works for 1.8 V PMOS and 3.3 V NMOS. Each writer can then supply 288 runs a year, not 259.

**We now give the higher-voltage PMOS their own extension plate.** Sharing the P+ plate would have given the 1.8 V PMOS an extension meant for higher voltages. A process engineer should confirm both choices.

## What might be donated

**We expect some gifts, but they change little.** A free tool saves only about 28–30% of its installed cost, because we still refurbish, move and install it.

| Case | Tools given, of 111 | Saves, $M |
|---|---:|---:|
| Few | 15 | 2–7 |
| **Likely** | **31** | **4–14** |
| Many | 49 | 6–22 |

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

These are mostly guesses:

- Tools are ready 75% or 80% of the time, and an average repair takes 24 or 10 hours. [Published figures](engineer-question-research.md) support the better case, but for newer tools than ours.
- Each change between boron, phosphorus and arsenic takes an implanter one hour. A public model of a modern fab uses slightly more. This adds less than a day, because each tool runs lots that match its setup first.
- Moving and loading a lot takes 30 minutes a visit.
- Holds and staffing gaps add 25% to the time in the line.
- Test wafers and rework add 25% to the load.
- Half of the cleanroom, power, gas, spares and staff cost grows with the number of tools. A [count by role](fab-staffing.md) gives fewer staff, about 207 and 242, but with a wide range.

**The simulation leaves out things that would slow us down:** scheduled maintenance, checking a tool after repair, first-wafer checks for each new mask set, and time limits between cleaning and furnace steps. It also treats some groups as more interchangeable than they are, especially wet benches, and lets tracks run separately from scanners. So both tool counts are more likely too low than too high.

## How this fits our current plan

This chapter studies 50-wafer runs against our earlier 82-tool reference list. The [used-tool cost breakdown](used-tool-fab.md), the [main budget](public-fab-budget.md), the [demand study](maker-demand.md) and the [fab tour](fab-walkthrough.md) have all since moved to our [85-tool plan](small-fab-evidence.md) with [10-wafer runs](speed-curve.md) (starting with 3.3 V chips at 18 new plates a run, where one mask writer covers all 360 runs a year). Some earlier 25- and 50-wafer studies, marked at the top of their chapters, still use 20 or 26 new plates.

## What to do next

1. **Pursue an existing cleanroom.**
2. **Ask a fab engineer** to check the tool groups, the repair guesses and the plate reuse. We have a [question list](engineer-questions.md).
3. **Collect real uptime and repair figures** for used 200 mm tools. Nothing else would improve this plan as much.
4. **Send a donation request** with the list above to companies closing 200 mm lines.

```bash
python3 models/fab_optimizer.py   # tool list, cost, masks and donations
python3 models/fab_line_sim.py    # simulated turnaround, about 15 seconds
```
