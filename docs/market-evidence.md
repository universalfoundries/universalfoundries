# Market Evidence: Demand, Conversion, Wafer Price and Bumping Cost

> **Status: Research note (22 December 2026).** Desk research on the open numbers in [`filling-a-fab.md`](filling-a-fab.md). No source answers any of them directly. Each section says what was found, what we infer, and what remains open. Chinese filings are our reading of the originals; dollar figures use approximate average exchange rates for the year (6.73 yuan in 2022, 7.2 in 2024, 7.25 in the first half of 2025).

## Summary

| Question | Our assumption | Evidence | Verdict |
|---|---|---|---|
| Do prototypes become production? | 12% of designs | About half of *paying custom-chip customers* at one design-service firm. Shuttle users are mostly academic | 12% is unproven; our estimate is nearer 4–5% |
| How long do products reorder? | One year | Most projects at the same firm were still shipping two to four years later | **Too cautious** |
| How many wafers do they buy? | 15 a year | About 530 per project at the same firm; about 150 per customer in its smallest tier | Probably low for commercial customers |
| Will volume customers pay $1,050 a wafer? | Tested as a case | That firm paid about $1,000, mostly for 65 nm and below | Possible for specialty processes, optimistic for plain 180 nm |
| What does bumping cost? | $110 per 200 mm wafer | About $145–$160, scaled from one high-volume supplier | Too low; small lots will cost more |
| **Is there enough demand?** | 1,716 paid tape-outs in year 2 | 40 and 54 slots on the two completed runs of the closest comparable shuttle | **The largest gap in the plan** |

## 1. Demand is the weakest number

**wafer.space** sells pooled GF180MCU runs, the closest public comparison to our product. [Run 1](https://github.com/wafer-space/ws-run1) carried 40 slots and [Run 2](https://github.com/wafer-space/ws-run2) carried 54. The public projects are mainly open-source, academic and test chips; 2 of the first run's slots and 11 of the second's are listed as private.

**Europractice**, serving universities and companies across many foundries, took [837 designs in 2024](https://europractice-ic.com/wp-content/uploads/2025/10/Europractice_ActivityReport2024_webversion.pdf), up 3%.

Our ramp assumes 1,716 paid tape-outs in year 2 and 10,500 in year 4: about 2 and 12.5 times Europractice's annual total. Faster, cheaper runs may bring in new designers, and these runs may have been limited by capacity or awareness. But nothing found shows demand at that scale.

**Demand for much smaller, cheaper designs is growing quickly.** Tiny Tapeout, at €70 a tile, took 2,684 designs in 2026 against 1,233 in 2025. All of them fitted on 17 chips, so they show interest rather than wafer volume. See [`ecosystem.md`](ecosystem.md).

### The price to beat

[wafer.space's Run 3](https://wafer.space/) lists 1,000 bare dies per slot:

| Slot | Die area | Standard price | Price per die |
|---|---:|---:|---:|
| Quarter | 4.9 mm² | $3,000 | $3 |
| Half | 9.9 mm² | $5,000 | $5 |
| Full | 20.1 mm² | $8,000 | $8 |

Our $2,500 buys 100 probed, packaged chips of 12.1 mm². Those are different products: theirs is bare die, with chip-on-board as an extra. But a customer who wants 1,000 parts already has a cheaper option. Theirs is slower: Run 3 closes in December 2026 and ships in the second quarter of 2027. **Our advantage has to be speed, testing and packaging, not price.**

## 2. Conversion: about half of serious customers, far fewer shuttle users

**Brite Semiconductor** designs custom chips and then supplies them in volume. Its [IPO inquiry response](http://qxb-pdf-osscache.qixin.com/AnBaseinfo/6ab5697da7d2b2065c4cbdd5ba77fe96.pdf) reports the share of each year's design customers who had bought production by the end of the reporting period:

| | 2020 | 2021 | 2022 |
|---|---:|---:|---:|
| Design customers who reached production | 59% | 57% | 49% |

These customers spent about $535,000 each on design in 2022, so they were already committed to a product. It also counts customers, not designs: in a [later response](http://file.finance.sina.com.cn/211.154.219.97:9494/MRGG/CNSESH_STOCK/2023/2023-10/2023-10-11/9563926.PDF) the company says about half of one major customer's projects went no further. Treat 50% as a ceiling.

Shuttle users are different. In Europractice's 2024 total, universities and research institutes in Europe made up 69% of designs and European industry 9%.

**Our inference:** if 9% of shuttle designs are commercial and half of those convert, 4–5% reach production. Our 12% would need about a quarter of all designs to come from committed commercial customers.

## 3. Products reorder for years

The same filing counts projects in production by the year their design was finished:

| Design finished | In production 2020 | 2021 | 2022 |
|---|---:|---:|---:|
| 2018 | 22 | 23 | 23 |
| 2019 | 23 | 22 | 19 |
| 2020 | 29 | 29 | 22 |

Our models count one year of orders. **A 4–5% conversion rate with three years of reorders gives about the same steady-state production as our 12% for one year.** The two errors roughly cancel in the long run, but the revenue arrives later. Section 7 shows what that does to the cash gap.

## 4. Order size is very uneven

Brite shipped 95,190 wafers (200 mm equivalent) for 179 projects and 91 customers in 2022: about 530 a project and 1,050 a customer. But 19 customers brought in 81% of production revenue. The 60 smallest averaged about 150 wafers, if they paid the average price.

This supports both sides of the argument in `filling-a-fab.md`: 1,000-wafer customers exist, and a few of them carry the business. It also suggests our 15 wafers is low for a commercial product.

## 5. Would they pay $1,050 a wafer?

- **Brite, a buyer of about 95,000 wafers a year, paid about $1,000** per 200 mm equivalent in 2022, a tight market. About two-thirds of its revenue was at 65 nm and below. Our open processes are 130–180 nm, which should sell for less.
- **Customers do prepay for scarce processes.** Tower took [$290M in prepayments](https://semiconductor-today.com/news_items/2026/may/tower-140526.shtml) in 2026 to reserve silicon photonics capacity. Tower is an established supplier with a process few others offer. We are neither yet.
- **Twenty-five such customers is a lot for a new fab.** At $1,050 they bring in $26M a year, about the same as SkyWater's entire legacy wafer-services revenue in FY2025, $25.2M ([`economics-benchmarks.md`](economics-benchmarks.md)).

**Our reading:** $1,050 needs a differentiated process or a customer who values onshore or open supply. Plain 180 nm should be planned nearer the $600 case, where larger customers help little.

## 6. Bumping costs more than we assumed, and WLCSP still wins

SJ Semiconductor's [2026 prospectus](https://stockmc.xueqiu.com/202604/688820_20260415_S8Y4.pdf) gives audited average prices:

- **Wafer-level processing** (bumping, redistribution, wafer test and related steps): 2,349 yuan a wafer in 2024 and 2,597 in the first half of 2025, about $325–$360. We treat these as 300 mm wafers; scaled by area, that is about $145–$160 for 200 mm.
- **Wafer-level packaging, mainly WLCSP:** 0.150 yuan a chip in 2024 and 0.185 in the first half of 2025, about 2–2.5 US cents, across billions of chips.

These are prices at very high volume, and the first covers more than WLCSP bumping. No small-lot price was found. [`cost_per_die.py`](../models/cost_per_die.py) assumes $110 a wafer. Raising it for a 1,000-chip order at 50% yield:

| Bumping cost per 200 mm wafer | WLCSP direct cost per chip | QFN-48 |
|---:|---:|---:|
| $110 (current) | $2.34 | $3.93 |
| $330 | $2.87 | $3.93 |
| $550 | $3.39 | $3.93 |

**WLCSP stays cheaper than QFN even at five times our assumption.** Minimum lot charges and setup fees are not included and could change that.

## 7. What this does to the five-year cash gap

[`reorder_ramp.py`](../models/reorder_ramp.py) re-runs the ramp in [`ownership-and-early-loading.md`](ownership-and-early-loading.md) with 4.5% of designs reaching production, a first order one year after tape-out, and 85% of products still ordering each following year. Larger customers pay the lower, Asian-benchmark price. Production is capped at what a 5,000 wafer-a-month fab can make. These are assumptions informed by the evidence above, not measurements.

Five-year gap for the overseas fab, with the year it first breaks even:

| Scenario | Full demand | Half | A quarter | A tenth |
|---|---:|---:|---:|---:|
| v1: 12% reorder the same year, once | $59M (year 4) | $84M (year 5) | $113M (never) | $137M (never) |
| Evidence, 15 wafers a year | $89M (year 5) | $114M (never) | $134M (never) | $145M (never) |
| Evidence, 50 wafers a year | $77M (year 4) | $100M (year 5) | $126M (never) | $142M (never) |
| Evidence, 150 wafers a year | $73M (year 4) | $91M (year 5) | $114M (never) | $137M (never) |

"Never" means not within five years. The fab's fixed cost over the period is $140M.

- **Later reorders add $15–30M to the gap** even if every design arrives on schedule.
- **Demand matters more than reorders.** At a quarter of planned demand, no scenario breaks even within five years.
- **A tenth of planned demand is still a lot.** It is 1,050 paid tape-outs in year 4, more than Europractice handled in 2024. At that level shuttles and reorders cover almost none of the fixed cost.
- **The US fab does not break even within five years** in any evidence scenario: its gap is $220–259M at full demand.

## What this means for the plan

1. **Prove demand before anything else.** [`demand-test.md`](demand-test.md) proposes four shuttles on bought wafers, for about $2M.
2. **Sell speed, testing and packaging.** Cheap 180 nm silicon is already on sale.
3. **Recruit commercial customers deliberately.** Conversion depends far more on who submits a design than on how many do.
4. **Raise more early cash, or start smaller.** With later, longer reorders the overseas five-year gap is $73–89M, not $59M, even if demand arrives in full.
5. **Do not count on $1,050 a wafer for plain 180 nm.**

## Still open

- Conversion on an open shuttle. Following up the two wafer.space runs would be the best evidence available.
- A quote for bumping 25 wafers, including setup and minimum charges.
- A named customer willing to say what they would pay a new fab, and what qualification they would need.
