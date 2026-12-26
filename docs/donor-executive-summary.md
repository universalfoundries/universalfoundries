# Two-Page Donor Executive Summary: Five-Year Operating Plan (Idaho vs. Overseas)

> **Status: Draft / Exploratory Donor Brief (25 December 2026).** Reproducible five-year operating model from [`models/donor_summary.py`](../models/donor_summary.py), synthesizing [`public-fab-budget.md`](public-fab-budget.md), [`pocatello-breakeven.md`](pocatello-breakeven.md), [`where-to-build.md`](where-to-build.md), [`malaysia-and-mexico.md`](malaysia-and-mexico.md), [`spare-parts.md`](spare-parts.md), and [`product-ladder.md`](product-ladder.md). Download the formatted two-page print edition at [`Universal-Foundries-Donor-Summary.pdf`](https://universalfoundries.org/downloads/Universal-Foundries-Donor-Summary.pdf). Nothing herein is a securities offering, commercial quote, legal/tax advice, or a commitment by any organization.

---

## Page 1 — The Mission, Public-Good Thesis & Two Site Versions

### Why Universal Foundries Exists
AI tools are collapsing the time and team size required to design custom silicon, unleashing a long tail of hardware builders across universities, startups, robotics labs, and scientific instruments. Physical chip fabrication remains the bottleneck: legacy commercial multi-project wafer (MPW) shuttles take **6 to 13 months** (~1 design iteration per year), hide process recipes behind NDAs, and strand working prototypes before volume production.

**Universal Foundries** is an exploratory plan for a **501(c)(3) open-access, agent-native 180 nm semiconductor foundry**:
- **~30-day close-to-chip turnaround** (33 days p90 on [standard 10-wafer runs](speed-curve.md) yielding ~149 bare good full-tile chips; ≤30 days on [5-wafer express runs](fifty-chips-thirty-days.md)), giving a hardware team **5.7 design iterations a year** instead of ~1.
- **85 refurbished 200 mm tools + 1 captive Mycronic SLX laser mask writer**, backed by [18 unhooked donor carcasses and 62 pre-tested critical spare modules](spare-parts.md), operated 24/7 by an [AI- and robotics-assisted crew of **61 to 91 staff**](fab-staffing.md#with-ai) focused on physical maintenance and safety.
- **100% open public good:** every recipe, wafer-lineage metrology dataset, defect image, and [UF180 open PDK](https://github.com/universalfoundries/uf180) model is published under permissive open licenses, turning every unsold reticle tile into a free public process experiment.

### Why Two Five-Year Operating Plans?
Location and building availability dominate donor capital efficiency far more than local wages. Because we have not chosen a site, we model our five-year donor plan in two complete versions:
1. **Version A — Idaho (US Brownfield + In-Kind Tool Gifts):** Refitting the empty 200 mm, 180 nm campus at **2300 W. Buckskin Rd., Pocatello, Idaho** ([`Fab 10`](pocatello-site.md), cold <1 year, 57,000+ sq ft wafer cleanroom + 7,000 sq ft probe/assembly rooms), paired with US IDM 501(c)(3) used-tool donations and `26 U.S.C. § 170(e)(4)` OEM research discounts.
2. **Version B — Overseas (Kulim Hi-Tech Park, Malaysia):** Building a right-sized ~47,500 sq ft 200 mm cleanroom inside **Malaysia's active 200 mm foundry cluster** (SilTerra, Infineon, X-FAB) — our lowest-risk overseas operating benchmark ([`malaysia-and-mexico.md`](malaysia-and-mexico.md)) — alongside an upside case if an existing 200 mm cleanroom carve-out (such as ams OSRAM's Kulim 2) becomes available.

### Side-by-Side Site & Capital Comparison (`61–91` AI Crew, Incl. Deep Spares)

| Dimension | Version A — Pocatello, Idaho (US) | Version B — Kulim, Malaysia (Overseas) |
|---|---|---|
| **Cleanroom facility** | **Existing 200 mm `Fab 10` campus** (fits all 85 tools + mask shop + probe/assembly; cold <1 yr, uninspected) | **No confirmed empty 200 mm shell today**; primary plan builds a new ~47.5k sq ft cleanroom (*carve-out lease upside*) |
| **Equipment sourcing & tax leverage** | Eligible for **US IDM 501(c)(3) tool/donor gifts** + [`26 U.S.C. § 170(e)(4)`](https://www.law.cornell.edu/uscode/text/26/170) OEM grants (**−$15M to −$86M** cash saved) | Market-priced refurbished 200 mm tools; **gated by [Malaysia DOE 5-year used-equipment import rule](https://www.doe.gov.my/wp-content/uploads/2021/09/1.-Guidelines-for-the-Transboundary-Movement-of-Used-Electrical-and-Electronic-in-Malaysia.pdf)** |
| **AI compute & trade friction** | **No export license** for frontier AI servers; **0% US tariff**; 50 mi from DoE Idaho National Lab (INL) | [BIS license check](https://www.govinfo.gov/content/pkg/FR-2026-11-19/html/2026-23529.htm) for frontier AI servers (US-parent exemption unclear for nonprofits); [semiconductors currently US-tariff-exempt](https://www.govinfo.gov/content/pkg/FR-2026-12-03/pdf/2026-24542.pdf) |
| **200 mm workforce & vendors** | ~342 local fab staff laid off in Spring 2026; thinner local OEM vendor bench | **Deepest 200 mm technician, spares, and OEM service hub** in SE Asia |
| **Grid power & local tax rules** | [Idaho Power Schedule 19](https://www.idahopower.com/accounts-service/understand-your-bill/pricing/idaho-pricing/business-pricing/large-general-service/schedule-19/) (**7.1–7.5 ¢/kWh**); [Idaho Code § 63-3622NN](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH36/SECT63-3622NN/) & [§ 63-602NN](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH6/SECT63-602NN/) exemptions | Tenaga Nasional Berhad (TNB) medium-voltage (**~11.5 ¢/kWh**); tax holidays add little to a nonprofit |
| **Loaded pay (`61–91` AI crew)** | **$102–$119k/person** ([2025 Idaho Dept. of Labor Pocatello MSA OEWS](https://lmi.idaho.gov/wp-content/uploads/2025/08/Pocatello_ID_2025.pdf) × 1.32 load) → **$6.2–$10.9M/yr** payroll | **$25–$40k/person** (senior fab maintenance & safety roles) → **$1.5–$3.6M/yr** payroll |
| **Pre-opening donor cash ask** *(capex + deep spares + AI build)* | **`$180–$602M`** (`E3`: ~30 tools intact in `Fab 10` + 80% donated rest)<br>**`$194–$640M`** (`E2`: empty shell + 80% donated shipped-in tools)<br>*(`$209–$688M` `E0` if zero tools donated)* | **`$253–$788M`** (new right-sized cleanroom + market tools + deep spares)<br>*(**`$180–$584M`** if an existing 200 mm cleanroom carve-out is secured)* |
| **Steady-state annual running cost** | **`$27.5–$53.1M/yr`** *(bottom-up Idaho; `+$6.1–$9.9M/yr` structural US gap)* | **`$21.4–$43.2M/yr`** *(lowest long-term operating floor)* |

**Why Idaho requires `$57–$152M` less donor cash over 5 years than a new overseas build:** Over five operating years, Malaysia's `$6.1–$9.9M/yr` lower operating floor saves `$16–$34M` in net operating grants. However, having an existing 200 mm cleanroom in Pocatello plus US 501(c)(3) tool gifts saves **`$73–$186M` upfront** (`$180–$602M` vs. `$253–$788M`). Overseas wins on 5-year cash (`$236–$746M`) **only if** an existing overseas cleanroom carve-out is secured and 20-year-old tools clear customs — or over Years 6–15+ if US costs land at the high end without federal open-R&D contracts.

---

## Page 2 — Five-Year Operating Plan, Donor Ask & Milestone Gates

### Year-by-Year Operating Plan (Primary 10-Wafer Standard Shuttle Baseline, Full Ramp)

Across Operating Years 1–5, the 85-tool line ramps from monthly (`12/yr`) to weekly (`52/yr`) to daily (`360/yr`) shuttles while capping paid shuttle fill at **70%** so at least 30% of every reticle remains available for open process experiments (and optional infill). Both versions preserve **`$500` Quarter-tile** and **`$100` Student/Maker** access tiers; Version A prices commercial **Full tiles at `$3,000`** (`$20/good chip` for 30-day domestic tariff-free silicon, vs. `$2,500` in Version B; Version A at `$2,500` is shown in the scenario table below).

| Line Item | Pre-Open | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 | 5-Yr Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Shuttles / year** (10-wafer standard runs) | Build (1–2.6 yr) | 12 | 52 | 150 | 250 | 360 | **824** |
| **Paid shuttle fill rate** (capped at ≤ 70%) | — | 40% | 55% | 70% | 70% | 70% | **70% steady** |
| **Paid full-tile design equivalents** | — | 288 | 1,716 | 6,300 | 10,500 | 15,120 | **33,924** |
| **Free open-experiment full tiles** | — | 432 | 1,404 | 2,700 | 4,500 | 6,480 | **15,516** |
| **VERSION A — IDAHO (`Fab 10` + `E3` Donated/In-Place Tools, `$3,000` Full)** | | | | | | | |
| Gross fab + mask-shop + open-team opex | — | $27.5–$53.1M | $27.5–$53.1M | $27.5–$53.1M | $27.5–$53.1M | $27.5–$53.1M | **$137–$266M** |
| Earned chip net contribution (after direct wafer/mask/probe cost) | — | $0.5M | $3.3M | $12.8M | $21.3M | $30.6M | **$68.5M** |
| **Net donor cash grant required (Version A)** | **$180–$602M** | **$27.0–$52.6M** | **$24.2–$49.8M** | **$14.7–$40.3M** | **$6.2–$31.8M** | **$0.0–$22.5M** | **$252–$799M** |
| *Version A Year-5 low-end operating surplus* | — | — | — | — | — | ***+$3.2M/yr*** | *(Op grant: $72.0–$197.1M)* |
| **VERSION B — OVERSEAS (Malaysia New Cleanroom + Market Tools, `$2,500` Full)** | | | | | | | |
| Gross fab + mask-shop + open-team opex | — | $21.4–$43.2M | $21.4–$43.2M | $21.4–$43.2M | $21.4–$43.2M | $21.4–$43.2M | **$107–$216M** |
| Earned chip net contribution (after direct wafer/mask/probe cost) | — | $0.4M | $2.5M | $9.9M | $16.6M | $23.8M | **$53.2M** |
| **Net donor cash grant required (Version B)** | **$253–$788M** | **$21.0–$42.8M** | **$18.9–$40.7M** | **$11.4–$33.3M** | **$4.8–$26.6M** | **$0.0–$19.3M** | **$309–$951M** |
| *Version B Year-5 low-end operating surplus* | — | — | — | — | — | ***+$2.5M/yr*** | *(Op grant: $56.2–$162.7M)* |

### Sensitivity Across Equipment Donations, Production Graduation & Half-Demand

| Scenario (5 Operating Years + Pre-Opening) | Pre-Open Cash | 5-Yr Operating Grant | Whole 5-Yr Donor Ask | Year-5 Low-End Surplus | All-In Donor Cost / Design |
|---|---:|---:|---:|---:|---:|
| **A1. Idaho Primary (`E3` intact+donated, 10w @ `$3,000` Full)** | **$180–$602M** | **$72.0–$197.1M** | **$252–$799M** | **`+$3.2M/yr`** | **$7,431–$23,566** |
| **A2. Idaho Shipped-In (`E2` 80% donated, 10w @ `$2,500` Full)** | $194–$640M | $84.1–$212.4M | $278–$852M | — (`−$3.6M/yr`) | $8,201–$25,127 |
| **A3. Idaho Graduation Option (`E3`, 5w/20-COB ladder @ `$2,500`)** | $180–$602M | $72.2–$196.2M | $252–$799M | **`+$4.3M/yr`** | $7,436–$23,538 |
| **A4. Idaho Half-Demand Downside (`E3`, 50% ramp: 19,902 designs)** | $180–$602M | $97.1–$225.4M | $277–$828M | — (`−$6.2M/yr`) | $13,927–$41,590 |
| **B1. Overseas Primary (Malaysia New Build, 10w @ `$2,500` Full)** | **$253–$788M** | **$56.2–$162.7M** | **$309–$951M** | **`+$2.5M/yr`** | **$9,100–$28,033** |
| **B2. Overseas Existing-Shell Upside (Carve-Out @ `$2,500` Full)** | **$180–$584M** | **$56.2–$162.7M** | **$236–$746M** | **`+$2.5M/yr`** | **$6,964–$22,005** |
| **B3. Overseas Graduation Option (New Build + 5w/20-COB ladder)** | $253–$788M | $48.1–$146.5M | $301–$935M | **`+$10.4M/yr`** | $8,864–$27,556 |
| **B4. Overseas Half-Demand Downside (New Build, 50% ramp)** | $253–$788M | $75.6–$184.7M | $328–$973M | — (`−$4.8M/yr`) | $16,492–$48,887 |

*(Note: "Paid full-tile design equivalents" count 1.0 per `3.48 × 3.48 mm` tile; because Half, `$500` Quarter, and `$100` Student slices pack 2 to 40 projects per tile, 33,924 full-tile equivalents serve roughly **60,000–120,000+ individual tape-outs**. At the 91-staff high-end cost floor — `$53.1M/yr` in Idaho or `$43.2M/yr` in Malaysia — ongoing annual public/philanthropic or DoE/INL/NSF open-R&D support of `$15–$23M/yr` remains necessary in Year 5.)*

### Stage-Gated Donor Deployment & Go/No-Go Site Decision

Donors do **not** commit `$200M+` upfront before demand and building physics are verified:

1. **Stage 0 — `$2.0M` Demand & Site Validation Gate (Months 1–12, [`demand-test.md`](demand-test.md)):** Run four open shuttles on bought merchant wafers (`~168` full-tile equivalents) to measure real customer willingness-to-pay; commission an independent MEP/cleanroom/Phase-I environmental inspection of Pocatello `Fab 10`; solicit non-binding 501(c)(3) 200 mm tool gift letters from US IDMs; and obtain a written customs ruling from Malaysia DOE/MITI on importing 20-year-old wafer tools plus Kulim 2 carve-out terms.
2. **Stage 1 — Site Selection Gate (Month 12, [`pocatello-breakeven.md`](pocatello-breakeven.md) §4):** Commit to **Version A (Idaho)** if `Fab 10` cold-restart/remediation capex is `≤ $55M`, in-kind US tool pledges cover `≥ 50–80%` of our 85-tool list, and Phase 0 demand tracks toward `≥ 260–335` shuttles/yr. Pivot to **Version B (Overseas)** if `Fab 10` fails inspection, if aging tools require `180+` staff (`+$14.5M/yr` US payroll penalty), or if an existing overseas cleanroom carve-out clears customs and open-publication rules.
3. **Stage 2 — Pre-Opening Refit & Process Qualification (`$180–$602M` Idaho `E3` / `$253–$788M` Overseas New, ~1–2.6 yrs with AI):** Acquire/lease facility, rig 85 tools + 18 donor carcasses + captive SLX mask shop, and qualify the open 3.3 V 180 nm baseline (`UF180`).
4. **Stage 3 — Five-Year Ramp Reserve (`$72–$197M` Idaho / `$56–$163M` Overseas across Years 1–5):** Escrowed multi-year operating bridge releasing tranches against published shuttle turnaround (`≤ 33` days p90), paid design count, and 100% open recipe/metrology releases.

## Run It

```bash
python3 models/donor_summary.py
python3 whitepaper/build_donor_pdf.py
```
