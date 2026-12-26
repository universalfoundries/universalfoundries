# A Fab Ready for Robots

> **Status: Draft for critique (25 December 2026).** Our plan assumes that AI does most of the desk work and robots load the tools, while people still repair tools and keep the site safe. Humanoid robots may help with repairs within about five years. This page lists what to build in from the start. Web research and rough numbers from [`models/robot_ready.py`](../models/robot_ready.py), done by AI. We have contacted no robot maker.

**The question:** opening the fab takes three to five years, so the robots may arrive around opening day. What must the building, the tools and the software have ready for them?

## What we found

1. **Robots that only carry wafers save few people.** Loading takes about 11 of 182 staff. Repairs take about 59, and desk work about 80.
2. **With AI, we plan on 61 to 91 staff.** Most of them repair tools or keep the site safe. Going much lower would need robots that can repair old machines, and we do not count on that.
3. **Loading needs few robots:** about 3 to 13, including a spare. They might cost $0.1–3.9M to buy and up to $2.3M a year.
4. **Start with wheeled robots.** They already load 200 mm wafers. Humanoids should take the jobs that wheels cannot do.
5. **Most of the preparation is cheap if done early:** clear aisles, one kind of cassette, and tools that software can start and stop.

## Where the people are

Our middle estimate for 85 tools and today's way of working:

| Work | People | What could replace most of it |
|---|---:|---|
| Loading and moving wafers | 11 | Wheeled robots, available now |
| Repairing tools | 59 | Fewer failures first, then humanoids guided by AI |
| Power, gas and water; mask shop; test and packaging | 31 | A mix of robots and ordinary automation |
| Engineers, planning, management, shift leaders, safety | 80 | AI, with a few people deciding. The nine safety people stay |
| **Total** | **182** | |

Rows may not add up exactly because of rounding. The [staffing study](fab-staffing.md) explains the method. The budget uses 189.

**AI at the desks saves far more than robots on the floor.** The [staffing study](fab-staffing.md#with-ai) shows who stays, job by job.

## What exists today

| Robot | What is known | What is not |
|---|---|---|
| [Fabmatics HERO Fab](https://www.fabmatics.com/products/transport/automated-guided-vehicle-agv/hap-hero-fab/), wheeled with an arm | Loads open cassettes from 200 to 1,500 mm high, places them within 1 mm, and is sold for very clean rooms | Price, aisle width |
| [Fabmatics HERO Scout](https://www.fabmatics.com/news-2/future-of-lithography-logistics-hero-scout-proven-in-real-world-cleanroom-operations/), smaller | Tried in Infineon's 200 mm fab in Dresden with dummy wafers. About 66 × 56 cm, lifts up to 20 kg, charges without a plug | The maker gave no failure rates |
| [Fortrend mobile robot](https://www.fortrend.com/1/200mm-300mm-xx-amr.html) | Needs a passage of at least 1 m, runs 6–8 hours, talks to tools and fab software | Cleanroom class |
| [Boston Dynamics Atlas](https://www.techtimes.com/articles/331062/20261119/globalfoundries-test-boston-dynamics-atlas-humanoid-robot-chip-fabs-no-task-named.htm), humanoid | GlobalFoundries plans trials in its fabs from early 2027 | Which jobs, how many robots |
| [Samsung's humanoids](https://en.sedaily.com/finance/2026/11/08/robots-take-over-photoresist-swaps-wafer-tests-at-korean) | Reported to be in testing for swapping photoresist containers | When they would do it for real |

These are mostly makers' claims or press reports. We found no public example of a humanoid repairing a chip tool.

**Two gaps matter for humanoids.** The [safety standard for robots that balance](https://www.iso.org/standard/91469.html) is still a draft. And a German institute found that one small humanoid had only [potential suitability](https://www.computer-automation.de/robotics-en/humanoid-robots-in-the-test--6-criteria-for-an-objective-comparison-of-humanoid-robots-in-industry.htm) for an ISO Class 5 cleanroom, the class we plan.

## Design rules

"Published" means a robot maker gives the number. "Ours" is a starting guess.

| | Rule | Basis |
|---:|---|---|
| 1 | **Keep at least 1.5 m clear in every aisle robots use,** with room to pass and no dead ends | One maker needs 1 m plus 0.2 m of margin. The rest is ours |
| 2 | **Put every loading point between 200 and 1,500 mm high,** with nothing in front of it | Published |
| 3 | **Use one kind of open 200 mm cassette everywhere,** each with a tag robots can read | Ours |
| 4 | **Let software do the talking.** Tools report "ready", "done" and "fault", and start on command. A robot should never need to read a screen or press a button | Ours; follows our [plan for controlling tools](agent-architecture.md) |
| 5 | **Keep floors level and bare:** no hoses, cables or raised sills. Get the robot's weight limit checked | Ours |
| 6 | **Use doors and airlocks that open by software** and are big enough for a robot carrying a load | Ours |
| 7 | **Leave space and power for charging in every bay** | Ours |
| 8 | **Leave room behind each tool** for a person or a robot to remove a pump, with lifting points | Ours |
| 9 | **Buy parts that swap quickly:** quick connectors, captive screws, labels a camera can read | Ours |
| 10 | **Test each robot for particles** before it goes near open wafers | Ours |
| 11 | **Keep safety hardwired.** Gas shut-offs and emergency stops never depend on a robot, a network or AI | Ours; standard practice |
| 12 | **Record the work from day one:** each repair and each load, with video where staff agree. That is how robots will learn it | Ours |

**When we choose tools, rules 2, 4 and 8 should count in the score.** A cheap tool that a robot cannot load or service may cost more later.

## Emergencies

A toxic gas release takes about five trained people under [US rules](https://www.law.cornell.edu/cfr/text/29/1910.120). Keeping the repair crew solves most of this: about 6 to 12 of them are on every shift, and they can train as the emergency team. Six is tight, because one may be away or busy.

Robots could shut valves, look and measure, but we should not count them as rescuers. A local fire service or neighboring plant that agrees to respond would still help. Ask about it early at any site, including Pocatello.

## Order of work

| When | What |
|---|---|
| **Now** | Put these rules into the tool list and the layout. No spending |
| **Before opening** | Build a practice bay: one old tool, dummy wafers, no cleanroom. Try a wheeled robot, then a humanoid |
| **Opening** | People run the fab. Wheeled robots move cassettes at night |
| **Once proven** | Robots load every tool. Humanoids take simple repairs: pumps, filters, wipe-downs, chemical swaps |
| **Later** | Harder repairs, as the robots earn it |

## If the robots are late

The fab still works, with more people. That costs more, and matters most in a country with high pay: see [where to build](where-to-build.md). None of these rules is wasted, because they also make the work easier for people.

## Limits

- **Robot numbers are averages.** Busy hours would need more, and we have not simulated them.
- **We guessed** at robot prices, speed, reliability and life.
- **The AI crew is our planning assumption,** not a result. No fab has shown it.

## Run it

```bash
python3 models/robot_ready.py
```
