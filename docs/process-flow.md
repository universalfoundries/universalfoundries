# Our Process Flow: A First Draft

> **Status: Draft for critique (24 December 2026).** A step list for our own open 180 nm process, from [`models/process_flow.json`](../models/process_flow.json). It was drafted by AI from public sources, and nobody with fab experience has checked it. It is a list of steps, not a recipe: it gives no doses, temperatures or times.

We plan to develop our own process in the 130–180 nm class and publish all of it: steps, recipes, measurements and failures. This draft starts at 180 nm. It gives us something to simulate, cost and argue about.

## What we found

1. **The draft has 128 steps and 24 masks,** with five layers of aluminum wiring. Our cost model already assumed 24 masks.
2. **SKY130 is a good guide to the order of steps, but not a base we can simply enlarge.** Its transistors and contacts are built differently. Of our steps, 88 match its kind of step, 21 change it and 19 are new.
3. **Tool types matter more than we had shown.** We had counted "ion implanters" as one kind of tool. The flow needs three.
4. **The total stays at 82 tools and the budget does not move,** as long as our high-energy implanters can also run high-current work.
5. **Public sources give us the order of steps and some targets, but few recipes.** Finding the rest is the main work.

## What we are learning from

| Source | What it gives us | What it does not |
|---|---|---|
| [SKY130 Process Technology](https://sky130-process-tech.readthedocs.io/), by Tim 'mithro' Ansell (Apache 2.0) | All 171 steps of a real 130 nm process on 200 mm wafers, with tool types and sources. It separates what is public, typical and inferred | Recipes, which are not public. The site warns that AI was used |
| [GF180MCU mask list](https://gf180mcu-pdk.readthedocs.io/en/latest/physical_verification/design_manual/drm_04_3.html), GlobalFoundries | The numbered masks of a real 180 nm process, including a silicide block | The order of steps, or recipes |
| [Berkeley baseline report IV](https://nanolab.berkeley.edu/public/process/baseline/reports/baselinerptIV.pdf), 2005 | A working 0.35 µm process **with its implant doses and energies**, process logs and test results. [Later reports](https://nanolab.berkeley.edu/public/process/baseline/baseline.shtml) continue the series | 180 nm. Its values are a starting point for simulation, not for our wafers |
| [SKY130 measured data](https://github.com/google/skywater-pdk-sky130-raw-data) | Transistor measurements from real silicon, to check our simulations against | How the wafers were made |
| [IHP's open design kit](https://github.com/IHP-GmbH/IHP-Open-PDK) | A second 130 nm process to compare design rules with | Not studied yet |

**The GlobalFoundries list is a useful check.** With five metals, and without the optional and memory-only masks, it also comes to 24. But the masks are not the same. It has one to help polish the trench fill, and separate ones for transistor thresholds. We have more for source and drain extensions.

**Rules for what we borrow:** use only sources that were published on purpose, never leaked foundry documents ([`SCOPE.md`](../SCOPE.md)). Credit and link instead of copying. Being public does not make a method free to use, so patents need a proper check before we settle a step.

## How our flow differs from SKY130

| | SKY130, as Tim's site reads it | Our draft |
|---|---|---|
| Silicide, which lowers resistance | Only at the bottom of contacts (inferred) | On gates, sources and drains |
| PMOS gate | Probably n+ (inferred) | p+ |
| Lowest wiring layer | An extra titanium nitride layer | None; contacts go straight to metal 1 |
| Threshold options | Several | One per transistor type |
| Flash memory, 16–20 V devices, capacitors, precision resistors | Included | Left out for now |

Leaving the extras out makes the first version easier to get working. Each can return later as an optional module. Capacitors are the likeliest first addition, because analog designers need them.

## What it means for the tools

| Tool | Before | Now | Visits per wafer |
|---|---:|---:|---:|
| Medium-current implanter | | 2 | 8 |
| High-current implanter | 5, not split by type | 1 | 4 |
| High-energy implanter | | 2 | 3 |
| General insulator deposition | 6, not split by type | 3 | 10 |
| Gap-fill oxide deposition (HDP-CVD) | | 3 | 6 |

- **One high-current implanter has no twin.** We rely on buying high-energy implanters that also reach high doses. [SkyWater lists one](https://sky130-process-tech.readthedocs.io/en/latest/machines/high-energy-implanter.html) covering 10 to 3,000 keV and doses up to 5×10¹⁵ per cm². If we cannot find that type, we need a sixth implanter, at roughly $1–3M installed.
- **Prices are the old allowance, divided up.** We have no new price evidence, so we need broker quotes for each type.
- **Coarser scanners now do more.** The draft puts 13 masks on i-line scanners and 11 on KrF. That makes the i-line field-size risk in [`used-tool-fab.md`](used-tool-fab.md) more important.
- **One tool may be missing.** Tim's site expects a single-wafer spin tool to clean the back of the wafer. We assume a wet bench for now.

Halo implants are usually split into several tilted passes, so they take longer than one visit suggests. The counts also leave out monitor wafers and rework.

## Going to 130 nm later

SKY130 shows that a 130 nm-class process can use aluminum wiring, KrF scanners and 200 mm wafers, with no copper line. So the tools we buy for 180 nm could take us there. Most of the change would be in:

- **Lithography:** tighter gates, contacts and lower metals, and masks with more correction.
- **Transistors:** thinner gate oxide, shallower extensions and new implants.
- **Silicide:** cobalt, since titanium silicide becomes hard to form on narrow gates.

This argues for choosing 180 nm steps that also work at 130 nm when the cost is similar.

## Decisions to make

1. **Which voltages?** The draft assumes 1.8 V cores and 3.3 V I/O. GF180MCU uses 3.3 V and 5 or 6 V. Matching it would help designs move to a partner fab, but gives slower, larger logic.
2. **Cobalt or titanium silicide?** Cobalt suits 130 nm. Titanium is older and simpler.
3. **How do we add nitrogen to the thin gate oxide?** It keeps boron in the p+ gate from leaking through.
4. **Do we need a mask to help polish the trench fill?** GlobalFoundries has one; our draft does not.
5. **Do capacitors belong in the first version?** They would add at least one mask.

## What to do next

1. **Ask Tim** which parts of the SKY130 site he trusts least, and to look over this draft.
2. **Have a process engineer** mark what is missing or out of order.
3. **Simulate the transistors,** first reproducing Berkeley's published 0.35 µm results, then moving to 180 nm.
4. **Turn unknown steps into experiments.** Silicide, the PMOS extension and the gate oxide come first, because nothing in SKY130 covers them for us. See [`experiments.md`](experiments.md).

## The full flow

**Status** compares each step with SKY130. "Kept" means the same kind of step, not the same recipe. Mask steps are in **bold**. Links go to Tim's page for each step. Tool visits are our estimates.

<!-- BEGIN GENERATED FLOW -->

### Isolation

| Step | What it does | Status | SKY130 step | Tools | Note |
|---|---|---|---|---|---|
| `START` | Starting wafer and first clean | kept | [1 SMAT](https://sky130-process-tech.readthedocs.io/en/latest/steps/001-smat.html) | Wet bench |  |
| `PADOX` | Pad oxide | kept | [2 BOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/002-box.html) | Wet bench, Furnace tube |  |
| `ISONIT` | Isolation nitride | kept | [3 ISONIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/003-isonit.html) | Furnace tube |  |
| `STI` | **Active area mask** | kept | [4 FOM](https://sky130-process-tech.readthedocs.io/en/latest/steps/004-fom.html) | Coat and develop track, KrF scanner |  |
| `STINE` | Nitride etch | kept | [5 STINITE](https://sky130-process-tech.readthedocs.io/en/latest/steps/005-stinite.html) | Dry etcher |  |
| `STIE` | Trench etch | kept | [6 STIE](https://sky130-process-tech.readthedocs.io/en/latest/steps/006-stie.html) | Dry etcher, Resist strip, Wet bench |  |
| `LINER` | Trench liner oxide | kept | [10 LINOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/010-linox.html) | Wet bench, Furnace tube |  |
| `STIFILL` | Trench fill and densify | kept | [11 FILOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/011-filox.html) | Gap-fill oxide deposition, Furnace tube |  |
| `STICMP` | Polish fill down to nitride | kept | [12 CMPNIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/012-cmpnit.html) | Polisher |  |
| `NITSTRIP` | Nitride strip | kept | [13 NS19](https://sky130-process-tech.readthedocs.io/en/latest/steps/013-ns19.html) | Wet bench |  |
| `SACOX` | Sacrificial oxide | new | – | Wet bench, Furnace tube | SKY130's step list has none; its pages leave open what screens the well implants |

### Wells

| Step | What it does | Status | SKY130 step | Tools | Note |
|---|---|---|---|---|---|
| `DNW` | **Deep N-well mask** | changed | [7 DNM](https://sky130-process-tech.readthedocs.io/en/latest/steps/007-dnm.html) | Coat and develop track, i-line scanner, full field | Moved after the trench fill, next to the other wells |
| `DNWI` | Deep N-well implant | changed | [8 DNI](https://sky130-process-tech.readthedocs.io/en/latest/steps/008-dni.html) | High-energy implanter | Moved with its mask |
| `DNWS` | Resist strip | changed | [9 DNIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/009-dnis.html) | Resist strip, Wet bench | Moved with its mask |
| `NW` | **N-well mask** | kept | [17 NWM](https://sky130-process-tech.readthedocs.io/en/latest/steps/017-nwm.html) | Coat and develop track, i-line scanner, full field |  |
| `NWI1` | N-well implant, deep | kept | [18 NWI](https://sky130-process-tech.readthedocs.io/en/latest/steps/018-nwi.html) | High-energy implanter |  |
| `NWI2` | N-well implant, shallow | changed | [19 NWI2](https://sky130-process-tech.readthedocs.io/en/latest/steps/019-nwi2.html) | Medium-current implanter | We assume a medium-current tool; the site lists either type |
| `PVT` | PMOS threshold implant | changed | [20 LVTPI](https://sky130-process-tech.readthedocs.io/en/latest/steps/020-lvtpi.html), [23 PCHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/023-pchi.html) | Medium-current implanter | One threshold option, through the N-well mask |
| `NWS` | Resist strip | kept | [21 LVTPIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/021-lvtpis.html) | Resist strip, Wet bench |  |
| `PW` | **P-well mask** | kept | [26 PWBM](https://sky130-process-tech.readthedocs.io/en/latest/steps/026-pwbm.html) | Coat and develop track, i-line scanner, full field |  |
| `PWI1` | P-well implant, deep | kept | [27 PWI](https://sky130-process-tech.readthedocs.io/en/latest/steps/027-pwi.html) | High-energy implanter |  |
| `PWI2` | P-well implant, shallow | changed | [28 PWI2](https://sky130-process-tech.readthedocs.io/en/latest/steps/028-pwi2.html) | Medium-current implanter | We assume a medium-current tool; the site lists either type |
| `NVT` | NMOS threshold implant | changed | [15 LVTNI](https://sky130-process-tech.readthedocs.io/en/latest/steps/015-lvtni.html) | Medium-current implanter | Through the P-well mask, so no separate low-threshold mask |
| `PWS` | Resist strip | kept | [29 PWIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/029-pwis.html) | Resist strip, Wet bench |  |
| `WELLRTA` | Well anneal | kept | [34 RTAI](https://sky130-process-tech.readthedocs.io/en/latest/steps/034-rtai.html) | Wet bench, Rapid heating |  |

### Gate

| Step | What it does | Status | SKY130 step | Tools | Note |
|---|---|---|---|---|---|
| `TKOX` | Thick gate oxide, for I/O transistors | kept | [43 GOX100](https://sky130-process-tech.readthedocs.io/en/latest/steps/043-gox100.html) | Wet bench, Furnace tube |  |
| `TGO` | **Thick oxide mask** | kept | [44 LVOM](https://sky130-process-tech.readthedocs.io/en/latest/steps/044-lvom.html) | Coat and develop track, i-line scanner, full field |  |
| `TGOE` | Remove thick oxide from core areas | kept | [46 GOXETCH](https://sky130-process-tech.readthedocs.io/en/latest/steps/046-goxetch.html) | Wet bench, Resist strip |  |
| `TNOX` | Thin gate oxide, for core transistors | changed | [47 LVGOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/047-lvgox.html) | Wet bench, Furnace tube | Probably needs nitrogen to stop boron from the p+ gates; method open |
| `POLY` | Undoped silicon gate film | kept | [48 SAGD](https://sky130-process-tech.readthedocs.io/en/latest/steps/048-sagd.html) | Furnace tube |  |
| `BFR` | Backside film removal | kept | [60 BFR](https://sky130-process-tech.readthedocs.io/en/latest/steps/060-bfr.html) | Wet bench | The site expects a single-wafer spin tool, which our tool list lacks |
| `GATE` | **Gate mask** | kept | [61 P1M](https://sky130-process-tech.readthedocs.io/en/latest/steps/061-p1m.html) | Coat and develop track, KrF scanner |  |
| `GATEE` | Gate etch | changed | [62 P1ME](https://sky130-process-tech.readthedocs.io/en/latest/steps/062-p1me.html) | Dry etcher, Resist strip, Wet bench | No nitride cap on the gate, because silicide must form there |
| `REOX` | Gate re-oxidation | kept | [63 IOX45](https://sky130-process-tech.readthedocs.io/en/latest/steps/063-iox45.html) | Wet bench, Furnace tube |  |

### Source and drain

| Step | What it does | Status | SKY130 step | Tools | Note |
|---|---|---|---|---|---|
| `NLDD` | **Core NMOS extension mask** | kept | [64 NTM](https://sky130-process-tech.readthedocs.io/en/latest/steps/064-ntm.html) | Coat and develop track, i-line scanner, full field |  |
| `NLDDI` | Arsenic extension implant | kept | [65 ASTI](https://sky130-process-tech.readthedocs.io/en/latest/steps/065-asti.html) | High-current implanter |  |
| `NHALO` | Boron halo implant | kept | [66 BHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/066-bhi.html) | Medium-current implanter |  |
| `NLDDS` | Resist strip | kept | [67 ASTIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/067-astis.html) | Resist strip, Wet bench |  |
| `PLDD` | **Core PMOS extension mask** | new | – | Coat and develop track, i-line scanner, full field | SKY130 publishes no such mask; how it forms this region is open |
| `PLDDI` | Boron extension implant | new | – | High-current implanter |  |
| `PHALO` | PMOS halo implant | new | – | Medium-current implanter |  |
| `PLDDS` | Resist strip | new | – | Resist strip, Wet bench |  |
| `HNLDD` | **I/O NMOS extension mask** | kept | [68 HVNTM](https://sky130-process-tech.readthedocs.io/en/latest/steps/068-hvntm.html) | Coat and develop track, i-line scanner, full field |  |
| `HNLDDI` | I/O NMOS extension implant | kept | [69 HVASTI](https://sky130-process-tech.readthedocs.io/en/latest/steps/069-hvasti.html) | Medium-current implanter |  |
| `HNLDDS` | Resist strip | kept | [70 HVASTIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/070-hvastis.html) | Resist strip, Wet bench |  |
| `HPLDD` | **I/O PMOS extension mask** | new | – | Coat and develop track, i-line scanner, full field |  |
| `HPLDDI` | I/O PMOS extension implant | new | – | Medium-current implanter |  |
| `HPLDDS` | Resist strip | new | – | Resist strip, Wet bench |  |
| `TIPRTA` | Extension anneal | kept | [75 TIPRTAD](https://sky130-process-tech.readthedocs.io/en/latest/steps/075-tiprtad.html) | Wet bench, Rapid heating |  |
| `SPOX` | Spacer liner oxide | changed | [80 SPOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/080-spox.html) | General insulator deposition | Moved before the nitride, as a liner |
| `SPNIT` | Spacer nitride | kept | [76 SPNIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/076-spnit.html) | Furnace tube |  |
| `SPE` | Spacer etch | kept | [77 SPE](https://sky130-process-tech.readthedocs.io/en/latest/steps/077-spe.html) | Dry etcher, Wet bench |  |
| `NSD` | **N+ source and drain mask** | changed | [85 NSDM](https://sky130-process-tech.readthedocs.io/en/latest/steps/085-nsdm.html) | Coat and develop track, i-line scanner, full field | Also dopes the NMOS gates |
| `NSDI` | N+ implant | changed | [86 NSDI](https://sky130-process-tech.readthedocs.io/en/latest/steps/086-nsdi.html) | High-current implanter | Also dopes the NMOS gates |
| `NSDS` | Resist strip | kept | [87 NSDIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/087-nsdis.html) | Resist strip, Wet bench |  |
| `PSD` | **P+ source and drain mask** | changed | [81 PSDM](https://sky130-process-tech.readthedocs.io/en/latest/steps/081-psdm.html) | Coat and develop track, i-line scanner, full field | Also dopes the PMOS gates, giving p+ gates |
| `PSDI` | P+ implant | changed | [82 PSDI](https://sky130-process-tech.readthedocs.io/en/latest/steps/082-psdi.html) | High-current implanter | Also dopes the PMOS gates; one implant, not two |
| `PSDS` | Resist strip | kept | [84 PDIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/084-pdis.html) | Resist strip, Wet bench |  |
| `SDRTA` | Source and drain anneal | kept | [88 RTAD](https://sky130-process-tech.readthedocs.io/en/latest/steps/088-rtad.html) | Wet bench, Rapid heating |  |

### Silicide

| Step | What it does | Status | SKY130 step | Tools | Note |
|---|---|---|---|---|---|
| `SABOX` | Silicide-block oxide | new | – | General insulator deposition |  |
| `SAB` | **Silicide block mask** | new | – | Coat and develop track, i-line scanner, full field | Leaves resistors and protection devices without silicide |
| `SABE` | Silicide-block etch | new | – | Dry etcher, Resist strip, Wet bench |  |
| `SALMET` | Cobalt or titanium deposition | new | – | Wet bench, Metal deposition |  |
| `SALR1` | First silicide anneal | new | – | Rapid heating |  |
| `SALWET` | Strip unreacted metal | new | – | Wet bench |  |
| `SALR2` | Second silicide anneal | new | – | Rapid heating |  |

### Contact

| Step | What it does | Status | SKY130 step | Tools | Note |
|---|---|---|---|---|---|
| `CESL` | Contact etch-stop nitride | new | – | General insulator deposition |  |
| `PMD` | First insulator, doped oxide | changed | [89 PSG](https://sky130-process-tech.readthedocs.io/en/latest/steps/089-psg.html) | Gap-fill oxide deposition | Heat after this point is limited by the silicide |
| `PMDCMP` | Polish first insulator | changed | [90 CMPP](https://sky130-process-tech.readthedocs.io/en/latest/steps/090-cmpp.html) | Polisher | Stops in the oxide, with no gate cap to stop on |
| `PMDCAP` | Cap oxide | kept | [91 NCAPOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/091-ncapox.html) | General insulator deposition |  |
| `CONT` | **Contact mask** | changed | [107 CTM1](https://sky130-process-tech.readthedocs.io/en/latest/steps/107-ctm1.html) | Coat and develop track, KrF scanner | Lands on silicide, not on a local wiring layer |
| `CONTE` | Contact etch | changed | [108 CTME](https://sky130-process-tech.readthedocs.io/en/latest/steps/108-ctme.html) | Dry etcher, Resist strip, Wet bench | Deeper than in SKY130, with an etch stop |
| `CONTB` | Contact liner | changed | [109 TIN2](https://sky130-process-tech.readthedocs.io/en/latest/steps/109-tin2.html) | Wet bench, Metal deposition | Lands on silicide |
| `CONTW` | Tungsten fill | kept | [110 WDEP2](https://sky130-process-tech.readthedocs.io/en/latest/steps/110-wdep2.html) | Tungsten deposition |  |
| `CONTCMP` | Tungsten polish | kept | [111 WCMP2](https://sky130-process-tech.readthedocs.io/en/latest/steps/111-wcmp2.html) | Polisher |  |

### Metal 1

| Step | What it does | Status | SKY130 step | Tools | Note |
|---|---|---|---|---|---|
| `M1DEP` | Metal 1 aluminum stack | kept | [112 TIAL6](https://sky130-process-tech.readthedocs.io/en/latest/steps/112-tial6.html) | Metal deposition |  |
| `M1` | **Metal 1 mask** | kept | [113 MM1](https://sky130-process-tech.readthedocs.io/en/latest/steps/113-mm1.html) | Coat and develop track, KrF scanner |  |
| `M1E` | Metal 1 etch | kept | [114 MM1E](https://sky130-process-tech.readthedocs.io/en/latest/steps/114-mm1e.html) | Dry etcher, Resist strip, Wet bench |  |
| `ILD1` | Insulator over metal 1 | kept | [115 NILD3](https://sky130-process-tech.readthedocs.io/en/latest/steps/115-nild3.html) | Gap-fill oxide deposition |  |
| `ILD1CMP` | Polish insulator | kept | [116 CMPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/116-cmpm.html) | Polisher |  |
| `ILD1CAP` | Cap oxide | kept | [117 NCAPOX3](https://sky130-process-tech.readthedocs.io/en/latest/steps/117-ncapox3.html) | General insulator deposition |  |
| `V1` | **Via 1 mask** | kept | [118 VIM](https://sky130-process-tech.readthedocs.io/en/latest/steps/118-vim.html) | Coat and develop track, KrF scanner |  |
| `V1E` | Via 1 etch | kept | [119 VIME](https://sky130-process-tech.readthedocs.io/en/latest/steps/119-vime.html) | Dry etcher, Resist strip, Wet bench |  |
| `V1B` | Via liner | kept | [120 TIN3](https://sky130-process-tech.readthedocs.io/en/latest/steps/120-tin3.html) | Metal deposition |  |
| `V1W` | Tungsten fill | kept | [121 WDEP3](https://sky130-process-tech.readthedocs.io/en/latest/steps/121-wdep3.html) | Tungsten deposition |  |
| `V1CMP` | Tungsten polish | kept | [122 WCMP3](https://sky130-process-tech.readthedocs.io/en/latest/steps/122-wcmp3.html) | Polisher |  |

### Metal 2

| Step | What it does | Status | SKY130 step | Tools | Note |
|---|---|---|---|---|---|
| `M2DEP` | Metal 2 aluminum stack | kept | [123 TIAL12](https://sky130-process-tech.readthedocs.io/en/latest/steps/123-tial12.html) | Metal deposition |  |
| `M2` | **Metal 2 mask** | kept | [124 MM2](https://sky130-process-tech.readthedocs.io/en/latest/steps/124-mm2.html) | Coat and develop track, KrF scanner |  |
| `M2E` | Metal 2 etch | kept | [125 MM2E](https://sky130-process-tech.readthedocs.io/en/latest/steps/125-mm2e.html) | Dry etcher, Resist strip, Wet bench |  |
| `ILD2` | Insulator over metal 2 | kept | [126 NILD4](https://sky130-process-tech.readthedocs.io/en/latest/steps/126-nild4.html) | Gap-fill oxide deposition |  |
| `ILD2CMP` | Polish insulator | kept | [127 CMPM2](https://sky130-process-tech.readthedocs.io/en/latest/steps/127-cmpm2.html) | Polisher |  |
| `ILD2CAP` | Cap oxide | kept | [128 NCAPOX4](https://sky130-process-tech.readthedocs.io/en/latest/steps/128-ncapox4.html) | General insulator deposition |  |
| `V2` | **Via 2 mask** | kept | [129 VIM2](https://sky130-process-tech.readthedocs.io/en/latest/steps/129-vim2.html) | Coat and develop track, KrF scanner |  |
| `V2E` | Via 2 etch | kept | [130 VIM2E](https://sky130-process-tech.readthedocs.io/en/latest/steps/130-vim2e.html) | Dry etcher, Resist strip, Wet bench |  |
| `V2B` | Via liner | kept | [131 TIN4](https://sky130-process-tech.readthedocs.io/en/latest/steps/131-tin4.html) | Metal deposition |  |
| `V2W` | Tungsten fill | kept | [132 WDEP4](https://sky130-process-tech.readthedocs.io/en/latest/steps/132-wdep4.html) | Tungsten deposition |  |
| `V2CMP` | Tungsten polish | kept | [133 WCMP4](https://sky130-process-tech.readthedocs.io/en/latest/steps/133-wcmp4.html) | Polisher |  |

### Metal 3

| Step | What it does | Status | SKY130 step | Tools | Note |
|---|---|---|---|---|---|
| `M3DEP` | Metal 3 aluminum stack | kept | [134 WTIAL3](https://sky130-process-tech.readthedocs.io/en/latest/steps/134-wtial3.html) | Metal deposition |  |
| `M3` | **Metal 3 mask** | kept | [139 MM3](https://sky130-process-tech.readthedocs.io/en/latest/steps/139-mm3.html) | Coat and develop track, KrF scanner |  |
| `M3E` | Metal 3 etch | kept | [140 MM3E](https://sky130-process-tech.readthedocs.io/en/latest/steps/140-mm3e.html) | Dry etcher, Resist strip, Wet bench |  |
| `ILD3` | Insulator over metal 3 | kept | [141 NILD5](https://sky130-process-tech.readthedocs.io/en/latest/steps/141-nild5.html) | Gap-fill oxide deposition |  |
| `ILD3CMP` | Polish insulator | kept | [142 CMPM3](https://sky130-process-tech.readthedocs.io/en/latest/steps/142-cmpm3.html) | Polisher |  |
| `ILD3CAP` | Cap oxide | kept | [143 NCAPOX5](https://sky130-process-tech.readthedocs.io/en/latest/steps/143-ncapox5.html) | General insulator deposition |  |
| `V3` | **Via 3 mask** | kept | [144 VIM3](https://sky130-process-tech.readthedocs.io/en/latest/steps/144-vim3.html) | Coat and develop track, KrF scanner |  |
| `V3E` | Via 3 etch | kept | [145 VIM3E](https://sky130-process-tech.readthedocs.io/en/latest/steps/145-vim3e.html) | Dry etcher, Resist strip, Wet bench |  |
| `V3B` | Via liner | kept | [146 TIN5](https://sky130-process-tech.readthedocs.io/en/latest/steps/146-tin5.html) | Metal deposition |  |
| `V3W` | Tungsten fill | kept | [147 WDEP5](https://sky130-process-tech.readthedocs.io/en/latest/steps/147-wdep5.html) | Tungsten deposition |  |
| `V3CMP` | Tungsten polish | kept | [148 WCMP5](https://sky130-process-tech.readthedocs.io/en/latest/steps/148-wcmp5.html) | Polisher |  |

### Metal 4

| Step | What it does | Status | SKY130 step | Tools | Note |
|---|---|---|---|---|---|
| `M4DEP` | Metal 4 aluminum stack | kept | [149 WTIAL4](https://sky130-process-tech.readthedocs.io/en/latest/steps/149-wtial4.html) | Metal deposition |  |
| `M4` | **Metal 4 mask** | kept | [154 MM4](https://sky130-process-tech.readthedocs.io/en/latest/steps/154-mm4.html) | Coat and develop track, KrF scanner |  |
| `M4E` | Metal 4 etch | kept | [155 MM4E](https://sky130-process-tech.readthedocs.io/en/latest/steps/155-mm4e.html) | Dry etcher, Resist strip, Wet bench |  |
| `ILD4` | Insulator over metal 4 | kept | [156 NILD6](https://sky130-process-tech.readthedocs.io/en/latest/steps/156-nild6.html) | Gap-fill oxide deposition |  |
| `ILD4CMP` | Polish insulator | kept | [157 CMPM4](https://sky130-process-tech.readthedocs.io/en/latest/steps/157-cmpm4.html) | Polisher |  |
| `ILD4CAP` | Cap oxide | kept | [158 NCAPOX6](https://sky130-process-tech.readthedocs.io/en/latest/steps/158-ncapox6.html) | General insulator deposition |  |
| `V4` | **Via 4 mask** | changed | [159 VIM4](https://sky130-process-tech.readthedocs.io/en/latest/steps/159-vim4.html) | Coat and develop track, KrF scanner | Small tungsten-filled via; SKY130 uses a wide one filled by metal 5 |
| `V4E` | Via 4 etch | kept | [160 VIM4E](https://sky130-process-tech.readthedocs.io/en/latest/steps/160-vim4e.html) | Dry etcher, Resist strip, Wet bench |  |
| `V4B` | Via liner | new | – | Metal deposition |  |
| `V4W` | Tungsten fill | new | – | Tungsten deposition |  |
| `V4CMP` | Tungsten polish | new | – | Polisher |  |

### Metal 5

| Step | What it does | Status | SKY130 step | Tools | Note |
|---|---|---|---|---|---|
| `M5DEP` | Metal 5 aluminum stack | kept | [161 WTIAL5](https://sky130-process-tech.readthedocs.io/en/latest/steps/161-wtial5.html) | Metal deposition |  |
| `M5` | **Metal 5 mask** | kept | [162 MM5](https://sky130-process-tech.readthedocs.io/en/latest/steps/162-mm5.html) | Coat and develop track, i-line scanner, full field |  |
| `M5E` | Metal 5 etch | kept | [163 MM5E](https://sky130-process-tech.readthedocs.io/en/latest/steps/163-mm5e.html) | Dry etcher, Resist strip, Wet bench |  |

### Passivation and test

| Step | What it does | Status | SKY130 step | Tools | Note |
|---|---|---|---|---|---|
| `PASSOX` | Passivation oxide | changed | [164 NFUSOX](https://sky130-process-tech.readthedocs.io/en/latest/steps/164-nfusox.html) | General insulator deposition | SKY130 lists this as the fuse oxide |
| `PASSNIT` | Passivation nitride | kept | [167 NTSD](https://sky130-process-tech.readthedocs.io/en/latest/steps/167-ntsd.html) | General insulator deposition |  |
| `PAD` | **Pad mask** | kept | [168 PDM](https://sky130-process-tech.readthedocs.io/en/latest/steps/168-pdm.html) | Coat and develop track, i-line scanner, full field |  |
| `PADE` | Pad etch | kept | [169 PDME](https://sky130-process-tech.readthedocs.io/en/latest/steps/169-pdme.html) | Dry etcher, Resist strip, Wet bench |  |
| `ALLOY` | Final alloy anneal | kept | [170 ALLY](https://sky130-process-tech.readthedocs.io/en/latest/steps/170-ally.html) | Furnace tube |  |
| `WAT` | Electrical test | kept | [171 HPETEST](https://sky130-process-tech.readthedocs.io/en/latest/steps/171-hpetest.html) | Electrical test |  |

### SKY130 steps we leave out

| What | Steps | Why |
|---|---|---|
| Separate low- and high-threshold masks | [14 LVTNM](https://sky130-process-tech.readthedocs.io/en/latest/steps/014-lvtnm.html), [16 LVTNIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/016-lvtnis.html), [22 HVTPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/022-hvtpm.html), [24 PNCHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/024-pnchi.html), [25 PCHIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/025-pchis.html) | Start with one threshold per transistor type |
| Drain-extended 16–20 V devices | [30 PWDEM](https://sky130-process-tech.readthedocs.io/en/latest/steps/030-pwdem.html), [31 PWDEI1](https://sky130-process-tech.readthedocs.io/en/latest/steps/031-pwdei1.html), [32 PWDEI2](https://sky130-process-tech.readthedocs.io/en/latest/steps/032-pwdei2.html), [33 PWDEIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/033-pwdeis.html) | Optional module, later |
| SONOS flash memory | [35 TUNM](https://sky130-process-tech.readthedocs.io/en/latest/steps/035-tunm.html), [36 TUNARCE](https://sky130-process-tech.readthedocs.io/en/latest/steps/036-tunarce.html), [37 PTSI](https://sky130-process-tech.readthedocs.io/en/latest/steps/037-ptsi.html), [38 DEPI](https://sky130-process-tech.readthedocs.io/en/latest/steps/038-depi.html), [39 TUNME](https://sky130-process-tech.readthedocs.io/en/latest/steps/039-tunme.html), [40 ONO](https://sky130-process-tech.readthedocs.io/en/latest/steps/040-ono.html), [41 ONOM](https://sky130-process-tech.readthedocs.io/en/latest/steps/041-onom.html), [42 ONOME](https://sky130-process-tech.readthedocs.io/en/latest/steps/042-onome.html), [71 LDNTM](https://sky130-process-tech.readthedocs.io/en/latest/steps/071-ldntm.html), [72 LDASTI](https://sky130-process-tech.readthedocs.io/en/latest/steps/072-ldasti.html), [73 LDBHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/073-ldbhi.html), [74 LDASTIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/074-ldastis.html) | Optional module, later; patents need checking first |
| Extra channel implant in the thin-oxide window | [45 NCHI](https://sky130-process-tech.readthedocs.io/en/latest/steps/045-nchi.html) | The well-mask implants set the threshold |
| Gate pre-doping and precision resistors | [49 RPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/049-rpm.html), [50 P1I](https://sky130-process-tech.readthedocs.io/en/latest/steps/050-p1i.html), [51 P1IS](https://sky130-process-tech.readthedocs.io/en/latest/steps/051-p1is.html), [52 RRPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/052-rrpm.html), [53 PRI](https://sky130-process-tech.readthedocs.io/en/latest/steps/053-pri.html), [54 PRIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/054-pris.html), [55 URPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/055-urpm.html), [56 UPRI](https://sky130-process-tech.readthedocs.io/en/latest/steps/056-upri.html), [57 UPRIS](https://sky130-process-tech.readthedocs.io/en/latest/steps/057-upris.html) | Source and drain implants dope the gates; resistors use the silicide block |
| Gate cap and nitride cut | [58 GATENIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/058-gatenit.html), [59 POC](https://sky130-process-tech.readthedocs.io/en/latest/steps/059-poc.html), [78 NPCM](https://sky130-process-tech.readthedocs.io/en/latest/steps/078-npcm.html), [79 NPCME](https://sky130-process-tech.readthedocs.io/en/latest/steps/079-npcme.html) | A capped gate cannot be silicided |
| Second P+ implant | [83 2PSDI](https://sky130-process-tech.readthedocs.io/en/latest/steps/083-2psdi.html) | One implant assumed |
| Second source and drain anneal | [92 RTAD2](https://sky130-process-tech.readthedocs.io/en/latest/steps/092-rtad2.html) | Would overheat the silicide |
| Local interconnect and contact-bottom silicide | [93 LICM1](https://sky130-process-tech.readthedocs.io/en/latest/steps/093-licm1.html), [94 LICM1E](https://sky130-process-tech.readthedocs.io/en/latest/steps/094-licm1e.html), [95 SACETCH](https://sky130-process-tech.readthedocs.io/en/latest/steps/095-sacetch.html), [96 ALLY1](https://sky130-process-tech.readthedocs.io/en/latest/steps/096-ally1.html), [97 TI/TIN1](https://sky130-process-tech.readthedocs.io/en/latest/steps/097-ti-tin1.html), [98 CSIL](https://sky130-process-tech.readthedocs.io/en/latest/steps/098-csil.html), [99 WDEP](https://sky130-process-tech.readthedocs.io/en/latest/steps/099-wdep.html), [100 WCMPLI](https://sky130-process-tech.readthedocs.io/en/latest/steps/100-wcmpli.html), [101 LITIN](https://sky130-process-tech.readthedocs.io/en/latest/steps/101-litin.html), [102 LI1M](https://sky130-process-tech.readthedocs.io/en/latest/steps/102-li1m.html), [103 LI1ME](https://sky130-process-tech.readthedocs.io/en/latest/steps/103-li1me.html), [104 LINIT](https://sky130-process-tech.readthedocs.io/en/latest/steps/104-linit.html), [105 NILD2](https://sky130-process-tech.readthedocs.io/en/latest/steps/105-nild2.html), [106 CMPL](https://sky130-process-tech.readthedocs.io/en/latest/steps/106-cmpl.html) | Silicide and metal 1 do this job |
| Two MiM capacitors | [135 CAPILD](https://sky130-process-tech.readthedocs.io/en/latest/steps/135-capild.html), [136 CAPTIW1](https://sky130-process-tech.readthedocs.io/en/latest/steps/136-captiw1.html), [137 CAPM](https://sky130-process-tech.readthedocs.io/en/latest/steps/137-capm.html), [138 CAPME](https://sky130-process-tech.readthedocs.io/en/latest/steps/138-capme.html), [150 CAPILD2](https://sky130-process-tech.readthedocs.io/en/latest/steps/150-capild2.html), [151 CAPTIW2](https://sky130-process-tech.readthedocs.io/en/latest/steps/151-captiw2.html), [152 CAP2M](https://sky130-process-tech.readthedocs.io/en/latest/steps/152-cap2m.html), [153 CAP2ME](https://sky130-process-tech.readthedocs.io/en/latest/steps/153-cap2me.html) | Optional module, and a likely early addition for analog |
| Nitride seal | [165 NSM](https://sky130-process-tech.readthedocs.io/en/latest/steps/165-nsm.html), [166 NSME](https://sky130-process-tech.readthedocs.io/en/latest/steps/166-nsme.html) | Pads are opened in a single step |

<!-- END GENERATED FLOW -->

```bash
python3 models/process_flow.py          # summary
python3 models/process_flow.py --write  # refresh the tables above
```
