# Go-To-Market Production Ladder: From $25 Prototype to $3–$4 Small-Volume Silicon

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. For the current 85-tool plan — optimizing daily shuttles for **20 castellated COB prototype modules on 5-wafer priority runs** and graduating into daily shuttle infill and background 25-wafer production cassettes — see [`product-ladder.md`](product-ladder.md) and [`speed-curve.md`](speed-curve.md).

> **Status: Business Model & Customer GTM Analysis (December 2026).** Grounded in [`models/gtm_ladder.py`](../models/gtm_ladder.py), [`docs/cost-per-die.md`](cost-per-die.md), and the standardized `3.48 × 3.48 mm` QFN-48 tile ([`docs/die-size-trade-study.md`](die-size-trade-study.md)).

**The 26-day turnaround here is a goal, not a forecast.** Our [simulation](optimized-plan.md) averages about 55 days with 90 tools, if they prove reliable. On cautious assumptions it takes 111 tools to average 52, and the 82 in our budget average about 114.

## The Problem: Prototyping Alone Is Not a Go-To-Market Story

At **$12–$35 per packaged QFN-48 chip** (50–100 units in <30 days), Universal Foundries is dramatically faster and cheaper than traditional MPW shuttles for **design iteration and prototyping**.

However, once a hardware startup validates its custom silicon, it faces the classic hardware chasm:

> **Benchmark customer:** A startup building **10,000 drones** at a **$100 total BOM target**. Their custom ASIC (flight controller + sensor fusion / motor-control / RF co-processor) must land at **~$3–$5 per packaged chip** (3%–5% of BOM) — *not* $20/chip — without writing a $150k commercial mask check or re-qualifying on a different foundry.

> **Challenged in review (v2):** a reviewer who runs a merchant-foundry shuttle called 10,000 units an awkward benchmark, "too small for a whole custom mask set and too big to just be a single slot", and would start with customers selling **hundreds to a thousand units a quarter**. For that customer this ladder has one rung, trickle-fill, and it exists only while shuttles fly part-empty. Running the model at 1,000 chips (`python3 models/gtm_ladder.py --chips 1000`) puts Tier 3 at $7.62 a chip direct against a $4.50 price. A repeat-order rung that does not depend on unsold slots is missing; see [`v2-disagreement-map.md`](v2-disagreement-map.md), row 5, and the 1,000-chip costs in [`cost-per-die.md`](cost-per-die.md) §5.

> **Superseded customer model (v2):** [`subtile-carrier-plan.md`](subtile-carrier-plan.md) replaces the single drone benchmark with three segments (hobbyists, universities and clubs; startups and small businesses; volume products), and [`build-cost-comparison.md`](build-cost-comparison.md) tests each against building from off-the-shelf parts. The ladder below is kept as the v1 baseline.

Because every tile shares the exact same `3.48 × 3.48 mm` footprint, fixed 48-pad test harness, and zero-NRE QFN-48 package, customers can graduate smoothly across **four fulfillment tiers** with **zero redesign and zero re-qualification**.

---

## 1. The Four-Tier Go-To-Market Ladder (10,000-Unit Drone Example, 50% Raw Yield)

| GTM Tier | Target Volume | Delivery Window | Direct Cost / QFN-48 Chip | Fully Loaded / Chip (Hybrid Fab) | Target Price / Chip | Share of $100 Drone BOM | Foundry Gross Profit / Customer |
|---|---:|---|---:|---:|---:|---:|---:|
| **Tier 1: Prototype MPW** | 50–100 chips | ~26 days | $11.90–$21.72 | $18.38–$34.69 | $25–$50 | R&D phase | ~$1,400–$2,400 |
| **Tier 2: Trickle-Fill *(Unsold MPW Slots)*** | **1,000–10,000 chips** | **~6 wks** *(9 shuttles @ 4 slots/sh)* | **$1.38** | **$1.73** | **$4.00** | **4.0%** | **+$26,182** |
| **Tier 3: Shared Prod Reticle *(4 Graduates)*** | **5,000–10,000 chips** | **~26 days (<1 mo)** | **$2.53** | **$3.90** | **$4.50** | **4.5%** | **+$19,731** |
| **Tier 4a: Dedicated Reticle *(1st 10k)*** | **10,000 chips** | **~26 days (<1 mo)** | **$3.66** | **$6.38** | **$5.50** | **5.5%** | **+$18,387** |
| **Tier 4b: Dedicated Re-Order *(Full Cassette, $0 Mask)*** | **~19,450 chips** | **~23 days** | **$2.03** | **$2.74** | **$3.25** | **3.2%** | **+$23,766** |

*(Even at **35% early bring-up yield**, Tier 2 Trickle-Fill stays at **$1.49/chip direct** / **$1.84 loaded**, Tier 3 at **$2.91/chip direct**, and Tier 4b re-order at **$2.42/chip direct** for 13,615 chips from 1 full cassette!)*

---

## 2. How "Trickle-Fill Production" Works (Monetizing Unsold Shuttle Slots)

On our clockwork 63-tile scanner shuttles (70% paid prototype fill = 42 prototype tiles + **21 unsold/PCM slots**):
1. **Reserve 11 slots/shuttle permanently for foundry R&D & PCM** — still delivering **2,750 free self-improvement experiment tiles/year** at 250 shuttles/yr.
2. **Allocate up to 10 unsold slots/shuttle to committed Trickle-Fill Production customers** whose tile is already frozen and verified from Tier 1 prototyping.
3. **Zero marginal masks, zero marginal wafers, zero marginal saw cost:** The prototype customers already paid for the shuttle's SLX mask set and 25-wafer cassette! The foundry only pays marginal KGD probing (~$0.16/chip) and automated volume QFN-48 strip packaging + final test (~$1.11/chip) → **~$1.38/chip direct cost**.
4. **Customer win:** The drone company signs a simple 10,000-unit commitment at **$4.00/chip ($40,000 total — $0 mask NRE!)** and receives steady weekly/biweekly reels of 1,200+ tested QFN-48 chips matched to their actual drone assembly ramp (avoiding upfront inventory risk).
5. **Foundry win:** At 250 shuttles/year, selling 10 Trickle-Fill slots/shuttle ships **~772,000 packaged production chips/year** on **zero extra wafers**, generating **$3.09M/yr in revenue** and **+$2.03M/yr in pure incremental profit** straight to the bottom line.

---

## 3. Seamless Graduation to Full-Cassette Production (Tiers 3 & 4)

Once a startup's demand outgrows trickle-fill delivery speed (e.g., needing 10,000–50,000 chips in a single <30-day burst):
- **Tier 3 (Shared Production Reticle):** Four graduated startups share one captive SLX mask set (15 copies each + 3 PCM = 63 tiles), paying only 25% of the $9.2k mask cost ($2,300 each) to receive 10,000 QFN-48 chips in ~26 days at **$2.53/chip direct** (~$4.50/chip price).
- **Tier 4 (Dedicated 63-Tile Reticle):** All 63 tiles on the reticle are stamped with the customer's ASIC → **1,638 raw dies/wafer = 40,950 raw dies per single 25-wafer cassette** (~19,450 packaged chips @ 50% yield; ~13,615 @ 35% yield). Because the SLX mask set is saved in the stocker, **every subsequent re-order pays $0 mask cost**, dropping direct cost to **$2.03/chip** (**$2.74/chip fully loaded**, priced at **~$3.25/chip**).
- **Solves the fab utilization curve:** Tiers 3 & 4 turn graduated long-tail startups into repeat wafer buyers at **$2,500–$4,000/wafer equivalent** — filling the fab's remaining wafer capacity at 3× commodity foundry ASP.

Run `python3 models/gtm_ladder.py --chips 10000 --yield 0.50 --bom 100` to explore any customer volume, BOM, or yield scenario.
