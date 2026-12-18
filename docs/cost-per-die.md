# Complete End-to-End Cost per Delivered QFN-48 Die (<30-Day Turn)

> **Status: Quantitative Unit-Economics Analysis (December 2026).** Computed from [`models/cost_per_die.py`](../models/cost_per_die.py), grounded in our standardized `3.48 × 3.48 mm` QFN-48 trade study ([`docs/die-size-trade-study.md`](die-size-trade-study.md)), captive Mycronic SLX mask-shop model ([`docs/mask-shop.md`](mask-shop.md)), and SEC-benchmarked 200 mm fab opex ([`docs/economics-benchmarks.md`](economics-benchmarks.md)).

## Baseline Configuration

- **Standardized Die & Package:** `3.48 × 3.48 mm` die (`3.56 mm` step pitch w/ 80 µm saw street) in JEDEC **QFN-48 (7×7 mm, 0.50 mm pitch)** with fixed 48-pad coordinates
- **Lithography Fleet:** 25/26×33 mm KrF scanner (**63 tiles/reticle** = 60 customer slots + 3 PCM; **42 paid customer tiles** + **21 self-improvement experiment tiles** at 70% fill; 26 shots/wafer × 25 wafers = **650 raw dies/tile**) *(run `python3 models/cost_per_die.py --fleet stepper` for the 36-tile 22×22 mm stepper variant)*
- **Turnaround Budget:** **~26 days (<1 month)** — 1d automated intake/MDP + 2d captive SLX masks + 18d hot-lot 25-wafer cassette + 5d universal KGD wafer probe, diamond saw, zero-NRE QFN-48 assembly/final test & express ship

---

## 1. Cost per Delivered, Tested QFN-48 Chip (250 Shuttles/yr, 50% Raw Yield)

| Order Qty (Packaged QFN-48 Chips) | 25w Cassettes | Direct Cost / Slot | **Direct Cost / Die** | **Fully Loaded / Die (Hybrid Anchor Fab)** | **Fully Loaded / Die (Standalone Overseas 5k Fab)** | **Fully Loaded / Die (Standalone US 5k Fab)** |
|---:|---:|---:|---:|---:|---:|---:|
| **10 chips** | 1 | $1,004 | **$100.38** | **$165.22** | $399.14 | $751.53 |
| **25 chips** | 1 | $1,035 | **$41.41** | **$67.34** | $160.91 | $301.86 |
| **50 chips** | 1 | $1,086 | **$21.72** | **$34.69** | **$81.48** | $151.95 |
| **100 chips** | 1 | $1,190 | **$11.90** | **$18.38** | **$41.78** | $77.01 |
| **250 chips** | 1 | $1,500 | **$6.00** | **$8.59** | **$17.95** | $32.04 |
| **350 chips** | 2 | $2,000 | **$5.71** | **$8.50** | **$14.25** | $24.32 |
| **500 chips** | 2 | $2,310 | **$4.62** | **$6.57** | **$10.59** | $17.64 |

*For comparison, traditional commercial MPW + low-volume unstandardized OSAT QFN-48 packaging runs **$15,000–$45,000+** for 50–100 chips (**$250–$600+/chip**) with a **4–9 month** wait.*

---

## 2. Itemized Per-Customer Slot Cost Breakdown (50 vs. 100 QFN-48 Chips)

| Cost Bucket | 50 Chips / Slot | 100 Chips / Slot | Notes |
|---|---:|---:|---|
| **Captive SLX Masks + Automated MDP** | $355 | $355 | 20 custom plates ($9.2k/shuttle w/ frozen layers + reclaim) + $1.5k MDP ÷ 42 paid tiles + $100 intake |
| **Front-End Wafer Fab (25-Wafer Cassette)** | $268 | $268 | $11,250 marginal silicon/chem/maint ÷ 42 paid tiles |
| **Self-Improvement Exp. Metrology** | $125 | $125 | Carries 21 free foundry-improvement tiles ($250 each) per shuttle |
| **Universal KGD Probe + Diamond Saw** | $78 | $87 | Shared $12k cantilever probe card + smart early-stop probing + $45/w mechanical saw |
| **Zero-NRE QFN-48 Pack, Final Test & Ship** | $260 | $356 | $165 batch load/laser mark/express ship + $1.80/input-KGD leadframe/WB/mold/test @ 95% pack yield |
| **TOTAL DIRECT COST / SLOT** | **$1,086** | **$1,190** | **$21.72 / chip (50)** · **$11.90 / chip (100)** |
| `+ Captive SLX fixed OpEx (24/7, 250/yr)` | +$321 | +$321 | $3.37M/yr ÷ 10,500 paid slots/yr |
| `+ Hybrid anchor fab fixed (pro-rata)` | +$327 | +$327 | $550/wafer fixed overhead share in an anchor-loaded 20k WSPM fab |
| **FULLY LOADED (HYBRID ANCHOR) / SLOT** | **$1,734** | **$1,838** | **$34.69 / chip (50)** · **$18.38 / chip (100)** |
| **FULLY LOADED (STANDALONE OVERSEAS 5k) / SLOT** | **$4,074** | **$4,178** | Carries 100% of a $28M/yr standalone fab with zero anchor customers |

---

## 3. Why Raw Yield Barely Moves Cost per Delivered Chip

Because the full 25-wafer cassette is already running and automated wafer probe stops once a customer's KGD quota is harvested, **cost per delivered QFN-48 chip is almost flat across a 4× swing in raw fab yield** (80% down to 20%):

| Raw Fab Yield | Cassettes (100-Chip Order) | KGD Available / Tile | Direct Cost / Die | Fully Loaded / Die (Hybrid) | Fully Loaded / Die (OS 5k) |
|---:|---:|---:|---:|---:|---:|
| **80%** | 1 | 520 | **$11.84** | $18.32 | $41.71 |
| **59%** *(D₀=5)* | 1 | 384 | **$11.87** | $18.36 | $41.75 |
| **50%** | 1 | 325 | **$11.90** | $18.38 | $41.78 |
| **35%** | 1 | 227 | **$11.97** | $18.46 | $41.85 |
| **20%** | 1 | 130 | **$12.15** | $18.64 | $42.03 |
| **10%** | **2** *(50w)* | 130 | **$15.53** | $25.28 | $45.40 |

**Strategic implication:** From **80% down to 20% raw yield**, a 100-chip QFN-48 order only changes by **+$0.31/chip**! Even at an extreme **10% bring-up yield** requiring a 2nd 25-wafer cassette, direct cost only rises to **$15.53/chip**.

---

## 4. Shuttle Cadence Scale Sensitivity (50 Packaged QFN-48 Chips, 50% Yield)

| Shuttles / yr | Paid Slots / yr | Direct / Die | Hybrid Anchor / Die | Overseas 5k Standalone / Die | US 5k Standalone / Die |
|---:|---:|---:|---:|---:|---:|
| **52** *(weekly)* | 2,184 | $21.72 | **$53.00** | $302.86 | $641.69 |
| **150** *(3×/wk)* | 6,300 | $21.72 | **$38.97** | $121.31 | $238.77 |
| **250** *(daily)* | 10,500 | $21.72 | **$34.69** | **$81.48** | $151.95 |
| **375** | 15,750 | $21.72 | **$32.55** | **$61.56** | $108.54 |
| **500** *(2×/day)* | 21,000 | $21.72 | **$34.18** | **$54.29** | **$89.53** |

*Note:* Pricing a standard 50-chip QFN-48 slot at **$2,500–$3,500** ($50–$70/chip, ~5–10× cheaper and ~6× faster than legacy MPW) is immediately cash-flow positive on a **Hybrid Anchor Fab** from weekly cadence (52/yr) onward, and breaks even on a **standalone $28M/yr Overseas 5k WSPM fab** around ~300–375 shuttles/year (even before counting small-batch graduation reorders or ATS/NRE revenue).
