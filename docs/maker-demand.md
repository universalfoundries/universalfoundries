# Who Could Fill the Fab

> **Status: Draft (updated 25 December 2026 for the 85-tool plan with 10-wafer runs).** Demand for the open fab in the years it would operate, from [`models/maker_demand.py`](../models/maker_demand.py). This is a projection from a short record, not a forecast. Several inputs are guesses and are marked below.

## Why we changed the question

Our earlier demand cases count people who make chips today. They wait 6 to 13 months and need special skills, so those counts measure the barriers as much as the interest.

AI is lowering the skill barrier. As design gets easier, making the chip becomes the slow part. So we ask who might want a chip when the fab opens, not who orders one now.

## What we found

1. **It takes very few people.** Our plan averages about 6,800 full-size designs a year over five years (capped at 360 runs in year 5). One person in a million worldwide, making one design a year, would more than cover it. **The plan is above all four growth cases below,** whose averages run from about 400 to 4,600.
2. **Growth matters more than anything else.** If small designs keep growing at their three-year average, we need about 355 runs in 2034, just within the 360 our 85-tool line is sized to make. At the slowest rate seen, we need 29.
3. **A busy fab still needs support, though small runs cut the shortfall.** Most new makers want small, cheap chips, which we would sell close to cost, while full-tile designs on 10-wafer runs cost us much less in wafers and masks than 50-wafer runs did. Low-end yearly support in Southeast Asia falls from $27M in 2030 to $11M a year in 2034 on the three-year average, not to zero.
4. **The value for money becomes very good.** On that path, support per design of any size falls from about $780 in 2030 to about $41 in 2034.
5. **The fab could fill by 2033.** Our 85-tool wafer line is sized for 360 runs a year (and one mask writer can supply up to 416 runs of 3.3 V chips at 18 new plates a run). If growth continues at the latest rate, we pass 360 runs in 2033.

## How few people it takes

About 65 million people already build software or hardware, or study it, after we halve the total for overlap.

| Group | People | Basis |
|---|---:|---|
| Software developers | 48.4M | [SlashData](https://www.slashdata.co/research/developer-population), 2025 |
| Arduino users | 33M | [Qualcomm](https://www.qualcomm.com/news/releases/2025/10/qualcomm-to-acquire-arduino-accelerating-developers--access-to-i), 2025; a company figure |
| Engineering students | 40M | Guess: 15% of [269M students](https://unesdoc.unesco.org/ark:/48223/pf0000394112) |
| Researchers | 8.9M | [UNESCO](https://en.unesco.org/unesco_science_report/figures), 2018, full-time equivalent |

If each makes two full-size designs a year, about 3,400 people cover the five-year average: **one in 19,000 of this group.** If nine in ten would be happy with a chip they can already buy, which is our guess, it is **one in 1,900** of the rest (and about 7,600 people — one in 860 — fill all 15,120 slots the fab can make in a year).

This shows the plan is possible. It does not show that those people will come.

## If growth continues

The rates come from [Tiny Tapeout's record](ecosystem.md): 417 designs in 2023, 957 in 2024, 1,233 in 2025 and 2,684 in 2026, with about 4,000 expected in 2027. We assume a first operating year of 2030, and that growth slows toward 1% of the group above.

Small designs a year, across all services:

| Growth | 2030 | 2032 | 2034 |
|---|---:|---:|---:|
| Slowest year seen, 1.29× | 7,300 | 12,100 | 19,800 |
| Its own 2027 forecast, 1.49× | 13,000 | 28,200 | 59,600 |
| Three-year average, 1.86× | 30,700 | 95,300 | 242,500 |
| Latest year, 2.18× | 55,400 | 199,100 | 440,200 |

What that means for the fab:

| Growth | Runs needed, 2030 | Runs needed, 2034 | Full-size designs, 2034 | Yearly support, 2034 |
|---|---:|---:|---:|---:|
| Slowest year seen | 11 | 29 | 600 | $28M |
| Its own 2027 forecast | 20 | 88 | 1,800 | $25M |
| Three-year average | 45 | 355 | 7,300 | $11M |
| Latest year | 81 | 643, over the 360 limit | 13,200 wanted, about 7,400 made | $11M |

Support is the low end for Southeast Asia ($27M base running cost before income) and leaves out income from production orders. We assume weekly runs even when they are not full, to protect turnaround.

## What each group would buy

On standard 10-wafer runs of 3.3 V chips (18 new plates a run, [`chip_offers.py`](../models/chip_offers.py)):

| Offer | Price | What they get | Our direct cost |
|---|---:|---|---:|
| Small design | $100 | One shared chip on a board, with a demo board | about $87 |
| Quarter tile | $500 | 100 tested bare chips of their own (221 if all good chips ship) | about $365 |
| Full tile | $2,500 | About 149 tested bare chips early on, 203 at 80% yield | about $768 |

Direct costs cover wafers, masks, probing, dicing and delivery at 70% slot fill, before the cost of running the fab ([`small-fab-evidence.md`](small-fab-evidence.md); underlying die and board math in [`cost-per-die.md`](cost-per-die.md)). For what happens when prototype slots ship **20 tested `0.1"` castellated COB modules on 5-wafer priority runs** and successful designs graduate into daily shuttle infill and background 25-wafer production cassettes — adding $3.3–6.5M/yr in net contribution toward operating break-even — see [`product-ladder.md`](product-ladder.md).

**The biggest untested guess here is the price.** The same $2,500 used to buy about 760 chips from a 50-wafer run. It now buys about 149, or roughly $17 a chip instead of $3. We assume people will pay that for speed, and we use the same demand as before. If they do not, income falls and the support figures above are too low.

### A first, very small poll

On 25 December 2026 we asked wafer.space's community: "You have a finished 180nm design. Which would you buy?" With two days still to run, and leaving out our own vote, five people had answered:

| Choice | Votes |
|---|---:|
| $2,500: about 73 chips in 30 days | 0 |
| **$2,500: about 150 chips in 33 days** | **3** |
| $2,500: about 380 chips in 50 days | 0 |
| None: too expensive | 2 |
| None: I'd need more chips than this | 0 |

- **It fits our choice of 10-wafer standard runs,** but five answers from one friendly group prove nothing. Our own vote was visible first, which may have swayed others.
- **Two of the five would not pay $2,500.** That is as important as the winner. Smaller designs at $100 and $500 were not on the poll.
- **Nobody was asked to pay.** Saying yes in a poll is easier than ordering.

## The guesses that matter

Runs needed in 2034 on the three-year average, against 355 as modeled:

| Input | We used | Range tried | Runs needed |
|---|---:|---:|---:|
| Growth stops at this share of the group | 1% | 0.1–5% | 82–503 |
| Extra tries because chips come faster | 2× | 1–3.5× | 178–620 |
| Our share of the market | 50% | 20–80% | 142–567 |
| Small designs that step up to quarter size, $500 | 10% | 2–20% | 239–499 |
| Small designs that step up to full size, $2,500 | 3% | 1–5% | 239–470 |

Only the last has evidence behind it: wafer.space's second run had 54 whole-die slots, or 2–4% of a year of Tiny Tapeout designs.

## What this changes

- **Lead with small and quarter-size chips.** They bring in people. Full-size designs bring in most of the income.
- **Leave room to grow.** One mask writer covers all 360 runs of 3.3 V chips (up to 416 runs a year, or 326 runs if every run uses all 23 new plates of the all-voltage flow). Going past 360 runs needs more wafer tools, and going past 416 also needs a second mask writer ($3–9M). The ramp in [`ownership-and-early-loading.md`](ownership-and-early-loading.md) reaches 500 runs in year 5; the budget caps our 85-tool line at 360.
- **Keep asking for lasting support.** AI-driven demand would make the fab far more useful and cut net support substantially, without making a 30-day open research line pay for its own opening cost at these prices.

## Limits

- **Eight years from four data points is a long stretch.** Some designs were sponsored, and workshops and more frequent shuttles may explain part of the growth.
- **AI may also reduce demand** by making off-the-shelf and programmable chips easier to use. The slower cases stand in for that.
- **AI has not been shown to cause the growth.** We believe it will matter more each year, but the record cannot separate it.
- **Small-chip costs are rough.** We assume 158 small designs share one of our tiles, from Tiny Tapeout's 2026 average. Board, checking and postage costs are guesses ([`cost-per-die.md`](cost-per-die.md)).

## What to find out next

Survey people who have **never** made a chip, as well as those who have. Ask what they would make, whether an existing chip would do, and whether they would order at $100, $500 and $2,500.

```bash
python3 models/maker_demand.py
```
