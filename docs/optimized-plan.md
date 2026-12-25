# The Optimized Fab Plan

> **Status: Draft for critique (24 December 2026).** Our recommended tool set and choices, from [`models/fab_optimizer.py`](../models/fab_optimizer.py). It rests on guesses about repairs and waiting, listed below. No fab engineer has checked it.

**The goal we optimized:** chips back 45 days after a run closes, at 1,500 wafers a month, for the least money to open. Turnaround is our [main measure of success](vision.md). Planning for 45 days leaves room to keep a 60-day promise.

## The plan

| Choice | Recommendation | Effect |
|---|---|---|
| Site | An existing cleanroom | Saves about $89–237M |
| Moving wafers | Split each 50-wafer run into two halves that move side by side | About 13 days faster, for no extra tools |
| Tools | 99, not 82 | About 36 days faster, for about $20–62M to open and $2–4M a year |
| Voltages | 1.8, 3.3, 5, 6 and 10 V together | Costs about 5 days, or 8 more tools, against leaving out 1.8 V |
| Masks | 26 plates for 30 exposures, using four plates twice | About 40 more runs a year from one mask writer |
| Donations | Ask for them, but do not budget for them | Perhaps $3–12M |

**Money to open, $M:**

| | Today's staffing | With 10× AI |
|---|---:|---:|
| Current tools, new cleanroom | 295–889 | 239–708 |
| Best tools, new cleanroom | 315–951 | 254–756 |
| **Best tools, existing cleanroom** | **226–714** | **180–551** |

## The current tool set is too slow

By this model, today's set would take about 81 days, even with split runs. Two groups cause most of the waiting:

- **General insulator deposition after metal:** about 16 days of waiting. Two tools handle eight visits per wafer.
- **Resist strip before metal:** about 9 days.

The 82 tools also cannot quite carry 1,500 wafers a month once test wafers and repairs are counted. They need a fourth resist stripper, so "now" below is 83.

| Tool | Now | Best |
|---|---:|---:|
| KrF scanner | 3 | 2 |
| i-line scanner | 2 | 3 |
| Coat and develop track | 4 | 5 |
| Dry etcher | 7 | 10 |
| Resist strip | 4 | 7 |
| Wet bench | 8 | 8 |
| Medium-current implanter | 2 | 3 |
| High-energy and high-current implanter, combined type | 3 | 2 |
| Furnace tube | 11 | 12 |
| Rapid heating | 3 | 4 |
| Metal deposition | 4 | 4 |
| General insulator deposition | 3 | 6 |
| Gap-fill oxide deposition | 3 | 5 |
| Tungsten deposition | 2 | 3 |
| Polisher | 5 | 6 |
| Measurement and inspection | 8 | 8 |
| Support tools | 11 | 11 |
| **Total** | **83** | **99** |

Every group kept apart for cleanliness has at least two tools, so one breakdown cannot stop the line. Today seven groups depend on one machine.

## Why 45 days

| Goal, days | Tools | To open, $M | If tools are ready 65% of the time | If repairs take 72 hours |
|---:|---:|---:|---:|---:|
| 60 | 88 | 300–905 | 84 | 93 |
| 50 | 93 | 307–925 | 69 | 74 |
| **45** | **99** | **315–951** | **58** | **61** |
| 40 | 109 | 329–998 | 48 | 48 |
| 36 | 139 | 369–1,125 | 40 | 38 |

**A set built for exactly 60 days misses badly when things go wrong.** The 45-day set stays near 60 in both bad cases. Below 40 days, cost climbs quickly.

**Thirty days is out of reach by buying tools.** The floor is about 35. Getting lower means faster handling, fewer holds, smaller runs or fewer steps. The [26-day figure](vision.md) in our older plan needs replacing.

## Keeping 1.8 V

We keep 1.8 V in the main flow, so one process serves dense logic and higher voltages. Drawn simply, that takes 29 plates, and one mask writer could then supply only about 300 runs a year.

**Reusing plates recovers most of that.** The plate that opens the 1.8 V NMOS areas for the threshold implant can open them again for the extension implant. The same works for 1.8 V PMOS and 3.3 V NMOS. That gives 26 plates and about 341 runs a year, or 1,420 wafers a month. Without 1.8 V it would be 395 runs.

A process engineer should confirm the reuse. To fill 1,500 wafers a month we would need one plate fewer on average, some repeat runs, or a second writer.

## What might be donated

**We expect some gifts, but they change little.** A free tool saves only about 27–30% of its installed cost, because we still refurbish, move and install it.

| Case | Tools given, of 99 | Saves, $M |
|---|---:|---:|
| Few | 14 | 2–6 |
| **Likely** | **28** | **3–12** |
| Many | 45 | 5–19 |

These chances are our guesses, not data:

| Chance for each tool | Tools | Why |
|---|---|---|
| About 35–45% | Furnace tubes, resist strip, film measurement, electrical test, dry etchers, sorters | Low resale value, common in closing fabs. Furnace, etch and film-measurement tools have been given before |
| About 20–30% | Wet benches, tracks, insulator, tungsten, polishers, rapid heating, line-width and overlay measurement | Useful, but costly to move or worth selling |
| About 15% | i-line scanners, metal deposition, medium-current implanters | Buyers compete for them |
| 10% or less | KrF scanners, high-energy implanters, defect inspection | Highest resale value. Plan to buy |

**What has been given before:**

- DB HiTek gave South Korean public labs [a furnace and two etch tools](https://www.thelec.net/news/articleView.html?idxno=12885) in August 2026. A government program [pays for moving and installing](https://www.digitaltoday.co.kr/en/view/89896/db-hitek-to-transfer-used-equipment-free-of-charge-to-public-nanofabs).
- Samsung passed [a film-measurement tool](https://view.asiae.co.kr/en/article/2026111017340386941) for 200 mm wafers to another Korean public lab in November 2026.
- SPTS, a toolmaker, gave Virginia Tech [$3M of equipment](https://news.vt.edu/articles/2024/09/eng-ece-virginia-tech-semiconductor-fabrication-kevin-crofton.html).

All three went to public labs or a university, a few tools at a time. We found no gift of a whole tool set, and we may not qualify for the Korean program.

**What to ask for:**

1. **Money to move and install tools,** as the Korean program provides. It is worth more to us than most of the tools.
2. **Wet benches, furnaces and etchers first.** They have the largest expected saving.
3. **Spare parts, manuals and a second machine for parts** with every tool.
4. **A whole line from a closing fab,** with its building if possible. That would be worth far more than single tools.

We should turn down a free tool that duplicates what we have or has no source of parts.

## What this rests on

| Guess | Value | If it is wrong |
|---|---|---|
| Share of time a tool is ready | 75% | At 65%, 58 days |
| Average repair | 24 hours | At 72 hours, 61 days |
| Moving and loading | 30 minutes a visit | At one hour, 51 days |
| Holds and staffing gaps | Add 25% | At 60%, 55 days |
| Space, services, spares and running costs that grow with the number of tools | Half | If none do, the extra tools cost $8–21M |
| Test wafers and rework | Add 25% | At 40%, 48 days |

Waiting comes from a standard queueing formula, not a simulation of the line. It treats tool groups as independent, and does not count the wait when one half of a run falls behind the other. The costs above include more space, power, spares and about 26 more staff (three with 10× AI) for the larger tool set.

## What we have not changed yet

The [main budget](public-fab-budget.md) and the [fab tour](fab-walkthrough.md) still show 82 tools. We should switch them once a fab engineer has checked this list. The shuttle prices still assume 20 new plates a run; this flow needs about 22.

## What to do next

1. **Pursue an existing cleanroom.** It saves about four times what the extra tools cost.
2. **Ask a fab engineer** to check the tool groups, the repair guesses and the plate reuse.
3. **Send a donation request** with the list above to companies closing 200 mm lines.

```bash
python3 models/fab_optimizer.py
```
