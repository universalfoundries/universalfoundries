# v2 Disagreement Map

> **Status: Working document (December 2026).** One row per claim a reviewer has contested, with the paper's position, the reviewer's, what the models say, and the evidence that would settle it. Reviewer positions are paraphrased from review interviews ([`review-guide.md`](review-guide.md)) and are not attributed by name. Figures marked *reviewer-reported* are what a reviewer told us; we have not verified them.

The first round of feedback, on ownership and early loading, is written up in [`ownership-and-early-loading.md`](ownership-and-early-loading.md). This map starts with the second round.

## How to read it

- **Agreed** means the reviewer and the paper say the same thing. One reviewer agreeing does not settle a claim, but it is recorded.
- **Open** means they differ and no evidence in hand settles it. v2 will state both positions.
- **Changed** means the paper or a model was changed in response, and says where.

A single reviewer is one data point. Nothing below is settled by this round alone.

---

## Round 2: a merchant-foundry shuttle operator

**Who:** a reviewer who runs a multi-project wafer shuttle today by buying masks and wafers from a commercial foundry, and who works on open PDKs. They told us they had not read the paper closely, so these are positions from operating experience, not a critique of the text. That is useful in its own way: nothing below was shaped by the paper's framing.

### The short version

The reviewer agrees with the paper's bet on demand and cadence, and disagrees with most of what the paper builds around the tile: the package, the wafer probe, the benchmark customer, and how much the fab should do itself. Their summary of the target is one sentence: **shuttles cheap enough per chip to be low-volume manufacturing, the way PCB houses are**, which they put at about **US$1 per packaged part at 1,000 parts**.

### Where the reviewer and the paper agree

| Claim in v1 | Reviewer's position | Status |
|---|---|---|
| Long-tail demand exists and 10,000 paid tape-outs a year is reachable ([`mpw-business-model.md`](mpw-business-model.md) §3) | "Very doable" at the right price. The ramps they have seen are limited by how many shuttles run, not by how many customers want a slot. They would not put a number on our five-year ramp. | Agreed in direction; the ramp itself is still unmeasured |
| Cadence is the product: missing a shuttle today costs months (§1) | A shuttle even once a week "would be a huge game changer". Missing one now costs 6–12 months. | Agreed. Note the implication: the weekly case (52 shuttles a year) deserves as much attention as the daily one, and it is the case where a standalone fab does not close ([`cost-per-die.md`](cost-per-die.md) §4) |
| Intake, checking and tiling can be automated to near zero touch (§1) | Their own shuttle program runs on well under one full-time person, with customer checking and GDS submission taking less than a week per shuttle. | Agreed, with operating evidence |
| The fab should accept designs from any tool flow | PCB houses take designs from open and proprietary tools alike. | Agreed |

### Where they differ

| # | Claim in v1 | Reviewer's position | What the models say | What would settle it | Status |
|---|---|---|---|---|---|
| 1 | **The product is a 50–100 chip prototype slot at about $2,500** ([`cost-per-die.md`](cost-per-die.md)) | The order that opens a market is **~1,000 parts at ~$1 each**, which makes a $10 product possible under a 3× bill-of-materials rule. At $3–$10 a part the product has to sell for $50–$100, and far fewer of those exist. | A 1,000-chip QFN-48 order from one tile costs **$3.93/chip direct** and $5.56 loaded (hybrid fab) at 50% yield. Bare die at 90% yield with no foundry test is **$1.26 direct**, $2.23 loaded. See [`cost-per-die.md`](cost-per-die.md) §5. | Price-versus-orders data from existing shuttle programs; a quote for the 1,000-part order from two merchant foundries | **Changed:** the model now prices the 1,000-chip order. **Open:** whether it is the headline product |
| 2 | **QFN-48 is the standard package** ([`die-size-trade-study.md`](die-size-trade-study.md) §3) | "QFN is a terrible packaging choice." Wafer-level chip-scale packaging could be close to free, chip-on-board costs them about $1.50 a part, and **30–40% of their customers order bare die**. Small castellated modules (as popularised by the ESP32) let the customer pair the die with off-the-shelf flash and keep fine-pitch routing off the main board. | QFN assembly and final test are **52% of direct cost** on the 1,000-chip order. Bare die or WLCSP cuts direct cost by 40–60%. Our WLCSP inputs are placeholders and exclude the cost of a bumping line. | Fulfilment mix from any open shuttle (bare / board-level / packaged); a bumping-line quote; whether a fixed bump map on the 3.48 mm tile is routable on a 4-layer carrier | **Changed:** bare die and WLCSP are modelled. **Open:** the default |
| 3 | **Every die is wafer-probed; only known-good dies ship** ([`lean-fab-strategy.md`](lean-fab-strategy.md) §3) | Not worth it at 1,000 units on a mature process above 90% yield. Build self-test into the chip; the customer tests boards anyway, and a dead chip on a cheap board costs a few dollars. | Both are right in their own regime. For QFN, skipping foundry test is cheaper once raw yield passes roughly 55–60% and dearer below it, because below that the fab is paying to package dead dies. For bare die there is almost nothing to save either way, and the question becomes whether the customer will accept untested parts. | Measured yield on the first lots; what customers say when offered an untested tier at a lower price | **Open.** v2 should offer both tiers and say at what yield the default flips |
| 4 | **The fab launches at 20–50% raw yield and climbs** ([`lean-fab-strategy.md`](lean-fab-strategy.md) §3) | Old process nodes yield above 90%. | These describe different fabs: a qualified commercial line, and a line assembled from mixed tools in its first year. The disagreement is about whether to plan for the second at all (see row 8). | Bring-up yield histories from fabs restarted on second-hand tools | Open |
| 5 | **The benchmark production customer needs 10,000 chips** ([`gtm-production-ladder.md`](gtm-production-ladder.md)) | Start with customers selling **hundreds to a thousand units a quarter**. Ten thousand is an awkward size: too small for its own mask set, too big for one slot on a 25- or 50-wafer run. | The ladder has no rung for this customer except trickle-fill, which only exists while shuttles fly part-empty. At 1,000 chips, Tier 3 costs $7.62/chip direct. | Order-size distribution from existing shuttle and small-batch programs | **Open.** The ladder needs a repeat-order rung that does not depend on unsold slots |
| 6 | **One 3.48 mm tile, 63 to a reticle** ([`die-size-trade-study.md`](die-size-trade-study.md)) | Their reticle carries 40+ full slots or about 135 quarter slots, each a separate die. There is a floor on die size set by the pad ring, which can be lowered by using fewer pads, for example on one side only. | Their quarter slot is roughly half the area of our tile or less (our inference from the slot counts, assuming a similar field). Per mm², the paper's cost and their price are close; the gap in price per chip is mostly that our smallest die is larger than many customers need. | Area distribution of real submissions; whether a half-tile with a one- or two-sided pad ring keeps straight saw streets | Open |
| 7 | **The fab owns the PDK, the process R&D and the open IP** ([`mpw-business-model.md`](mpw-business-model.md) §2) | Two alternatives, both of which have the fab do less: (a) the PDK is shared infrastructure that several foundries can manufacture, or (b) the PDK is community-owned and the fab runs wafers as ordered without doing R&D. | Not modelled. Experiment tiles cost paying customers $125 a slot today; the larger cost is the engineering staff, which sits in fixed opex. | A costed comparison of the two; whether any second fab would adopt a shared PDK | Open |
| 8 | **IDMs will donate retired tools for the tax deduction** ([`lean-fab-strategy.md`](lean-fab-strategy.md) §1, [`ownership-and-early-loading.md`](ownership-and-early-loading.md) §2) | In their experience tools normally come to market when a failed foundry's creditors are recovering funds. | Not modelled. This is the first of the five reasons for preferring Structure A, and the memo already says the recommendation changes if donors do not appear. | Named examples of donated 200 mm tools, or the absence of any after asking | Open; weakens reason 1 for Structure A |
| 9 | **Phase 0 is a 90-day scoping of one hosted process experiment** ([`experiments.md`](experiments.md)) | A shuttle program already runs without owning a fab. The next thing to learn is what changes when a fab is run or converted to serve that kind of shuttle. Buying a fab takes longer than 90 days. | The hosted archetype in `foundry_model.py` is a process-experiment program, not a paying shuttle. | Whether an existing shuttle operator would run a joint pilot | **Open.** A paying merchant-foundry shuttle is a candidate Phase 0 that v1 does not consider |

### Numbers the reviewer supplied

All reviewer-reported, from memory in conversation, and unverified. They are here so the models can be checked against something outside the paper.

| Quantity | Reviewer-reported | Paper / model |
|---|---:|---:|
| Price per chip, ~1,000 chips, smallest slot | ~$2.50, described as sustainable today | $3.93 direct, $5.56 loaded (QFN-48, 50% yield, one 12.1 mm² tile) |
| Price per chip, ~1,000 chips, full slot | ~$10 | n/a (our tile sits between their two sizes) |
| Merchant mask price | ~$5k a mask ("sounds reasonable") | $75k per merchant set; $9.2k captive per shuttle |
| Merchant wafer price | ~$1.5k a wafer ("sounds reasonable") | $450 marginal internal cost |
| Wafers per run | 50, for 1,000+ reticle shots | 25 per cassette; 26 shots a wafer |
| Projects per reticle | 40+ full slots, or ~135 quarter slots | 63 tiles (60 customer + 3 monitor) |
| Chip-on-board packaging | ~$1.50 a part | v1: not modelled. Now an input to [`subtile-carrier-plan.md`](subtile-carrier-plan.md) |
| Share of customers taking bare die | 30–40% | v1: QFN-48 assumed. Bare-die cost is now modelled; this share is not |
| Target | $1 a packaged part at 1,000 | not a stated target in v1 |

### What this round changes in the plan

1. **The 1,000-chip order is now in the cost model** ([`cost-per-die.md`](cost-per-die.md) §5), with bare-die, WLCSP and no-foundry-test options. On the paper's own inputs, a captive fab selling QFN-48 parts does not beat the reviewer's merchant-foundry price at that quantity. It gets close to $1 only as bare die or WLCSP, at high yield, on direct cost.
2. **The $1 target is a direct-cost result, not a loaded one.** Fixed mask-shop and fab cost add $1.00–$1.60 a chip in the hybrid case and about $3 in the standalone overseas case. Closing that needs either more chips per shuttle carrying the fixed cost or a smaller fixed cost, which is the reviewer's "fab does less" argument arriving from the cost side.
3. **Three of the paper's design choices are now explicitly open:** the default package, whether probe is mandatory, and the smallest die offered. The trade study records the challenge ([`die-size-trade-study.md`](die-size-trade-study.md) §7).
4. **Two of the paper's premises have a named counter-claim:** that tools will be donated, and that the fab should carry process R&D. Neither is resolved here.

5. **A worked response to rows 2 and 6 now exists:** [`subtile-carrier-plan.md`](subtile-carrier-plan.md) proposes half and quarter tiles on a castellated 0.1 inch carrier. It models three customer segments: hobbyists, universities and clubs on a $500 quarter tile priced at direct cost; startups and small businesses; and volume products at under a dollar a die. A quarter-tile module costs $2.26 direct at 1,000, under the reviewer's reported price, but the plan then needs about five times as many tape-outs to match v1's five-year gap (about twice as many to match its subsidy per tape-out). Whether cheaper slots bring that many is the open question it leaves.

6. **The customer's side is now modelled:** [`build-cost-comparison.md`](build-cost-comparison.md) compares a custom chip with an off-the-shelf build for five example products, assuming AI-assisted design from free IP makes engineering nearly free. Startups replacing a precision converter or an FPGA save about a third of build cost. A simple toy does not close on the current die cost, which supports the reviewer's case for fewer pads and no probe (rows 3 and 6) at volume.

### Questions this round did not reach

The reviewer did not take a position on the four ownership structures, on member purchase commitments, or on fab staffing, and said they had no view of fab-side operations. Those rows wait for other reviewers.

---

## Informal discussion: packaging, volume and wafer size (December 2026)

**Who:** two participants in a group chat, one with shuttle experience and one speaking as a potential hardware customer. These are brief remarks, not review interviews, and may overlap with earlier rounds. They are ideas to test; none changes the plan yet.

| Idea | Who raised it | Our reading | What would settle it |
|---|---|---|---|
| Only two package options make sense: a DIP-style or castellated module for breadboarding, and WLCSP or BGA directly on silicon | Shuttle experience | Consistent with row 2. The consequences for pad ring and ball count are in [`subtile-carrier-plan.md`](subtile-carrier-plan.md) §2 | A bumping quote and a drawn bump map |
| Castellated modules are awkward for pick-and-place services; DIP would be popular | Potential customer | Disputed: castellated radio modules are routinely machine-placed. Board size and tray or reel supply may be the real issue | An assembly house's answer for the 21 × 51 mm carrier |
| WLCSP and DFN are attractive because one chip can replace many discretes and save board space | Potential customer | A plausible reason to buy that [`build-cost-comparison.md`](build-cost-comparison.md), which compares build cost, does not capture | A real example: parts replaced, area saved, volume and price |
| Supply parts on reels quickly, and integrate with a PCB assembly service so boards can be ordered directly | Potential customer | Worth exploring; not priced | An assembly service's terms for customer-supplied parts |
| TSMC told customers in August 2025 it is closing 150 mm Fab 2 and 200 mm Fab 5 by the end of 2027 and consolidating 8-inch capacity | Shuttle experience | Confirmed in public reporting and added to [`fab-shortlist.md`](fab-shortlist.md). Alongside Samsung's 200 mm exit by 2030 and NXP's ten-year exit, it supports tool supply — unless TSMC shifts most 200 mm gear to affiliates such as VIS | Whether tools from TSMC's Fab 2 and Fab 5 closures reach brokers or public/nonprofit programs rather than moving internally or to VIS |
| Consider a 150 mm (6-inch) fab instead of 200 mm | Shuttle experience | Plausible if an intact 150 mm line is offered cheaply or if 250–350 nm i-line is enough; weaker when building a 180 nm line from bought tools. Used 200 mm tools are only $10–32M of our $170–671M existing-cleanroom budget ($240–895M with a new building, [`used-tool-fab.md`](used-tool-fab.md)), while buildings, utilities, the 6025 mask shop and 24/7 staff barely shrink; 150 mm halves dies per wafer, has scarcer KrF/CMP tools for 180/130 nm, and breaks 200 mm partner-fab transfer ([`fab-shortlist.md`](fab-shortlist.md)) | Broker availability and prices for 150 mm vs. 200 mm tools at 180 nm; whether a warm 150 mm site is available; whether 250–350 nm still wins in [`build-cost-comparison.md`](build-cost-comparison.md) |
