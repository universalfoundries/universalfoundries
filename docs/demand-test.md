# Demand Test: Run Shuttles on Bought Wafers First

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [5-wafer runs on about 85 tools](small-fab-evidence.md).

> **Status: Proposal (December 2026).** A first phase that tests demand before anyone commits to a fab. It answers row 9 of the [`v2-disagreement-map.md`](v2-disagreement-map.md) and the main risk in [`market-evidence.md`](market-evidence.md). Costs come from [`models/demand_test.py`](../models/demand_test.py). The pass marks are our proposals, not industry standards, and no foundry has quoted these terms.

## Why own a fab at all

**Because an open fab can publish what a commercial foundry normally will not:** full process recipes, wafer histories, in-line measurements, yield and defect data, and failed experiments. Researchers could change a step on a real production line and publish the result. [`vision.md`](vision.md) argues that this openness is also what would make the fab learn faster. Buying wafers does not deliver it.

This document does not argue against a fab. It separates two questions that need different evidence: **will enough people buy chips, and who will pay for open process research?** The first phase tests both.

## The proposal

Sell the product we plan to make, on wafers bought from an existing foundry. Run **four shuttles in the first year**, then spend the second year seeing who comes back. The whole test costs **about $1.6–2.1M**, against $28M a year to keep the overseas fab open.

It tests whether people buy, at what price, and whether they reorder. Bought wafers cannot deliver an under-30-day turnaround or open process data, so those need their own checks (below). Alongside the shuttles, run one open process experiment from [`experiments.md`](experiments.md) at a partner lab. Its cost is not in the figures here: the hosted model budgets about $45,000 for measurement and $35,000 for independent replication per run, plus masks and wafers.

## Timeline

| Months | What happens |
|---|---|
| 0–3 | Sign foundry terms, open the intake pipeline, publish the tile and carrier, take paid reservations for run 1 |
| 3, 6, 9, 12 | Four runs close, one a quarter |
| 7–18 | Chips ship, about four to six months after each run closes |
| 9–24 | Follow every customer: does it work, do they revise, do they order more? |
| 12 | **Gate 1:** move to monthly, then weekly, bought shuttles? |
| 24 | **Gate 2:** start fab diligence? |

## What it costs

Four runs of 25 wafers at $1,500 a wafer, $350,000 of setup and $650,000 a year of overhead (the hosted-shuttle figures in [`assumptions.json`](../models/assumptions.json)), less slot sales:

| Paid designs per run | Standard masks, $2,500 a slot | Standard masks, $1,000 a slot | Rush masks, $2,500 a slot |
|---:|---:|---:|---:|
| 0 | $1.97M | $1.97M | $2.11M |
| 20 | $1.81M | $1.93M | $1.95M |
| 42 | $1.64M | $1.89M | $1.78M |

Most of the cost is people, so a poor result costs little more than a good one. At $2,500 a slot, a run covers its direct cost at **41 paid designs** with standard masks ($40,000) and 59 of the 60 slots with rush masks ($75,000).

> **Corrected 22 December 2026.** This section used to assume 4-in-1 masks with up to 42 designs a run. Only about 14 tiles fit on a mask shared by four layers, so those figures were wrong. See [`mask-shop-first.md`](mask-shop-first.md).

## What it measures

| Question | How | Our plan needs |
|---|---|---|
| Will enough people buy? | Paid designs per run, not sign-ups | 42 a run |
| What will they pay? | Offer different prices in different runs | $2,500 a full slot |
| Who are they? | Share with a commercial product in mind | About a quarter, for 12% conversion |
| Do they come back? | Second tape-out, and paid production orders | 12% to production, or 4–5% with repeat orders |
| **Is speed worth paying for?** | Refundable deposits for a 30-day service at a higher price | Enough to justify a fab below the levels in the next section |
| **Who will pay for openness?** | Written commitments from funders, universities and tool makers; use of the first published dataset | The yearly cost in "What openness costs" |
| Which package? | Let customers choose module, WLCSP or bare die | A clear default |

**Conversion can be measured roughly.** With 120 paid designs and a pass mark of 10 production customers, a true 12% rate passes 92% of the time and a true 4.5% rate passes 4%. With 60 designs, the wrong answer comes up about one time in seven. Some production orders will come after month 24, so a miss is weaker evidence than a pass.

## When a fab is cheaper than buying

A fab replaces bought masks and wafers with fixed cost. It is cheaper than buying only above a certain volume:

| What the merchant foundry charges | Designs a year, overseas fab | Designs a year, US fab |
|---|---:|---:|
| Rush masks, $1,500 a wafer | 7,800 | 17,000 |
| Rush masks, $1,000 a wafer | 11,000 | 24,000 |
| Standard masks, $1,500 a wafer | 9,900 | 21,500 |
| Standard masks, $1,000 a wafer | 15,600 | does not fit |

This assumes each design brings about 1.7 production wafers a year. It ignores purchase price, qualification and ramp-up losses, all of which raise the bar. **Europractice handled 837 designs in 2024.**

There is a step in between: own the mask shop and keep buying wafers. That pays at a lower volume and saves weeks, but it makes the fab itself harder to justify on cost ([`mask-shop-first.md`](mask-shop-first.md)).

Large wafer contracts can stand in for designs. With 2,000 designs a year, the overseas fab needs about **22,000 to 24,000 contracted production wafers a year** if the merchant price is $1,500, or about twice that at $1,000.

**So a fab will not pay for itself on wafer cost for a long time.** It has to be justified, and funded, by what only an open fab can do.

## What openness costs

Below those volumes, the extra cost of owning is the price of openness. For wafers at $1,500:

| Designs a year | Overseas fab, a year | US fab, a year |
|---:|---:|---:|
| 500 | $29–30M | $66–67M |
| 1,000 | $27–28M | $64–65M |
| 2,000 | $23–25M | $60–62M |
| 4,000 | $15–19M | $52–56M |

**This is the number to put in front of funders:** roughly $25–30M a year for an open overseas fab in its early years, less whatever anchor wafer contracts and faster service bring in. **Update:** adding tool replacement and an open-data team raises this to about $35–40M in Southeast Asia for a 5,000-wafer fab. The 85-tool fab we now plan needs about $27–47M a year to run there ($29–49M net support in year 1), and more elsewhere ([`public-fab-budget.md`](public-fab-budget.md)). For scale, our sovereign-fab model already assumes $20M a year of public and philanthropic operating support, for a larger fab ([`assumptions.json`](../models/assumptions.json)).

Funders will ask what that buys that a partner lab cannot. The answer should be specific:

| | Bought wafers | Partner lab | Our own fab |
|---|---|---|---|
| Open designs and test-chip measurements | Yes | Yes | Yes |
| Publish an experimental step | Rarely | Usually | Yes |
| Publish the full production flow | No | Partly: research flows, not production | Yes, if we hold the rights |
| Wafer history and yield data at volume | No | Small numbers | Yes |
| Others can change a step and rerun it | No | Limited by lab access | Yes |

This table is our expectation, not a survey. Terms vary and need checking with each foundry and lab.

**Owning the building is not enough.** A bought fab usually comes with the seller's process under licence, and customers' designs stay confidential. To publish recipes we need the right to do so written into the purchase, or a process developed openly from the start. This belongs on the diligence list from day one. Export-control rules also need checking before process details are published.

## Proposed gates

**Gate 1, month 12: more frequent bought shuttles.** All three:

- 120 or more paid designs across the four runs;
- at least a quarter from commercial teams;
- the last run at 41 or more paid designs, enough to cover its direct cost with standard masks.

**Gate 2, month 24 or later: start fab diligence.** Any one route, or a mix that covers the yearly cost:

- **Openness:** multi-year commitments from public or philanthropic funders covering the cost of openness, with publication rights secured for the process; or
- **Volume:** a paid run rate of 2,000 designs a year and signed contracts for about 25,000 production wafers a year; or
- **Speed:** deposits for a 30-day service that cover the same gap.

**If the four runs bring in fewer than 60 paid designs,** the shuttle business does not support a fab. The research case may still stand, but it would need to be funded as a research facility, not as a foundry with customers.

## Work with existing shuttles

[`ecosystem.md`](ecosystem.md) describes the shuttles, institutes and university labs already doing parts of this, and suggests selling one of the four runs as a faster, higher-priced service.

wafer.space, Tiny Tapeout and ChipFoundry already serve these customers. A joint run would cost less, avoid splitting a small market, and start with an existing customer base. Before planning our own runs we should ask them three things: whether their runs were limited by demand or by slots, how many customers want production, and whether they would share a pilot.

## What is not known

- Real merchant terms for a buyer our size, including minimum orders and the right to resell slots.
- Whether a foundry would allow a shared production reorder on shuttle masks.
- What a 30-day turnaround is worth to a customer.
- Who would fund open process research at this scale, and for how long.
- Which fabs for sale come with a process we would be allowed to publish.

```bash
python3 models/demand_test.py
```
