# Sub-Tiles on a Carrier Module: Proposal and Planning Impact

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. The `3.48 × 3.48 mm` / `1.70 mm` tartan sub-tiles and 40-pin `0.1"` castellated COB carrier carry directly into our current 85-tool plan: see [`product-ladder.md`](product-ladder.md) (5-wafer / 20-COB priority prototypes → daily shuttle infill → background 25-wafer production cassettes) and [`speed-curve.md`](speed-curve.md).

> **Status: Proposal for discussion (December 2026).** A response to the second review round ([`v2-disagreement-map.md`](v2-disagreement-map.md), rows 1, 2, 5 and 6). Geometry comes from [`models/die_size_trade.py`](../models/die_size_trade.py), unit costs from [`models/cost_per_die.py`](../models/cost_per_die.py), and the planning results from [`models/subtile_plan.py`](../models/subtile_plan.py). Prices, the project mix and the carrier cost are assumptions. Nothing here replaces the v1 baseline yet.

## The proposal in one paragraph

Keep the 3.56 mm step pitch. Let a project buy a full, half or quarter tile. Deliver prototypes as a die wire-bonded onto a small carrier board with castellated edges on a 0.1 inch grid, which plugs into a breadboard or solders onto a customer board. Standardise the carrier's pinout instead of the die's package. Put system-level ESD parts on the carrier when a design needs them, and keep only handling-level protection on the die. QFN-48 becomes an option, not the default.

---

## 1. Why the carrier changes the best die size

The trade study picked 3.48 mm because a QFN-48 only accepts dies between about 2.5 and 4.5 mm: shorter and the corner wires are too long, larger and the die does not fit the exposed pad ([`die-size-trade-study.md`](die-size-trade-study.md) §3). A chip-on-board carrier has neither limit. The board routes from bond fingers to pins, so:

- the **upper bound** on die size is lithography packing and yield, as before;
- the **lower bound** is the pad ring, as the reviewer said, and no longer the package;
- the thing every customer shares is the **carrier pinout**: power, ground, clock, reset, debug and I/O at fixed pins, whatever die is underneath.

Halving the step pitch keeps the packing that made 3.48 mm the optimum: `14 × 1.78 mm = 24.92 mm` fits the 25 mm scanner field and `12 × 1.78 = 21.36 mm` fits the 22 mm stepper. The extra saw street makes the sub-die 1.70 mm on the split axis.

| | Full | Half | Quarter |
|---|---:|---:|---:|
| Die | 3.48 × 3.48 mm | 1.70 × 3.48 mm | 1.70 × 1.70 mm |
| Projects per reticle | 63 | 126 | 252 |
| Core area, standard 0.28 mm ring | 8.53 mm² | 3.33 mm² | 1.30 mm² |
| Core area, slim 0.15 mm ring *(placeholder)* | 10.11 mm² | 4.45 mm² | 1.96 mm² |
| Pad pitch for 40 pads | 318 µm | 229 µm | 140 µm |
| Yield at D₀ = 5 /cm² (bring-up) | 58.9% | 75.9% | 87.0% |
| Yield at D₀ = 0.3 /cm² (mature) | 96.5% | 98.2% | 99.1% |

A quarter tile with the standard ring is 45% core. That is roughly 55k gates in GF180MCU or 220k in SKY130: enough for a small microcontroller, a sensor front end, or a test structure.

### Mixed sizes on one reticle

A saw cut crosses the whole wafer, so a half-pitch cut must run the full length of a column or row of the reticle grid. Split some columns and some rows; cells in a split column are half-width, cells in a split row are half-height, and cells in both are quarters. Streets stay straight. On the 7 × 9 grid, 2 split columns and 3 split rows give **30 full, 54 half and 24 quarter dies**. The split can change from shuttle to shuttle to follow demand.

## 2. The carrier

- **Form:** 40 pins in two rows on a 0.1 inch grid, about 21 × 51 mm, castellated. It goes into a breadboard with headers or solders flat to a board. About 32 pins are usable I/O after power, ground, clock, reset and debug.
- **Why it helps prototyping:** with a QFN the customer designs and orders a board before testing anything. With the carrier they test on the day the parts arrive, which shortens the loop the under-30-day promise is about.
- **What it can hold:** flash, an oscillator, a regulator and decoupling, so first silicon does not depend on on-chip versions of them.
- **Test:** a module can be tested through its own pins in a socket. Wafer probe then exists to avoid bonding dead dies, and matters less as dies shrink and yield rises.
- **Limits:** this is a development form factor. Forty pins at 0.1 inch is too large for most products, and breadboard wiring rules out fast or sensitive analog signals. Production customers would take the same die on a compact 1.27 mm module or as bare die.

### Option under discussion: a module for bring-up, WLCSP for products

An informal discussion in December 2026 suggested two deliverables from the same die: a DIP-style module for breadboards, and a wafer-level chip-scale package (WLCSP) for product boards. This is an option to test, not a decision. It would have three consequences:

- **The slim pad ring below would not carry over.** WLCSP has no carrier to hold ESD parts, so a die sold both ways needs the full 0.28 mm ring. A quarter tile then has 1.30 mm² of core, not 1.96 mm².
- **Ball count limits I/O.** At 0.4 mm pitch, a simple grid estimate gives about 16 balls on a quarter tile, 32 on a half and 64 on a full. The carrier assumes 40 pads, so a quarter-tile design could not bring them all out in WLCSP. No bump map has been drawn.
- **Machine placement needs checking.** One participant, a potential customer, expects castellated modules to be awkward for pick-and-place services. Castellated radio modules are routinely machine-placed, so the concern may be about this board's size and how it is supplied (tray or reel) more than its edges. An assembly house can answer this.

### ESD on the carrier

The 0.28 mm ring is mostly I/O cells and ESD clamps sized for a packaged part handled by anyone. On a carrier, the pins that leave the module can be protected by discrete parts on the board, fitted only where a design needs them. The die then needs enough protection to survive sawing, pick and wire bond in a controlled line, not a human touching a connector.

- **What it buys:** a slimmer ring. At 0.15 mm a side, the quarter tile's core grows from 1.30 to 1.96 mm², about 50% more. The 0.15 mm figure is a placeholder; no pad ring has been drawn.
- **What it costs:** board parts and area, added capacitance on protected pins, and an assembly line that has to be ESD-controlled because the die is exposed until it is on the carrier.
- **What it does not change:** anyone taking bare die or a packaged part without the carrier needs the full ring. So the slim ring is a second pad-ring option, tied to carrier delivery.

## 3. Unit cost

Probed dies on a tested carrier, direct cost per working module, 250 shuttles a year. The carrier is priced at $1.50, a reviewer-reported chip-on-board figure that may not include the board, flash or ESD parts.

| Tile | Yield (D₀ = 5) | 100 modules | 1,000 modules | v1 QFN-48 at 1,000 |
|---|---:|---:|---:|---:|
| Full | 59% | $11.63 | $3.36 | $3.93 |
| Half | 76% | $8.01 | $2.68 | |
| Quarter | 87% | $6.20 | $2.26 | |

At 1,000 modules the quarter tile's silicon, masks and test come to about $0.70; the rest is the carrier. Reaching the reviewer's $1 a part is then a question about the carrier, not about the fab.

## 4. Three kinds of customer

The plan is easier to reason about by customer than by tile. `subtile_plan.py` models three segments. Every share, price and rate is an assumption.

| | Hobbyists, universities, clubs | Startups and small businesses | Volume products (toys, consumer) |
|---|---:|---:|---:|
| Share of tape-outs | 55% | 42% | 3% |
| Tile | quarter | 30% full, 50% half, 20% quarter | half or quarter |
| Prototype order | 25 modules | 100 modules | 100 modules |
| Prototype price (average) | **$500** | $1,700 | $1,250 |
| Prototype direct cost | $488 | $873 | $711 |
| Tape-outs a year per customer | 3 | 2 | 2 |
| Tape-outs that become a product | 1% | 12% | 25% |
| Units a year per product | 1,000 | 4,000, in four orders | 30,000, in two orders |
| Delivered as | carrier module | carrier module | tested bare die |
| Price per unit | $3.25 | $4.15 | **$0.93** |
| Direct cost per unit | $2.26 | $2.80 | $0.54 |
| Margin per product per year | $988 | $5,403 | $11,691 |
| Wafers per product per year | 0.3 | 4.2 | 10.3 |

- **Hobbyists, universities and clubs** buy the quarter tile at $500, which is its direct cost. This is the nonprofit's access tier: it covers none of the fixed cost and is not meant to. A hobbyist who gets working silicon tapes out the next version; they almost never order volume. Their value to the plan is repeat tape-outs, and the people they become.
- **Startups and small businesses** pay ordinary prices for larger tiles and more modules, iterate a couple of times a year, and about one tape-out in eight turns into a product selling a thousand units a quarter. This is the customer the reviewer described.
- **Volume products** are a few tens of thousands of units of a toy or consumer device. They take many copies on a shared production reticle and receive tested bare die for their own chip-on-board line, which is how toys are already built. A 15,000-die order of a quarter tile costs about $0.39 a die direct and uses three wafers. This is the segment where a part costs under a dollar.

## 5. What it does to the plan

The model re-runs the five-year ramp from [`ownership-and-early-loading.md`](ownership-and-early-loading.md), reading v1's ramp as a number of paying tape-outs a year and holding shuttle cadence.

| Scenario | Year 5 tape-outs | Year 5 revenue | Year 5 wafers | 5-year gap, overseas 5k | Gap per tape-out served |
|---|---:|---:|---:|---:|---:|
| v1: full tile, QFN-48, wafer graduation | 21,000 | $143.2M | 50,300 | $58.6M (breaks even Y4) | $1,471 |
| Three segments, same tape-outs | 21,000 | $43.9M | 18,567 | $150.0M (never) | $3,768 |
| Three segments, 2× | 42,000 | $87.7M | 24,634 | $105.3M (never) | $1,322 |
| Three segments, 4× | 84,000 | $175.5M | 39,867 | $65.7M (Y4) | $413 |

Who earns the margin in year five, before shuttle and fab fixed cost, at any demand level:

| Segment | Share of tape-outs | Share of margin | Customers at 2× | Products in production at 2× |
|---|---:|---:|---:|---:|
| Hobbyists, universities, clubs | 55% | 11% | 7,700 | 231 |
| Startups and small businesses | 42% | **78%** | 8,820 | 2,117 |
| Volume products | 3% | 11% | 630 | 315 |

**What this says:**

1. **With the same number of tape-outs, the plan is much worse than v1.** Revenue falls by more than two thirds, the five-year gap is about two and a half times larger, and the ramp never covers a fab.
2. **There are two break-even points, and a nonprofit should care about the first.**
   - **Subsidy per tape-out** falls below v1's at about **1.9× the tape-outs**: roughly 40,000 a year by year five, from about 16,000 active customers, 7,300 of them hobbyists and students. Past that point each grant dollar reaches more people than under v1.
   - **Total five-year gap** matches v1's at about **5× the tape-outs**: roughly 106,000 a year, from about 43,000 active customers. Between the two, the fab needs more money than v1 in total but serves each tape-out more cheaply.
3. **So the proposal is a bet on price elasticity,** and specifically on a $500 entry price bringing in hobbyists, students and clubs who are shut out today. We believe it. Nothing in hand measures it, and it is the number the plan most needs.
4. **Startups and small businesses carry the plan.** They are 42% of tape-outs and 78% of margin. The hobby tier is priced not to contribute, and the volume tier turns out not to either.
5. **Volume products are worth less than they sound.** Thirty thousand units a year of a small die at under a dollar is about $28,000 of revenue and ten wafers. One such product earns about twice what a startup product does, and there are far fewer of them. Carrying the $28M overseas floor from this segment alone would take about 2,400 products in production. Doubling their volume or their share of tape-outs moves the 5× to about 4.5–4.7×.
   Break-even therefore depends on how large "volume" is. Holding everything else, the demand needed for total-gap parity with v1 falls as the typical volume product grows:

   | Units a year per volume product | Margin per product | Wafers per product | Demand needed vs v1 | Products to carry $28M alone |
   |---:|---:|---:|---:|---:|
   | 30,000 | $11,700 | 10 | 5.0× | 2,400 |
   | 100,000 | $41,400 | 34 | 4.0× | 680 |
   | 300,000 | $126,500 | 102 | 2.6× | 220 |
   | 1,000,000 | $424,900 | 341 | 1.2× | 66 |

   Broad community access is the mission; break-even comes from higher-volume customers, and on these numbers that means products in the hundreds of thousands of units a year, not tens of thousands. At a million units a year each, the plan needs barely more tape-outs than v1 and the fab is busier than under v1.
6. **Iteration is what makes the customer counts reachable.** A hobbyist who tapes out three times a year counts as three tape-outs. At six a year, the same demand needs half as many hobbyists. JLC's filing shows about 16 PCB orders a year per paying user. Fast cadence matters twice: it is the product, and it is what lets one person count several times.
7. **The $500 price is not what makes the gap large.** Raising the hobby tile to $1,000 lowers the demand needed for total-gap parity from 5.0× to 3.8×. That is real, but the fab's fixed cost is the larger problem at any of these prices.
8. **The fab gets emptier, not fuller.** At the same tape-out count the long tail uses about 18,600 wafers a year, 1,550 a month. Even at 5× it is about 50,000 a year, most of a 5,000 wafer-a-month fab and a fifth of a 20,000 one. Small dies consume very little silicon.

## 6. What we would change in the plan

- **Adopt the three segments as the customer model**, in place of v1's single prototype customer and 10,000-unit drone benchmark.
- **Adopt the $500 quarter tile as the mission tier** and say plainly that it is priced at direct cost. Measure the plan by subsidy per tape-out served as well as by total gap.
- **Treat startups and small businesses as the paying core.** Their prices are held; their margin, with anchor wafers and grants, is what the access tier leans on.
- **Go after higher-volume customers deliberately.** Community access is outreach and mission; it will not break even and is not meant to. Break-even needs products in the hundreds of thousands of units a year, so the volume tier needs its own sales effort, qualification story and pricing, and a few tens of thousands of units should not be mistaken for it.
- **Prove the demand multiplier before owning a fab.** All three tiers can be offered on a shuttle bought from a merchant foundry, which is the alternative Phase 0 the reviewer proposed ([`experiments.md`](experiments.md)). It measures the one number this model cannot: how many tape-outs appear at $500.
- **Lean harder on the hybrid path.** The long tail fills a few thousand wafers a month at best, so an anchor wafer agreement is not a bridge that tapers quickly. The standalone right-sized fab (Path B in [`mpw-business-model.md`](mpw-business-model.md) §3) looks weaker under this product than under v1.
- **Offer sizes, keep the pitch, and make the carrier the default prototype deliverable.** Nothing in lithography, dicing or the mask flow changes. Price the carrier properly first; it is most of the cost of a small-die module.

Whether each of these customers would choose a custom chip over off-the-shelf parts is taken up in [`build-cost-comparison.md`](build-cost-comparison.md).

## 7. What is not known

- The real split of tape-outs between the three segments, the elasticity of demand to price, and how many times a year a hobbyist tapes out.
- What a toy or consumer-electronics buyer would pay per die, and whether they would accept bare die from a new fab.
- Whether an assembly house will machine-place the 21 × 51 mm carrier, and whether it needs trays or reels.
- WLCSP bumping cost at shuttle volumes, and a drawn bump map for each tile size.
- A quoted carrier price including board, bonding, encapsulation, flash and test.
- Whether a low-cost chip-on-board line bonds reliably at 140 µm pad pitch.
- A drawn slim pad ring, and what handling-level ESD protection has to survive.
- Whether reorders ride existing shuttles, as modelled, or need their own production runs.

```bash
python3 models/die_size_trade.py     # sub-tile geometry, last table
python3 models/cost_per_die.py       # section 6: sub-tiles on a carrier
python3 models/subtile_plan.py       # segments, ramp, sensitivities
```
