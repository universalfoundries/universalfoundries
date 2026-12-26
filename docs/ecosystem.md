# The Low-Cost Silicon Ecosystem: Labs, Institutes and Shuttles

> **Status: Research note (22 December 2026).** Desk research from public sources, with links. We have not yet spoken to any of these organizations about this plan. German and Indian sources are our reading of the originals. Shipping dates in the future are the operators' own estimates.

## The problem we are trying to solve

**AI will let many more people design chips. They need somewhere affordable to get them made.**

A new fab is one possible answer, not the goal. University labs, public institutes and shared shuttles already serve parts of this need. This chapter asks what each does well, what is still missing, and which gaps actually need a fab.

## What we found

1. **Trying out a chip design is already cheap.** Tiny Tapeout sells a small tile for €70.
2. **Demand for that is growing fast.** Tiny Tapeout took 2,684 designs in 2026, up from 1,233 in 2025.
3. **Those designs need very little silicon.** All 2,684 fitted on 17 chips, so they cannot fill a fab or pay for one.
4. **The wait is the biggest unsolved problem.** People wait roughly 6 to 13 months. Fab processing seems to explain only part of it.
5. **Open process research nearly always has public money behind it.** The closest match to our fab gets about half its budget as core government funding.

## Who does what

| | Who they serve | What the user gets | Who pays | What is missing |
|---|---|---|---|---|
| **Tiny Tapeout** | Learners, hobbyists, first designs | A small tile on a shared chip | Users and sponsors | Speed; room for larger designs |
| **wafer.space, ChipFoundry** | Small teams, open-source projects | A whole die, tens to 1,000 parts | Customers | Speed; test and packaging included |
| **IHP (Germany)** | Researchers, specialist companies | 130 nm chips, open design kit | About half core public funding | Price; speed; published recipes |
| **SCL Mohali (India)** | Students in a national program | Packaged 180 nm chips | Government | Access from outside the program |
| **University labs** | Researchers, start-ups | Time on the tools | Fees, universities, grants | A stable process that yields finished chips |
| **Hacker Fab** | Students, tool builders | Plans for low-cost tools, simple transistors | Universities, volunteers | Useful circuit density |

## Demand: many small designs

Our [`market-evidence.md`](market-evidence.md) looked at whole-die shuttles and found little demand. Tiny Tapeout shows a different picture at a much lower price. These totals come from its [public shuttle table](https://tinytapeout.com/runs/), counted by the year each shuttle closed:

| Year | Designs | Shuttles |
|---|---:|---:|
| 2023 | 417 | 3 |
| 2024 | 957 | 5 |
| 2025 | 1,233 | 5 |
| 2026 | 2,684 | 17 |

It [expects about 4,000 next year](https://tinytapeout.com/news/orconf-2026/). The totals include a few test shuttles, and some designs were sponsored or free, so this is not a count of paying customers.

**This fits our belief that AI will bring in new designers, but does not prove it.** Workshops, competitions and more frequent shuttles could explain the growth too.

**It does not support our volume plan.** If every 2026 design had bought one €70 tile, that would be about €190,000, before circuit boards. Our plan needs 10,500 customers a year paying $2,500 each. Whole-die shuttles have so far filled 40 to 54 slots a run.

**Tiny Tapeout is also a customer.** Six of its 2026 shuttles are on wafer.space's third run. A service that combines hundreds of small designs into one die is a natural buyer for any fab we support.

## Price: what a first chip costs today

| Route | Price | What it buys |
|---|---:|---|
| Tiny Tapeout | [€70 a tile](https://tinytapeout.com/specs/analog/) | A small digital design; board extra |
| wafer.space | [$3,000](https://wafer.space/) | 4.9 mm², 1,000 bare dies |
| **Our plan** | **$2,500** | **12.1 mm², about 149 tested bare chips (10-wafer run; 203 at mature yield)** |
| IHP open runs | [€1,000–1,500 per mm²](https://wiki.f-si.org/images/archive/a/a7/20260705212128!IHP_openPDK_and_open-silicon_MPW-_Pushing_Open-Source_EDA_tools_to_productive_chip_design.pdf) at the low end | Typically 40 bare dies |

At €1,000 per mm², a die our size would cost about €12,000 at IHP. Our price would be far lower, but **ours is a model and theirs is a price list.** The gap is a reason to check our costs, not a proven advantage.

## Speed: the clearest gap

Time from a shuttle closing to boards shipping, from the same Tiny Tapeout table:

| Shuttles | Process | Time to ship |
|---|---|---:|
| Four shipped, closed 2023–24 (TT04–TT07) | SkyWater 130 nm | 7.5–8.5 months |
| TT08, delayed when Efabless closed | SkyWater 130 nm | 15 months |
| Two closed June 2026 (estimate) | GlobalFoundries 180 nm | 6 months |
| Five closed May–November 2026 (estimate) | SkyWater 130 nm | 7–10 months |
| Two closed in 2026 (estimate) | IHP 130 nm | 12–13 months |

**At IHP, the line itself seems to be the smaller part of the wait.** Its [fact sheet](https://health-science-atlas.innohub13.de/files/pdf/FactSheet_IHP_n.pdf) gives about 12 weeks from receiving a design to shipping diced chips, at roughly two days per mask layer. Tiny Tapeout's two 2026 IHP shuttles expect chips after 9 and 11 months. The fact sheet is a few years old, so the two may not be directly comparable. The rest could be queues, preparing shared masks, lot priority or shipping. We do not know which.

**That is worth finding out before buying a fab.** If most of the wait is queueing and logistics, paying for priority on an existing line could remove much of it. A 30-day turnaround would still need a faster line than IHP's.

For someone iterating with AI, this matters more than the price. A design that takes days to draw and ten months to test gets about one try a year.

## Public institutes: the closest match to our fab

**IHP** in Frankfurt (Oder) runs a 200 mm, 130 nm line around the clock and publishes an open design kit. In 2025 ([annual report](https://www.ihp-microelectronics.com/fileadmin/images/mediathek/annual_reports/annualreport_ihp_2025.pdf), [accounts](https://www.ihp-microelectronics.com/fileadmin/user_upload/Jahresabschluss_2025.pdf)):

| | |
|---|---:|
| Budget | €72.6M |
| Core government funding | €34.9M (48%) |
| Public project grants | about €21M (29%) |
| Industry and technology transfer | €16.5M (23%) |
| Average staff | 366 |
| Shared runs | 10 |
| Outside partners using its services | about 50 |

- **Our cost of openness is realistic.** [`public-fab-budget.md`](public-fab-budget.md) estimates about $27–47M a year to run our 85-tool fab in Southeast Asia ($29–49M net support in year 1). IHP's core funding, about $40M, is in the same range, and IHP says it does not cover the full running of the facility. IHP also pays for research departments we may not need, so its total is not a like-for-like cost.
- **Free runs drew modest numbers.** Six free open-source runs from May 2024 to September 2025 took 95 submissions. Three were Tiny Tapeout chips, which carried 723 designs between them.
- **It is already very open.** Designs on its open runs must be published, along with measurements, though we [found no clear chip measurements](public-value-evidence.md) in the run repositories. Its [process specification](https://github.com/IHP-GmbH/IHP-Open-PDK) gives the order of the main steps, layer thicknesses and pass limits. It does not give the recipe settings needed to run those steps.

**SCL Mohali**, a government 180 nm line, makes chips for India's student design program. It has handled [122 submissions from 46 institutions over six shared runs](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jan/doc2026117760001.pdf), with 56 chips delivered by January 2026.

## University labs: where process research happens

University labs mostly sell time on tools. Users make their own devices, and the lab does not promise a finished chip.

| | Size | Money |
|---|---|---|
| [US national network](https://nnci.net/sites/default/files/reports/NNCI%20CO%20Annual%20Report%202026%20Final%20(For%20Web).pdf), 16 sites | 15,263 users; 2,128 from industry | $56.6M a year in user fees |
| [Berkeley NanoLab](https://nanolab.berkeley.edu/public/process/reports/NanoLab_Overview_Aug2024.pdf) | About 350 researchers a year, about 80 of them from companies | $5M a year, reported as fully recovered from fees, over half from industry |
| [NIST NanoFab](https://nvlpubs.nist.gov/nistpubs/jres/125/jres.125.009.pdf) | 374 users in 2017–18 | About $9M a year, roughly half subsidized; new equipment funded separately |

- **Company users help pay for open labs.** At Berkeley, companies are about a quarter of researchers and over half of cost recovery.
- **They already publish processes.** Berkeley has published [reports on its own CMOS process](https://nanolab.berkeley.edu/public/process/baseline/baseline.shtml) for decades. What nobody we found offers is a full recipe from a line making chips for customers, with its yield data. The closest we found is a [2005 thesis](https://repository.rit.edu/theses/7154/) that gives nearly every implant and many test results for a 0.18 µm process, but leaves out some of the heat steps.
- **Flexibility and reliability conflict.** Labs let users change steps freely. A chip service needs a process that never changes. Our plan promises both on one line and has not explained how. One answer is to keep a frozen process for chips and split off separate wafers for experiments.

[Hacker Fab](https://docs.hackerfab.org/home), started at Carnegie Mellon, goes further: ten sites build their own tools from open plans. In March 2026 eight students reported [transistors with 5 µm gates at 94% yield](https://docs.hackerfab.org/home/processes/current-fab-capabilities/march-2026-update). That is far too large for the chips we have in mind, but it is a cheap place to learn and to test tool ideas.

## Which gaps need a new fab?

| Gap | Can we work on it without a fab? | Does it need our own fab? |
|---|---|---|
| Cheap first designs | Yes: support Tiny Tapeout | No |
| Tested, packaged small batches | Yes: on bought wafers | No |
| Shorter waits | Partly: priority lots, more frequent runs | Perhaps, for 30 days |
| Changing a process step | Yes: university labs and IHP | No, at small scale |
| A full production recipe with yield data | Only if a partner agrees | Probably |
| Low prices at volume | Yes: existing foundries sell wafers cheaply | Only above about 7,800–9,900 designs a year ([`demand-test.md`](demand-test.md)) |

**The best case for a fab is the open production recipe, and possibly speed.** Cost alone needs far more volume than exists today. The rest can start now, with others.

## What this suggests

1. **State the goal as access, not ownership.** Success is more people getting working chips, sooner and for less, whoever runs the line.
2. **Find out where the months go.** Ask Tiny Tapeout, wafer.space and IHP to break down one shuttle's calendar, and get a price for priority wafers. This is cheap and could change the plan.
3. **Add speed to the demand test.** Sell one run in [`demand-test.md`](demand-test.md) as a faster, higher-priced service.
4. **Run the first process experiment at an existing lab.** Several in [`experiments.md`](experiments.md) suit a university lab or IHP.
5. **Build the steps between.** Someone who succeeds with a €70 tile next needs a few hundred packaged chips. That step is thinly served and does not need a fab.
6. **Keep the fab as a later choice,** triggered by volume, by a funder paying for openness, or by proof that speed needs our own line.

## Questions for these organizations

- **Tiny Tapeout:** How many designs are paid for? How many people come back, and how many want a larger chip? How many used AI tools?
- **wafer.space and ChipFoundry:** Are runs limited by demand or by slots? What would halve the wait?
- **IHP:** What limits the number of open runs? Would it host an outside process experiment, and what could be published?
- **University labs:** Could one add a layer to finished wafers from a commercial foundry, and publish the full recipe?

## What we did not cover

Taiwan's, Japan's, Korea's and Canada's public chip-access programs, imec, CEA-Leti, NY CREATES and Japan's Minimal Fab all deserve the same treatment. We also have no evidence yet on how many current shuttle users rely on AI to design.
