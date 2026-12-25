# Standardized MPW Die-Size & Packaging Trade Study

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [5-wafer runs on about 83 tools](fifty-chips-thirty-days.md).

> **Status: Engineering Trade Study (December 2026).** Grounded in vintage 200 mm lithography field specs (ASML, Nikon, Canon), JEDEC MO-220/MS-026 package outlines, mechanical diamond-blade dicing constraints, open-PDK cell/SRAM densities (GF180MCU, SKY130, IHP SG13G2), and Stapper Negative Binomial yield modeling.

## Executive Recommendation

Standardize Universal Foundries on **one uniform die size and fixed bond-pad footprint**:

- **Recommended Standard Die:** **`3.48 × 3.48 mm`** (gross silicon; **`3.56 × 3.56 mm` step pitch** including an 80 µm mechanical saw street)
- **Recommended Standard Package:** **JEDEC QFN-48 (7×7 mm body, 0.50 mm pitch, 5.2×5.2 mm exposed pad)** *(with optional bare-die waffle pack or 7×7 mm QFN-64 @ 0.40 mm pitch for pin-heavy designs)*
- **Sub-mm² / Student Projects:** Multiplex 4–16 micro-projects inside one standard `3.48 × 3.48 mm` carrier tile in RTL/software (Tiny Tapeout style) rather than introducing mixed physical die sizes that break mechanical blade dicing and universal packaging.
- **Runner-Up (Scanner-Only / Larger-Core Option):** **`4.00 × 4.00 mm`** (4.08 mm step pitch, 48 tiles on 25/26×33 mm scanners, 25 tiles on 22×22 mm steppers, fits QFN-48 and borderline QFN-64).

---

## 1. Why One Uniform Die Size + Fixed Bond Pads Unlocks "JLCPCB Automation"

Offering arbitrary mixed tile sizes on a single reticle is tempting, but breaks four physical automation bottlenecks:

1. **Mechanical Diamond-Blade Dicing ($100k–$250k tool vs. $1M–$4M laser/plasma):** A mechanical wafer saw makes **straight, edge-to-edge guillotine cuts** across the entire 200 mm wafer. Non-uniform tile pitches create T-junction streets where cutting one customer's die slices right through the neighbor's silicon — forcing either wasted dummy buffers, sacrificial wafers, or 1.5×–5× costlier stealth/plasma dicing. One uniform step pitch guarantees 100% continuous orthogonal streets.
2. **Zero-NRE Automated Packaging:** Low-volume OSAT packaging for bespoke dies costs **$1,500–$5,000** in open-tool NRE ($5,000–$15,000+ if a custom leadframe is required). Fixing the die dimensions and `(X, Y)` bond-pad coordinates means every customer chip uses the **exact same leadframe, mold chase, die-attach collet, and wire-bond program** — collapsing per-design packaging NRE to **$0** and unit assembly toward **$1–$5/chip** at automated strip scale.
3. **One Universal Wafer Probe Card for KGD Sorting:** A rugged 48–64 pin tungsten cantilever probe card costs **$8,000–$15,000** — prohibitive per customer, but **<$50/design** when amortized across 200–300 standardized shuttles. That makes automated wafer-level **Known-Good-Die (KGD)** sorting economically viable for every long-tail customer.
4. **One Universal Test Socket & Bring-Up Board:** Catalog QFN-48 clamshell sockets ($100–$150) and a shared open-source USB-C carrier PCB (with fixed power/ground/JTAG/BIST pins) work across every chip the foundry produces.

---

## 2. Constraint 1: Cross-Fleet Vintage 200 mm Lithography Packing

A lean, donated-tool 200 mm fab may run **22×22 mm 5× i-line steppers** (ASML PAS 5500/100/200/250/300, Nikon NSR-2205i, Canon FPA-3000i5), **25×33 mm Nikon KrF scanners** (NSR-S203/S204), **26×33 mm ASML/Canon KrF scanners** (PAS 5500/500/700/750, FPA-5000ES2), or mix-and-match fleets constrained to their intersection.

Including an **80 µm mechanical saw street** (`pitch = die + 0.080 mm`), notice the sharp packing cliff edges:

| Square Die (mm) | Step Pitch (mm) | 22×22 mm Stepper (5×) | 25×33 mm Nikon Scanner | 26×33 mm ASML/Canon Scanner | Packing Verdict |
| :---: | :---: | :---: | :---: | :---: | :--- |
| 2.00 × 2.00 | 2.08 | 10×10 = **100** (82.6%) | 12×15 = **180** (87.3%) | 12×15 = **180** (83.9%) | Street costs a full col on 22×22; tiny core |
| 3.00 × 3.00 | 3.08 | 7×7 = **49** (91.1%) | 8×10 = **80** (87.3%) | 8×10 = **80** (83.9%) | Strong packing; smaller core (5.95 mm²) |
| **3.48 × 3.48** | **3.56** | **6×6 = 36 (90.1%)** | **7×9 = 63 (92.5%)** | **7×9 = 63 (88.9%)** | **Global optimum across ALL 3 fleets!** |
| 3.50 × 3.50 | 3.58 | 6×6 = **36** (91.1%) | 6×9 = **54** (80.2%) | 7×9 = **63** (89.9%) | **Cliff!** `7×3.58 = 25.06 mm` misses Nikon by 60 µm! |
| **4.00 × 4.00** | **4.08** | 5×5 = **25** (82.6%) | **6×8 = 48 (93.1%)** | **6×8 = 48 (89.5%)** | Best pure-scanner option; modest 22×22 loss |
| 4.50 × 4.50 | 4.58 | 4×4 = **16** (**66.9%**) | 5×7 = **35** (85.9%) | 5×7 = **35** (82.6%) | **Dead zone** on 22×22 steppers |
| 5.00 × 5.00 | 5.08 | 4×4 = **16** (82.6%) | 4×6 = **24** (**72.7%**) | 5×6 = **30** (87.4%) | **Cliff** on Nikon 25×33 (`5×5.08 = 25.40 mm`) |
| 6.00 × 6.00 | 6.08 | 3×3 = **9** (**66.9%**) | 4×5 = **20** (87.3%) | 4×5 = **20** (83.9%) | Too few slots on 22×22 + poor bring-up yield |

**Why trimming 20 µm (`3.50` → `3.48 mm`) matters:** `7 × 3.56 mm = 24.92 mm ≤ 25.0 mm`, recovering an entire 9-tile column on Nikon 25×33 scanners (+16.7% shuttle capacity!) while keeping `6 × 3.56 = 21.36 mm` comfortably inside 22×22 mm steppers.

---

## 3. Constraint 2: JEDEC Packaging, Wire-Bond Span & PCB Accessibility

In standard overmolded QFNs, two hard geometric bounds bracket the die size:
- **Max die size:** Must leave ≥ **0.15–0.20 mm/side** epoxy fillet clearance inside the exposed die pad (DAP).
- **Min die size:** Corner wire-bond length from die corner pad to leadframe finger should stay **≤ 2.5 mm** (hard overmold sweep ceiling ~2.8–3.0 mm) to prevent wire sag/shorts during epoxy molding.

| Package (JEDEC MO-220) | Body & Lead Pitch | Std Exposed Pad (EP) | Valid Square Die Range | Corner Wire Bond @ `3.48 mm` | Corner Wire Bond @ `4.00 mm` | PCB / Ecosystem Fit |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **QFN-32** | 5×5 mm · 0.50 mm | 3.3×3.3 mm | 1.2 – 2.9 mm | Exceeds EP | Exceeds EP | Too pin-limited for SoCs |
| **QFN-48** | **7×7 mm · 0.50 mm** | **5.2×5.2 mm** | **2.5 – 4.5 mm** | **1.88 mm (Ideal)** | **1.52 mm (Ideal)** | **Best overall:** 0.5 mm pitch works on cheap 2/4-layer JLCPCB boards |
| **QFN-64 (9×9)** | 9×9 mm · 0.50 mm | 7.1×7.1 mm | 4.2 – 6.2 mm | 3.30 mm *(too long)* | 2.93 mm *(borderline)* | Requires ≥4.5 mm die (or rectangular Caravel 3.6×5.2 mm) |
| **QFN-88 (10×10)** | 10×10 mm · 0.40 mm | 7.5×7.5 mm | 5.0 – 6.8 mm | 3.98 mm *(too long)* | 3.61 mm *(too long)* | Finer 0.4 mm PCB pitch; oversized for lean-yield dies |

**Key packaging insight:** **QFN-48 (7×7 mm, 0.50 mm pitch)** hits the sweet spot for `3.48 × 3.48 mm`:
- Short, ultra-reliable **1.88 mm** corner wire bonds (zero mold sweep),
- Generous **0.86 mm/side** EP clearance (plenty of room for ground down-bonds onto the exposed pad),
- **0.50 mm** external lead pitch (standard low-cost PCB assembly, no microvias), and
- On a `3.48 × 3.48 mm` perimeter, 48 inline pads (12/side) sit at a huge **~220–240 µm pad pitch** (or 64 pads at ~165 µm if offering a 7×7 mm QFN-64 option) — making universal cantilever wafer probing and automated wire bonding extraordinarily forgiving.

---

## 4. Constraint 3: Core Silicon Capacity & Padring Overhead

Accounting for a ~30 µm seal ring + ~250 µm IO/ESD padring (~280 µm per side):

| Square Die (mm) | Gross Area | Usable Core Area | Core Efficiency | GF180MCU 5V Gates (~42 kG/mm²) | SKY130 HD Gates (~170 kG/mm²) | IHP SG13G2 1P SRAM (~30 KiB/mm²) | Max Inline Pads (@ 100 µm) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 2.00 × 2.00 | 4.00 mm² | 2.07 mm² | 51.8% | ~87 kG | ~350 kG | ~62 KiB | 56 |
| 3.00 × 3.00 | 9.00 mm² | 5.95 mm² | 66.2% | ~250 kG | ~1.01 MG | ~178 KiB | 96 |
| **3.48 × 3.48** | **12.11 mm²** | **8.53 mm²** | **70.4%** | **~360 kG** | **~1.45 MG** | **~256 KiB** | **112** |
| 4.00 × 4.00 | 16.00 mm² | 11.83 mm² | 74.0% | ~500 kG | ~2.01 MG | ~355 KiB | 136 |
| 5.00 × 5.00 | 25.00 mm² | 19.71 mm² | 78.9% | ~830 kG | ~3.35 MG | ~590 KiB | 176 |
| 6.00 × 6.00 | 36.00 mm² | 29.59 mm² | 82.2% | ~1.24 MG | ~5.03 MG | ~888 KiB | 216 |

For context, Efabless Caravel's `user_project_wrapper` (both SKY130 and GF180MCU) provided **10.28 mm²** (`2.92 × 3.52 mm`) with 38 user GPIOs in a 64-pin QFN — `3.48 × 3.48 mm` delivers **83% of Caravel's user core area** (8.53 mm²) in **65% of the gross die area** (12.11 vs. 18.61 mm²) because it doesn't dedicate 8+ mm² to a fixed management SoC, while giving designers ~36–40 user GPIOs in a smaller, cheaper QFN-48!

---

## 5. Constraint 4: Lean-Fab Defect Yield ($D_0$) & 25-Wafer KGD Economics

Using Stapper's Negative Binomial yield model $Y = (1 + A \cdot D_0 / \alpha)^{-\alpha}$ ($\alpha = 2.0$) on a **1-cassette (25-wafer)** shuttle:

| Square Die (mm) | Yield @ $D_0 = 0.3$ *(Mature)* | Yield @ $D_0 = 5.0$ *(Early Bring-Up)* | Yield @ $D_0 = 10.0$ *(Harsh / Univ.)* | Good Dies / Tile (25w, 26×33 Scanner @ $D_0 = 5$) | Implied Breakeven Tile Price (SLX, 70% Fill, Scanner)* |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 2.00 × 2.00 | 98.8% | 82.6% | 69.4% | 537 | ~$1,110 |
| 3.00 × 3.00 | 97.4% | 66.6% | 47.6% | 433 | ~$1,340 |
| **3.48 × 3.48** | **96.5%** | **58.9%** | **38.8%** | **383** | **~$1,450** |
| 4.00 × 4.00 | 95.4% | 51.0% | 30.9% | 332 | ~$1,640 |
| 5.00 × 5.00 | 92.9% | 37.9% | 19.8% | 246 | ~$2,050 |
| 6.00 × 6.00 | 90.0% | 27.7% | 12.8% | 180 | ~$2,650 |

*\*Direct per-shuttle breakeven price per paid tile (before fab fixed opex) using In-House SLX ($9.2k masks + $11.25k 25w wafers + automated probe/pack) across 26 reticle shots/wafer on a 26×33 scanner (650 raw dies/tile on 25w) and 70% paid fill. Run `python3 models/die_size_trade.py` to inspect exact figures for 22×22 steppers vs. 25×33 / 26×33 scanners.*

**Why smaller wins doubly during early bring-up:** At $D_0 = 5\text{–}10\text{ /cm}^2$, a **`3.48 × 3.48 mm`** die achieves **39%–59% yield** (delivering **250–380+ KGD/tile** on a 25-wafer cassette — or **500–770 KGD/tile** on a 22×22 stepper where 50+ shots fit per wafer!), while packing **63 tiles** on a scanner reticle (36 on a stepper) so customer tile prices can sit in the **$2,000–$3,500** sweet spot with healthy margins.

---

## 6. Handling Outliers Without Breaking Standardization

1. **Tiny / Student / Hobby Designs (< 1 mm²):** Offer a **"Sub-Tile Shuttle"** where 8–16 micro-designs share one standardized `3.48 × 3.48 mm` multiplexed wrapper tile (e.g., $250–$500/slot) — preserving 100% uniform dicing, probing, and QFN-48 packaging.
2. **Large / High-Pin-Count Designs (Future Tier):** Only if sustained demand justifies a second standard footprint, add **one** exact integer super-tile (`2×2` = `7.04 × 7.04 mm` in QFN-88/LQFP-100) run on dedicated large-die shuttles (never mixed on the same wafer as single-tile mechanical-saw runs).

Run [`models/die_size_trade.py`](../models/die_size_trade.py) to explore any die size, street width, defect density, or scanner fleet interactively.

---

## 7. Challenged in Review: Package, Probe and Slot Size *(added for v2)*

A reviewer who runs a merchant-foundry shuttle disputed three of this study's conclusions. Their positions and the evidence that would settle each are in [`v2-disagreement-map.md`](v2-disagreement-map.md) (rows 2, 3 and 6). In brief:

- **The package.** They consider QFN a poor default: 30–40% of their customers take bare die, chip-on-board costs them about $1.50 a part, and wafer-level chip-scale packaging could cost close to nothing per die. Section 3 chose QFN-48 for hand-solderable 0.5 mm pitch and forgiving probe and wire-bond geometry. It did not weigh what the package costs against the die, and on a 1,000-chip order QFN assembly and test are 52% of direct cost ([`cost-per-die.md`](cost-per-die.md) §5).
- **Board accessibility without a QFN.** Their answer to fine pitch is a small castellated carrier module, as the ESP32 popularised: the die is wire-bonded or bumped onto a small high-density board, the fine routing stays on that board, and the customer's main board stays cheap. The module can also carry off-the-shelf flash. Section 3 does not consider this.
- **Wafer probe.** Section 1 treats one universal probe card as a benefit of the fixed pad ring. The reviewer would drop probe on a mature process and rely on self-test built into the chip. The cost model says this is right above roughly 55–60% raw yield for packaged parts and wrong below it.
- **Slot size.** Their reticle carries about 135 quarter slots, each its own die, against 63 tiles here. They note the floor on die size is the pad ring, and that it drops if a project uses fewer pads, for example on one side only. Section 6 handles small designs by multiplexing them inside one tile, which keeps dicing uniform but gives each project a shared chip, not its own.

**What stays fixed regardless:** one step pitch per wafer, so that saw streets run straight (Section 1), and the lithography packing in Section 2. A half- or quarter-tile on an integer subdivision of the 3.56 mm pitch would keep both.

**A worked proposal** for half and quarter tiles on a castellated carrier, with ESD parts on the carrier, is in [`subtile-carrier-plan.md`](subtile-carrier-plan.md). It keeps this study's step pitch and finds the smaller dies are cheaper per module, but that the plan then needs several times as many projects.

**Not yet studied, and needed before v2 picks a default:** a fixed bump map for the 3.48 mm tile and whether a 4-layer carrier can route it; the pad-ring floor for one- and two-sided pad rings; and the real mix of bare, board-level and packaged orders on existing shuttles.
