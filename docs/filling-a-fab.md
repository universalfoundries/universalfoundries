# Filling a Fab: How Many Design Starts Does It Take?

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [5-wafer runs on about 83 tools](fifty-chips-thirty-days.md).

> **Status: Working note (December 2026).** Reconstructs a public spreadsheet by Tim 'mithro' Ansell, [GF Wafer Amounts & Potential Revenue Calculations](https://docs.google.com/spreadsheets/d/1eLbDCT1iBurjGtY66-iVoDc52vsslEMquDiXNEqv-rk/), read on 21 December 2026, and compares it with our own plan. The sheet's figures are rough estimates, several marked with question marks, and are not GlobalFoundries data. Any errors in the reconstruction are ours.

## The question

Shuttles alone do not fill a fab. The wafers come from designs that go on to production. So the plan rests on two numbers: **what share of design starts becomes a production customer, and how many wafers that customer buys.** The sheet and our model answer very differently.

## 1. The sheet

It lists GlobalFoundries' fabs with estimated capacity and wafer price, then asks what would fill each one:

- one design start in 100 becomes a production customer;
- that customer buys 1,000 wafers a year;
- design starts arrive on shuttles with 40 slots and 25 wafers.

| Fab | Wafers a year | Revenue if full | 1,000-wafer customers | Design starts a year | Shuttles a year |
|---|---:|---:|---:|---:|---:|
| Dresden Fab 1 (three modules) | 792,000 | $3,168M | 792 | 79,200 | 1,980 |
| Singapore Fab 2 | 672,000 | $672M | 672 | 67,200 | 1,680 |
| Singapore Fab 3–5 ("GigaFab") | 648,000 | $1,296M | 648 | 64,800 | 1,620 |
| Singapore Fab 7 | 600,000 | $1,800M | 600 | 60,000 | 1,500 |
| New York Fab 8 | 720,000 | $5,040M | 720 | 72,000 | 1,800 |
| Vermont Fab 9 | 600,000 | $1,800M | 600 | 60,000 | 1,500 |

Shuttle wafers equal 6.25% of production wafers at every fab. That is a direct result of the assumptions: 100 starts use 62.5 shuttle wafers and lead to 1,000 production wafers. The sheet adds them on top of a full fab; section 3 counts both inside its capacity.

### Checked against reported results

GlobalFoundries reported FY2025 revenue of $6,791M on 2.345 million 300 mm-equivalent wafers at about 85% utilization ([Form 6-K, February 2026](https://www.sec.gov/Archives/edgar/data/1709048/000170904826000012/globalfoundries4q2025earni.htm)).

| 300 mm equivalent | Sheet | Reported | Ratio |
|---|---:|---:|---:|
| Capacity, wafers a year | 2.97M | 2.76M *(shipments ÷ utilization)* | 1.07× |
| Revenue per wafer | $4,646 | $2,896 | 1.60× |
| Revenue | $13,776M | $6,791M | 2.03× |

**The sheet's total capacity is close; its average price is about 1.6 times too high.** Reported revenue includes some non-wafer revenue, so the true price gap is somewhat larger. This checks the totals only, not any single fab. It does not affect the design-start counts, which do not use price.

## 2. Two different bets

| | Sheet | Ours ([`mpw_assumptions.json`](../models/mpw_assumptions.json)) |
|---|---:|---:|
| Design starts that reach production | 1% | 12% |
| Wafers a year per production customer | 1,000 | 15 |
| **Production wafers per design start** | **10** | **1.8** |
| Shuttle wafers per design start | 0.63 | 0.60 |

The sheet bets on rare, large winners. We bet on frequent, small ones. Neither conversion rate is measured.

A thousand 200 mm wafers is a large product: about 1.6 million of our full tiles, or 6.6 million quarter tiles, before yield loss.

## 3. What each bet needs to fill our fabs

Steady state, with shuttle and production wafers both counted inside the fab's capacity, and each customer buying for one year:

| Assumption | Fab, wafers a month | Design starts a year | Production customers | Shuttle share of wafers |
|---|---:|---:|---:|---:|
| Sheet: 1% × 1,000 wafers | 5,000 | 5,600 | 56 | 6% |
| | 20,000 | 22,600 | 226 | 6% |
| Sheet's smaller customer: 1% × 100 wafers | 5,000 | 36,900 | 369 | 38% |
| | 20,000 | 147,700 | 1,477 | 38% |
| Ours: 12% × 15 wafers | 5,000 | 25,100 | 3,006 | 25% |
| | 20,000 | 100,200 | 12,024 | 25% |

Design starts needed to fill 5,000 wafers a month, on our shuttle:

| Conversion | 15 wafers | 50 | 100 | 300 | 1,000 |
|---:|---:|---:|---:|---:|---:|
| 1% | 80,500 | 54,800 | 37,600 | 16,700 | 5,700 |
| 3% | 57,400 | 28,600 | 16,700 | 6,300 | 2,000 |
| 12% | 25,100 | 9,100 | 4,800 | 1,600 | 500 |

**Repeat years matter as much.** Both versions assume a customer buys for one year. If products reorder for five, filling 5,000 wafers a month takes 1,200 design starts a year under the sheet's assumption and 6,300 under ours, once the installed base has built up.

## 4. What it means for the plan

1. **Our plan needs about 4.4 times as many design starts as the sheet's to fill the same fab.** At 10,500 paid tape-outs a year (250 shuttles), ours fills about 42% of a 5,000 wafer-a-month fab.
2. **A few larger customers change the answer.** Moving the average production customer from 15 to 100 wafers a year, at the same 12%, cuts the design starts needed by about five times. This agrees with [`subtile-carrier-plan.md`](subtile-carrier-plan.md) §5: break-even comes from higher-volume products, and the community tier does not carry the fab.
3. **It is also the riskier bet.** 56 customers can fill a small fab, but losing a few of them hurts.
4. **Filling a fab is not the same as paying for it.** Our reorders are priced at $2,400 a wafer. Thousand-wafer customers would expect volume prices, so fewer wafers at a better price may be worth more. Section 5 models this.

## 5. Who pays for the fab

[`customer_mix_model.py`](../models/customer_mix_model.py) puts a price on customer size. Small reorders earn $2,050 a wafer after packaging and test. A 1,000-wafer customer pays a volume price: $1,050 at a Western specialty fab or $600 at an Asian one ([`economics-benchmarks.md`](economics-benchmarks.md)). Sizes in between sit on a line joining the two, which is our assumption. Every wafer costs $450 to run.

| Wafers a year | Contribution a year, Western price | Contribution a year, Asian price |
|---:|---:|---:|
| 15 | $24,000 | $24,000 |
| 100 | $106,500 | $72,700 |
| 1,000 | $600,000 | $150,000 |

**Volume customers alone rarely work.** Covering the $28M overseas floor takes 47 customers of 1,000 wafers at Western prices, using 78% of the fab. At Asian prices it takes 187, three times what the fab can make. The $65M US floor cannot be covered this way at either price.

**A blend can work.** This is the shuttle slot price that breaks even at the overseas fab, against a $2,500 list price and about $1,190 of direct cost, with our 12% reorder rate:

| Shuttles a year | No larger customers | 25 × 1,000 wafers, Western price | 25 × 1,000 wafers, Asian price |
|---:|---:|---:|---:|
| 52 | $12,364 | $5,496 | $10,647 |
| 150 | $3,287 | $906 | $2,692 |
| 250 | $1,295 | below zero | $938 |

A price under direct cost means larger customers are subsidising access. At 150 shuttles a year, 25 of them at Western prices are enough to do that. At 52 shuttles no mix here gets the overseas fab to list price except 40 large customers at Western prices.

**The larger customers are also insurance.** The first column depends on 12% of designs reordering, which nobody has measured. At 250 shuttles:

| Designs that reorder | No larger customers | 25 × 1,000 wafers, Western price |
|---:|---:|---:|
| 12% | $1,295 | below zero |
| 6% | $2,735 | $1,307 |
| 3% | $3,455 | $2,027 |
| 1% | $3,935 | $2,507 |

So low-cost access can be preserved if the plan signs a few dozen larger customers **at specialty prices**. At commodity prices they add little. Demand is held fixed here: a lower slot price is not assumed to bring in more designs.

## What is not known

[`market-evidence.md`](market-evidence.md) collects public evidence on these points. None is settled.

- What a 1,000-wafer customer would pay a new fab, and whether they would accept its qualification risk.

- The real share of shuttle designs that reach production, and how many wafers they buy.
- How many years a small-volume product keeps reordering.
- The basis for the sheet's 100:1 ratio and wafer prices.

```bash
python3 models/gf_fill_model.py
python3 models/customer_mix_model.py
```
