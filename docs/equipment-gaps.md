# Tools We May Have Missed, and Splitting Wet Benches Four Ways

> **Status: Draft for critique (25 December 2026).** Stress-testing two equipment gaps flagged in [`small-fab-evidence.md`](small-fab-evidence.md) — four-way wet-bench contamination control and three auxiliary 200 mm tool types from Intel's surplus catalog — using [`models/equipment_gaps.py`](../models/equipment_gaps.py). Built from public sources and explicit assumptions by AI. No fab engineer has checked it.

**The question:** our [85-tool plan](small-fab-evidence.md) splits its five wet benches only two ways — three before metal and two after — and leaves out three common 200 mm support tools: a solvent spray cleaner after metal etch, ultraviolet resist curing, and washers for wafer cassettes and boxes. What happens to turnaround, cost and floor space if we fix both?

## What we found

1. **Five wet benches cannot be split four ways.** Dividing the existing five benches across [Stanford's four cleanliness groups](https://web.stanford.edu/class/ee410/cleaning.pdf) breaks our "no single point of failure" rule. Putting two benches before furnaces (`2 + 1 + 1 + 1`) overloads the lone front-end stripping bench and pushes nine runs in ten from **day 29 to day 174**. Even the best five-bench split (`1 + 2 + 1 + 1`) slips to **day 44** when any of the three remaining single benches goes down for a week.
2. **Keeping two benches in every class takes 8 wet benches (88 tools), and matching day 29 takes 9 (89 tools).** Eight wet benches (`2 + 2 + 2 + 2`) bring nine 5-wafer express runs in ten back by **day 29.5** — inside 30 days, half a day slower than before. Adding a ninth bench to the 15-visit front-end stripping group (`2 + 3 + 2 + 2`, not `3 + 2 + 2 + 2`) brings nine in ten back by **day 28.6**.
3. **Adding the three extra tool types brings the fab to 94 or 95 tools and keeps 30-day turnaround.** With two post-metal solvent spray processors, two UV resist photostabilizers and two cassette/box washers, nine 5-wafer express runs in ten return by **day 29.7** on 94 tools (`8` wet benches + `6` auxiliary) and **day 29.0** on 95 tools (`9` wet benches + `6` auxiliary). Ten-wafer standard runs ([`speed-curve.md`](speed-curve.md)) return by **day 33.1** and **day 32.6**.
4. **All nine or ten extra machines raise the opening budget by about 4–5%.** In an existing cleanroom in Southeast Asia, opening rises from **$213–671M** (85 tools) to **$221–698M** (94 tools, **+$8.3–27.0M**) or **$222–702M** (95 tools, **+$9.3–30.5M**), and yearly running cost rises by **$1.1–2.1M**. A full-tile 3.3 V design rises by less than $150 (**+$1–2 a chip** on 5-wafer express runs, or **+$0.50–1 a chip** on 10-wafer standard runs).
5. **The larger fleet still fits inside Pocatello's `Fab 10` cleanroom.** Both 94 and 95 tools fit inside `Fab 10`'s **40,000 sq ft** 200 mm cleanroom ([`pocatello-site.md`](pocatello-site.md)) — using **37,870 sq ft** across its two 76 m aisles (`26,829–37,774 sq ft` in our scaled cleanroom budget) and leaving **over 19,000 sq ft** of built primary cleanroom spare across the **57,000+ sq ft** combined `Fab 10 + Fab 9` cleanroom.

**So if a process engineer confirms we need all four wet-bench classes and all three auxiliary tool groups, we should plan on 94 to 95 tools, not 85 — and the building does not need to grow.**

### Turnaround across the cases

360 runs a year, 3.3 V chips, with spare parts on the shelf capping rare multi-week outages at one week (`SPARES` in [`models/safer_fab.py`](../models/safer_fab.py)):

| Case | Wet-bench split (`pre-furnace + strip + salicide + after metal`) | Aux tools | Total tools | 5-wafer avg / 9 in 10 (days) | 10-wafer avg / 9 in 10 (days) |
|---|---|---:|---:|---:|---:|
| **Case 0:** Baseline 2-way wet split | `3 before metal + 2 after metal = 5` | 0 | **85** | **26.2 / 29.0** | **29.3 / 32.7** |
| **Case 1a:** Same 5 benches split 4 ways | `2 + 1 + 1 + 1 = 5` | 0 | 85 | 123.7 / 174.2 | 124.6 / 171.1 |
| **Case 1b:** Best 5-bench 4-way split | `1 + 2 + 1 + 1 = 5` | 0 | 85 | 33.8 / 43.7 | 39.0 / 53.7 |
| **Case 2a:** 4-way wet, two per class | `2 + 2 + 2 + 2 = 8` | 0 | 88 | 26.6 / 29.5 | 29.5 / 32.9 |
| **Case 2b:** 4-way wet, 3rd on pre-furnace | `3 + 2 + 2 + 2 = 9` | 0 | 89 | 26.3 / 29.1 | 29.5 / 33.0 |
| **Case 2c:** 4-way wet, 3rd on front-end strip | `2 + 3 + 2 + 2 = 9` | 0 | **89** | **25.8 / 28.6** | **28.9 / 32.0** |
| **Case 3a:** 4-way wet (`2+2+2+2`) + 3 aux groups | `2 + 2 + 2 + 2 = 8` | 6 | **94** | **26.7 / 29.7** | **29.9 / 33.1** |
| **Case 3b:** 4-way wet (`2+3+2+2`) + 3 aux groups | `2 + 3 + 2 + 2 = 9` | 6 | **95** | **26.2 / 29.0** | **29.4 / 32.6** |

### Cost and cleanroom space across the cases

Existing cleanroom, Southeast Asia, 360 5-wafer express runs a year, 70% of slots sold, without the extra shelf-spares allowance ([as in our 85-tool budget](small-fab-evidence.md#what-it-costs); 10-wafer standard runs share the same opening, yearly and staff figures and add about $75 in silicon per design for 149 good chips instead of 73):

| Plan | Tools | Staff | To open | To open, with AI | Each year | One full-tile design | Scaled cleanroom budget | Pocatello `Fab 10` fit (40,000 sq ft) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Case 0:** Baseline (5 wet) | **85** | 189 | **$213–671M** | **$178–574M** | **$27–47M** | **$2,469–$3,810** | 25,457–35,640 sq ft | 37,870 sq ft (fits) |
| **Case 2a:** 4-way wet (8 wet) | 88 | 191 | $216–682M | $180–583M | $27–48M | $2,493–$3,852 | 25,915–36,280 sq ft | 37,870 sq ft (fits) |
| **Case 2c:** 4-way wet (9 wet) | **89** | 192 | **$217–685M** | **$181–586M** | **$27–48M** | **$2,501–$3,866** | 26,067–36,494 sq ft | 37,870 sq ft (fits) |
| **Case 3a:** 8 wet + 6 aux | **94** | 195 | **$221–698M** | **$184–597M** | **$28–49M** | **$2,540–$3,936** | 26,829–37,561 sq ft | 37,870 sq ft (fits) |
| **Case 3b:** 9 wet + 6 aux | **95** | 196 | **$222–702M** | **$185–600M** | **$28–49M** | **$2,548–$3,949** | 26,982–37,774 sq ft | 37,870 sq ft (fits) |

## Why five wet benches cannot be split four ways

In Prof. Krishna Saraswat's [Stanford EE410 cleaning and contamination guidelines](https://web.stanford.edu/class/ee410/cleaning.pdf) (Stanford Nanofabrication Facility lecture notes, accessed December 2026), shared CMOS wet benches are separated by irreversible contamination boundaries ("once contaminated, always contaminated"):

1. **Pre-diffusion / pre-gate RCA clean (`wbdiff`):** `4:1 H₂SO₄:H₂O₂`, dilute `50:1 HF`, and `5:1:1 H₂O:H₂O₂:HCl` exclusively for pristine non-metal wafers immediately before quartz oxidation and diffusion furnaces. Trace alkali or transition metals here bake into gate oxide traps, ruin carrier lifetime, and contaminate quartz furnace tubes for every run that follows.
2. **Front-end acid / resist / post-implant strip (`wbnonmetal`):** boiling piranha, dilute HF, hot phosphoric nitride strip (`NITSTRIP`), and post-etch / post-implant cleans on wafers that carry heavy organic resist or implant crust (`As`, `P`, `B`) — still strictly before any transition metal or silicide touches the wafer. (Notice [`fab_optimizer_assumptions.json`](../models/fab_optimizer_assumptions.json) already puts `SABE`, the silicide-block oxide etch right before metal sputter, on a before-metal dry etcher; our four-way wet split fixes its wet clean the same way so wafers do not visit a metal-tainted bath before cobalt pre-clean.)
3. **Salicide clean (`wbsilicide`):** the dilute-HF native-oxide pre-clean immediately before cobalt or titanium sputter (`SALMET`) and the selective `H₂O:H₂O₂:HCl` / ammonia-peroxide wet strip that dissolves unreacted bulk Co or Ti off the spacers (`SALWET`). Because bulk transition metal dissolves directly into this bath, Stanford treats `wbsilicide` as a dedicated transition-metal station that must never share tanks with `wbdiff` or `wbnonmetal`.
4. **Back-end post-metal / contact / via clean (`wbmetal`):** cleans after contact etch onto silicide (`CONTE`, `CONTB`), aluminum-copper wiring etches (`M1E`–`M5E`), tungsten-plug via etches (`V1E`–`V4E`), and pad opening (`PADE`), where piranha and HF would corrode exposed metal.

How all wet-clean visits in [`process_flow_first_draft.json`](../models/process_flow_first_draft.json) and [`process_flow.json`](../models/process_flow.json) divide across the four classes:

| Wet-clean pool | Stanford station | 3.3 V flow | All voltages (draft 1) | All voltages (draft 2) | Case 3 (3.3 V, with solvent spray) |
|---|---|---:|---:|---:|---:|
| `Wet bench: pre-furnace clean` | `wbdiff` | 6 | 8 | 8 | 6 |
| `Wet bench: front-end strip` | `wbnonmetal` | 15 | 25 | 20 | 15 |
| `Wet bench: salicide` | `wbsilicide` | 2 | 2 | 2 | 2 |
| `Wet bench: after metal` | `wbmetal` | 12 | 12 | 12 | 7 |
| `Solvent spray, after metal` | `PRX / EKC` | 0 | 0 | 0 | 5 |
| **Total post-step wet/solvent cleans** | | **35** | **47** | **42** | **35** |

*(Intel's [200 mm surplus equipment catalog](https://www.intel.de/content/dam/doc/reference-guide/irc-fab-equipment-list.pdf), accessed December 2026, reflects a similar production split across its automated SCP wet benches: `9400 AWB GATE PRE-CLEAN`, `9415 AWB SULFURIC CLEAN`, `9415 AWB BACK END`, and `9415 AWB LITHO/TF REGEN`.)*

Simulating five wet benches across four pools fails for two distinct reasons:

- **Steady-state overload (`2 + 1 + 1 + 1`, Case 1a):** At 360 runs a year plus 50% extra monitor/rework wafers (`540` effective starts a year, or `0.062` runs an hour), 15 one-hour visits on a single front-end strip bench demand `0.92` busy hours every wall-clock hour — **about 110% of one machine's 84% ready time**. The queue never clears, pushing nine runs in ten to **174.2 days**.
- **Single-point-of-failure outages (`1 + 2 + 1 + 1`, Case 1b):** Moving the second bench onto front-end strip keeps every pool below 100% average load, **but leaves three pools with one machine**. Under our `SPARES` outage assumption (one week-long repair every two years per machine, on top of 8-hour routine repairs), those three singletons suffer a week-long stop in **about 78% of years** (`1 − e⁻¹·⁵`), halting every wafer in the line and pushing nine runs in ten to **43.7 days** (53.7 days for 10-wafer runs).
- **Even the 2-visit salicide pool needs a twin:** Giving `2 + 3 + 1 + 2 = 8` benches leaves only `Wet bench: salicide` as a singleton (~15% average load). With shelf spares it slips to **29.2 days**; without shelf spares (`OUTAGES`, three-week part waits), that single two-visit bench alone drags nine runs in ten to **36.8 days**.
- **Where the 9th bench belongs:** Putting two benches in every class (`2 + 2 + 2 + 2 = 8` benches, 88 tools) brings 5-wafer `p90` down to **29.5 days**. Adding a ninth bench to the 6-visit pre-furnace pool (`3 + 2 + 2 + 2`, Case 2b) barely moves `p90` (**29.1 days**), whereas putting it on the 15-visit front-end strip pool (`2 + 3 + 2 + 2`, Case 2c) cuts `p90` to **28.6 days** — beating our 29-day baseline.

## The three extra tool types

All three omitted tool types noted in [`small-fab-evidence.md`](small-fab-evidence.md) appear by exact model name in the 200 mm section of the [Intel Resale Corporation Fab Equipment List](https://www.intel.de/content/dam/doc/reference-guide/irc-fab-equipment-list.pdf) (accessed December 2026). Secondary-market dealers list all three on a "Request quote" basis rather than with public price tags, so **we separate cited primary hardware facts from our illustrative purchase-price assumptions** per [`SCOPE.md`](../SCOPE.md) (historical surplus listings are precedents, not quotes for a specific site):

| Auxiliary group (count) | Cited 200 mm precedent & public dimensions | Why a 180 nm aluminum-wiring fab needs it | Assumed unit price (before refurb & install) | Visits per wafer (3.3 V / all) |
|---|---|---|---|---:|
| **Post-metal solvent spray** (`×2`, inline, `Bay 5`) | Intel IRC 200 mm list: **`SEMITOOL WST 308 — SOLVENT SPRAY PROCESSOR`** (`SSPli`). A public [Wotol listing for the Semitool WST 306 MG](https://www.wotol.com/product/semitool-wst-306-mg/2631312) (same compact batch-spray family; remote drum cabinet excluded) measures `36 × 39 × 61 in` (**`0.91 × 0.99 × 1.55 m`**); [ClassOne](https://www.classoneequipment.com/Semitool-Scepter-Spray-Solvent-Tool-SST-421) and [Shellback](https://shellbacksemi.com/products-upgrades/wet-processing-systems/) document 200 mm SST/WST heated-solvent chambers | `Cl₂ / BCl₃` plasma etching of `AlCu` (`M1E`–`M5E`) leaves chlorinated sidewall polymers. Water hydrolyzes trapped chlorine into `HCl` that eats wormholes into aluminum tracks, while acid piranha dissolves aluminum ([Stanford `cleaning.pdf`](https://web.stanford.edu/class/ee410/cleaning.pdf), slides 21–22). Enclosed rotational spray with heated amine/solvent strippers (such as `PRX-127` or `EKC265`) removes sidewall polymer and passivates wiring safely | **$60,000–$180,000** *(assumption: between single-wafer strip and a full wet bench)* | **5 / 5** *(diverted from aqueous after-metal wet bench on `M1E`–`M5E`)* |
| **UV resist cure / photostabilizer** (`×2`, inline, `Bay 2`) | Intel IRC 200 mm list: **`AXCELIS TECHNOLOGIES INC 200 PCU — DUV CURE`** (`DUVxx`). Documented at the [Chip History Center](https://www.chiphistory.org/343-fusion-200-pcu-photostabilizer) and listed on [Exapro](https://www.exapro.com/axcelis-fusion-200-pcu-p240707287/) as a 125–200 mm dual-unicassette microwave-UV photostabilizer. Floor drawings are not public; we assume **`1.10 × 1.60 × 1.75 m`** *(stand-in slightly larger than the `0.85 × 1.10 m` [Gasonics L3510](https://www.online-auctions.be/lot/588784) stripper)* | High-current source/drain and extension implants (`NLDD`, `PLDD`, `NSD`, `PSD`, plus `LVNX`, `LVPX` at 1.8 V) and high-power `Cl₂ / BCl₃` metal etches (`M1`–`M5`) heat thick photoresist past `120–140 °C`. Broadband deep-UV flood exposure on a ramped hot chuck cross-links the resist skin so it does not wrinkle (reticulate) or outgas `N₂` and "pop" inside implanters and etchers | **$50,000–$150,000** *(assumption: comparable to used 200 mm atmospheric asher/strip tools)* | **9 / 11** *(added inline after lithography, ~40 wafers/hr)* |
| **Cassette & SMIF box washer** (`×2`, support, `Bay 5`) | Intel IRC 200 mm list: **`SEMITOOL STORM II — BOAT BOX CLEAN`** (`BBCxx`, `FAB SUPPORT`). A [TaraSemi listing for the Semitool Storm III](https://www.tarasemi.com/listings/7700345-used-semitool-storm-iii-wafer-cassette-box-clean-system) gives a `66 × 60 × 48 in` (**`1.68 × 1.52 m`**) envelope; [SITEK](https://sitekprocess.com/equipment-box-washers/) lists `40 × 40 × 20 in` chambers on Entegris / Fluoroware `HTC` box washers | Plastic and Teflon carriers adsorb acid vapors, outgas organics onto HF-passivated silicon, and transfer trace metals ([Stanford `cleaning.pdf`](https://web.stanford.edu/class/ee410/cleaning.pdf), slides 30 & 34). Four-way wet benches fail if dirty 25-slot cassettes carry Co or Al back to pre-furnace wafers. Buying **two** washers keeps front-end `Clean` carriers out of the back-end `Metal` washer | **$40,000–$120,000** *(assumption: centrifugal DI-water carrier washer)* | **Off-line** *(washes empty return carriers off the lot critical path)* |

**What about the bare-wafer particle counter and sheet-resistance mapper?** Both also appear on Intel's 200 mm surplus list (`KLA TENCOR 6200 SURFSCAN BARE` and `KLA TENCOR RS55 OMNIMAP`). Our 85-tool budget ([`used_tool_fab_assumptions.json`](../models/used_tool_fab_assumptions.json)) already includes **2** units under `Defect review microscope and particle counter` and **4** units under `Resistance, stress and electrical test` (`$30,000–$400,000` each). We do not need to raise the tool count for them, only confirm during procurement that one of the two defect-review slots is an unpatterned laser surface scanner (such as a Surfscan 6200/6220) and one of the four electrical-test slots is a four-point sheet-resistance mapper (such as an OmniMap RS55/RS75) for implant and salicide dose checks.

**Where the extra money goes:** Buying all six auxiliary machines adds **$0.30–0.90M** in used-tool purchase price, **$0.15–0.90M** in refurbishment (`50–100%`), and **$1.50–3.00M** in rigging, hookup and installation (`$250–500k` per tool, because heated solvent drains, exhaust scrubbers, DI water and 208 V three-phase power dominate small-tool costs) — **$1.95–4.80M** direct, or **$2.44–6.72M** with `25–40%` contingency. Adding three or four wet benches plus the `grows_with_tools = 0.5` share of cleanroom services, first spares, utilities and staffing brings the full opening-cost delta over our 85-tool baseline to **+$8.3–27.0M** (94 tools) or **+$9.3–30.5M** (95 tools).

## Does it still fit in the building?

Yes. Using the machine dimensions and `0.8 m` all-round service clearance in [`models/tool_sizes.json`](../models/tool_sizes.json) alongside the bay packing rules of [`site/js/fab-layout.js`](../site/js/fab-layout.js) (placing the two UV photostabilizers in `Bay 2` Lithography and the extra wet benches, solvent spray tools and carrier washers in `Bay 5` Wet Clean):

| Space measure | 85 tools (baseline) | 89 tools (Case 2c) | 94 tools (Case 3a) | 95 tools (Case 3b) | Building limit at Pocatello ([`pocatello-site.md`](pocatello-site.md)) |
|---|---:|---:|---:|---:|---:|
| Raw tool chassis area | 5,912 sq ft | 6,321 sq ft | 6,331 sq ft | 6,433 sq ft | — |
| Tool + `0.8 m` clearance envelope | 10,498 sq ft | 11,184 sq ft | 11,408 sq ft | 11,580 sq ft | — |
| Scaled cleanroom budget (`with_tools`) | 25,457–35,640 sq ft | 26,067–36,494 sq ft | 26,829–37,561 sq ft | 26,982–37,774 sq ft | **40,000 sq ft** (`Fab 10` alone) |
| Single-aisle schematic strip (`Bay S` + `Bays 0–8`) | 34,961 sq ft | 36,100 sq ft | 36,317 sq ft | 39,014 sq ft | — |
| **Pocatello `Fab 10` (`Bay 0` + `Bays 1–6`, two 76 m aisles)** | **37,870 sq ft** | **37,870 sq ft** | **37,870 sq ft** | **37,870 sq ft** | **40,000 sq ft** (`Fab 10` cleanroom) |
| `Fab 10` `Bay 3 + Bay 5` packed row length | 54.0 m | 65.1 m | 65.7 m | 73.7 m | **76.0 m** (`Fab 10` south aisle) |
| **Pocatello `Fab 10` + `Bay 7` probe cleanroom** | **40,473 sq ft** | **40,473 sq ft** | **40,473 sq ft** | **40,473 sq ft** | **57,000+ sq ft** (`Fab 10 + Fab 9` primary cleanroom, + 7,000 sq ft probe + 16,000 sq ft expansion) |

Why does Pocatello `Fab 10`'s used area stay at **37,870 sq ft** all the way from 85 to 95 tools? Because `Fab 10`'s two 76 m aisles ([`fab-walkthrough.md`](fab-walkthrough.md)) already had empty spacing along `Bay 3 + Bay 5` (`54.0 m` packed out of `76.0 m` at 85 tools). Adding three wet benches, two solvent spray processors and two cassette washers into `Bay 5` fills that existing row to **`65.7 m`** (94 tools) or **`73.7 m`** (95 tools) — still inside `76.0 m` with more than `0.8 m` between neighbors, without touching `Fab 10`'s spare south-aisle bay, `Fab 9`'s ~17,000+ sq ft linked cleanroom, or the 16,000 sq ft expansion shell.

## Limits

- **Still not checked by a fab engineer.** A veteran 200 mm integration or wet-process engineer should check whether any front-end acid baths can safely share dual-hood wet benches, and whether contact/via polymer cleans (`CONTE`, `V1E`–`V4E`, `PADE`) should also run on the solvent spray processor rather than an aqueous back-end bench (moving them too would lighten `Wet bench: after metal` and change turnaround by less than 0.2 days).
- **Backside film removal (`BFR`) is still modeled on a wet bench.** SKY130's step notes expect a single-wafer spin-etch tool (such as an SEZ spin processor, which appears in the 300 mm table of Intel's surplus list as `SEZ SP304`) so polysilicon/oxide can be etched off the wafer backside without wetting the front.
- **Queue-time (`Q-time`) windows are not enforced in the simulator yet.** Stanford's rules require loading quartz furnaces within **1 hour** of a `wbdiff` clean (and [`small-fab-evidence.md`](small-fab-evidence.md) notes a **2-hour** window between pre-clean and cobalt sputter). If a furnace or sputter tool is busy when a clean finishes, the lot must be re-cleaned. Our 5-wafer line keeps furnace and sputter utilization low so tools usually wait for wafers, which helps, but dispatch software still has to lock the clean-to-furnace handoff.
- **Prices and one footprint are estimates.** Broker listings for used Semitool `WST/SST`, `Storm` and Axcelis `200PCU` machines do not publish prices, and `200PCU` listings omit exterior dimensions. Heated solvent tools also require flammable-solvent storage, fire suppression and organic-solvent waste collection that we assume fit inside our existing `$12–36M` gas/chemical and `$5–18M` waste-treatment allowances.

## Run it

```bash
python3 models/equipment_gaps.py
```
