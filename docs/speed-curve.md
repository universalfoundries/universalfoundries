# Trading Days for Chips

> **Status: Draft for critique (25 December 2026).** How turnaround and cost per chip change with run size in our [85-tool fab](small-fab-evidence.md), from [`models/speed_curve.py`](../models/speed_curve.py). It is a simulation. No fab engineer has checked it, and no fab like ours has shown these times.

**The question:** can we offer a choice between fast chips and cheap ones from the same fab?

## What we found

1. **Yes. Doubling a run from 5 to 10 wafers halves the cost per chip and adds about three days.**
2. **Past about 20 wafers, waiting grows quickly.** At 360 runs a year, 50-wafer runs overload the line.
3. **A design costs us nearly the same at any run size.** Bigger runs give the customer more chips, not a cheaper design.
4. **One fab can sell both speeds.** 5-wafer express runs that go first come back sooner than in a fab that makes only 5-wafer runs. The 10-wafer runs beside them lose less than two days.
5. **Selling the slots matters more than run size.** At half as many runs, each design costs 70–80% more.

**So our plan now uses 10 wafers as the standard run and 5 as the express option.** A [first, tiny poll](maker-demand.md#a-first-very-small-poll) of chip designers pointed the same way.

## The curve

3.3 V chips, 85 tools with spare parts, 360 runs a year, 70% of slots sold, today's staffing:

| Wafers | Average days | Nine in ten back by | Good chips for a full-size design | Our cost for the design | Cost per chip |
|---:|---:|---:|---:|---:|---:|
| 5 | 26 | 29 | 73 | $2,500–3,800 | $34–52 |
| **10** | **30** | **33** | **149** | **$2,500–3,900** | **$17–26** |
| 15 | 33 | 37 | 225 | $2,600–4,000 | $12–18 |
| 20 | 38 | 43 | 301 | $2,700–4,000 | $9–13 |
| 25 | 45 | 51 | 377 | $2,800–4,100 | $7–11 |
| 50 | Overloads the line | | | | |

- **What the cost covers:** wafers, masks, testing and a share of running the fab. Opening the fab and the extra spare parts are not included.
- **Why the design cost barely moves:** masks and the fab's running costs are the same for any run. Five more wafers add only about $75 to a design.
- **Days start when the run closes.** Waiting for a run to close is extra.

At 180 runs a year the line is quieter, but each design carries twice the running cost:

| Wafers | Average days | Nine in ten back by | Our cost for the design | Cost per chip |
|---:|---:|---:|---:|---:|
| 5 | 24 | 27 | $4,200–6,900 | $57–94 |
| 10 | 26 | 29 | $4,300–7,000 | $29–47 |
| 25 | 34 | 37 | $4,500–7,200 | $12–19 |
| 50 | 50 | 56 | $4,900–7,600 | $6–10 |

## Two speeds from one fab

We mixed 5- and 10-wafer runs in one line, still at 360 runs a year. Each cell shows the average, then when nine in ten are back:

| Share of runs that are express | 5-wafer express runs | 10-wafer standard runs |
|---|---:|---:|
| None | – | 30 / 33 |
| 10% | 25 / 27 | 30 / 33 |
| 25% | 25 / 28 | 30 / 33 |
| 50% | 25 / 28 | 30 / 34 |

- **Express runs must go first at every tool.** Without that, they take 27 days on average, and nine in ten are back by day 31.
- **Two kinds of run close less often than one.** With a quarter express, an express run closes about every four days, not every day.
- **An express run costs us about as much as a standard one,** and gives half the chips. A higher price for it would have to rest on speed.

## Other cases at 10 wafers

| Standard 10-wafer runs | Average days | Nine in ten back by |
|---|---:|---:|
| 3.3 V only | 30 | 33 |
| 3.3 to 10 V | 33 | 36 |
| Every voltage | 38 | 43 |
| Every voltage, if we need [all the fallback masks](process-flow.md#what-it-does-to-turnaround) | 43 | 48 |
| 3.3 V only, without the extra spare parts | 34 | About 41 |
| 3.3 V only, one run a week | 25 | 28 |

**Without the extra spare parts, nine in ten standard runs take about 41 days, not 33.** That figure is rough: repeats gave 38 to 46, because long outages are rare. The runs that make every voltage moved by a day or two between repeats, and our main 33 and 28 days by less than half a day.

## What about $2.50 a chip?

**It is not on this curve once we count the cost of running the fab.** At 25 wafers, wafers, masks and testing alone come to about $2.60 a chip. We could sell near $2.50 only if support covers the running cost. Large orders could also go to a partner fab.

## What we need to learn

- **Which would makers choose for the same price: 73 chips in 29 days, or 149 in 33?** Our first poll had only five answers. Three chose 149, and two said $2,500 is too much. Those counts are bare chips. An option under study asks what changes if prototypes ship as **20 ready-to-plug `0.1"` castellated COB modules** instead: 5-wafer runs would yield 3.7 times the chips needed, cut wafer-probe time sevenfold, and could sit beside daily shuttle infill and background 25-wafer production cassettes ([`product-ladder.md`](product-ladder.md)).
- **Do our inputs hold?** Setup time, breakdowns, spare parts and a process that works are all assumptions. Trust the shape of the curve more than the exact days.
- **How many test wafers do larger runs need?** We assume half as many extra wafers as customer wafers at every size. Larger runs may need fewer, which would make them a little faster.

## Run it

```bash
python3 models/speed_curve.py
```
