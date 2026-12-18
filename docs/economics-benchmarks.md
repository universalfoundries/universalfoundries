# Primary-Source 200 mm Fab Operating Economics & Benchmarks

> **Status: Research Memo (Compiled December 2026 from FY2024–FY2025 SEC 10-K / 20-F filings, TWSE/HKEX/Euronext/Bursa Malaysia reports, BLS NAICS 334413 wage data, CHIPS Act disclosures, and BCG/SIA/SEMI studies).**

This memo provides the primary-source empirical floor behind [`models/assumptions.json`](../models/assumptions.json).

---

## 1. Public Pure-Play Mature-Node / 200 mm Foundry Benchmarks

| Foundry | Capacity (200 mm Equiv.) | FY2024 / FY2025 Revenue | Implied / Reported 200 mm ASP | GAAP Gross Margin | Utilization (2024–2025) | Headcount & FTE / kWSPM | Sustaining CapEx (% Rev) |
|---|---|---|---|---|---|---|---|
| **SkyWater Technology** (`SKYT`, US) | Bloomington MN: ~10–12k WSPM<br>Austin Fab 25 (closed Jun 30, 2025): ~33.3k WSPM (~400k/yr, 65–130 nm) | FY24: $342.0M ($214.3M ATS)<br>FY25: $442.1M ($212.5M ATS, $25.2M Legacy Wafer, $28.9M Tools, **$175.6M Fab 25 H2**) | Fab 25 annualized ($351M): **~$975–$1,170/w** (75–90% util)<br>Bloomington: ATS/NRE-driven (~$1,650–$2,000/slot equiv) | FY24: 20.3%<br>FY25: 19.7% (Adj. EBITDA $53.2M / 12.0%) | Fab 25 anchored by >$1B multi-year Infineon take-or-pay | FY25: 1,551 total<br>• Fab 25: ~1,000 (**~30 FTE/kWSPM**)<br>• MN+FL: ~551 (**~45–55 FTE/kWSPM**, ATS-heavy) | ~5%–8% ex-customer-funded tools (Sec. 48D 25% ITC offsets basis) |
| **X-FAB** (`XFAB.PA`, EU/US/MY) | 6 fabs (~100–120k 200 mm equiv): Kuching MY (30→40k), Corbeil FR (~35k), Dresden/Erfurt/Itzehoe DE, Lubbock TX | FY24: $816.4M<br>FY25: $870.3M (94% Auto/Ind/Med) | Blended ~$720–$880/w equiv; **$900–$1,400+** on 200 mm BCD-on-SOI / MEMS | FY24: 22.4% (EBITDA 23.1%)<br>FY25: ~21.2%–21.5% (EBITDA 22.6%, D&A 13.8%) | 200 mm CMOS/MEMS: ~95–100%<br>150 mm: ~50% | ~4,200–4,500 (**~37–45 FTE/kWSPM**) | **Explicit guidance: ~5% rev** maintenance (+ up to 10% expansion) |
| **Tower Semiconductor** (`TSEM`, IL/US/JP/IT) | Multi-fab 200 mm core (Israel, Newport Beach CA, San Antonio TX, TPSCo Japan) + 300 mm SiPho/SiGe | FY24: $1,436M<br>FY25: $1,566M | Estimated **$900–$1,600+** specialty 200 mm (higher on SiGe/SiPho) | FY24: 23.6%–23.8%<br>FY25: 23.2% (**50%–65% incremental GM** on util gains) | 200 mm network: **80%–85%** | ~5,400–5,600 globally | **~$200M/yr (~12.8% rev)** incl. routine upgrades & debottlenecking |
| **Vanguard (VIS)** (`5347.TW`, TW/SG) | **3.434M 8" wafers/yr** (~286k WSPM) | FY25: NT$48.59B (~$1.52B) on 2.532M shipped wafers | **NT$19,190 (~$600/wafer)** audited blended (DDIC/PMIC/analog) | FY24: 27.1%<br>FY25: 28.1% (30–35%+ above 80% util) | FY25 avg: **74%** (Q1 24 trough ~60%) | 5,671 FTEs (**~20 FTE/kWSPM** at mega-scale); non-mgmt avg pay NT$1.645M (~$51.4k) | ~10%–13% of 8" rev for sustaining/pilot (>90% of FY25 CapEx went to 12" VSMC) |
| **Hua Hong** (`1347.HK`, China) | 468k 8"-equiv WSPM (8" + 12" Wuxi) | FY24: $2,004M (4.545M wafers)<br>FY25: $2,402M | **$441–$454/wafer** audited blended *(global competitive floor)* | FY24: 10.2%<br>FY25: 11.8% | FY25 avg: **106.1%** | Large China workforce | ~6%–8% of 8" rev sustaining |
| **SilTerra (DNeX)** (`4456.KL`, MY) & **Polar Semi** (US) | SilTerra Kulim: **46k WSPM**<br>Polar MN: **20k → 40k WSPM** ($525M expansion) | SilTerra 2Q25: ~$35M/qtr (pressured under low util & power outage) | SilTerra: ~$500–$750/w est. (37% Emerging Tech: SiPho/MEMS) | Sub-60% util compresses mature 8" into operating loss (MagnaChip Q4 25 fell to **9.3% GM**) | Cyclical pressure under low loading | SilTerra: ~1,000–1,400 (**22–30 FTE/kWSPM**)<br>Polar: ~500–600 @ 20k (**25–30**), +160 to 40k (**~18**) | Polar brownfield expansion: **$26M/kWSPM** ($525M for +20k WSPM) |

---

## 2. Structural Laws of 200 mm Fab Economics

### 1. The 24/7 Skeleton-Crew Scale Floor
Because 200 mm fabs run 4-shift (24/7) operations with lower automation than 300 mm mega-fabs, they carry a **~250–350 FTE minimum crew** (operators, equipment maintenance techs, process/yield engineers, facilities, EHS, QA) regardless of volume:
- **5k–10k WSPM:** 45–60 FTE/kWSPM (~300–550 FTEs). In the US/EU, fixed labor alone exceeds $300–$450/wafer — **small fabs (<12k WSPM) cannot break even on commodity wafers** and must monetize via **ATS/NRE/engineering lots** (SkyWater Bloomington model: $212.5M ATS on ~10–12k WSPM).
- **15k–25k WSPM:** 25–35 FTE/kWSPM (~450–750 FTEs) — minimum viable commercial/mixed-use scale in Western markets.
- **30k–45k WSPM:** 20–30 FTE/kWSPM (~750–1,300 FTEs; e.g., SkyWater Fab 25 at 30 FTE/kWSPM, SilTerra at 22–30).

### 2. Regional Loaded Fab Labor Costs (Fully Burdened $/FTE/Year)
| Region | Fully Loaded Cost ($/FTE/yr) | Mid-Point Used in Models | Source Basis |
|---|---|---|---|
| **United States** | $115,000 – $155,000 | **$135,000** (TX/MN ~$125–135k; CA ~$150k+) | BLS NAICS 334413 & OES 51-9141 ($51.4k tech median; $110k–$135k+ engineers) × 1.30–1.40x burden |
| **Western Europe (DE / FR)** | $105,000 – $140,000 | **$120,000** | BCG/SIA TCO; high statutory social-security burden (1.40–1.60x) |
| **Japan** | $75,000 – $100,000 | **$85,000** | BCG/SIA; USD-favorable yen |
| **Taiwan (Mature Foundry)** | $60,000 – $75,000 | **$68,000** | VIS FY25 TWSE non-managerial avg NT$1.645M (~$51.4k) + statutory/mgmt blend |
| **SE Asia (Malaysia) / China** | $22,000 – $40,000 | **$40,000** *(with expat/senior eng. mix)* | BCG/SIA; X-FAB Kuching / SilTerra Kulim benchmarks |

### 3. Cash COGS per 200 mm Wafer (~25-Mask CMOS/Analog, 75%–80% Utilization)
Across Tower, X-FAB, VIS, and MagnaChip, **~60%–65% of cash fab COGS is fixed** (incremental gross margin is **50%–65%** on utilization gains; each +10 pp utilization adds ~4–6 pp GM):

| Cost Category | Fixed / Variable | US / Western Acquired Fab (20k WSPM) | Overseas / SE Asia Fab (30k WSPM) | Engineering Basis |
|---|---|---|---|---|
| **Direct & Indirect Fab Labor** | ~85% Fixed | $180 – $320 / w | $55 – $110 / w | Biggest driver of the 25%–35% US vs. Asia operating cost gap (BCG/SIA) |
| **Tool Maintenance & Spares** | ~60% Fixed | $110 – $170 / w | $85 – $130 / w | Legacy 200 mm steppers, RF generators, ESCs, vacuum pump rebuilds |
| **Raw 200 mm Silicon Substrate** | 100% Variable | $50 – $70 / w *(Prime CZ)* | $45 – $65 / w *(Prime CZ)* | Epi $80–$120; SOI $220–$350 |
| **Chemicals, Resists, Slurry, Gases** | ~85% Variable | $90 – $140 / w | $75 – $120 / w | Scales with mask count (18–25 CMOS vs. 30–40 BCD/RF) |
| **Utilities (Electricity & UPW)** | ~65% Fixed | $35 – $70 / w | $25 – $45 / w | 200–400 kWh/w (>50% HVAC/vacuum baseload); 1,000–3,000 L gross UPW/w |
| **Facilities, EHS, Tax, Insurance** | ~90% Fixed | $45 – $80 / w | $25 – $45 / w | Cleanroom abatement, hazardous waste, property tax/insurance |
| **Total Cash Fab Cost (ex-D&A)** | **~60–65% Fixed** | **$510 – $850 / w** *(typ. ~$700–$770)* | **$310 – $515 / w** *(typ. ~$360–$420)* | Reconciles with SkyWater Fab 25, X-FAB, VIS ($600 ASP @ 28% GM), Hua Hong ($441 ASP @ 10–12% GM) |

---

## 4. Wafer ASP, ATS / TaaS Pricing & Mask Costs

### 200 mm Commercial Wafer ASP (2024–2025)
- **180 nm Planar CMOS:** $450–$750/w (Asia volume) vs. **$800–$1,300/w** (US/Western specialty)
- **130 nm Planar CMOS:** $600–$1,000/w (Asia) vs. **$1,000–$1,600/w** (US/Western)
- **110 / 90 nm Planar CMOS:** $850–$1,400/w (Asia) vs. **$1,400–$2,200/w** (US/Western; rad-hard/trusted $3,000–$5,000+)
- **BCD / HV Power Analog:** $1,100–$2,200/w (Asia) vs. **$1,800–$3,500+/w** (US/Western)
- **MEMS / Silicon Photonics:** $1,500–$3,000/w (Asia) vs. **$2,000–$4,500+/w** (US/Western)

### Technology-as-a-Service (ATS / NRE) Revenue Model
SkyWater's Bloomington fab (~10–12k WSPM) generated **$212.5M in ATS** + $28.9M in customer-funded Tools in FY2025 by monetizing process R&D directly:
1. **Milestone-gated NRE contracts** ($0.5M–$5.0M+ per custom process/PDK development program),
2. **Tool-access / capacity reservation fees** for custom materials or exotic splits,
3. **Customer-funded capital tooling** installed in the fab with zero foundry CapEx burden,
4. **Engineering / prototype split lots** priced at 2x–5x volume ASP ($2,500–$8,000/wafer, or $25k–$75k+ per 12–25 wafer split lot).

For Universal Foundries, an **ATS / sponsored-process-R&D tier** (where industrial/government sponsors fund custom process module development or dedicated agent-instrumented tool runs while open-track results publish) is a major financial bridge alongside anchor wafer contracts.

### Planar CMOS Mask Set Costs
- **180 nm (22–28 layers):** $60k–$150k full standard set ($150k–$220k+ specialty) | **$3k–$6k** per single custom split mask
- **130 nm (26–34 layers):** $150k–$300k full standard set ($250k–$400k+ specialty) | **$5k–$10k** per single custom split mask
- **90 nm (32–42 layers, OPC/RET):** $300k–$600k full standard set ($500k–$800k specialty) | **$8k–$18k** per single custom split mask

---

## Primary Citations

- SkyWater Technology (`SKYT`) FY2025 Form 10-K, Q3/Q4 2025 earnings releases, Fab 25 8-K/Amendments (`sec.gov`, `ir.skywatertechnology.com`)
- X-FAB Silicon Foundries (`XFAB.PA`) FY2024 & FY2025 Annual Reports (`xfab.com/investors`)
- Tower Semiconductor (`TSEM`) FY2024 & FY2025 Form 20-F & earnings releases (`sec.gov`, `ir.towersemi.com`)
- Vanguard International Semiconductor (`5347.TW`) FY2024–FY2025 Annual & Sustainability Reports (`vis.com.tw`)
- Hua Hong Semiconductor (`1347.HK`) FY2024–FY2025 HKEX Filings (`hkexnews.hk`)
- DNeX / SilTerra (`4456.KL`), MagnaChip (`MX`), Polar Semiconductor CHIPS disclosures (`nist.gov`, `polarsemi.com`)
- U.S. BLS NAICS 334413 & OES 51-9141 (`bls.gov`); BCG & SIA *Government Incentives and US Competitiveness in Semiconductor Manufacturing* (`bcg.com`); SEMI, TrendForce, TechInsights.
