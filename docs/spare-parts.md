# What the Spare Parts Would Cost

> **Status: Draft for critique (25 December 2026).** A first price and floor-space model for the donor machines and pre-tested spare modules that our [85-tool, 30-day plan](small-fab-evidence.md) assumes, from [`models/spare_parts.py`](../models/spare_parts.py) and [`models/spare_parts_assumptions.json`](../models/spare_parts_assumptions.json). Separates public secondary-market benchmarks from our own engineering guesses. No fab engineer has checked it, and we have no vendor quotes.

**The question:** our 85-tool budget ([`used-tool-fab.md`](used-tool-fab.md)) already allows **$5–15M** for start-up spare parts, but leaves out the donor machines and long-lead modules needed to cap multi-week breakdowns at one week. What would that extra stock cost, where would it sit, and is it cheaper than buying 91 working tools instead?

## What we found

1. **Standardizing the 85 live tools onto 15 chassis families lets 18 unhooked "as-is" donor machines back up the whole line.** Buying mixed brands lot-by-lot at auctions (~38 distinct models) would take about **36 donor machines** — doubling the donor bill, warehouse space, and open-control drivers.
2. **The donor machines plus a pre-tested pool of critical modules add $2.45–6.89M in direct capital, or $3.07–9.65M with our 25–40% contingency.** That raises the money to open in an existing Southeast Asian cleanroom from **$213–671M** to **$216–681M** (or from **$170–519M** to **$173–529M** in our 10× AI case).
3. **Deep spares beat buying 91 live tools (`$218–690M`, `+$5.6–18.4M` to open) on cost, space, speed, and obsolescence risk.** Six extra cleanroom tools cost **$250–500k each just to move and hook up**, add permanent cleanroom space and four staff, run three days slower at the 90th percentile on 10-wafer standard runs (36 days vs. 33), and still stall if an obsolete circuit board cannot be bought.
4. **All 18 unhooked donor carcasses and the module test shop fit in about 4,510–5,885 sq ft of dry warehouse space — and zero ISO 5 cleanroom.** At an oversized brownfield campus like [Pocatello, Idaho](pocatello-site.md) (554,000+ sq ft of buildings), that is **about 1% of the roofed floor**, or roughly a third of its unused 16,000 sq ft expansion shell alone.
5. **Spread over 10 years at 360 runs a year (70% fill, 15,120 paid full-tile designs a year), the extra stock adds $20–$64 in capital per design, or $52–$149 including yearly module rebuilds.** That is **$0.71–$2.05 a chip** on a 5-wafer express run (73 good chips) and **$0.35–$1.00 a chip** on a 10-wafer standard run (149 good chips).

**Hold standardized donor carcasses in dry storage and pre-tested pumps, RF racks, quartz tubes, and laser modules on the shelf, rather than hooking up six more live tools.**

## Three strategies compared

Our main budget already includes **$5.1–15.3M** (`First spare parts`, scaled from $5–15M at 82 tools) for routine wear items — elastomer and Kalrez vacuum seals, valves, mass-flow controllers, halogen and mercury lamps, polishing heads, sputter targets, wet-bench plumbing, and 8-hour preventive-maintenance kits — plus **$2–5M a year** for tool replacement in running costs ([`used-tool-fab.md`](used-tool-fab.md), [`public-fab-budget.md`](public-fab-budget.md)).

Below we compare leaving it at that (**A**), adding standardized donor carcasses and a pre-tested critical module pool so 3-week outages become 1-week swaps (**B**), or skipping deep spares and buying six more live, hooked-up cleanroom tools (**C**, the 91-tool `without spares` path in [`small-fab-evidence.md`](small-fab-evidence.md)). Turnaround figures are simulated at 360 runs a year for 3.3 V chips (`average / nine in ten back by`):

| Strategy | Tools | Donors | Extra to open | To open | Extra each year | 5-wafer runs | 10-wafer runs |
|---|---:|---:|---:|---:|---:|---:|---:|
| A. Baseline shelf spares only | 85 | 0 | $0 | $213–671M | $0 | 29 / 34 d | 34 / 41 d |
| **B. 85 tools + donor carcasses & module pool** | **85** | **18** | **+$3.1–9.6M** | **$216–681M** | **+$0.48–1.29M** | **26 / 29 d** | **30 / 33 d** |
| C. 91 live tools, no deep spares | 91 | 0 | +$5.6–18.4M | $218–690M | +$0.72–1.27M | 27 / 31 d | 31 / 36 d |

- **Why Strategy A misses the 30-day goal:** without long-lead spares on site, a single 3-week wait for a pump overhaul, custom quartz tube, or obsolete VME board pushes nine 5-wafer express runs in ten out to **34 days** on our second-draft flow (or **38 days** on the first-draft metrology schedule in [`safer_fab.py`](../models/safer_fab.py)), and 10-wafer standard runs out to **about 41 days** (38–46 across simulation repeats because long outages are rare; [`speed-curve.md`](speed-curve.md)).
- **Yearly rebuilds in Strategy B ($0.48–1.29M/yr):** covers sending ~42.5 swapped modules a year (`0.5` long-outage events per tool across 85 tools) out for third-party rebuild or replacement ($8–22k each), $120–300k/yr for KrF excimer-laser chamber and optics service across two scanners, and $4–10/sq ft/yr to keep the warehouse dry. In practice, part or all of this could draw from the **$2–5M/yr** tool-replacement allowance already inside the fab's $27–47M/yr running budget; we show it as an addition so Strategy B is not flattered.

### What it adds to a design and a chip

Full-tile 3.3 V designs at 70% paid fill (42 paid slots a run), spreading the contingency-loaded capital addition over 10 years:

| Strategy & volume | Designs/yr | Cap/design | Rebuild/design | Total/design | 5w (73 chips) | 10w (149 chips) |
|---|---:|---:|---:|---:|---:|---:|
| **Strategy B, 360 runs/yr** | **15,120** | **$20–$64** | **$32–$86** | **$52–$149** | **$0.71–$2.05** | **$0.35–$1.00** |
| Strategy B, 180 runs/yr | 7,560 | $41–$128 | $63–$171 | $104–$299 | $1.42–$4.09 | $0.70–$2.00 |
| Strategy B, 52 runs/yr | 2,184 | $140–$442 | $219–$592 | $359–$1,034 | $4.92–$14.17 | $2.41–$6.94 |
| Strategy C, 360 runs/yr | 15,120 | $37–$122 | $47–$84 | $84–$205 | $1.16–$2.81 | $0.57–$1.38 |
| Strategy C, 180 runs/yr | 7,560 | $74–$243 | $95–$167 | $169–$411 | $2.31–$5.63 | $1.13–$2.76 |
| Strategy C, 52 runs/yr | 2,184 | $256–$842 | $328–$579 | $584–$1,421 | $8.01–$19.47 | $3.92–$9.54 |

At 360 runs a year, Strategy B adds **about 2–4%** to our $2,500–$3,900 operating cost for a full-tile design ([`speed-curve.md`](speed-curve.md)) — or **under 2%** if yearly module rebuilds are funded out of the existing $2–5M/yr tool-replacement budget (`$20–$64` per design).

## Which parts break for weeks

Public reports from aging research fabs show that multi-week tool outages come from two different problems — **obsolete proprietary parts** and **long overhaul turnarounds on heavy wear modules**:

- **Cited primary facts (precedents, not quotes for our site):**
  - **Obsolescence risk on aging fabs:** Sandia National Laboratories' MESA complex scores its older tools explicitly on single-point obsolescence and the risk of month-long outages once vendor parts end ([Sandia OSTI 1838584, January 2022](https://www.osti.gov/servlets/purl/1838584)). UC Berkeley's Microlab lost a wafer stepper for two months and a line-width microscope for five weeks in 2008 ([2008 report](https://microlab.berkeley.edu/text/2K8YER/bob.html)), while keeping five standardized Lam Rainbow and TCP etchers running in-house ([2007 report](https://microlab.berkeley.edu/text/2K7YER/Bob.html)).
  - **Vacuum pumps (3–6 week outside rebuilds):** Process powders and halides (`TEOS`, `WF₆`, `AlCl₃`) seize sub-fab dry pumps. Public US vacuum dealers list rebuilt Edwards `iH1000` and `iH1800` dry pumps at **$14,000–$22,500** ([Provac iH1000](https://www.provac.com/products/edwards-ih-1000-dry-pump), [Provac iH1800](https://www.provac.com/products/edwards-ih-1800-dry-pump-rebuilt), [VacuumLK](https://www.vacuumlk.com/product-page/edwards-ih1000-mk5-refurbished); accessed Dec 2026), rebuilt CTI/Brooks `Cryo-Torr 8` cryopumps at **$7,500–$8,500** ([Provac](https://www.provac.com/products/cti-cryo-torr-8-vpb-cryo-pump), [Austin Cryogenics](https://www.austincryogenics.com/products/cti-cryo-torr-8-high-vacuum-pump); accessed Dec 2026), and rebuilt mag-lev turbomolecular pumps at **$5,000–$18,000** depending on size and controller ([PTB Sales](https://www.ptbsales.com/rebuilt/high-vacuum/turbo.html), [EquipX](https://www.equipx.net/vacuum/turbomolecular-pumps-systems); accessed Dec 2026).
  - **RF plasma chains, ion sources, quartz tubes, and KrF lasers:** Secondary dealers list refurbished Advanced Energy RF generators at **$6,000–$25,000** and motorized vacuum-capacitor matchboxes at **$3,500–$7,000** ([Machinio AE listings](https://www.machinio.com/brand/advanced-energy?search=rls); accessed Dec 2026). Vertical 200 mm LPCVD and oxidation quartz process tubes cost **$9,500–$25,000+** before low-alkali `GE224` glass premiums and silicon-carbide boats, with 4–8 week glassblowing lead times ([Caladan Semi 2026 guide](https://caladansemi.com/blog/used-lpcvd-furnace-tube-buying-guide-2026), [CGI Quartz](https://cgiquartztubes.com/product/vertical-furnace-quartz-tube/); accessed Dec 2026). Implanter Bernas ion sources last roughly **50–150+ arc hours** before rebuild ([Industrial Accelerators implant chapter](https://accel-link.ca/wp-content/uploads/2024/08/ImplantchapterIndustrialAccerators2012.pdf)), with third-party refractory parts sold by [Plansee](https://ionimplant.plansee.com/). ASML aims to keep `PAS 5500` scanners running until at least 2035 ([ASML 2025 Annual Report](https://ourbrand.asml.com/m/8ab959d4926657b/original/asml-2025-annual-report-strategic-report-section.pdf-1)), and independent houses such as [Epicrew](https://www.epicrew.com/en/e_laser/) refurbish older Cymer `ELS-6000/7000` KrF laser modules, though university labs still note heavy specialist dependence ([UCSB Nanofab](https://wiki.nanofab.ucsb.edu/wiki/Stepper_3_(ASML_DUV))).

An unrefurbished donor carcass cannot supply a trustworthy dry pump, cryopump, excimer discharge chamber, or ultra-clean gate-oxide quartz tube on short notice — those parts on an "as-is" machine are worn, contaminated, or already removed. Strategy B pairs the donor carcasses with **62 pre-tested drop-in modules and an on-site test bench**:

| Subassembly / test kit | Qty | Unit | Total | Basis |
|---|---:|---:|---:|---|
| Sub-fab dry roughing pumps | 10 | $14–26k | $140–260k | sourced |
| Mag-lev turbomolecular pumps and controllers | 8 | $8–18k | $60–144k | sourced |
| Cryopumps and helium compressors | 8 | $8–12k | $60–96k | sourced |
| RF/DC generators and motorized matchboxes | 12 | $10–32k | $114–384k | sourced |
| Wafer-handling robots and servo controllers | 8 | $10–22k | $80–176k | sourced |
| KrF excimer laser chamber, LNM and scanner kit | 1 | $350–950k | $350–950k | assumption |
| Implanter Bernas ion sources and HV supplies | 9 | $10–25k | $90–225k | sourced |
| Cleanliness-dedicated furnace quartz tubes and heaters | 5 | $22–52k | $110–260k | sourced |
| Board test rigs, leak detector and N2 dry cabinets | 1 | $150–355k | $150–355k | assumption |
| **Subassembly pool subtotal** | **62** | | **$1.15–2.85M** | |

- **Why six ion sources and five quartz tubes:** dopant cross-contamination (`B`, `P`, `As`) and furnace cleanliness rules mean a gate-oxide tube (`GE224` quartz) or boron ion source cannot swap into a polysilicon or arsenic slot. Each cleanliness group needs its own ready spare on the rack.
- **Why a week, not a day:** swapping a pump, robot, quartz tube, or VME board takes hours, not weeks — but pumping down, baking out moisture, helium leak-checking, and running particle and film qualification wafers before trusting customer lots still turns a major chamber opening into a **3- to 7-day recovery**. That is why `SPARES = (0.5, 7)` caps long outages at seven days rather than eight hours.

## Donor machines vs. more working tools

Public liquidation sales show a wide gap between **refurbished, warrantied, hooked-up cleanroom tools** and **unrefurbished "as-is, where-is" carcasses** bought solely for proprietary boards, castings, linear motors, slit valves, and wiring harnesses:

- **Public benchmarks:** [BelGaN's January 2025 bankruptcy auction](https://evertiq.com/news/57059) (`online-auctions.be`) liquidated an entire 5,000 m² 150/200 mm fab's movable machinery for roughly **€23M**. Korean press estimated [Samsung's autumn 2026 sale](https://www.thelec.net/news/articleView.html?idxno=15285) of ~300 closed-line 200 mm tools at **$20–60M (~$70,000–$200,000 per tool as they stood)** ([`fab-shortlist.md`](fab-shortlist.md)). At the scarce end, a used-equipment dealer's Q2 2026 price index listed `ASML PAS 5500` scanners at **$450,000 as-is** against **$750,000–$1.5M refurbished** ([Caladan Semi](https://caladansemi.com/blog/used-semiconductor-equipment-price-index-q2-2026), [`engineer-question-research.md`](engineer-question-research.md)).
- **Skipping cleanroom hookup is where the big saving comes from:** in [`used-tool-fab.md`](used-tool-fab.md), refurbishing a working tool adds **50–100%** of its purchase price, and moving, rigging, and hooking it up to ISO 5 cleanroom air, sub-fab pumps, double-contained toxic gas sticks, ultra-pure water, and exhaust scrubbers costs **$250,000–$500,000 per tool**. An unhooked donor carcass needs only de-installation, nitrogen purge, crating, freight, and dry warehouse rigging — modeled at **$20,000–$45,000 per machine**.

### Standardizing 85 tools into 15 chassis families

Our 85 live tools sit in 35 separated process and measurement pools plus three support groups (23 tool rows in [`used_tool_fab_assumptions.json`](../models/used_tool_fab_assumptions.json)). Standardizing on shared mainframes — for example, putting general PECVD, HDP gap-fill, and tungsten CVD on one **Applied Materials Centura 5200** mainframe family instead of mixing in pump-heavy `P5000` tools, sharing the **ASML PAS 5500** stage and electronics across KrF and i-line scanners, and sharing the **Axcelis GSD 200** spinning-disk end-station across high-current and high-energy implanters — covers all 85 tools with **15 chassis families and 18 donor carcasses**:

| Chassis family | Live | Donors | As-is | Landed |
|---|---:|---:|---:|---:|
| ASML PAS 5500 scanner platform | 4 | 2 | $195–600k | $235–690k |
| TEL Clean Track ACT 8 | 2 | 1 | $40–150k | $60–195k |
| Lam TCP / Rainbow 200 mm plasma etcher | 8 | 2 | $65–190k | $105–280k |
| Gasonics L3510 microwave resist stripper | 4 | 1 | $15–50k | $35–95k |
| Automated polypropylene / PTFE wet bench | 5 | 0 | $0 | $0 |
| Varian E500 medium-current implanter | 2 | 1 | $60–220k | $80–265k |
| Axcelis GSD 200 mm high-current / high-energy implanter | 4 | 2 | $210–740k | $250–830k |
| TEL Alpha-8SE vertical furnace | 11 | 1 | $15–70k | $35–115k |
| Steag / Mattson Heatpulse 8108 rapid heater | 4 | 1 | $30–95k | $50–140k |
| Applied Materials Endura 5500 PVD mainframe | 4 | 1 | $65–210k | $85–255k |
| Applied Materials Centura 5200 CVD mainframe | 11 | 2 | $95–270k | $135–360k |
| Ebara F-REX200 rotary CMP polisher | 6 | 1 | $35–200k | $55–245k |
| Hitachi S-9220 CD and defect-review SEM | 4 | 1 | $35–120k | $55–165k |
| KLA / Soluris optical metrology and defect inspection | 7 | 1 | $65–240k | $85–285k |
| 200 mm prober, scrubber and wafer-handling support | 9 | 1 | $15–75k | $35–120k |
| **Total standardized fleet** | **85** | **18** | **$0.94–3.23M** | **$1.30–4.04M** |

- **Why wet benches need zero carcasses:** a 5.5 m polypropylene wet deck uses standard PTFE pneumatic valves, heaters, megasonic transducers, and industrial PLCs that sit cheaply on a shelf without storing a whole plastic tank bench.
- **What an unstandardized auction mix would cost:** buying 38 mixed models across opportunistic liquidation lots would require **36 donor carcasses ($2.60–8.08M landed)** — adding $1.3–4.0M before contingency, doubling warehouse space, and forcing technicians and open-control [`secsgem` gateways](fab-walkthrough.md) to support twice as many legacy buses.

### Floor space and simultaneous-outage risk

- **4,510–5,885 sq ft of dry gray space, 0 sq ft of cleanroom:** Using the machine dimensions in [`models/tool_sizes.json`](../models/tool_sizes.json) (plus 2.5 m² for an unhooked KrF laser frame), the 18 donor carcasses have a raw footprint of **135.7 m² (1,460 sq ft)**. Allowing 2.2–2.8× for power racks, crates, and pull aisles (`3,210–4,085 sq ft`) plus `1,300–1,800 sq ft` for subassembly pallet racks, horizontal quartz-tube coffins, nitrogen-purged PCB cabinets, and a board-test and helium-leak-check bench brings total dry storage to **4,510–5,885 sq ft**. At [Pocatello](pocatello-site.md), that is **0.8%–1.1%** of the campus's 554,000+ sq ft of buildings (or **28%–37%** of its unused 16,000 sq ft expansion shell), whereas Strategy C's 91 live tools need **+900–1,257 sq ft** of active ISO 5 cleanroom.
- **Why 91 live tools remain fragile:** even after adding six live tools, **27 of the 35 separated pools in Strategy C still have only two machines** (down from 31 of 35 in the 85-tool line). If one tool in a 2-tool pool waits three weeks for an obsolete board, any long or routine breakdown on its partner halts every run at that step. Cutting long outages from 21 days to 7 days reduces expected overlapping long-outage time in a 2-tool pool **ninefold** (`(21 / 7)² = 9`), while guaranteeing that the discontinued board or casting actually exists on site.

## Limits

- **"As-is" donors can arrive with the exact weak board already dead or stripped.** Buying blind auction carcasses without board inventories risks paying freight on empty shells. That is why Strategy B budgets **$150–355k** for test jigs, a helium leak detector, and nitrogen storage cabinets to test pulls on arrival, and why a technician should inspect high-value donors (`PAS 5500`, `GSD`, `Endura`) before purchase.
- **KrF excimer laser prices are our widest single component guess.** Proprietary `Cymer ELS-6000/7000` discharge chambers, line-narrowing optics, and ASML stage alignment software have no public price list; our **$350–950k** capital reserve and **$120–300k/yr** laser overhaul allowance could easily vary by 2×.
- **The in-house mask writer (`Bay 0`) is not covered here.** Our `$12–25M` mask shop has a single `Mycronic SLX` writer ([`mask-shop.md`](mask-shop.md)); buying a second laser writer just for parts would cost millions, so `Bay 0` still depends on a vendor service contract or fast air-freight spares.
- **Contaminated wet parts cannot cross clean/metal boundaries.** Electronics racks, motors, power supplies, robots, and external pumps swap freely across a chassis family, but chamber bodies, electrostatic chucks, and quartz hardware that have seen aluminum, cobalt, or heavy dopants cannot move onto pre-metal or gate-oxide tools without risking killer defects.
- **Outage rates (`0.5/yr` per tool) and 7-day swap recovery remain assumptions,** not measurements from a 25-year-old 200 mm line ([`small-fab-evidence.md`](small-fab-evidence.md)).

## Run it

```bash
python3 models/spare_parts.py
python3 models/spare_parts.py --json
```
