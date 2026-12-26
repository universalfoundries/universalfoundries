# Does the 30-Day Plan Survive the Evidence?

> **Status: Draft for critique (25 December 2026).** A deep web search on our biggest guesses, done by AI, and a new simulation that uses the results: [`models/safer_fab.py`](../models/safer_fab.py). No fab engineer has checked it.

**The question:** we said 83 tools could return [50 chips in 30 days](fifty-chips-thirty-days.md), but we guessed many inputs. What happens if we use safer ones?

## What we found

1. **With safer inputs, 83 tools miss the goal.** Nine runs in ten are back by day 35, not day 24.
2. **About 85 tools and a good stock of spare parts meet it, with a day to spare.** Without the spares, it takes about 91 tools and leaves no slack.
3. **No fab like ours has shown it.** We found no 200 mm, 130–180 nm fab that moves every lot in under a day per mask exposure. Our closest match quotes two or three days.
4. **Rare, long outages matter more than ordinary repairs.** Our old simulation left them out.
5. **Every voltage in 30 days now looks out of reach.** With the same 85 tools, nine in ten take about 47 days. [Sharing more masks](process-flow.md) could cut that to between 38 and 44.

**So 30 days is a goal to work toward, and 60 is still what we should promise first.**

> **Newer:** this chapter tests 5-wafer runs, which set our tool list and are now the express option. [Standard runs are 10 wafers](speed-curve.md) on the same 85 tools: nine in ten back by day 33, with twice the chips. Staff and fab costs stay the same.

## Has anyone been this fast?

Our goal allows about 1.25 days per exposure, once we take off 5 days outside the line. Our new simulation averages about 1.1.

| Fab | Days per exposure | How close to us |
|---|---:|---|
| IHP, Germany, 0.13 µm | [2](https://www.ihp-microelectronics.com/research/technologies-for-smart-systems/clean-room), or [3 on another page](https://www.ihp-microelectronics.com/research/technologies-for-smart-systems) | Closest: 200 mm, research and shared runs |
| Cypress, Minnesota, now SkyWater, 2013–16 | [About 1.6–2.2](https://www.iarpa.gov/images/PropsersDayPDFs/SuperTools/Cypress_briefing.pdf), read from a chart | 200 mm, but larger |
| The same fab, prototypes only | [Under 0.5](https://www.eenewseurope.com/en/skywater-foundry-granted-trusted-fab-status-2/), as advertised | Chosen lots, not every lot |
| Trecenti, Japan, 2003 | [1.0, with a record of 0.23](https://sst.semiconductor-digest.com/issue/?id=17418) | 300 mm. Every tool handled one wafer at a time |
| IBM's SWIFT line, 1974–75 | [5 hours](https://spectrum.ieee.org/semiconductor-fabrication) | Every wafer was fast, but with four masks and one product |

**What the fast ones shared:** tools that waited for wafers, very small batches, linked tools and few products. We plan the first two.

## What we changed

| Input | Was | Now | Why |
|---|---|---|---|
| Setup for each lot at each tool | 15 min | 30 min | An [Intel teaching model](https://leonmcginnis.com/wp-content/uploads/2023/04/IntelMiniFabCaseStudy02012021.pdf) takes 30 for implant and 25–32 for lithography. It does not give a lot size |
| Time on hold | +10% | +25% | Our judgment. Lots in a [1980s HP research fab](https://aviman.technion.ac.il/files/References/Seminconductor_QNET.pdf) spent about 35% of all their time on hold, which is worse |
| Extra wafers in the line | +25% | +50% | Our arithmetic: one test wafer per tool per day is already about 28% |
| Routine repair | 10 hours | 8 hours | Averages were 3–7 hours in [1990s fab data](https://p2schedgen.fernuni-hagen.de/downloads/simulation). Our tools will be older |
| Tools ready | 80% for all | 73% implant, 78% etch and deposition, 85% others | Implanters were the weakest group in three of four fabs, at 74–81% before planned service |
| Long outages | None | One of about 3 weeks per tool every 2 years | A guess. Berkeley's lab lost a [stepper for two months and a microscope for five weeks](https://microlab.berkeley.edu/text/2K8YER/bob.html) in 2008. Sandia [rates its old tools](https://www.osti.gov/servlets/purl/1838584) on the risk of a month down |

Each change alone, then all together, for 83 tools, 5 wafers and 3.3 V:

| | Average days | Nine in ten back by |
|---|---:|---:|
| As planned before | 21 | 24 |
| 30-minute setup | 25 | 28 |
| 25% holds | 23 | 26 |
| 50% extra wafers | 22 | 24 |
| Ready time by tool type, with 8-hour repairs | 19 | 21 |
| Long outages | 24 | 28 |
| Long outages cut to one week by spare parts | 22 | 24 |
| **All of them** | **30** | **35** |
| **All of them, with spare parts** | **27** | **30** |
| All of them, 52 runs a year | 25 | 28 |

At 52 runs a year, we assume three wafers in the line for each customer wafer.

## What brings it back

| At 360 runs a year | Tools | Average days | Nine in ten back by | To open |
|---|---:|---:|---:|---:|
| **With spare parts** | **85** | **26** | **29** | **$213–671M** |
| Without them | 91 | 27 | 30 | $218–690M |

- **The two extra tools** are a third tungsten deposition tool and a third overlay microscope. Other choices came close, so do not read much into which two.
- **Neither price includes the spare parts.** We have no quote. Buying a second machine of a model just for its parts is one way ([first price and floor-space estimate](spare-parts.md)).
- **Buy fewer models, and more of each.** Then one set of spares covers several tools.

## What it costs

Existing cleanroom, Southeast Asia, without the spare parts:

| | Tools | Staff | To open | Each year | To open, with AI | Each year, with AI |
|---|---:|---:|---:|---:|---:|---:|
| **85 tools, 360 runs of 10** | **85** | **189** | **$213–671M** | **$27–47M** | **$178–574M** | **$22–43M** |
| 85 tools, 360 runs of 5 | 85 | 189 | $213–671M | $27–47M | $178–574M | $22–43M |
| 85 tools, 52 runs of 5 | 85 | 173 | $213–671M | $26–46M | $178–574M | $22–43M |

One full-tile design, with 70% of slots sold, at today's staffing:

| | Good chips | Direct cost | Share of running the fab | Total | Each chip |
|---|---:|---:|---:|---:|---:|
| **85 tools, 360 runs of 10** | **149** | **$768** | **$1,800–3,100** | **$2,500–3,900** | **$17–26** |
| 85 tools, 52 runs of 10 | 149 | $768 | $12,000–21,300 | $12,800–22,000 | $86–148 |
| 85 tools, 360 runs of 5 | 73 | $694 | $1,800–3,100 | $2,500–3,800 | $34–52 |
| 85 tools, 52 runs of 5 | 73 | $694 | $12,000–21,300 | $12,700–22,000 | $174–301 |

- **Opening the fab is extra.** Spread over ten years, it adds about $1,400–4,400 to a design at 360 runs, and $9,700–30,700 at 52.
- **An existing cleanroom saves about $84–224M** over building one.
- **"With AI" is our belief,** as [before](fifty-chips-thirty-days.md#what-it-costs). No fab has shown it.

## Which used tools to buy

| Tool | What we found |
|---|---|
| ASML PAS 5500 scanners | **Prefer.** ASML [aims to extend their life](https://ourbrand.asml.com/m/8ab959d4926657b/original/asml-2025-annual-report-strategic-report-section.pdf-1) until at least 2035. No other maker gives a date. But even [skilled labs keep ASML involved](https://wiki.nanofab.ucsb.edu/wiki/Stepper_3_(ASML_DUV)), which conflicts with our plan to need no vendor support |
| Lam Rainbow and TCP etchers | **Good for self-support.** Berkeley [kept five going itself](https://microlab.berkeley.edu/text/2K7YER/Bob.html) |
| Applied P5000 for oxide deposition | **Avoid for TEOS oxide.** The same lab called it complex, expensive to maintain and hard on pumps |
| Canon FPA-3000 steppers | **Take care.** Canon says [parts and software support are ending](https://csmantech.org/wp-content/acfrcwduploads/field_5e8cddf5ddd10/post_1341/016.5_S16_P5_TAKESHITA.pdf) |
| Older measurement tools | **Check the software first.** Berkeley scrapped a line-width microscope because its software was no longer supported |

**Tools we may have missed:** a cleaner for wafer boxes, ultraviolet resist curing, and a solvent spray tool for use after metal etch. All three appear in an [Intel surplus list](https://www.intel.de/content/dam/doc/reference-guide/irc-fab-equipment-list.pdf). We should also confirm that we have a particle counter for bare wafers and a sheet-resistance mapper. See [`equipment-gaps.md`](equipment-gaps.md) for what adding them and splitting the wet benches four ways does to tool count, cost and turnaround.

## What it means for the process

- **Split the wet benches four ways:** before furnaces, front-end stripping, silicide, and after metal. [Stanford's lab](https://web.stanford.edu/class/ee410/cleaning.pdf) keeps similar groups apart. We now split them two ways.
- **Give silicide its own rapid-heating chamber, and gate oxide its own furnace tube.**
- **Start cobalt within 2 hours of the acid clean,** as [one patent](https://patents.google.com/patent/US6635501B1/en) advises. Strip resist inside the metal etcher, so chlorine cannot corrode the wiring.
- **Nitrogen in the gate oxide has a cost.** It blocks boron, but [one study's abstract](https://www.sciencedirect.com/science/article/abs/pii/S0026271401000981) reports 7–8 times more low-frequency noise in PMOS. That would hurt analog chips.
- **10 V transistors without extra masks look realistic.** GF180MCU [publishes dimensions](https://gf180mcu-pdk.readthedocs.io/en/latest/physical_verification/design_manual/drm_10_12_1.html) we can start from.

### Published processes that share more masks than ours

Our first draft gave the 1.8 V and 3.3 V transistors separate threshold masks, and their PMOS separate extension masks. Two published processes do not:

- **Motorola, 2000:** a [180 nm process](https://lage.physics.ucdavis.edu/support_files/electronics_papers/Yeap_2000_00852805.pdf) for phone chips skips two threshold masks and one PMOS extension mask. Pocket implants do the work instead.
- **A [2005 thesis](https://repository.rit.edu/theses/7154/):** a working 0.18 µm process with aluminum wiring has no threshold masks, and its 1.8 V and 3.3 V PMOS share every implant. It reports average results from about 1,400 tests of each transistor.
- **Others disagree in part.** An [NEC patent](https://patents.google.com/patent/US6217357B1/en) gives 3.3 V PMOS their own extension and no pocket, and says a pocket would raise leakage.
- **The catch:** transistors that share an implant cannot be adjusted separately.

**These are data points, not a design to copy.** We are developing our own process, and [compare the sources choice by choice](process-flow.md#what-the-sources-say-about-each-choice).

We have [redrafted our process flow](process-flow.md) with this in mind. On the same 85 tools with spare parts:

| Voltages | Steps | Exposures | Plates | Average days | Nine in ten back by |
|---|---:|---:|---:|---:|---:|
| Everything, first draft | 146 | 30 | 27 | 40 | 47 |
| **Everything, new draft** | **130** | **25** | **24** | **33** | **38** |
| Everything, new draft with all fallback masks | 139 | 28 | 28 | 38 | 44 |
| 1.8 and 3.3 V, first draft | 131 | 25 | 23 | 32 | 35 |
| **1.8 and 3.3 V, new draft** | **121** | **22** | **21** | **29** | **32** |

This needs the spare parts. Runs that use only 3.3 V do not change, because they already share masks. Neither process has transistors above 3.3 V, so sharing with our 5, 6 and 10 V ones is untested. The fallback row shows the cost if it fails.

### Our transistor simulator is not good enough yet

We tested it on two real processes, with nothing tuned to fit:

- **Berkeley's 0.35 µm process: fairly close.** Turn-on voltage was within about 0.1 V at a 0.4 µm gate, and current was 20–45% too high.
- **The 0.18 µm process in the 2005 thesis: it failed.** It put turn-on voltages 0.3 V or more too low, and said that most of these working transistors would leak badly.

The tests also showed that our first PMOS recipe would have shorted out. [UF180](https://github.com/universalfoundries/uf180/blob/main/physics/README.md) has the details. **So we should compare several published recipes, then settle our own on test wafers. Simulation alone will not do it.**

## What the web could not tell us

1. How often a 25-year-old tool is down for more than a week, and which part causes it.
2. How long a 5-wafer lot really takes to set up on each kind of tool.
3. How many test wafers each tool needs a day.
4. How many hours a mask plate needs after writing.
5. How many hands-on hours each old tool needs a week.

**We also read a [thesis on running a research fab](https://repository.rit.edu/cgi/viewcontent.cgi?article=6753&context=theses).** Its repair data is on a CD attached to the printed copy, so we could not use it. Two things still help:

- In its simulation of a university fab, adding one furnace and one deposition tool cut average time by 28% and raised output by 38%. That supports buying spares for the busiest tools.
- It [cites a 2000 conference paper](https://repository.rit.edu/cgi/viewcontent.cgi?article=6753&context=theses) on a fab that reached 0.8 days per layer for its most urgent lots, and one day for pilot lots. Those were chosen lots, not every lot.
