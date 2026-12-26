# Our First Process Experiment: Test Plan

> **Status: Draft for critique (26 December 2026).** Written by AI from public sources. No process engineer has checked it, no lab has been asked, and no price here is a quote. **We are not paying for this work now.** The plan is ready for when we have a partner or funding. The numbers come from [`first_experiment.py`](../models/first_experiment.py).

Our [process](process-flow.md) exists only on paper. Its biggest bet is that transistors from 1.8 to 10 V can share the same wells, which saves up to three masks and about five days on a run with every voltage. This plan tests that bet at someone else's lab, before we own a fab.

## The plan in short

1. **Stage 1: simple capacitors, 24 wafers, one mask.** This shows whether shared wells can work at all, and how heavily to dope them.
2. **Stage 2: real transistors, 24 PMOS wafers and then 24 NMOS wafers, five masks.** This shows whether the 5 to 10 V transistors survive the shared implants.
3. **Rough cost: $120,000 to $720,000 for everything.** Stage 1 alone is $45,000 to $265,000. We can stop after any stage.
4. **Best lab we found: Fraunhofer EMFT in Munich.** Its public tool list covers almost every step, on the 200 mm wafers we plan to use.
5. **It has already changed our targets,** as explained next.

## What we learned before spending anything

**Our first 5 V and 10 V PMOS targets nearly contradicted each other.** Both transistors sit in the same well under the same oxide, so with long gates they turn on at the same voltage. But we had copied GF180MCU's −0.83 V and −1.02 V, and asked for a match within 0.1 V. Only −0.92 to −0.93 V satisfies both. For NMOS, 0.74 to 0.80 V works.

**So we now aim for one value for all of 5, 6 and 10 V: 0.77 V for NMOS and −0.92 V for PMOS.** UF180 promises a match with GF180MCU only at 3.3 V, so we are free to choose. Gate length and drain design can still move each one a little.

**The oxide thickness then fixes the other voltages.** Under one shared well, turn-on voltage rises in a straight line with oxide thickness. If the 5 to 10 V transistors hit those values, long gates at the other voltages should land here:

| | 5 to 10 V, 15 nm oxide | 3.3 V, 8 nm | 1.8 V, 4 nm |
|---|---:|---:|---:|
| NMOS, long gate | 0.77 V | 0.37 V | 0.15 V |
| PMOS, long gate | −0.92 V | −0.45 V | −0.19 V |

- **The 3.3 V pockets have a big job.** They must add about 0.27 V at the shortest gate to reach our targets of 0.63 and −0.73 V.
- **Long 1.8 V gates would leak.** Digital circuits use short gates, where the pockets help. Analog designers often need long ones, so they may need a threshold mask after all.

**How sure are we?** The straight line matches our 2D simulator, which failed on a real 0.18 µm process for other reasons. An [earlier hand estimate](process-flow.md#what-it-does-to-turnaround) of the same kind missed real 1.8 V transistors by 0.1 to 0.2 V. That is why Stage 1 measures it directly.

## Stage 1: can one well serve every voltage?

**Build:** a large capacitor over a well. It needs one simple mask and no fine printing, and its turn-on voltage is the same as a long transistor's.

| Wafers | What they are |
|---:|---|
| 18 | P-wells and N-wells, each at 3 doses, each under 4, 8 and 15 nm of oxide |
| 2 | N-wells under 4 nm of oxide with added nitrogen, which should stop boron leaking through from the gate |
| 2 | Repeats of the middle doses under 15 nm |
| 2 | Bare samples of each implant, cut up to measure how deep the dopants go |

The middle dose aims for the voltages above. The others are about 30% lower and 40% higher, so we can read off the best dose even if our first guess is off.

**Measure:** turn-on voltage, oxide thickness, leakage and breakdown of each oxide. Send about 16 samples for depth profiles: eight implants, before and after heating.

**Those profiles are also the best way to repair [our simulator](small-fab-evidence.md#our-transistor-simulator-is-not-good-enough-yet).** They would show whether it puts the dopants in the wrong place or spreads them too far.

| Result | What we do |
|---|---|
| One dose puts 5 to 10 V within 0.1 V of our aim, and leaves the 3.3 V pockets no more than 0.3 V to add | Keep sharing. Go to Stage 2 with that dose |
| 5 to 10 V works, but the 3.3 V pockets would have to add more than that | Add the 3.3 V threshold masks to the plan. Stage 2 still goes ahead for 5 to 10 V |
| No dose suits 5 to 10 V | Stop and redesign the wells |
| Boron leaks through the 4 nm oxide even with nitrogen | Drop 1.8 V from the first process |

## Stage 2: do the real transistors survive?

**Build:** PMOS on one lot and NMOS on the next. With only one type per wafer, most implants cover the whole wafer and need no mask. Five masks do the job: active area, gate, deep source and drain, contacts and metal. Both lots use the same five.

Splits for the PMOS lot:

| Wafers | Oxide | Wells | Pocket implant |
|---:|---|---|---|
| 12 | 15 nm | 3 doses | With and without |
| 6 | 8 nm | 3 doses | With |
| 4 | Both | Middle dose | Half strength |
| 2 | – | – | Spares and set-up |

Every setting gets two wafers. The NMOS lot has the same shape, but at 15 nm it compares two extension doses, because those transistors get no pocket.

**On the masks:**

- Gates from 0.35 to 10 µm, at several widths
- Transistors whose deep drain sits 0, 0.2, 0.4 and 0.8 µm away from the gate. **We have no public recipe for 10 V transistors, and this is our first try at one**
- Capacitors, resistance bars and contact chains, to explain anything odd

**Measure:** turn-on voltage, current, leakage and breakdown at nine places on every wafer.

| Result for 5 to 10 V | What we do |
|---|---|
| Within 0.15 V of our aim, breakdown at least 8.5 V for 5 and 6 V, 13.2 V for 10 V, and leakage below 10 pA per µm, with the pocket | Keep sharing every mask |
| Passes only without the pocket | Add the separate PMOS extension mask |
| Passes only with a half-strength pocket | Keep sharing only if the 3.3 V transistors still work with it |
| 5 and 6 V pass, but 10 V fails at every drain distance | Drop 10 V from the first process |

The 0.15 V and leakage limits are our choices. **A lab should tell us if they are wrong before we start, and then nobody changes them.**

## Why two wafers of each are enough

The [2005 thesis](https://repository.rit.edu/theses/7154/) we learn from reports how much 1,400 real measurements varied. Wafers in the same lot differed by only about 5 mV. Whole lots differed by 16 to 38 mV.

- **So compare settings only within one lot.** With two wafers each, we would reliably see a difference of about 22 mV, or 67 mV in a lab with three times the spread. Both are well under our limits.
- **One lot cannot prove an exact value.** Before a number goes into [UF180](https://github.com/universalfoundries/uf180) as final, a second lot has to repeat it.

## Where it could run

| Lab | Wafers | Why it fits | What is missing |
|---|---|---|---|
| [**Fraunhofer EMFT**, Munich](https://www.emft.fraunhofer.de/en/technologies-microelectronics-microsystem-technology/cmos-line.html) | 200 mm | Boron, phosphorus and arsenic implants at angles up to 45°, oxides from 4 nm, fast anneals and 0.35 µm printing. It [develops processes for customers](https://www.emft.fraunhofer.de/en/research-development/silicon-semiconductor-technologies/process-development-microsystems-semiconductor-components.html) | No public prices. Its page lists no polisher, so no trench isolation |
| [**Fraunhofer IMS**, Duisburg](https://www.ims.fraunhofer.de/en/Core-Competence/Technology/Special-Technology/Customized-CMOS-Processes.html) | 200 mm | A 0.35 µm CMOS line that takes custom steps | The page is undated. No public prices |
| [**Berkeley NanoLab**](https://nanolab.berkeley.edu/public/process/baseline/baseline.shtml) | 150 mm | It has made 0.35 µm transistors and published the recipe. [Prices are public](https://nanolab.berkeley.edu/public/membership/affiliate/affiliate_rates.shtml) | The last published run was in 2012, and [another company did the implants](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2012/EECS-2012-118.html) |
| **RIT**, Rochester | 150 mm | It has its own implanter and steppers, and [published prices](https://nano-fab.git-pages.rit.edu/lab-user-information/Customer/SNL_External_Pricing.pdf) | [Boron and phosphorus only](https://rit-its.atlassian.net/wiki/spaces/SNL/pages/47284636/Varian+350D+Implanter), so arsenic pockets would go elsewhere |

**Ask EMFT and IMS first, and RIT for Stage 1.** Stage 1 needs only basic tools, so it could run at a different lab if that is quicker.

**Neither stage makes a 0.18 µm gate, trench isolation or silicide.** That is a third stage, at a finer line such as [imec's 180 nm line](https://www.imec-int.com/drupal/sites/default/files/2018-02/Leaflet_Specialty%20components_v3.pdf) (its leaflet is from 2018). We should plan it only after Stage 2.

## Rough cost and time

| | Wafers | Tool set-ups | Rough cost |
|---|---:|---:|---:|
| Stage 1 | 24 | 31 | $45,000–265,000 |
| Stage 2, PMOS | 24 | 38 | $40,000–245,000 |
| Stage 2, NMOS | 24 | 38 | $35,000–210,000 |
| **Everything** | **72** | **107** | **$120,000–720,000** |

- **The low end** uses RIT's published rates from 2023–24 and two hours for each set-up. **The high end** uses Berkeley's company rates from June 2026, with overhead, and four hours.
- **The hours are our guess, and drive most of the cost.** So are the wafer prices and the extra 30 to 50% for rework.
- **Depth profiles** are a large part of Stage 1. One lab [lists them](https://measurlabs.com/products/secondary-ion-mass-spectrometry-sims) at €496 to €2,499 each.
- **Time, as a guess:** two to three months for Stage 1 and four to six for each Stage 2 lot, once a lab has agreed.

**A cheap extra:** put the same test transistors on a GF180MCU shuttle. wafer.space [lists a quarter slot at $3,000](https://wafer.space/). Real 3.3 V transistors with known behavior would show that we measure correctly.

## Publish the prediction first

Before each stage runs, we would publish what our simulator expects, and invite others to publish theirs. Afterward we publish every measurement, good or bad. That makes this a small first version of the [open contest](experiments.md#first-test-of-the-thesis-can-an-open-group-beat-the-lab) our vision depends on.

## What to ask a lab

1. Can you run these 24-wafer splits, and what would you change?
2. Which steps are already set up, and which need development?
3. What doses would your own simulator choose for our target voltages?
4. How much do your wafers and lots vary?
5. What would Stage 1 cost, and when could it start?
6. **May we publish the full recipe and all the data?** If not, we should go elsewhere.

## What this does not test

- 1.8 V transistors, only their oxide and wells
- Transistors packed side by side, or narrow ones beside a trench
- Wear over years of use
- Yield, or the 30-day turnaround
