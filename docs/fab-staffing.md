# How Many People the Fab Needs

> **Status: Draft for critique (25 December 2026).** Staff by role, from [`models/fab_staffing.py`](../models/fab_staffing.py). We worked up from the jobs to be done, because we found no published staffing plan for a small 200 mm fab. Most inputs are our guesses. It was written by AI, and no fab engineer has checked it.

## What we found

1. **Our budget of 270 staff looks about right.** The middle estimate is about 207 people for 90 tools and 242 for 111. The range is wide: about 120 to 430.
2. **Maintenance technicians are the biggest group and the biggest unknown.** They range from about 26 to 197.
3. **Reliable tools save people too.** Going from 80% to 90% ready saves about 31 technicians.
4. **With AI, we plan on 61 to 91 people.** AI takes most desk work, and robots load the tools. Repair and safety people stay. A flat tenfold cut is not practical.
5. **About 60 to 80 looks most likely.** Our tools would be [lightly used](#how-many-repair-people), so they should need less repair. AI alone has not been shown to halve repairs.

## Staff by role

| Role | 90 tools, middle | 90 tools, range | 111 tools, middle |
|---|---:|---:|---:|
| Maintenance technicians | 63 | 26–128 | 97 |
| Operators | 33 | 19–62 | 33 |
| Process engineers | 20 | 14–28 | 20 |
| Customers, quality, buying, finance, management | 18 | 12–26 | 18 |
| Test and packaging | 14 | 9–26 | 14 |
| Power, gas, water and air, around the clock | 10 | 9–16 | 10 |
| Equipment engineers and parts | 10 | 6–16 | 10 |
| Integration, yield and device engineers | 9 | 6–14 | 9 |
| Facilities and safety, days | 9 | 6–12 | 9 |
| Planning, software and tool control | 9 | 6–14 | 9 |
| Mask shop | 7 | 4–10 | 7 |
| Shift leaders | 5 | 4–10 | 5 |
| **Total** | **207** | **122–362** | **242** |

The open-data team is extra and has its own budget line.

**Every job that must be covered day and night takes about five people.** That is four crews, plus leave, sickness and training. It is why small fabs need so many staff.

## How we worked it out

- **Operators:** the line loads about 670 lots a day. At 12 minutes of hands-on work each, that keeps about six people busy at any moment.
- **Technicians:** about 18 of 90 tools are down at a time. We guess that hands-on work fills about a third of that. The rest is waiting for parts, pumping down, heating and test wafers.
- **Spare time is needed.** People who are busy all the time keep tools waiting. [One staffing study](https://sst.semiconductor-digest.com/issue/?id=18533) puts typical workloads at 40–70% for technicians and 70–90% for operators.
- **Everyone else:** our guesses, by area.

## Checking it against real fabs

| Source | What it suggests for us |
|---|---|
| [Berkeley survey](https://people.eecs.berkeley.edu/~hodges/CSM_final_rept.pdf) of 200 mm fabs, 1996–2000 | 33–148 staff for our 1,480 mask layers a day, of whom 17–74 operators |
| [Two fabs offered for sale](engineer-question-research.md) | About one person per tool: 90–111 |
| [Our earlier review of foundries](economics-benchmarks.md) | At least 250–350 to run every shift |
| **This estimate, middle** | **207–242** |

- **Our operator count fits the survey.** Our total is higher, which we would expect: those fabs were far larger, so each engineer and shift leader covered more wafers.
- **The fabs for sale look leaner.** They ran simpler processes, and may not have counted masks, test or support done elsewhere.

**We are keeping 270 in the budget.** It sits a little above the middle, which is sensible for a new team with old tools. A lean 122 would save about $6M a year in Southeast Asia.

## Safety sets the minimum

We will handle gases that are toxic or catch fire in air. US rules say an emergency team must [work in pairs, with back-up standing by](https://www.law.cornell.edu/cfr/text/29/1910.120), and recommend at least two people as back-up. With one person in charge, that is five trained people.

They can be technicians with extra training. That is one reason to keep the repair crew: it puts enough trained people on every shift. We have not checked the rules in other countries.

## With AI

This is the staffing behind every "with AI" figure in our budgets, for 85 tools ([`robot_ready.py`](../models/robot_ready.py)):

| Work | Today | With AI, smaller crew | With AI, larger crew |
|---|---:|---:|---:|
| Repairing tools | 59 | 30 | 59 |
| Safety | 9 | 9 | 9 |
| Power, gas and water; mask shop; test and packaging | 31 | 16 | 16 |
| Engineers, planning, management, shift leaders | 71 | 7 | 7 |
| Loading tools | 11 | Robots | Robots |
| **Total** | **182** | **61** | **91** |
| *Repair people on every shift* | *12* | *6* | *12* |

- **Repair decides the total.** The smaller crew counts on our tools being lightly used, not on AI halving repairs. See [how many repair people](#how-many-repair-people).
- **A few people still sign their names** for safety, permits, money and customers. The seven desk jobs are for them.
- **These shares are our guesses.** No fab has shown them. The total matches the leanest fabs we found for sale, at about [one person per tool](engineer-question-research.md).
- **19 staff is only a later goal,** once robots can repair tools. We do not budget for it.

## How many repair people?

**We now think about 60 to 80 staff is a fair range, so nearer 61 than 91.** The evidence is indirect, because we found no fab that publishes repair hours per tool. So we compared several rough routes, from [`repair_crew.py`](../models/repair_crew.py):

| Route | Repair people | On each shift | All staff, with AI |
|---|---:|---:|---:|
| Our staffing model, which assumes a busy fab's downtime | 59 | 12 | 91 |
| [Berkeley's 200 mm cost model](https://microlab.berkeley.edu/csm/wafercost20.xls), average per tool | 52 | 11 | 84 |
| Our staffing model, with the best AI result we found (20%) | 48 | 10 | 79 |
| Berkeley's model by tool type, plus a share of its fixed crew | 47 | 10 | 79 |
| Ten tools per technician per shift, as in [one lightly loaded foundry](https://www.semiconductorpackagingnews.com/uploads/1/MAX_MPM_2013.pdf) | 41 | 8 | 72 |
| **One technician in each of six areas, on every shift** | **29** | **6** | **60** |
| Berkeley's model, only the part tied to tools | 18 | 4 | 49 |
| [NIST's research lab](https://doi.org/10.6028/jres.125.009), logged maintenance hours | 11 | 2 | 43 |

**The last two are too low to plan on.** They leave too few people on a shift to cover every kind of tool, or to answer a gas release.

### Why we lean toward the smaller crew

- **Our tools would sit idle most of the time.** At 300 customer wafers a month, nearly every kind of tool is busy for less than 10% of the week. The line-width microscopes reach 16%. This leaves out test wafers and warming up.
- **Yet our model gives each tool 15 hours of hands-on repair a week.** That comes from a busy fab's downtime.
- **Night cover sets the floor.** Even if tools needed little work, we want someone for each area on every shift. That takes about 29 people.

### Why we do not go lower

- **Idle tools still break.** At NIST, the more-used half of the tools ran nearly seven times as long, but needed only about 1.6 times the maintenance. We read that off its charts. Pumps run all the time, and seals and electronics age.
- **AI has not halved repairs anywhere we could find.** The best result was [about 20% shorter repairs](https://repositum.tuwien.at/bitstream/20.500.12708/215707/1/Kohl%20Linus%20-%202025%20-%20Knowledge-based%20maintenance%20framework%20for%20smart...pdf) in one case, whose author says other changes may explain some of it.
- **Maintenance robots are early.** Lam's [Dextro](https://venturebeat.com/ai/lam-research-launches-collaborative-robots-to-optimize-critical-maintenance-in-chip-factories/) does planned jobs on some of its newer etchers. We found no labor saving published, and nothing on 200 mm tools.

### What would help most

1. **Finding the fault and getting the part.** On ASML scanners, [50–60% of downtime](https://pure.tue.nl/ws/files/46920607/750547-1.pdf) went on contact, diagnosis and waiting, not on fixing. AI help and [spares on the shelf](spare-parts.md) both aim at this. They shorten outages more than they cut staff.
2. **Few kinds of tool.** Technicians who know several areas could cover a night with fewer people.
3. **Grouping runs, and slowing pumps instead of stopping them.** Stopped pumps may not restart. We found no trial that measured the saving.

**We keep 61 to 91 in the budget.** The larger crew stays as the cautious case until someone shows us a real repair log.

### Limits of these figures

- **The Berkeley figures are from a 2001 cost model** of a fab making 25,000 wafers a month. Matching its tools to ours was our choice.
- **The foundry figure is for photolithography only,** and its technicians averaged over 12 years of experience.
- **Research labs have many small, simple tools.** Ours are harder to keep running.

## People and turnaround

**More hands may be the cheapest way to get chips back sooner.** Moving and loading takes 30 minutes a visit in our model, but only about 12 of those are work. Cutting it to 15 minutes would save about four days. See [what would shorten turnaround most](turnaround-levers.md).

Running five small lots instead of two saves about five days, but needs about 45 more people.

## What to find out next

1. **How many hours technicians really spend on an old tool each week.** This matters more than every other number here. A year of repair logs from a university lab would be the best evidence.
2. **How many people cover a night shift** at a fab with about 100 tools.
3. **What local rules require** for gas emergencies where we build.

```bash
python3 models/fab_staffing.py
python3 models/repair_crew.py
```
