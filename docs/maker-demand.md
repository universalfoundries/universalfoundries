# Who Could Fill the Fab

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [5-wafer runs on about 83 tools](fifty-chips-thirty-days.md).

> **Status: Draft (updated 25 December 2026 for the 1,500 wafer-a-month plan).** Demand for the open fab in the years it would operate, from [`models/maker_demand.py`](../models/maker_demand.py). This is a projection from a short record, not a forecast. Several inputs are guesses and are marked below.

## Why we changed the question

Our earlier demand cases count people who make chips today. They wait 6 to 13 months and need special skills, so those counts measure the barriers as much as the interest.

AI is lowering the skill barrier. As design gets easier, making the chip becomes the slow part. So we ask who might want a chip when the fab opens, not who orders one now.

## What we found

1. **It takes very few people.** Our plan averages about 6,200 full-size designs a year over five years. One person in a million worldwide, making one design a year, would more than cover it. **The plan is above all four growth cases below,** whose averages run from about 400 to 4,600.
2. **Growth matters more than anything else.** If small designs keep growing at their three-year average, we need about 355 runs in 2034, more than the 288 we can make. At the slowest rate seen, we need 29.
3. **A busy fab still needs support.** Most new makers want small, cheap chips, which we would sell close to cost. Support falls from $32M to $25M a year on the three-year average, not to zero.
4. **The value for money becomes very good.** On that path, support per design falls from about $900 in 2030 to about $110 in 2034.
5. **The fab could fill by 2033.** It can make 288 runs a year, which is all that one mask writer can supply. The wafer line could make 360. If growth continues at the latest rate, we pass that in 2033.

## How few people it takes

About 65 million people already build software or hardware, or study it, after we halve the total for overlap.

| Group | People | Basis |
|---|---:|---|
| Software developers | 48.4M | [SlashData](https://www.slashdata.co/research/developer-population), 2025 |
| Arduino users | 33M | [Qualcomm](https://www.qualcomm.com/news/releases/2025/10/qualcomm-to-acquire-arduino-accelerating-developers--access-to-i), 2025; a company figure |
| Engineering students | 40M | Guess: 15% of [269M students](https://unesdoc.unesco.org/ark:/48223/pf0000394112) |
| Researchers | 8.9M | [UNESCO](https://en.unesco.org/unesco_science_report/figures), 2018, full-time equivalent |

If each makes two full-size designs a year, about 3,100 people cover the plan: **one in 21,000 of this group.** If nine in ten would be happy with a chip they can already buy, which is our guess, it is one in 2,100 of the rest.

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
| Slowest year seen | 11 | 29 | 600 | $33M |
| Its own 2027 forecast | 20 | 88 | 1,800 | $31M |
| Three-year average | 45 | 355, over the limit | 7,300 wanted, about 5,900 made | $25M |
| Latest year | 81 | 643, over the limit | 13,200 wanted, about 5,900 made | $25M |

Support is the low end for Southeast Asia and leaves out income from production orders. We assume weekly runs even when they are not full, to protect turnaround.

## What each group would buy

| Offer | Price | What they get | Our direct cost |
|---|---:|---|---:|
| Small design | $100 | One shared chip on a board, with a demo board | about $91 |
| Quarter tile | $500 | 100 tested bare chips of their own | about $505 |
| Full tile | $2,500 | About 760 tested bare chips early on, 1,000 at 80% yield | about $1,400 |

Details are in [`cost-per-die.md`](cost-per-die.md).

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
- **Leave room to grow.** Going past 288 runs a year needs a second mask writer, about $3–9M. Going past 360 also needs more tools. The ramp in [`ownership-and-early-loading.md`](ownership-and-early-loading.md) reaches 500 runs in year 5; the budget now stops it at 288.
- **Keep asking for lasting support.** AI-driven demand would make the fab more useful. It would not make it pay for itself at these prices.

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
