# Two Empty US Fabs, and What Oversized Buildings Cost to Keep

> **Status: Draft (25 December 2026).** From public sources only. We have contacted neither seller and hold no confidential broker materials ([`SCOPE.md`](../SCOPE.md)). Compares the two empty US 200 mm semiconductor shells on [`fab-shortlist.md`](fab-shortlist.md) — [Pocatello, Idaho](pocatello-site.md) and the former Hyundai / SK hynix plant in Eugene, Oregon — against a right-sized new building and a leased bay, using [`models/brownfield_sites.py`](../models/brownfield_sites.py).

Our main budget ([`used-tool-fab.md`](used-tool-fab.md)) saves **$84–224M** in Southeast Asia (**$102–247M** in the United States at today's 189 staff, or **$75–211M** with AI and [61–91 staff](fab-staffing.md#with-ai)) by fitting 85 used tools into an existing cleanroom instead of building a new one. That baseline assumes an idealized shell: free to acquire, warm enough to refit without replacing core utilities, and no bigger than the **~55,000 sq ft** plant our 12 bays need. Real empty 200 mm fabs on the US market break all three assumptions.

## What we found

1. **Both available US 200 mm shells are far larger than we need — Pocatello by 10×, Eugene by 21×.** Our 85 wafer tools, mask shop, probe/saw bay, COB packaging line, and vaults fit inside **55,000–55,500 sq ft** (**38,000–40,500 sq ft** of active cleanroom). Pocatello spans **554,000+ sq ft** on 31 acres; Eugene spans **~1.19–1.20M sq ft** across three floors on **197 acres**.
2. **Pocatello still beats building new by $70–148M in 10-year NPV ($51–135M with AI); Eugene is roughly a wash or worse.** Discounted at 5% real over ten operating years, Pocatello costs **$710–1,453M** at 189 US staff (**$490–1,151M** with AI) against **$780–1,601M** (**$541–1,286M**) for a brand-new 55,000 sq ft building. Buying and mothballing Eugene costs **$768–1,626M** at 189 staff (**+$12M to −$25M** versus building new, and **$58–173M worse than Pocatello**).
3. **Eighteen years cold costs more than three times as much to wake up as one year cold.** Pocatello stopped running wafers in spring 2026 (<1 year ago); sanitizing or rebuilding its water loop, recommissioning chillers and air handlers, and partitioning off unused halls adds an estimated **$9–31M** (with 25–40% contingency). Eugene closed in September 2008: replacing 18-year-dead DRAM utilities and walling off a slice of a 21-foot-high, 120,000 sq ft ballroom adds **$34–104M** and 9–18 months.
4. **Cheap Pacific Northwest hydro power cannot pay for 1.1 million empty square feet when the fab only draws 2.2–3.5 MW.** Eugene's EWEB Schedule G-3 hydro rate (**7.7–8.0 ¢/kWh** all-in) saves **$0.15–1.06M a year** against an 8.5–11.5 ¢/kWh US industrial benchmark — covering less than a quarter of Eugene's **$2.28–5.08M a year** mothballed shell upkeep (**6.3–8.4%** of our AI-case budget). Pocatello's Idaho Power Schedule 19 rate (**7.1–7.5 ¢/kWh**) is slightly cheaper still, saving **$0.27–1.23M a year**.
5. **Even if Eugene were donated for $0, leaving its empty halls conditioned would cost $36–153M more than building a brand-new fab.** That carrying burden explains why a $1.5B 1998 DRAM complex traded down from **$21M** (2015) to **$13.39M** (2017) to **$6.3M** (2020) as three corporate owners walked away.

## Two empty US 200 mm shells, side by side

The table below records **cited primary facts** from public listings and news reports — [Evertiq](https://evertiq.com/design/2026-10-14-former-sk-hynix-200mm-fab-in-oregon-up-for-sale) and [Cleanroom Technology](https://cleanroomtechnology.com/former-sk-hynix-semiconductor-fab-with-170-000-sqft) (October 2026), [OPB](https://www.opb.org/article/2026/09/25/eugene-stratacache-hynix-building-sale/) and [KLCC](https://www.klcc.org/politics-government/2026-09-09/eugene-says-zoning-doesnt-allow-data-centers-at-former-hyundai-hynix-campus) (September 2026), the [Bend Bulletin](https://bendbulletin.com/2020/03/03/shuttered-hynix-factory-in-eugene-again-up-for-auction/), the [September 2025 Pocatello sale notice](https://www.semiconductor-digest.com/la-semiconductor-launches-sale-process-for-domestic-wafer-fabrication-facility/), the [November 1997 AMI Fab 10 release](https://www.wirelessdesignonline.com/doc/ami-opens-8-inch-wafer-fab-facility-0001), the [Idaho State Journal](https://www.idahostatejournal.com/news/local/nearly-a-year-into-receivership-la-semiconductors-pocatello-plant-sits-empty-as-sale-stalls-and/article_99afe0a5-ebbc-4d3a-84ef-505ba7c38417.html), published [Idaho Power Schedule 19](https://www.idahopower.com/accounts-service/understand-your-bill/pricing/idaho-pricing/business/schedule-19/) and [EWEB Schedule G-3](https://www.eweb.org/documents/board-meetings/2025/12-02-25/m12c_no_2522_2026_electric_prices.pdf) tariffs, and public OpenStreetMap building polygons:

| Feature | Pocatello, ID (`2300 W. Buckskin Rd`) | Eugene, OR (`1830 Willow Creek Circle`) | Our 85-tool plan ([`fab-walkthrough.md`](fab-walkthrough.md)) |
|---|---|---|---|
| **Original builder & era** | AMI campus (1970s); **`Fab 10` opened Nov 1997**; later onsemi → LA Semiconductor | Hyundai Electronics (**built 1995–1998** for ~$1.5B; opened 1998); later Hynix / SK hynix | Built for 200 mm tools of the late 1990s–2000s |
| **When wafer fab went cold** | **Spring 2026** (~342 staff laid off in receivership; **<1 year cold**) | **September 2008** (~1,400 laid off; **~18 years cold** for wafer making) | Cold duration sets utility replacement risk |
| **Process heritage & tools** | 200 mm, 180 nm–1.5 µm CMOS/BCD/analog (litho reaches **130 nm**); tool status uncertain, modeled as shell | 200 mm high-volume DRAM; **stripped shell** with zero wafer tools confirmed | 85 used 200 mm tools for 180 nm → 130 nm |
| **Gross building floor & land** | **554,000+ sq ft** on **31 acres** (onsemi filings cited ~575,000 gross sq ft) | **~1.19–1.20M sq ft** across **3 floors** on **197 acres** (~200 acres) | **~55,000 sq ft** compact building (**10×** smaller than Pocatello; **21×** smaller than Eugene) |
| **OSM mapped building ground footprint** | **385,588 sq ft** (`35,822 m²` across 9 building ways; ~1.4 effective floors — sprawling 1–2 story campus) | **345,150 sq ft** (`32,065 m²` across 9 building/connector ways; ~3.5 effective floors — vertically stacked) | ~47,500–55,000 sq ft ground slab + `B1` sub-fab |
| **OSM core fab polygon** | [`way/610295141`](https://www.openstreetmap.org/way/610295141) (`Fab 10`: **93,704 sq ft** footprint, `95.5 × 112.0 m`, ~175,000 gross sq ft across `L1 + B1`) + [`way/610295139`](https://www.openstreetmap.org/way/610295139) (`Fab 9`: **144,979 sq ft**, `97.9 × 206.4 m`) | [`way/417514357`](https://www.openstreetmap.org/way/417514357) (3-story ballroom fab block: **243,887 sq ft** footprint, `98.3 × 254.6 m`, ~730,000+ gross sq ft across sub-fab, ballroom & interstitial fan deck) | `Fab 10` alone matches our wafer bays; Eugene's main block has 2.6× `Fab 10`'s ground area |
| **OSM CUP, offices & outbuildings** | CUP [`way/610295144`](https://www.openstreetmap.org/way/610295144) (`10,539 sq ft`), gas/chem [`way/610295142`](https://www.openstreetmap.org/way/610295142)–[`43`](https://www.openstreetmap.org/way/610295143) (`11,109 sq ft`), annexes [`way/610295140`](https://www.openstreetmap.org/way/610295140)/[`45`](https://www.openstreetmap.org/way/610295145) (`25,245 sq ft`), standalone SE warehouses [`way/610295153`](https://www.openstreetmap.org/way/610295153) (`42,101 sq ft`) & [`way/610295149`](https://www.openstreetmap.org/way/610295149) (`57,911 sq ft`) | South CUP [`way/417514355`](https://www.openstreetmap.org/way/417514355) (`51,237 sq ft`, `46.3 × 103.3 m`), north admin wing [`way/417514360`](https://www.openstreetmap.org/way/417514360) (`37,387 sq ft`, `37.6 × 102.3 m`) + skybridge [`way/417514362`](https://www.openstreetmap.org/way/417514362) (`905 sq ft`) & canopy [`way/417514366`](https://www.openstreetmap.org/way/417514366) (`3,029 sq ft`), gas yard [`way/417514369`](https://www.openstreetmap.org/way/417514369) (`5,145 sq ft`), west waste pads [`way/1151607985`](https://www.openstreetmap.org/way/1151607985)–[`87`](https://www.openstreetmap.org/way/1151607987) (`3,560 sq ft`) | Pocatello's 100,000 sq ft SE warehouses sit detached; Eugene's ~1.2M sq ft is one coupled 3-story complex |
| **Cleanroom area & layout** | **64,000 sq ft built** (**40,000 sq ft** in `Fab 10` + **17,000+ sq ft** clean-linked `Fab 9` + **7,000 sq ft** probe cleanroom) + **16,000 sq ft** expansion shell | **~170,000 sq ft potential** (**120,000 sq ft** single ballroom with ~21-ft waffle-to-interstitial height + **50,000 sq ft** secondary space) | **38,000–40,500 sq ft** active cleanroom (`Fab 10` fits naturally; Eugene's ballroom must be walled up 21 ft) |
| **Substation & grid geometry** | Dual-line **138 kV** yard [`way/591053340`](https://www.openstreetmap.org/way/591053340) (`46,449 sq ft`, 470 m WNW) on Idaho Power | On-site **115 kV, 84 MW** EWEB `Hyundai Substation` [`way/982440460`](https://www.openstreetmap.org/way/982440460) (`36,723 sq ft`), fed by dual underground 115 kV cables ([`way/982649028`](https://www.openstreetmap.org/way/982649028), [`way/982649029`](https://www.openstreetmap.org/way/982649029)) from `Willow Creek Substation` [`way/116419650`](https://www.openstreetmap.org/way/116419650) (`56,602 sq ft`, BPA 115 kV tie) | Our 85-tool fab averages **2.2–3.5 MW** (2.6–4.1 MW peak) — under **5%** of Eugene's 84 MW yard |
| **Public industrial electric rate** | Idaho Power Schedule 19 Primary TOU: **7.1–7.5 ¢/kWh** all-in (**$1.37–2.29M/yr** for 19.3–30.7 GWh/yr) | EWEB Schedule G-3 Primary (hydro-heavy): **7.7–8.0 ¢/kWh** all-in (**$1.49–2.46M/yr** for 19.3–30.7 GWh/yr) | Both beat an 8.5–11.5 ¢/kWh US industrial baseline ($1.64–3.53M/yr) |
| **Public sale trail & zoning** | Sold operating for **$80M** (Oct 2022); **no qualified bids** in Sept 2026 receivership ($37.5M lender claim) | Sold empty for **$21M** (Avago/Broadcom, 2015) → **$13.39M** (Corning, 2017) → **$6.3M** (Stratacache, 2020); **Sept 2026 E-1 zoning ruling bars data centers**; listed Oct 2026 via ATREG (no price stated) | Precedents are not cost estimates or asking prices for either site ([`SCOPE.md`](../SCOPE.md)) |

## What empty halls cost each year

Everything below separates **public site and tariff facts** from **illustrative engineering cost ranges** modeled in [`models/brownfield_sites_assumptions.json`](../models/brownfield_sites_assumptions.json).

Fitting our 12 bays into either campus uses **40,500 sq ft** of active cleanroom (`Bay 0` mask shop + `Bays 1–6` wafer tools + `Bay 7` probe/saw) and **15,000 sq ft** of active docks, `N₂`/cold vaults, donor-spares storage, and `Bay 8` COB assembly — **55,500 sq ft** in all:

- **At Pocatello (`554,000 sq ft`):** `55,500 sq ft` is active (**10.0%** of the campus), leaving **23,500 sq ft** of built cleanroom in `Fab 9` and spare `Fab 10` bays plus **475,000 sq ft** of legacy offices, sub-fab/support halls, and detached southeast warehouses.
- **At Eugene (`1,190,000 sq ft`):** `55,500 sq ft` is active (**4.7%** of the campus), leaving **129,500 sq ft** of unused cleanroom shell (`79,500 sq ft` inside the same 120,000 sq ft ballroom plus `50,000 sq ft` secondary space) and **1,005,000 sq ft** of three-story sub-fab, CUP, interstitial, and administrative halls across **197 acres**.

An unused building never costs zero. Standard commercial policies strip vandalism and water-damage cover after 30–60 days of vacancy, property taxes continue until assessments are appealed, flat industrial roofs leak if ignored, and pipes burst without winter freeze protection. Worse, an unpartitioned cleanroom left on 24/7 recirculation and humidity control draws **150–450 kWh/sq ft/yr** in fan and chiller power alone ([LBNL cleanroom benchmark](https://eta-publications.lbl.gov/sites/default/files/lbnl-50219.pdf)), costing an illustrative **$18–38/sq ft/yr** even with zero wafer tools inside. Turning FFUs down behind modular bulkheads to a 5–10% positive-pressure trickle cuts idle cleanroom upkeep to an illustrative **$4–9/sq ft/yr**, while draining and winterizing non-clean halls drops upkeep to **$1.50–3.40/sq ft/yr** in Pocatello and **$1.75–3.90/sq ft/yr** on Eugene's three-story, 197-acre parcel:

| Campus & unused floor area | Disciplined mothball | Conditioned (un-mothballed) | Mothball + partial sublease | Active-fab hydro/grid power saving vs. US ref |
|---|---:|---:|---:|---:|
| **Pocatello, ID** (`23.5k` clean + `475k` non-clean = **498,500 sq ft** excess) | **$0.81–1.83M/yr**<br>*(1.5–2.5% of 189-staff US budget;<br>2.2–3.0% with AI)* | **$3.04–5.88M/yr**<br>*(5.7–8.0% today;<br>8.4–9.7% with AI)* | **$0.41–1.13M/yr**<br>*(leasing 200k sq ft of detached SE warehouses & offices)* | **−$0.27 to −$1.23M/yr**<br>*(Idaho Power Sch. 19: 7.1–7.5 ¢/kWh)* |
| **Eugene, OR** (`129.5k` clean + `1,005k` non-clean = **1,134,500 sq ft** excess) | **$2.28–5.08M/yr**<br>*(4.3–6.9% of 189-staff US budget;<br>**6.3–8.4% with AI**)* | **$7.86–15.47M/yr**<br>*(14.7–21.0% today;<br>**21.7–25.6% with AI**)* | **$2.00–4.59M/yr**<br>*(110k admin wing only; **data centers barred by E-1 zoning**)* | **−$0.15 to −$1.06M/yr**<br>*(EWEB Sch. G-3: 7.7–8.0 ¢/kWh)* |

Two structural differences stand out:

1. **Pocatello's power rate nearly pays for its mothballed halls; Eugene's does not.** At `2.2–3.5 MW` average demand (`19.3–30.7 GWh/yr`), Idaho Power Schedule 19 saves **$0.27–1.23M/yr** versus an 8.5–11.5 ¢/kWh US industrial site, offsetting roughly a third to two-thirds of Pocatello's **$0.81–1.83M/yr** mothballed shell drag (leaving just **+$0.54–0.59M/yr** net site penalty before any warehouse sublease). Eugene's EWEB hydro savings (**$0.15–1.06M/yr**) cover less than a quarter of its **$2.28–5.08M/yr** mothballed carry.
2. **Eugene's September 2026 zoning ruling blocks the obvious co-tenant for its 84 MW substation.** Sharing Eugene with an AI data center could otherwise absorb 50–80 MW of idle 115 kV capacity and most of the property tax. The City of Eugene's formal determination that **E-1 Campus Employment zoning prohibits data centers** closes that path unless the city rezones the parcel.

## Restarting a fab after one year cold vs. eighteen

A closed semiconductor plant decays nonlinearly with time. Below one year cold — particularly if maintenance crews drained or circulated water loops during receivership — most distribution piping and rotating machinery can be sanitized, resealed, and recertified. After eighteen years cold (2008–2026), mechanical obsolescence and stagnant-fluid damage turn "recommissioning" into selective greenfield replacement inside an old hull:

| Recommissioning & partitioning line (illustrative, pre-contingency) | Pocatello, ID (<1 yr cold) | Eugene, OR (~18 yrs cold) | Why 18 years cold is qualitatively different |
|---|---:|---:|---|
| **Ultra-pure water (UPW) loop & PVDF piping** | $1.5–5.0M | $8.0–22.0M | At <1 yr, HP-PVDF piping usually survives aggressive ozone/peroxide biofilm sanitization plus new RO/EDI resins, sensors, and point-of-use filters. After 18 yrs, dry-cracked gaskets, dead-leg diaphragm valves, and obsolete skids force a new right-sized UPW plant and active-zone PVDF loop. |
| **Chillers, boilers, air handlers, scrubbers & switchgear** | $2.5–8.0M | $12.0–32.0M | 1998 centrifugal chillers sized for a 120k–170k sq ft DRAM plant use phased-out refrigerants, suffer 18-yr seal/tube/control obsolescence, and surge at 15% part-load — requiring new modular chillers/MAUs and fresh EC-FFU/ULPA grids. |
| **Cleanroom partitions & unused-wing mothballing** | $2.0–5.5M | $6.0–16.0M | Pocatello's `Fab 10` is already a 40,000 sq ft room. Carving 40,500 sq ft out of Eugene's 120,000 sq ft ballroom requires full-height walls from the waffle slab across a **21-foot plenum** plus sub-fab air isolation and roof/system winterization across 1.13M sq ft. |
| **Environmental baseline (AAI / PFAS) & permits** | $1.0–3.5M | $1.5–4.5M | Both need ASTM E1527-21 Phase I/II surveys and PFAS/AWN ring-fencing; Eugene must also re-establish air and wastewater permits after an 18-year operating gap. |
| **Pre-contingency total** | **$7.0–22.0M** | **$27.5–74.5M** | — |
| **With 25–40% contingency** (matching [`used_tool_fab.py`](../models/used_tool_fab.py)) | **$8.8–30.8M** | **$34.4–104.3M** | Matches the repository's **$30–100M** cold-fab restart precedent ([`fab-deals-and-targets.md`](fab-deals-and-targets.md)) |
| **Extra physical restart schedule** | **3–6 months** *(1.5–3 mo w/ AI)* | **9–18 months** *(4.5–9 mo w/ AI)* | Chiller lead times, ballroom construction, and permit sign-offs cannot shrink much with software |

## When an oversized shell still beats a new building

Putting acquisition, cold-restart capital, build-phase carrying costs, electricity tariffs, and ten years of operating costs (discounted at **5% real**, annuity factor `7.72`) onto the same footing compares all four US facility choices for our 85-tool fab:

### A. United States, Today's Staffing (189 operating staff; base US running cost $53.5–73.8M/yr)

| Facility option | Upfront to open, $M | Annual US cost, $M/yr | Excess-shell drag, $M/yr | 10-yr total cost NPV, $M | 10-yr NPV saving vs. new | Max break-even buy price vs. new, $M |
|---|---:|---:|---:|---:|---:|---:|
| **1. New right-sized building (`55k sq ft`)** | 367–1,031 | 53.5–73.8 | 0.00 | 780–1,601 | Baseline | — |
| **2. Right-sized leased bay (`70k sq ft`, if rent is only $16–30/sq ft NNN)** | **271–804** | 54.6–75.9 | 1.12–2.10 | **693–1,389** | **+$87 to +$211M** | +$87 to +$211M *(lease cap)* |
| **3. Pocatello, ID (`554k sq ft`, <1 yr cold, mothballed)** | **292–878** | **54.0–74.4** | 0.81–1.83 | **710–1,453** | **+$70 to +$148M** | **+$78 to +$173M** |
| **4. Eugene, OR (`1.19M sq ft`, ~18 yrs cold, mothballed)** | 338–1,025 | 55.6–77.8 | 2.28–5.08 | 768–1,626 | **+$12 to −$25M** | **+$18 to −$5M** |
| *4b. Eugene donated FREE ($0), mothballed* | *332–1,005* | *55.6–77.8* | *2.28–5.08* | *762–1,606* | *+$18 to −$5M* | *+$18 to −$5M* |
| *4c. Eugene donated FREE ($0), un-mothballed* | *353–1,073* | *61.2–88.2* | *7.86–15.47* | *826–1,754* | **−$46 to −$153M** | **−$46 to −$153M** *(dowry needed)* |

*(**The leased-bay rent is a guess at ordinary industrial rent, not a cleanroom quote.** Real fitted cleanroom may cost far more. Leasing beats Pocatello only below about $39–101 per sq ft a year, and a new building below about $132–267. See [what we know about cleanroom rent](north-america-sites.md#what-does-it-cost-to-rent-cleanroom).)*

### B. United States, With AI (61–91 operating staff; base US running cost $36.2–60.5M/yr)

| Facility option | Upfront to open, $M | Annual US cost, $M/yr | Excess-shell drag, $M/yr | 10-yr total cost NPV, $M | 10-yr NPV saving vs. new | Max break-even buy price vs. new, $M |
|---|---:|---:|---:|---:|---:|---:|
| **1. New right-sized building (`55k sq ft`)** | 261–819 | 36.2–60.5 | 0.00 | 541–1,286 | Baseline | — |
| **2. Right-sized leased bay (`70k sq ft`, if rent is only $16–30/sq ft NNN)** | **190–621** | 37.3–62.6 | 1.12–2.10 | **478–1,105** | **+$63 to +$181M** | +$63 to +$181M *(lease cap)* |
| **3. Pocatello, ID (`554k sq ft`, <1 yr cold, mothballed)** | **206–678** | **36.8–61.1** | 0.81–1.83 | **490–1,151** | **+$51 to +$135M** | **+$59 to +$160M** |
| **4. Eugene, OR (`1.19M sq ft`, ~18 yrs cold, mothballed)** | 237–779 | 38.3–64.6 | 2.28–5.08 | 533–1,278 | **+$8 to +$9M** | **+$14 to +$29M** |
| *4b. Eugene donated FREE ($0), mothballed* | *231–759* | *38.3–64.6* | *2.28–5.08* | *527–1,258* | *+$14 to +$29M* | *+$14 to +$29M* |
| *4c. Eugene donated FREE ($0), un-mothballed* | *238–792* | *43.9–75.0* | *7.86–15.47* | *577–1,371* | **−$36 to −$84M** | **−$36 to −$84M** *(dowry needed)* |

*(Illustrative purchase assumptions included in rows 3 and 4: $8–25M for Pocatello and $6–20M for Eugene. "Max break-even buy price" is the purchase price at which 10-year NPV equals a brand-new 55,000 sq ft building; negative numbers mean the buyer would need an upfront cash grant/dowry on top of a free deed just to break even against building new.)*

**What this means for site selection:**

- **Carved-out leased bay (`70,000 sq ft`):** Cheapest only if rent stays near ordinary industrial levels, [which two real deals make doubtful](north-america-sites.md#what-does-it-cost-to-rent-cleanroom), and if an operating semiconductor campus will lease a 60,000–80,000 sq ft cleanroom bay with sub-fab exhaust, acid-waste treatment, and toxic-gas permits while letting us publish every process recipe openly. Standalone commercial industrial parks rarely have H-occupancy silane/chlorine bunkers or waffle sub-fabs.
- **Pocatello (`554,000 sq ft`, <1 yr cold):** Strongest standalone US brownfield fit. Even with 498,500 sq ft of unused space, `Fab 10` is already sized to our cleanroom need, the plant has been cold less than a year, and Idaho Power's tariff offsets much of the mothballed shell upkeep — preserving **$70–148M** (**$51–135M** with AI) of greenfield savings over ten years. Every extra year Pocatello sits cold without wet/inerted layup erodes that lead toward Eugene's curve.
- **Eugene (`1.19M sq ft`, ~18 yrs cold):** Built for a 30,000–50,000 wafer-a-month memory manufacturer or multi-company consortium that fills 120,000–170,000 sq ft of ballroom and draws 30–80 MW. For an 85-tool, 2.2–3.5 MW open prototype foundry, 18-year utility replacement and 1.13M sq ft of carrying costs consume virtually the entire greenfield building saving — trailing Pocatello by **$58–173M** (**$43–127M** with AI).

## Limits

- **No physical inspection or private data.** We have not walked either site, contacted ATREG or the Pocatello receiver, or seen mechanical logs, roof surveys, or Phase I/II environmental reports.
- **Layup and renovation history are unverified.** We do not know whether Pocatello's UPW loop and chillers were drained and purged during the spring 2026 shutdown, nor how much mechanical or cleanroom work Stratacache completed in Eugene between 2020 and 2025.
- **Tax and insurance figures are generic industrial ranges.** Actual Bannock County, Idaho and Lane County, Oregon industrial tax bills depend on post-sale assessed-value appeals and enterprise-zone exemptions.
- **No demolition credit modeled.** Tearing down detached older wings can cut long-term tax and insurance drag, at an upfront demolition and asbestos/chemical-decommissioning cost we have not priced.

## Run it

```bash
python3 models/brownfield_sites.py          # human-readable comparison & 10-year NPV tables
python3 models/brownfield_sites.py --json   # structured JSON output (OSM geometry, tariffs, scenarios)
```
