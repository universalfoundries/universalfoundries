# Complete End-to-End Cost per Delivered QFN-48 Die (<30-Day Turn)

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [5-wafer runs on about 83 tools](fifty-chips-thirty-days.md).

> **Status: Quantitative Unit-Economics Analysis (December 2026).** Computed from [`models/cost_per_die.py`](../models/cost_per_die.py), grounded in our standardized `3.48 × 3.48 mm` QFN-48 trade study ([`docs/die-size-trade-study.md`](die-size-trade-study.md)), captive Mycronic SLX mask-shop model ([`docs/mask-shop.md`](mask-shop.md)), and SEC-benchmarked 200 mm fab opex ([`docs/economics-benchmarks.md`](economics-benchmarks.md)).

## Proposed Standard Offer: 180 nm, 50 Wafers, Every Good Chip

> **Added 22 December 2026,** after reviewer feedback. The baseline below still describes the earlier offer: 25 wafers and 100 packaged chips. The budget and demand models use this offer; the older models still use the earlier one.

$2,500 for 100 packaged chips is $25 each. That rules out most products, and it throws away most of the good chips on the wafers. Shipping all of them, bare and tested, changes the price:

| Wafers | Yield | Chips | Price each at $2,500 | Direct cost each |
|---:|---:|---:|---:|---:|
| 25 | 59% (early) | 377 | $6.63 | $2.83 |
| 50 | 59% (early) | 757 | $3.30 | $1.91 |
| **50** | **80%** | **1,027** | **$2.43** | **$1.43** |

- **The second 25 wafers add about $370–380 per design** and double the chips.
- **Packaging has to cost extra.** Packaging every chip costs us about $3.36 each at 80% yield.
- **Masks run out before wafers.** The 1,500 wafer-a-month fab we plan has wafers for 360 runs of 50 a year. One mask writer supports 288, because the first draft of [our flow](process-flow.md) needs 26 new plates a run.
- **Masks cost about $12,000 a run,** at the same $460 a plate as the $9,200 below. The baseline below still uses 20 plates.
- **It earns a little less.** If nobody buys packaging, each full-size design brings in about $260 less than under the earlier offer, partly because of the extra plates. Over the first five years at full demand, about 31,000 designs, that is roughly $8M.
- **Not yet checked:** bare-chip handling costs are placeholders, and 50 wafers may add processing days.

### Smaller and cheaper options

From [`models/chip_offers.py`](../models/chip_offers.py), on the same 50-wafer runs:

| Offer | Price | Chips | Direct cost | Left over |
|---|---:|---:|---:|---:|
| Quarter tile, bare | $500 | 100 | $505 | −$5 |
| Quarter tile, packaged | $500 | 100 | $735 | −$235 |
| Quarter tile, every good chip, bare | $500 | about 1,100 | $661 | −$161 |
| Small design on a shared chip, with demo board | $100 | 1 | $91 | $9 |
| Small design, small board only | $100 | 1 | $51 | $49 |

- **$500 just about covers 100 bare chips, and nothing more.** At about $660, a customer could have all 1,100 or so, under $0.60 each.
- **$100 works if about 80 or more designs share the chip.** At 40 designs it costs us $118 with a demo board.
- **People coming back need no second demo board,** so a repeat design could cost them less.
- **The $100 costs are mostly guesses:** $40 for a demo board, $25 for postage, $10 for a small board and $5 for checks. For comparison, [Tiny Tapeout's store](https://store.tinytapeout.com/) sells complete kits at €150–300 and an FPGA kit at €90.

"Direct cost" leaves out keeping the fab and mask shop open. These two offers help pay for almost none of that.

**Why 180 nm:** it needs cheaper masks than 130 nm ($40k a set at standard prices, against about $75k), and still fits far more logic than coarser processes. wafer.space and some Tiny Tapeout runs already use an open 180 nm kit from GlobalFoundries. Designs made for the open 130 nm kits from SkyWater and IHP would need to be moved over.

## Baseline Configuration

**The 26-day turnaround here is a goal, not a forecast.** Our [simulation](optimized-plan.md) averages about 55 days with 90 tools, if they prove reliable. On cautious assumptions it takes 111 tools to average 52, and the 82 in our budget average about 114.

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

---

## 5. The 1,000-Chip Order: Package and Test Options *(added for v2)*

Sections 1–4 stop at 500 chips and assume every part is probed and packaged in a QFN-48. A reviewer who runs a merchant-foundry shuttle argued that the order which opens a market is about **1,000 parts at about $1 each**, that QFN is the wrong default, and that wafer probe is not worth doing on a mature process ([`v2-disagreement-map.md`](v2-disagreement-map.md), rows 1–3). The model now prices that order from a single tile, at 250 shuttles a year:

| Fulfilment | Foundry test | Raw yield | 25w cassettes | Parts shipped | **Direct / working chip** | Loaded (hybrid) | Loaded (overseas 5k) |
|---|---|---:|---:|---:|---:|---:|---:|
| **QFN-48** | Probe, ship known-good | 35% | 5 | 1,000 | **$4.30** | $6.25 | $7.28 |
| | | 50% | 4 | 1,000 | **$3.93** | $5.56 | $6.92 |
| | | 90% | 2 | 1,000 | **$3.27** | $4.24 | $6.25 |
| QFN-48 | None | 50% | 4 | 2,000 | $4.25 | $5.88 | $7.23 |
| | | 90% | 2 | 1,112 | $2.58 | $3.56 | $5.57 |
| **Bare die** | Probe, ship known-good | 50% | 4 | 1,000 | **$2.04** | $3.67 | $5.03 |
| | | 90% | 2 | 1,000 | **$1.38** | $2.36 | $4.37 |
| Bare die | None | 50% | 4 | 2,000 | $1.90 | $3.53 | $4.89 |
| | | 90% | 2 | 1,112 | **$1.26** | $2.23 | $4.24 |
| **WLCSP** *(fixed bump map)* | Probe, ship known-good | 50% | 4 | 1,000 | **$2.34** | $3.97 | $5.33 |
| | | 90% | 2 | 1,000 | **$1.55** | $2.53 | $4.54 |
| WLCSP | None | 90% | 2 | 1,112 | $1.42 | $2.40 | $4.41 |

Costs are per expected working chip. With no foundry test the fab ships enough untested parts that 1,000 should work, and the customer finds the dead ones at board test. The bare-die and WLCSP inputs are placeholders with no vendor quote behind them, and the WLCSP row leaves out the capital cost of a bumping line.

**What the table says:**

1. **At 1,000 chips the QFN-48 baseline costs more than the reviewer's merchant-foundry price.** They reported selling about 1,000 chips in their smallest slot for about $2.50 each, buying masks and wafers at commercial rates. Our direct cost for a 1,000-chip QFN-48 order is $3.93 at 50% yield, before any fixed cost. Their slot is smaller than our tile, so per mm² the two are closer than this looks, but a customer with a small design pays for the tile either way.
2. **Packaging is the largest bucket.** QFN assembly and final test are 52% of direct cost on this order ($2,060 of $3,930). Masks are 9%.
3. **About $1 a part is reachable on direct cost, and only one way:** bare die or WLCSP, yield near 90%, two cassettes. Fully loaded it is $2.20–$2.50 in a hybrid fab and over $4 in a standalone one.
4. **Whether to probe depends on yield and package.** For QFN, shipping untested parts becomes cheaper than probing once raw yield passes roughly 55–60%; below that the fab is paying to package dead dies. For bare die, probing costs about what it saves, so the decision is the customer's: a lower price for untested parts, or known-good dies.
5. **Low yield costs wafers at this quantity.** Section 3's result, that yield barely moves cost, holds for 100 chips because one cassette covers the order at any yield above 20%. At 1,000 chips, 50% yield needs four cassettes and 90% needs two.

```bash
python3 models/cost_per_die.py    # section 5 of the report
```
