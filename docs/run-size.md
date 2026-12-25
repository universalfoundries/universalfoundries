# How Small Should a Run Be?

> **Status: Draft for critique (25 December 2026).** Simulated with [`models/run_size.py`](../models/run_size.py) on the 90-tool plan with good upkeep. It was written by AI, and no fab engineer has checked it.

**Newer:** our goal is now 50 working chips in 30 days, and 5 wafers are enough for that. We suggest [5 as the normal run](fifty-chips-thirty-days.md), and 10 for customers who need about 150 chips. Both are much faster than 50 and cost us less per design. **Newest:** on the 85-tool plan, one line can [run both sizes together](speed-curve.md), with 5-wafer runs going first. A customer who likes the chips can then order more wafers from the same masks.

## What we found

1. **Runs of 10 average 31 days** for 3.3 V-only chips, and 37 for chips with every voltage.
2. **With better habits, that falls to 21 and 26 days.** Better habits means faster moves, fewer holds, and four days outside the line instead of eight.
3. **Going from 10 wafers to 5 saves only about three more days,** and halves the chips. One broken wafer would also cost a fifth of the run.
4. **Small runs leave room for more customers.** At 10 wafers, the 90 tools could handle 540 runs a year, not 360. That needs a second mask writer.
5. **Our 50-wafer plan is fragile.** Adding 15 minutes of setup for each lot at each tool pushes its average from 55 days to 107.

## The numbers

Average days, then the day by which nine runs in ten are back:

| Wafers | 3.3 V only | Every voltage | Every voltage, better habits | Every voltage, 540 runs a year |
|---:|---:|---:|---:|---:|
| 50 | 57 / 63 | 107 / 119 | 86 / 95 | Overloaded |
| 25 | 38 / 42 | 52 / 56 | 38 / 42 | Overloaded |
| **10** | **31 / 33** | **37 / 41** | **26 / 29** | **44 / 48** |
| 5 | 28 / 31 | 34 / 38 | 24 / 26 | 39 / 43 |

The first three columns assume 360 runs a year. All include 15 minutes of setup for each lot at each tool, except furnaces. **That number is our guess, and it matters a lot.** Our earlier pages left setup out, so their days are too low, especially for 50 wafers.

If time in the line were 30% longer, nearer to real fabs, the two 10-wafer averages would be about 38 and 46 days.

## What a customer gets

Early yields, with every voltage:

| Wafers | Good full-tile chips | Our direct cost | Good quarter-tile chips | Our direct cost |
|---:|---:|---:|---:|---:|
| 50 | 757 | $1,447 | 1,117 | $661 |
| 25 | 377 | $1,078 | 557 | $501 |
| **10** | **149** | **$856** | **221** | **$406** |
| 5 | 73 | $782 | 109 | $374 |

- **Direct cost leaves out running the fab.** In Southeast Asia that is $30–50M a year, or about $1,300–2,200 for each full tile at 360 full runs a year. At 540 runs it falls by a third. Run size barely changes it.
- **Each chip costs more:** about $5.70 in direct costs at 10 wafers, against $1.90 at 50.
- **Follow-on orders fix that.** Once a chip works, a customer can order more wafers without new masks. But the masks hold everyone's designs, so the other chips on those wafers need buyers too, or go to waste.

## Will people pay more for speed?

**We think so, but we have no evidence yet.** Speed matters most to teams on a deadline, or on their second or third try. A cheap test is to ask people using today's shuttles which they would choose:

- 150 chips in about 5 weeks
- 750 chips in about 10 weeks, at the same price

## What this leaves out

- Test wafers. We add 25% to the load, but small runs may need more, because each needs some however small it is.
- Fewer wafers also means less data to spot problems with.
- Tools must change recipes more often, which may add drift.
- Two small runs could share a furnace, which would help. We have not modeled it.

```bash
python3 models/run_size.py   # a few seconds on a fast desktop
```
