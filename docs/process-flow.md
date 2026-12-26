# Our Process Flow: Second Draft

> **Status: Draft for critique (25 December 2026).** A step list for our own open process, from [`models/process_flow.json`](../models/process_flow.json). It was drafted by AI from public sources, and nobody with fab experience has checked it. It is a list of steps and targets, not a recipe.

We plan to develop our own process in the 130–180 nm class and publish all of it: steps, recipes, measurements and failures. This draft gives us something to simulate, cost and argue about.

## What we found

1. **One process for 1.8, 3.3, 5, 6 and 10 V.** It serves dense logic, sensors, power and analog on the same wafer.
2. **The new draft has 130 steps, 25 exposures and 24 mask plates,** with five layers of aluminum wiring. The first draft had 146, 30 and 27.
3. **Sharing masks between 1.8 V and 3.3 V looks sound.** Two published processes, from different groups, do it. It saves about 4 days.
4. **Sharing them with 5 to 10 V is our bet.** If it works, runs with every voltage are back by day 43, not day 54. If it fails, day 48.
5. **This is our own process.** We compare public sources and follow no single one. Only our own wafers can settle the details.

**Tool plans and budgets still use the [first draft](../models/process_flow_first_draft.json).** They stay there until our own tests show how much we can share.

## What changed from the first draft

| | First draft | This draft |
|---|---|---|
| Turn-on voltages | Four threshold masks, plus an implant in each well | Set by two implants in each well, through the well masks |
| PMOS extensions | One mask for 1.8 V, another for 3.3 to 10 V | One for every voltage, using the P+ plate |
| Pocket implants, which control short gates | 1.8 V only | Every PMOS, and the 1.8 V and 3.3 V NMOS |
| NMOS extensions | Three masks | The same three masks |

## What the sources say about each choice

| Choice | Sources that do it | Sources that do not | What we do |
|---|---|---|---|
| Set 1.8 V and 3.3 V turn-on voltages without threshold masks | [Motorola, 2000](https://lage.physics.ucdavis.edu/support_files/electronics_papers/Yeap_2000_00852805.pdf); a [2005 thesis](https://repository.rit.edu/theses/7154/) | [Texas Instruments](https://patents.google.com/patent/US20020052083A1/en) uses no extra masks either, but adds threshold implants after the gate | **Share the wells.** Tune them for 3.3 V, then use pockets to adjust 1.8 V |
| Share one PMOS extension mask between 1.8 V and 3.3 V | Motorola; the thesis | Texas Instruments and [NEC](https://patents.google.com/patent/US6217357B1/en) give each its own | **Share it** |
| Give 3.3 V PMOS a pocket implant | The thesis | NEC, which says it raises leakage and is not needed at 0.35 µm | **Include it, and test without it** |
| Use the same well implants for 3.3 V and 5 to 10 V | None we found | [GF180MCU](https://gf180mcu-pdk.readthedocs.io/en/latest/physical_verification/design_manual/drm_04_3.html) has a threshold mask for each 3.3 V type | **Try it, with two fallback masks** |
| Share the PMOS extension between 3.3 V and 5 to 10 V | GF180MCU lists no PMOS extension mask, which suggests it does | – | **Share it, with one fallback mask.** GF180MCU does not say whether these transistors have pockets |
| 3.3 V gate length | 0.28 µm at GF180MCU | 0.35 µm at NEC, 0.40 µm in the thesis | **Aim for 0.28 µm** |

The Motorola process saved three masks this way: two for thresholds and one for the PMOS extension. The Texas Instruments and NEC entries are a patent application and a patent, so they describe methods, not proven production.

## What it does to turnaround

On the [85 tools with spare parts](small-fab-evidence.md), in [standard runs of 10 wafers](speed-curve.md). "Back by" means nine runs in ten:

| Voltages | Exposures, first draft | Now | With all fallback masks | Back by, first draft | Now | With all fallback masks |
|---|---:|---:|---:|---:|---:|---:|
| 1.8 V only | 20 | 20 | – | Day 34 | Day 33 | – |
| 3.3 V only | 20 | 20 | – | Day 33 | Day 33 | – |
| 1.8 and 3.3 V | 25 | 22 | – | Day 41 | **Day 36** | – |
| 3.3 to 10 V | 25 | 23 | 26 | Day 39 | **Day 36** | Day 41 |
| Everything | 30 | 25 | 28 | Day 54 | **Day 43** | Day 48 |

**If we need every fallback mask, 3.3 to 10 V runs get slower than in the first draft,** and a run with every voltage needs 28 plates, one more than before.

**What sharing costs us:**

- **Separate control.** Changing a shared implant moves several transistors at once.
- **Separate targets for 5, 6 and 10 V.** They share a well and an oxide, so GF180MCU's separate values nearly contradict each other. [We now use one target](first-experiment.md#what-we-learned-before-spending-anything) for all three: 0.77 V for NMOS and −0.92 V for PMOS. An earlier hand estimate from the thesis's long transistors puts 5 to 10 V PMOS near −1.1 V. NMOS comes out near 0.6 V. So our wells will need different doses from the thesis's. The same estimate misses the thesis's own 1.8 V transistors by 0.1 to 0.2 V.
- **Perhaps long 1.8 V gates.** The same reasoning puts them near 0.15 to 0.19 V, which would leak.
- **Perhaps breakdown voltage.** Pocket implants strengthen the field at the drain, which could hurt 5 to 10 V PMOS.

## How this becomes our own process

1. **Compare many sources** and write down where they disagree, as above.
2. **Test the disagreements first,** on small splits that change one thing at a time. Our [first process experiment](first-experiment.md) needs no fab of our own.
3. **Set our own doses, heat and gate lengths** from those wafers, not from any one source.
4. **Publish all of it,** including what failed, and put only measured values in the [UF180 design kit](https://github.com/universalfoundries/uf180) as final.

## Why all five voltages

| | 1.8 V | 3.3, 5, 6 and 10 V |
|---|---|---|
| Good for | Processors, memory, radio | Sensors, motor control, power, analog, USB and battery devices |
| Logic in the same area | Up to about four times more | About [42,000 gates per mm²](die-size-trade-study.md) |
| Shortest gate | 0.15–0.18 µm | 0.28 µm |
| Thinnest gate oxide | About 4 nm | About 8 nm |
| Published targets | SKY130, with a different kind of transistor | All four voltages, from GF180MCU |
| Production elsewhere | SkyWater, but a poor match for our steps | GF180MCU is the natural match |

**The price is a harder process.** Three gate oxides on one wafer are more to control than two. GF180MCU's public kit has no 1.8 V transistors, so designs that use them could not move there. We can still prove the 3.3 to 10 V transistors first and bring up 1.8 V on the same masks.

## Targets

Except for the 5 to 10 V thresholds, these are GlobalFoundries' [published typical values](https://gf180mcu-pdk.readthedocs.io/en/latest/analog/spice/elec_specs/elec_specs.html). At 3.3 V we aim for transistors close enough that designs could move between fabs. That still has to be proven, and even a close match would need designs to be checked again.

| Transistor | Gate length, µm | Threshold, V | Drive current, µA per µm | Minimum breakdown, V |
|---|---:|---:|---:|---:|
| 3.3 V NMOS | 0.28 | 0.63 | 510 | 7 |
| 3.3 V PMOS | 0.28 | −0.73 | 250 | 6.5 |
| 5 V NMOS | 0.60 | 0.77 (GF 0.70) | 500 | 8.5 |
| 5 V PMOS | 0.50 | −0.92 (GF −0.83) | 240 | 8.5 |
| 6 V NMOS | 0.70 | 0.77 (GF 0.73) | 570 | 8.5 |
| 6 V PMOS | 0.55 | −0.92 (GF −0.85) | 290 | 8.5 |
| 10 V NMOS | 0.60 | 0.77 (GF 0.84) | 535 | 13.2 |
| 10 V PMOS | 0.60 | −0.92 (GF −1.02) | 260 | 13.2 |

**We have no 1.8 V targets yet.** SKY130 publishes some, but for a different kind of PMOS gate.

The gate oxides, about 8 and 15 nm, are our calculation from the published capacitance.

## Optional modules

Each adds steps to the same flow. We can prove the main flow first, then add them one at a time.

| Module | Extra masks | Extra tool visits | Why |
|---|---:|---:|---|
| 20 V transistors | 1 | 6 | Motor drivers and power. The steps follow SKY130 |
| Fallback: 3.3 V threshold masks | 2 | 10 | If shared wells cannot meet every target |
| Fallback: own extension for 5 to 10 V PMOS | 1 | 5 | If the shared pocket causes leakage or early breakdown |
| Precision capacitors | 1 | 7 | Analog; probably the first to add |
| High-value resistors | 1 | 5 | Analog, in less area |

With the first draft, running its three optional modules on every run would need one more resist stripper.

## What we are learning from

| Source | What we took | What it does not give us |
|---|---|---|
| [SKY130 Process Technology](https://sky130-process-tech.readthedocs.io/), by Tim 'mithro' Ansell (Apache 2.0) | The order of steps, tool types, and the 20 V module | Recipes, which are not public. The site warns that AI was used |
| [GF180MCU](https://github.com/google/gf180mcu-pdk), GlobalFoundries (Apache 2.0) | The [mask list](https://gf180mcu-pdk.readthedocs.io/en/latest/physical_verification/design_manual/drm_04_3.html), voltages and electrical targets | The order of steps, or recipes |
| [Berkeley baseline reports](https://nanolab.berkeley.edu/public/process/baseline/baseline.shtml), 2005–2012 | Implant doses and energies, and a full step list for a working 0.35 µm process | Voltages above 3.3 V, or 180 nm wiring |
| [A 0.18 µm process](https://repository.rit.edu/theses/7154/), Zeki Gurcan, Rochester Institute of Technology, 2005 | Which masks and implants 1.8 V and 3.3 V transistors can share | Voltages above 3.3 V, 3.3 V gates shorter than 0.40 µm, and some of the anneals |
| [A 180 nm process](https://lage.physics.ucdavis.edu/support_files/electronics_papers/Yeap_2000_00852805.pdf), Motorola, 2000 | How well and pocket implants can replace three masks | Doses, or voltages above 3.3 V |
| [SKY130 measured data](https://github.com/google/skywater-pdk-sky130-raw-data) | Not used yet. Real 5, 16 and 20 V transistors to check simulations against | How the wafers were made |
| [IHP's open design kit](https://github.com/IHP-GmbH/IHP-Open-PDK) | Not studied yet | |

**Three ideas we borrowed:**

- **Let well and pocket implants set the turn-on voltages,** as Motorola and the thesis do. This removes four threshold masks.
- **Share the PMOS extension between voltages.** Both do this for 1.8 V and 3.3 V.
- **Use one plate twice.** Berkeley uses its P+ plate for both the extension and the source and drain. We can do that again now that every PMOS shares one extension, so 25 exposures need 24 plates.

With five metals, and without the optional and memory-only masks, GlobalFoundries' list has 24. Ours has 24 too, but not the same ones. We add three, for the 1.8 V oxide and the 1.8 V and 3.3 V NMOS extensions. We leave out its two 3.3 V threshold masks and its mask to help polish the trench fill.

**Rules for what we borrow:** use only sources that were published on purpose, never leaked foundry documents ([`SCOPE.md`](../SCOPE.md)). Credit and link instead of copying. Berkeley's reports are copyrighted, so we cite their facts and do not republish them. Being public does not make a method free to use, so patents need a proper check before we settle a step.

## Starting points for the implants

From Berkeley's [2012 run](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2012/EECS-2012-118.html). These settings barely changed across five reports from 2005 to 2012.

| Our step | Species | Dose per cm² | Energy, keV |
|---|---|---:|---:|
| `NWI1` N-well implant, deep | Phosphorus | 1×10¹³ | 150 |
| `PWI1` P-well implant, deep | Boron | 5×10¹² | 60 |
| `PWI2` P-well implant, shallow (Berkeley's is a field implant with its own mask, so only a rough guide) | Boron | 2×10¹³ | 80 |
| `PLDDI` PMOS extension implant | BF₂ | 1×10¹⁴ | 10 |
| `NLDDI` 3.3 V NMOS extension implant | Arsenic | 1×10¹⁴ | 30 |
| `PSDI` P+ implant | Boron | 3×10¹⁵ | 20 |
| `NSDI` N+ implant | Phosphorus | 3×10¹⁵ | 40 |

**Use these to test a simulator, not our wafers.** They come from an older process with separate threshold implants, so our wells will need different doses. Berkeley spreads its wells with a long furnace step, while we plan deep implants that need much higher energy. The extension doses add up two tilted passes. We found no public settings for our 5, 6 and 10 V transistors.

## How our flow differs from SKY130

| | SKY130, as Tim's site reads it | Our draft |
|---|---|---|
| Main voltages | 1.8 and 5 V, with 16 and 20 V | 1.8, 3.3, 5, 6 and 10 V |
| Silicide, which lowers resistance | Only at the bottom of contacts (inferred) | On gates, sources and drains |
| PMOS gate | Probably n+ (inferred) | p+ |
| Lowest wiring layer | An extra titanium nitride layer | None; contacts go straight to metal 1 |

Of our 130 steps, 86 match its kind of step, 21 change it and 23 are new.

## What it means for the tools

This table is for the first draft, which our tool plans still use. The new draft needs 5 fewer visits each to the i-line scanners, tracks, strippers, wet benches and medium-current implanters, and one fewer to the high-current implanter.

| Tool | Before | Planned | Visits per wafer |
|---|---:|---:|---:|
| Medium-current implanter | | 2 | 11 |
| High-current implanter | 5, not split by type | 1 | 6 |
| High-energy implanter | | 2 | 3 |
| General insulator deposition | 6, not split by type | 3 | 10 |
| Gap-fill oxide deposition (HDP-CVD) | | 3 | 6 |

- **One high-current implanter has no twin.** We rely on buying high-energy implanters that also reach high doses. That is unproven: [Tim's site](https://sky130-process-tech.readthedocs.io/en/latest/machines/high-energy-implanter.html) quotes a SkyWater entry covering both ranges, but it may describe more than one machine. The [optimized plan](optimized-plan.md) adds a second high-current implanter.
- **Prices are the old allowance, divided up.** We need broker quotes for each type.
- **Coarser scanners now do more.** The new draft puts 14 exposures on i-line scanners and 11 on KrF. That makes the i-line field-size risk in [`used-tool-fab.md`](used-tool-fab.md) more important.
- **One tool may be missing.** Tim's site expects a single-wafer spin tool to clean the back of the wafer. We assume a wet bench for now.

The counts leave out monitor wafers and rework. For what matters most to the budget, see [what would move the cost](used-tool-fab.md).

## Going to 130 nm later

SKY130 shows that a 130 nm-class process can use aluminum wiring, KrF scanners and 200 mm wafers, with no copper line. So the tools we buy now could take us there. Our 1.8 V transistors are the first step on that path. After it come tighter gates, contacts and lower metals, and cobalt silicide, since titanium silicide is hard to form on narrow gates.

## Decisions to make

1. **Can 5, 6 and 10 V transistors share the wells and the PMOS extension?** This is the biggest question in the new draft. If not, which fallback mask comes first?
2. **How short can the 3.3 V gate be, and does its PMOS need a pocket?** Published lengths run from 0.28 to 0.40 µm, and [our simulator](small-fab-evidence.md#our-transistor-simulator-is-not-good-enough-yet) is not good enough to settle it.
3. **How do we keep the 4 nm oxide sound?** Boron from the p+ gates can pass through it, so it probably needs added nitrogen. The oxide etches before it also need care.
4. **How are the 10 V transistors built?** We found no public description. We need to find a drain design that uses only the masks we have.
5. **Cobalt or titanium silicide?** Cobalt now looks better, because 1.8 V gates are narrow. Titanium is the fallback.
6. **Do we need a mask to help polish the trench fill?** GlobalFoundries has one; our draft does not.
7. **Do capacitors belong in the first version?**

## What to do next

1. **Ask Tim and the wafer.space team** which voltages their customers need most, and which parts of the SKY130 site to trust least.
2. **Have a process engineer** mark what is missing or out of order.
3. **Fix the simulator.** It came close on Berkeley's 0.35 µm process and failed on a 0.18 µm one. Until it passes both, and more processes if we can find them, use it only to compare small changes.
4. **Check patents** before we settle any step, including the ones we learned from published work.
5. **Turn unknown steps into experiments.** The 5 to 10 V transistors in shared wells, silicide and thick gate oxide come first, then the third gate oxide for 1.8 V. The [test plan](first-experiment.md) covers all of these except silicide.

## The full flow

**Status** compares each step with SKY130. "Kept" means the same kind of step, not the same recipe. Mask steps are in **bold**. SKY130 links go to Tim's page for each step. GF numbers are GlobalFoundries' mask numbers. Berkeley numbers are steps in its 2012 run, and mean a similar step, not the same one.

<!-- BEGIN GENERATED FLOW -->

### Isolation

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `START` | Starting wafer and first clean | kept | [1 SMAT](https://sky130-process-tech.readthedocs.io/en/latest/steps/001-smat.html) | – | 0 |  |
| `PADOX` | Pad oxide | kept | [2 BOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/002-box.html) | – | 16 |  |
| `ISONIT` | Isolation nitride | kept | [3 ISONIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/003-isonit.html) | – | 16 |  |
| `STI` | **Active area mask** | kept | [4 FOM](https://sky130-process-tech.readthedocs.io/en/latest/steps/004-fom.html) | 10 | 17 |  |
| `STINE` | Nitride etch | kept | [5 STINITE](https://sky130-process-tech.readthedocs.io/en/latest/steps/005-stinite.html) | – | 18 |  |
| `STIE` | Trench etch | kept | [6 STIE](https://sky130-process-tech.readthedocs.io/en/latest/steps/006-stie.html) | – | – |  |
| `LINER` | Trench liner oxide | kept | [10 LINOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/010-linox.html) | – | – |  |
| `STIFILL` | Trench fill and densify | kept | [11 FILOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/011-filox.html) | – | – |  |
| `STICMP` | Polish fill down to nitride | kept | [12 CMPNIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/012-cmpnit.html) | – | – |  |
| `NITSTRIP` | Nitride strip | kept | [13 NS19](https://sky130-process-tech.readthedocs.io/en/latest/steps/013-ns19.html) | – | 22 |  |
| `SACOX` | Sacrificial oxide | new | – | – | 23 | SKY130's step list has none; its pages leave open what screens the well implants |

### Wells

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `DNW` | **Deep N-well mask** | changed | [7 DNM](https://sky130-process-tech.readthedocs.io/en/latest/steps/007-dnm.html) | 6 | – | Moved after the trench fill, next to the other wells |
| `DNWI` | Deep N-well implant | changed | [8 DNI](https://sky130-process-tech.readthedocs.io/en/latest/steps/008-dni.html) | – | – | Moved with its mask |
| `DNWS` | Resist strip | changed | [9 DNIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/009-dnis.html) | – | – | Moved with its mask |
| `NW` | **N-well mask** | kept | [17 NWM](https://sky130-process-tech.readthedocs.io/en/latest/steps/017-nwm.html) | 5 | 6 |  |
| `NWI1` | N-well implant, deep | kept | [18 NWI](https://sky130-process-tech.readthedocs.io/en/latest/steps/018-nwi.html) | – | 8 |  |
| `NWI2` | N-well implant, shallow; sets PMOS thresholds | changed | [19 NWI2](https://sky130-process-tech.readthedocs.io/en/latest/steps/019-nwi2.html) | – | – | Tuned for 3.3 V. Pocket implants then adjust the 1.8 V transistors. We assume a medium-current tool |
| `NWS` | Resist strip | kept | [21 LVTPIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/021-lvtpis.html) | – | – |  |
| `PW` | **P-well mask** | kept | [26 PWBM](https://sky130-process-tech.readthedocs.io/en/latest/steps/026-pwbm.html) | 18 | 11 |  |
| `PWI1` | P-well implant, deep | kept | [27 PWI](https://sky130-process-tech.readthedocs.io/en/latest/steps/027-pwi.html) | – | 13 |  |
| `PWI2` | P-well implant, shallow; sets NMOS thresholds | changed | [28 PWI2](https://sky130-process-tech.readthedocs.io/en/latest/steps/028-pwi2.html) | – | 19, 20 | Tuned for 3.3 V. Pocket implants then adjust the 1.8 V transistors. We assume a medium-current tool |
| `PWS` | Resist strip | kept | [29 PWIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/029-pwis.html) | – | – |  |
| `WELLRTA` | Well anneal | kept | [34 RTAI](https://sky130-process-tech.readthedocs.io/en/latest/steps/034-rtai.html) | – | – |  |

### Gate

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `TKOX` | Thick gate oxide, 5 to 10 V | changed | [43 GOX100](https://sky130-process-tech.readthedocs.io/en/latest/steps/043-gox100.html) | – | – | About 15 nm, against 11 nm in SKY130 |
| `TGO` | **Thick oxide mask** | kept | [44 LVOM](https://sky130-process-tech.readthedocs.io/en/latest/steps/044-lvom.html) | 38 | – |  |
| `TGOE` | Remove thick oxide from 1.8 and 3.3 V areas | kept | [46 GOXETCH](https://sky130-process-tech.readthedocs.io/en/latest/steps/046-goxetch.html) | – | – |  |
| `TNOX` | Thin gate oxide, 3.3 V | new | – | – | 29 | About 8 nm. SKY130 has two gate oxides; we need three |
| `LVG` | **1.8 V oxide mask** | new | – | – | – |  |
| `LVGE` | Remove oxide from 1.8 V areas | new | – | – | – |  |
| `LVGOX` | Thinnest gate oxide, 1.8 V | kept | [47 LVGOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/047-lvgox.html) | – | – | About 4 nm. It also thickens the other two slightly |
| `POLY` | Undoped silicon gate film | kept | [48 SAGD](https://sky130-process-tech.readthedocs.io/en/latest/steps/048-sagd.html) | – | 29 |  |
| `BFR` | Backside film removal | kept | [60 BFR](https://sky130-process-tech.readthedocs.io/en/latest/steps/060-bfr.html) | – | – | The site expects a single-wafer spin tool, which our tool list lacks |
| `GATE` | **Gate mask** | kept | [61 P1M](https://sky130-process-tech.readthedocs.io/en/latest/steps/061-p1m.html) | 60 | 30 |  |
| `GATEE` | Gate etch | changed | [62 P1ME](https://sky130-process-tech.readthedocs.io/en/latest/steps/062-p1me.html) | – | 31 | No nitride cap on the gate, because silicide must form there |
| `REOX` | Gate re-oxidation | kept | [63 IOX45](https://sky130-process-tech.readthedocs.io/en/latest/steps/063-iox45.html) | – | – |  |

### Source and drain

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `NLDD` | **3.3 V NMOS extension mask** | new | – | – | 34 | Has its own plate now that the threshold plate is gone |
| `NLDDI` | 3.3 V NMOS extension implant | new | – | – | 35 |  |
| `NLDDH` | 3.3 V NMOS pocket implant | new | – | – | – | Keeps short gates from leaking. May not be needed at every gate length |
| `NLDDS` | Resist strip | new | – | – | – |  |
| `HNLDD` | **5 and 6 V NMOS extension mask** | changed | [68 HVNTM](https://sky130-process-tech.readthedocs.io/en/latest/steps/068-hvntm.html) | 1L | – | Aimed at 6 V, not 5 V |
| `HNLDDI` | 5 and 6 V NMOS extension implant | changed | [69 HVASTI](https://sky130-process-tech.readthedocs.io/en/latest/steps/069-hvasti.html) | – | – | Aimed at 6 V, not 5 V |
| `HNLDDS` | Resist strip | kept | [70 HVASTIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/070-hvastis.html) | – | – |  |
| `PLDD` | **PMOS extension mask, every voltage** | new | – | – | 32 | Reuses the P+ plate. Two published processes save this mask at 1.8 and 3.3 V |
| `PLDDI` | PMOS extension implant | new | – | – | 33 |  |
| `PLDDH` | PMOS pocket implant, every voltage | new | – | – | – | May raise leakage and lower breakdown at 5 to 10 V. There is a fallback mask below |
| `PLDDS` | Resist strip | new | – | – | – |  |
| `LVNX` | **1.8 V NMOS extension mask** | kept | [64 NTM](https://sky130-process-tech.readthedocs.io/en/latest/steps/064-ntm.html) | – | – | Has its own plate now that the threshold plate is gone |
| `LVNXI` | 1.8 V NMOS extension implant | kept | [65 ASTI](https://sky130-process-tech.readthedocs.io/en/latest/steps/065-asti.html) | – | – |  |
| `LVNXH` | 1.8 V NMOS pocket implant | kept | [66 BHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/066-bhi.html) | – | – |  |
| `LVNXS` | Resist strip | kept | [67 ASTIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/067-astis.html) | – | – |  |
| `TIPRTA` | Extension anneal | kept | [75 TIPRTAD](https://sky130-process-tech.readthedocs.io/en/latest/steps/075-tiprtad.html) | – | – |  |
| `SPOX` | Spacer liner oxide | changed | [80 SPOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/080-spox.html) | – | – | Moved before the nitride, as a liner |
| `SPNIT` | Spacer nitride | kept | [76 SPNIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/076-spnit.html) | – | 36 |  |
| `SPE` | Spacer etch | kept | [77 SPE](https://sky130-process-tech.readthedocs.io/en/latest/steps/077-spe.html) | – | 37 |  |
| `NSD` | **N+ source and drain mask** | changed | [85 NSDM](https://sky130-process-tech.readthedocs.io/en/latest/steps/085-nsdm.html) | 65 | 40 | Also dopes the NMOS gates |
| `NSDI` | N+ implant | changed | [86 NSDI](https://sky130-process-tech.readthedocs.io/en/latest/steps/086-nsdi.html) | – | 41 | Also dopes the NMOS gates |
| `NSDS` | Resist strip | kept | [87 NSDIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/087-nsdis.html) | – | – |  |
| `PSD` | **P+ source and drain mask** | changed | [81 PSDM](https://sky130-process-tech.readthedocs.io/en/latest/steps/081-psdm.html) | 70 | 38 | Also dopes the PMOS gates, giving p+ gates |
| `PSDI` | P+ implant | changed | [82 PSDI](https://sky130-process-tech.readthedocs.io/en/latest/steps/082-psdi.html) | – | 39 | Also dopes the PMOS gates; one implant, not two |
| `PSDS` | Resist strip | kept | [84 PDIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/084-pdis.html) | – | – |  |
| `SDRTA` | Source and drain anneal | kept | [88 RTAD](https://sky130-process-tech.readthedocs.io/en/latest/steps/088-rtad.html) | – | 42 |  |

### Silicide

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `SABOX` | Silicide-block oxide | new | – | – | – |  |
| `SAB` | **Silicide block mask** | new | – | 68 | – | Leaves resistors and protection devices without silicide |
| `SABE` | Silicide-block etch | new | – | – | – |  |
| `SALMET` | Cobalt or titanium deposition | new | – | – | 43 |  |
| `SALR1` | First silicide anneal | new | – | – | 43 |  |
| `SALWET` | Strip unreacted metal | new | – | – | 43 |  |
| `SALR2` | Second silicide anneal | new | – | – | 43 |  |

### Contact

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `CESL` | Contact etch-stop nitride | new | – | – | – |  |
| `PMD` | First insulator, doped oxide | changed | [89 PSG](https://sky130-process-tech.readthedocs.io/en/latest/steps/089-psg.html) | – | 44 | Heat after this point is limited by the silicide |
| `PMDCMP` | Polish first insulator | changed | [90 CMPP](https://sky130-process-tech.readthedocs.io/en/latest/steps/090-cmpp.html) | – | – | Stops in the oxide, with no gate cap to stop on |
| `PMDCAP` | Cap oxide | kept | [91 NCAPOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/091-ncapox.html) | – | – |  |
| `CONT` | **Contact mask** | changed | [107 CTM1](https://sky130-process-tech.readthedocs.io/en/latest/steps/107-ctm1.html) | 75 | 45 | Lands on silicide, not on a local wiring layer |
| `CONTE` | Contact etch | changed | [108 CTME](https://sky130-process-tech.readthedocs.io/en/latest/steps/108-ctme.html) | – | 46 | Deeper than in SKY130, with an etch stop |
| `CONTB` | Contact liner | changed | [109 TIN2](https://sky130-process-tech.readthedocs.io/en/latest/steps/109-tin2.html) | – | – | Lands on silicide |
| `CONTW` | Tungsten fill | kept | [110 WDEP2](https://sky130-process-tech.readthedocs.io/en/latest/steps/110-wdep2.html) | – | – |  |
| `CONTCMP` | Tungsten polish | kept | [111 WCMP2](https://sky130-process-tech.readthedocs.io/en/latest/steps/111-wcmp2.html) | – | – |  |

### Metal 1

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `M1DEP` | Metal 1 aluminum stack | kept | [112 TIAL6](https://sky130-process-tech.readthedocs.io/en/latest/steps/112-tial6.html) | – | 47 |  |
| `M1` | **Metal 1 mask** | kept | [113 MM1](https://sky130-process-tech.readthedocs.io/en/latest/steps/113-mm1.html) | 80 | 48 |  |
| `M1E` | Metal 1 etch | kept | [114 MM1E](https://sky130-process-tech.readthedocs.io/en/latest/steps/114-mm1e.html) | – | 49 |  |
| `ILD1` | Insulator over metal 1 | kept | [115 NILD3](https://sky130-process-tech.readthedocs.io/en/latest/steps/115-nild3.html) | – | – |  |
| `ILD1CMP` | Polish insulator | kept | [116 CMPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/116-cmpm.html) | – | – |  |
| `ILD1CAP` | Cap oxide | kept | [117 NCAPOX3](https://sky130-process-tech.readthedocs.io/en/latest/steps/117-ncapox3.html) | – | – |  |
| `V1` | **Via 1 mask** | kept | [118 VIM](https://sky130-process-tech.readthedocs.io/en/latest/steps/118-vim.html) | 85 | – |  |
| `V1E` | Via 1 etch | kept | [119 VIME](https://sky130-process-tech.readthedocs.io/en/latest/steps/119-vime.html) | – | – |  |
| `V1B` | Via liner | kept | [120 TIN3](https://sky130-process-tech.readthedocs.io/en/latest/steps/120-tin3.html) | – | – |  |
| `V1W` | Tungsten fill | kept | [121 WDEP3](https://sky130-process-tech.readthedocs.io/en/latest/steps/121-wdep3.html) | – | – |  |
| `V1CMP` | Tungsten polish | kept | [122 WCMP3](https://sky130-process-tech.readthedocs.io/en/latest/steps/122-wcmp3.html) | – | – |  |

### Metal 2

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `M2DEP` | Metal 2 aluminum stack | kept | [123 TIAL12](https://sky130-process-tech.readthedocs.io/en/latest/steps/123-tial12.html) | – | – |  |
| `M2` | **Metal 2 mask** | kept | [124 MM2](https://sky130-process-tech.readthedocs.io/en/latest/steps/124-mm2.html) | 88 | – |  |
| `M2E` | Metal 2 etch | kept | [125 MM2E](https://sky130-process-tech.readthedocs.io/en/latest/steps/125-mm2e.html) | – | – |  |
| `ILD2` | Insulator over metal 2 | kept | [126 NILD4](https://sky130-process-tech.readthedocs.io/en/latest/steps/126-nild4.html) | – | – |  |
| `ILD2CMP` | Polish insulator | kept | [127 CMPM2](https://sky130-process-tech.readthedocs.io/en/latest/steps/127-cmpm2.html) | – | – |  |
| `ILD2CAP` | Cap oxide | kept | [128 NCAPOX4](https://sky130-process-tech.readthedocs.io/en/latest/steps/128-ncapox4.html) | – | – |  |
| `V2` | **Via 2 mask** | kept | [129 VIM2](https://sky130-process-tech.readthedocs.io/en/latest/steps/129-vim2.html) | 91 | – |  |
| `V2E` | Via 2 etch | kept | [130 VIM2E](https://sky130-process-tech.readthedocs.io/en/latest/steps/130-vim2e.html) | – | – |  |
| `V2B` | Via liner | kept | [131 TIN4](https://sky130-process-tech.readthedocs.io/en/latest/steps/131-tin4.html) | – | – |  |
| `V2W` | Tungsten fill | kept | [132 WDEP4](https://sky130-process-tech.readthedocs.io/en/latest/steps/132-wdep4.html) | – | – |  |
| `V2CMP` | Tungsten polish | kept | [133 WCMP4](https://sky130-process-tech.readthedocs.io/en/latest/steps/133-wcmp4.html) | – | – |  |

### Metal 3

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `M3DEP` | Metal 3 aluminum stack | kept | [134 WTIAL3](https://sky130-process-tech.readthedocs.io/en/latest/steps/134-wtial3.html) | – | – |  |
| `M3` | **Metal 3 mask** | kept | [139 MM3](https://sky130-process-tech.readthedocs.io/en/latest/steps/139-mm3.html) | 93 | – |  |
| `M3E` | Metal 3 etch | kept | [140 MM3E](https://sky130-process-tech.readthedocs.io/en/latest/steps/140-mm3e.html) | – | – |  |
| `ILD3` | Insulator over metal 3 | kept | [141 NILD5](https://sky130-process-tech.readthedocs.io/en/latest/steps/141-nild5.html) | – | – |  |
| `ILD3CMP` | Polish insulator | kept | [142 CMPM3](https://sky130-process-tech.readthedocs.io/en/latest/steps/142-cmpm3.html) | – | – |  |
| `ILD3CAP` | Cap oxide | kept | [143 NCAPOX5](https://sky130-process-tech.readthedocs.io/en/latest/steps/143-ncapox5.html) | – | – |  |
| `V3` | **Via 3 mask** | kept | [144 VIM3](https://sky130-process-tech.readthedocs.io/en/latest/steps/144-vim3.html) | 94 | – |  |
| `V3E` | Via 3 etch | kept | [145 VIM3E](https://sky130-process-tech.readthedocs.io/en/latest/steps/145-vim3e.html) | – | – |  |
| `V3B` | Via liner | kept | [146 TIN5](https://sky130-process-tech.readthedocs.io/en/latest/steps/146-tin5.html) | – | – |  |
| `V3W` | Tungsten fill | kept | [147 WDEP5](https://sky130-process-tech.readthedocs.io/en/latest/steps/147-wdep5.html) | – | – |  |
| `V3CMP` | Tungsten polish | kept | [148 WCMP5](https://sky130-process-tech.readthedocs.io/en/latest/steps/148-wcmp5.html) | – | – |  |

### Metal 4

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `M4DEP` | Metal 4 aluminum stack | kept | [149 WTIAL4](https://sky130-process-tech.readthedocs.io/en/latest/steps/149-wtial4.html) | – | – |  |
| `M4` | **Metal 4 mask** | kept | [154 MM4](https://sky130-process-tech.readthedocs.io/en/latest/steps/154-mm4.html) | 96 | – |  |
| `M4E` | Metal 4 etch | kept | [155 MM4E](https://sky130-process-tech.readthedocs.io/en/latest/steps/155-mm4e.html) | – | – |  |
| `ILD4` | Insulator over metal 4 | kept | [156 NILD6](https://sky130-process-tech.readthedocs.io/en/latest/steps/156-nild6.html) | – | – |  |
| `ILD4CMP` | Polish insulator | kept | [157 CMPM4](https://sky130-process-tech.readthedocs.io/en/latest/steps/157-cmpm4.html) | – | – |  |
| `ILD4CAP` | Cap oxide | kept | [158 NCAPOX6](https://sky130-process-tech.readthedocs.io/en/latest/steps/158-ncapox6.html) | – | – |  |
| `V4` | **Via 4 mask** | changed | [159 VIM4](https://sky130-process-tech.readthedocs.io/en/latest/steps/159-vim4.html) | 97 | – | Small tungsten-filled via; SKY130 uses a wide one filled by metal 5 |
| `V4E` | Via 4 etch | kept | [160 VIM4E](https://sky130-process-tech.readthedocs.io/en/latest/steps/160-vim4e.html) | – | – |  |
| `V4B` | Via liner | new | – | – | – |  |
| `V4W` | Tungsten fill | new | – | – | – |  |
| `V4CMP` | Tungsten polish | new | – | – | – |  |

### Metal 5

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `M5DEP` | Metal 5 aluminum stack | kept | [161 WTIAL5](https://sky130-process-tech.readthedocs.io/en/latest/steps/161-wtial5.html) | – | – |  |
| `M5` | **Metal 5 mask** | kept | [162 MM5](https://sky130-process-tech.readthedocs.io/en/latest/steps/162-mm5.html) | 98 | – |  |
| `M5E` | Metal 5 etch | kept | [163 MM5E](https://sky130-process-tech.readthedocs.io/en/latest/steps/163-mm5e.html) | – | – |  |

### Passivation and test

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `PASSOX` | Passivation oxide | changed | [164 NFUSOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/164-nfusox.html) | – | – | SKY130 lists this as the fuse oxide |
| `PASSNIT` | Passivation nitride | kept | [167 NTSD](https://sky130-process-tech.readthedocs.io/en/latest/steps/167-ntsd.html) | – | – |  |
| `PAD` | **Pad mask** | kept | [168 PDM](https://sky130-process-tech.readthedocs.io/en/latest/steps/168-pdm.html) | 95 | – |  |
| `PADE` | Pad etch | kept | [169 PDME](https://sky130-process-tech.readthedocs.io/en/latest/steps/169-pdme.html) | – | – |  |
| `ALLOY` | Final alloy anneal | kept | [170 ALLY](https://sky130-process-tech.readthedocs.io/en/latest/steps/170-ally.html) | – | 50 |  |
| `WAT` | Electrical test | kept | [171 HPETEST](https://sky130-process-tech.readthedocs.io/en/latest/steps/171-hpetest.html) | – | 51 |  |

### Fallback: 3.3 V threshold masks

If shared wells cannot meet the 3.3 V and the 5 to 10 V targets at once.

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `TN` | **3.3 V NMOS threshold mask** | changed | [14 LVTNM](https://sky130-process-tech.readthedocs.io/en/latest/steps/014-lvtnm.html) | 61 | 25 | GF180MCU has this mask |
| `TNI` | 3.3 V NMOS threshold implant | changed | [15 LVTNI](https://sky130-process-tech.readthedocs.io/en/latest/steps/015-lvtni.html) | – | 26 | Sets 3.3 V apart from 5 to 10 V |
| `TNS` | Resist strip | kept | [16 LVTNIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/016-lvtnis.html) | – | – |  |
| `TP` | **3.3 V PMOS threshold mask** | changed | [22 HVTPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/022-hvtpm.html) | 64 | 27 | GF180MCU has this mask |
| `TPI` | 3.3 V PMOS threshold implant | changed | [23 PCHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/023-pchi.html) | – | 28 | Sets 3.3 V apart from 5 to 10 V |
| `TPS` | Resist strip | kept | [25 PCHIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/025-pchis.html) | – | – |  |

### Fallback: own extension for 5 to 10 V PMOS

If the shared pocket makes 5 to 10 V PMOS leak or break down early.

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `HPLDD` | **5 to 10 V PMOS extension mask** | new | – | – | – | The other PMOS extension then needs a plate of its own as well |
| `HPLDDI` | 5 to 10 V PMOS extension implant, no pocket | new | – | – | – |  |
| `HPLDDS` | Resist strip | new | – | – | – |  |

### Optional: 20 V transistors

Motor drivers and other power uses. SKY130 shows one extra mask is enough.

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `DEW` | **Lightly doped well mask** | kept | [30 PWDEM](https://sky130-process-tech.readthedocs.io/en/latest/steps/030-pwdem.html) | – | – |  |
| `DEWI1` | First well implant | kept | [31 PWDEI1](https://sky130-process-tech.readthedocs.io/en/latest/steps/031-pwdei1.html) | – | – |  |
| `DEWI2` | Second well implant | kept | [32 PWDEI2](https://sky130-process-tech.readthedocs.io/en/latest/steps/032-pwdei2.html) | – | – |  |
| `DEWS` | Resist strip | kept | [33 PWDEIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/033-pwdeis.html) | – | – |  |

### Optional: Precision capacitors

Analog designs. GF180MCU rates its capacitors at 6.6 to 20 V, by type.

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `MIMD` | Capacitor insulator | kept | [135 CAPILD](https://sky130-process-tech.readthedocs.io/en/latest/steps/135-capild.html) | – | – |  |
| `MIMT` | Capacitor top plate | kept | [136 CAPTIW1](https://sky130-process-tech.readthedocs.io/en/latest/steps/136-captiw1.html) | – | – |  |
| `MIM` | **Capacitor mask** | kept | [137 CAPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/137-capm.html) | 92 | – |  |
| `MIME` | Capacitor etch | kept | [138 CAPME](https://sky130-process-tech.readthedocs.io/en/latest/steps/138-capme.html) | – | – |  |

### Optional: High-value resistors

Analog designs, in less area.

| Step | What it does | Status | SKY130 step | GF mask | Berkeley step | Note |
|---|---|---|---|---|---|---|
| `HRES` | **Resistor mask** | kept | [55 URPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/055-urpm.html) | 63 | – |  |
| `HRESI` | Resistor implant | kept | [56 UPRI](https://sky130-process-tech.readthedocs.io/en/latest/steps/056-upri.html) | – | – |  |
| `HRESS` | Resist strip | kept | [57 UPRIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/057-upris.html) | – | – |  |

### SKY130 steps we leave out

| What | Steps | Why |
|---|---|---|
| Threshold implant for all PMOS | [20 LVTPI](https://sky130-process-tech.readthedocs.io/en/latest/steps/020-lvtpi.html) | The well and pocket implants set thresholds |
| Second high-threshold implant | [24 PNCHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/024-pnchi.html) | The well implants set thresholds |
| SONOS flash memory | [35 TUNM](https://sky130-process-tech.readthedocs.io/en/latest/steps/035-tunm.html), [36 TUNARCE](https://sky130-process-tech.readthedocs.io/en/latest/steps/036-tunarce.html), [37 PTSI](https://sky130-process-tech.readthedocs.io/en/latest/steps/037-ptsi.html), [38 DEPI](https://sky130-process-tech.readthedocs.io/en/latest/steps/038-depi.html), [39 TUNME](https://sky130-process-tech.readthedocs.io/en/latest/steps/039-tunme.html), [40 ONO](https://sky130-process-tech.readthedocs.io/en/latest/steps/040-ono.html), [41 ONOM](https://sky130-process-tech.readthedocs.io/en/latest/steps/041-onom.html), [42 ONOME](https://sky130-process-tech.readthedocs.io/en/latest/steps/042-onome.html), [71 LDNTM](https://sky130-process-tech.readthedocs.io/en/latest/steps/071-ldntm.html), [72 LDASTI](https://sky130-process-tech.readthedocs.io/en/latest/steps/072-ldasti.html), [73 LDBHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/073-ldbhi.html), [74 LDASTIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/074-ldastis.html) | Possible later; patents need checking first |
| Extra channel implant in the thin-oxide window | [45 NCHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/045-nchi.html) | The well and pocket implants do this job |
| Gate pre-doping and other precision resistors | [49 RPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/049-rpm.html), [50 P1I](https://sky130-process-tech.readthedocs.io/en/latest/steps/050-p1i.html), [51 P1IS](https://sky130-process-tech.readthedocs.io/en/latest/steps/051-p1is.html), [52 RRPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/052-rrpm.html), [53 PRI](https://sky130-process-tech.readthedocs.io/en/latest/steps/053-pri.html), [54 PRIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/054-pris.html) | Source and drain implants dope the gates |
| Gate cap and nitride cut | [58 GATENIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/058-gatenit.html), [59 POC](https://sky130-process-tech.readthedocs.io/en/latest/steps/059-poc.html), [78 NPCM](https://sky130-process-tech.readthedocs.io/en/latest/steps/078-npcm.html), [79 NPCME](https://sky130-process-tech.readthedocs.io/en/latest/steps/079-npcme.html) | A capped gate cannot be silicided |
| Second P+ implant | [83 2PSDI](https://sky130-process-tech.readthedocs.io/en/latest/steps/083-2psdi.html) | One implant assumed |
| Second source and drain anneal | [92 RTAD2](https://sky130-process-tech.readthedocs.io/en/latest/steps/092-rtad2.html) | Would overheat the silicide |
| Local interconnect and contact-bottom silicide | [93 LICM1](https://sky130-process-tech.readthedocs.io/en/latest/steps/093-licm1.html), [94 LICM1E](https://sky130-process-tech.readthedocs.io/en/latest/steps/094-licm1e.html), [95 SACETCH](https://sky130-process-tech.readthedocs.io/en/latest/steps/095-sacetch.html), [96 ALLY1](https://sky130-process-tech.readthedocs.io/en/latest/steps/096-ally1.html), [97 TI/TIN1](https://sky130-process-tech.readthedocs.io/en/latest/steps/097-ti-tin1.html), [98 CSIL](https://sky130-process-tech.readthedocs.io/en/latest/steps/098-csil.html), [99 WDEP](https://sky130-process-tech.readthedocs.io/en/latest/steps/099-wdep.html), [100 WCMPLI](https://sky130-process-tech.readthedocs.io/en/latest/steps/100-wcmpli.html), [101 LITIN](https://sky130-process-tech.readthedocs.io/en/latest/steps/101-litin.html), [102 LI1M](https://sky130-process-tech.readthedocs.io/en/latest/steps/102-li1m.html), [103 LI1ME](https://sky130-process-tech.readthedocs.io/en/latest/steps/103-li1me.html), [104 LINIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/104-linit.html), [105 NILD2](https://sky130-process-tech.readthedocs.io/en/latest/steps/105-nild2.html), [106 CMPL](https://sky130-process-tech.readthedocs.io/en/latest/steps/106-cmpl.html) | Silicide and metal 1 do this job |
| Second capacitor level | [150 CAPILD2](https://sky130-process-tech.readthedocs.io/en/latest/steps/150-capild2.html), [151 CAPTIW2](https://sky130-process-tech.readthedocs.io/en/latest/steps/151-captiw2.html), [152 CAP2M](https://sky130-process-tech.readthedocs.io/en/latest/steps/152-cap2m.html), [153 CAP2ME](https://sky130-process-tech.readthedocs.io/en/latest/steps/153-cap2me.html) | One capacitor option is enough at first |
| Nitride seal | [165 NSM](https://sky130-process-tech.readthedocs.io/en/latest/steps/165-nsm.html), [166 NSME](https://sky130-process-tech.readthedocs.io/en/latest/steps/166-nsme.html) | Pads are opened in a single step |

### GF180MCU masks we leave out

| Mask | Purpose | Why |
|---|---|---|
| 11 | Planarization Aid | Planarization aid. We hope to polish without it |
| 2E | MTP Cell Implant | For a type of memory we do not plan |
| 67 | ESD implant | Optional protection implant |
| 9Z | POLY FUSE Window | Optional fuse |
| 9E | Metal5 | Only with six or more metals |
| 9D | Via5 | Only with six or more metals |
| 99 | Bond opening and Passivation opening | Optional bumping |
| 9A | Metal FuseWindow (Optional) | Optional fuse |

<!-- END GENERATED FLOW -->

```bash
python3 models/process_flow.py          # summary and tool visits
python3 models/process_flow.py --write  # refresh the tables above
```
