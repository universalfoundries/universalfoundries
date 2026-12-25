# What Public Sources Say About Our Engineer Questions

> **Status: Draft (25 December 2026).** A web search on the first twelve [questions for a fab engineer](engineer-questions.md), done by AI. It narrows some guesses and does not replace an engineer. The [main plan](optimized-plan.md) now uses these results.

## What we found

1. **Our uptime and repair guesses look cautious.** Real 200 mm fabs mostly reported tools ready about 75–95% of the time. We had assumed 75%.
2. **That could remove the need for many extra tools.** At 80% and 10-hour repairs, our simulation needs 90 tools to meet our goal, not 111. We cannot assume old tools will do that well.
3. **Our turnaround is still ambitious.** The plan needs about 1.5 days per mask layer. Most fabs in the same survey took 2 to 2.5, which would be about 70–85 days for us.
4. **We may have too many staff.** Two 200 mm fabs offered for sale had about one person per tool. We assume about three.
5. **The 1.8 V PMOS needs a closer look.** A published 1.8 V and 3.3 V process gives each PMOS its own extension mask.

## Keeping tools running (Q1–Q4)

**Uptime.** Berkeley [surveyed ten 200 mm fabs](https://people.eecs.berkeley.edu/~hodges/CSM_final_rept.pdf) between 1996 and 2000. Its figures also count maintenance, engineering work and requalification as time a tool is not ready. We read these from its charts, using each fab's latest year:

| Tool | Ready, most fabs | Worst fab |
|---|---:|---:|
| Metal etch | 82–90% | 74% |
| Oxide etch | 85–95% | 80% |
| Insulator and other CVD | 83–94% | 74% |
| Metal deposition | 86–96% | 69% |
| Medium-current implanter | 85–94% | 80% |
| High-current and high-energy implanter | 78–91% | 64% |
| Polisher | 74–85% | 65% |

The best steppers reached about 95%. **Those tools were nearly new, in large fabs with vendor support.** Ours would be about 25 years older. University labs show the risk: one [reported](https://www.wnf.uw.edu/wp-content/uploads/2018/11/WNF-Annual-Report.pdf) more than 95% on many tools, but 66% on an aging etcher that then stayed down for three months.

**Repairs.** We found no measured repair times for used 200 mm tools. A [public test model of a modern fab](https://github.com/prosysscience/PySCFabSim-release) assumes each tool breaks once a week, for these average times:

| Tool | Average repair, hours |
|---|---:|
| Lithography | 12 |
| Implant, insulator deposition | 10 |
| Metal deposition | 8 |
| Etch, wet clean, polish | 3–4 |
| Furnace | 2.5 |

At that rate 111 tools would break about 16 times a day, not the 28 our cautious case implies. Waiting for parts could make our repairs much longer.

**What it does to turnaround.** Average days, with the share of runs back within 60 days:

| Tools ready | Average repair | 84 tools, our budget corrected | 90 tools | 111 tools |
|---:|---:|---:|---:|---:|
| 75% | 24 hours | 114 (0%) | 90 (0%) | 52 (92%) |
| 75% | 10 hours | 74 (0%) | 66 (10%) | 47 (100%) |
| 80% | 24 hours | 82 (0%) | 68 (12%) | 46 (99%) |
| 80% | 10 hours | 61 (48%) | 55 (91%) | 43 (100%) |
| 85% | 10 hours | 51 (99%) | 47 (100%) | 40 (100%) |

**Buying reliable tools and stocking parts may be worth more than buying 21 extra tools.**

**Which tools to buy.**

- **ASML PAS 5500 scanners look like the safer lithography choice.** A [news report](https://www.tomshardware.com/tech-industry/russia-bypasses-sanctions-and-keeps-making-chips-on-decades-old-asml-litho-machines-report) says ASML plans to support them through 2035. We have not confirmed that with ASML.
- **They may cost more than our low estimates.** One used-tool dealer lists them at [$450,000 as is and $750,000 refurbished](https://caladansemi.com/blog/used-semiconductor-equipment-price-index-q2-2026), and [$0.8–1.5M](https://caladansemi.com/blog/state-of-used-semiconductor-equipment-market-2026) elsewhere. We allow $450,000–1.4M for a KrF scanner and $300,000–1M for an i-line, refurbished. The dealer is selling, so treat its figures with care.
- **Implanter parts are sold by independent suppliers,** such as [Plansee](https://ionimplant.plansee.com/). We found no official end-of-support dates.

**Staff.**

| Fab | Staff | Front-end tools | Staff per tool |
|---|---:|---:|---:|
| [Greenock, Scotland](https://atreg.com/wp-content/uploads/2016/07/TI-Greenock-Scotland-fab-brochure.pdf), 150 and 200 mm | 321 | 269 | 1.2 |
| [A US 200 mm fab for sale, 2024](https://atreg.com/newsletters/atreg-fab-disposition-newsletter-and-semi-update-q3-2024/) | about 200 | about 200 | 1.0 |
| Our plan, today's staffing | about 283–318 | 90–111 | 2.9–3.1 |
| Our plan, 10× AI | about 28–32 | 90–111 | 0.3 |

Both fabs run simpler processes than ours, and the figures come from a sales agent. Our staff also run the mask shop, test and packaging. Even so, **our staffing at today's pace looks high, and the 10× case would be three to four times leaner than either fab.**

## The tool list (Q5–Q8)

- **Sharing tools (Q5).** Sources agree on keeping metal away from gate oxide steps, but mostly discuss copper, which we do not use. We found no rule for how many wet benches to keep apart. **This still needs an engineer.**
- **Cleaning the back of the wafer (Q6).** Particles there [lift the wafer and blur the image](https://patents.google.com/patent/US7045019). We already list scrubbers, but a wet bench alone may not be enough.
- **Changing implant species (Q7).** The same public test model charges 60 to 80 minutes a change on some implanters. We now charge one hour and run matching lots together, which adds less than a day.
- **Cleaning before gate oxide (Q7).** One engineer [recalls a 30-minute limit](https://mtl.mit.edu/pipermail/labnetwork/2015-March/001784.html) at a production fab. If ours is similar, the furnace must be free before cleaning starts.
- **Moving lots (Q8).** Models assume [one minute each to load and unload a cart](https://informs-sim.org/wsc00papers/208.PDF), plus walking, or 5 to 10 minutes a move by robot. Our 30 minutes allows for waiting for a person. Cutting it to 15 would save about 4 days a run.

## The process (Q9–Q12)

- **Newer, on Q9 and Q10:** a [2005 thesis](https://repository.rit.edu/theses/7154/) shows a working process that shares all PMOS implants between 1.8 V and 3.3 V, with no threshold masks. Our [second draft](process-flow.md) now does the same, and Q9 and Q10 have changed to match. The notes below answer the older questions.
- **Sharing the PMOS extension (Q9): doubtful.** A [patent](https://patents.google.com/patent/US6217357B1/en) for 1.8 V and 3.3 V transistors uses a separate mask for each PMOS. The 1.8 V one also gets an extra "pocket" implant, to control its short gate. A [Motorola 180 nm process](https://lage.physics.ucdavis.edu/support_files/electronics_papers/Yeap_2000_00852805.pdf) says it saves one PMOS extension mask by setting the core transistors with angled implants after the gate. **So we now plan for one more plate,** which means 26 new plates a run and about 288 runs a year from one writer. Simulation may show we can save it.
- **Using threshold plates twice (Q10): plausible, and there may be a better way.** A [patent application](https://patents.google.com/patent/US20020052083A1/en) does the extension and threshold implants through the same mask pattern, after the gate is formed. That could remove up to three exposures, not just plates. It is worth simulating.
- **Protecting the 4 nm oxide (Q11): add nitrogen.** [One patent](https://patents.google.com/patent/US5880040A/en) says growing the oxide in N₂O and then annealing it in NO strongly slows boron. It says N₂O alone may not be enough. This needs an NO gas supply, which we have not costed.
- **10 V transistors (Q12): promising.** Texas Instruments [reported](https://manuscript.isc.ac/Inventory/49/1514330.htm) transistors in a 0.18 µm process that break down above 10 V, with no process changes. The n-type uses the n-well as its drain, and the p-type an isolated p-well. **But they were rated for 5 V.** Running at 10 V needs a higher breakdown voltage and thicker gate oxide.

Patents may still be in force or may limit what we can use. We cite them as public descriptions, and have not checked their status.

## What we changed

1. **The plan now has two cases:** 90 tools with good upkeep, and 111 on cautious assumptions.
2. **The simulation now includes implanter changeovers.** It still leaves out the gate-oxide time limit.
3. **The flow has one more mask plate,** for the PMOS extension.

**Since then** we have [counted staff by role](fab-staffing.md). Do not promise 60 days yet. Few fabs in the survey were that quick per layer.

## What we could not find

- Measured repair times for used 200 mm tools, or uptime for tools as old as ours will be.
- How many technicians a small fab needs per tool.
- Which wet benches can safely share work.
- Published extension settings for a shared 1.8 V and 3.3 V PMOS.

**These are the questions to put to an engineer first.**
