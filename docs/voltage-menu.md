# A Menu by Voltage

> **Status: Draft for critique (25 December 2026).** Simulated with [`models/voltage_menu.py`](../models/voltage_menu.py) on the 90-tool plan with good upkeep. It was written by AI. Which steps each option can drop is our judgment, and no process engineer has checked it.

**Newer:** these figures leave out setup time for each lot. With setup included, [runs of 10 wafers](run-size.md) average 31 days for 3.3 V only and 37 for everything. We now plan on [standard runs of 10 and express runs of 5](speed-curve.md), starting with 3.3 V. They also use the first draft of our process. The [second draft](process-flow.md) needs 22 exposures for 1.8 and 3.3 V, 23 for 3.3 to 10 V and 25 for everything.

**The idea:** a chip that needs only one voltage should not wait for steps that make the others.

## What we found

1. **A 1.8 V chip could take about 30 days.** That is with 25-wafer runs, at our simulated pace. At a pace closer to real fabs, it is about 38.
2. **A 3.3 V chip is just as quick.** Each needs one kind of transistor, so both use 20 mask exposures instead of 30.
3. **All voltages together add about a week,** or 11 days in 50-wafer runs.
4. **Run size matters as much as voltage.** Going from 50 wafers to 25 saves 13 to 18 days.
5. **Too many options would slow everyone down at first,** because each option needs its own run to fill up.

## The options

| Option | Steps | Exposures | New plates | 25 wafers, average days | At 2 days a layer | 50 wafers, average days |
|---|---:|---:|---:|---:|---:|---:|
| 1.8 V only | 116 | 20 | 19 | 31 | 38 | 44 |
| **3.3 V only** | 114 | 20 | 18 | **31** | 38 | 44 |
| 1.8 and 3.3 V | 131 | 25 | 22 | 34 | 42 | 49 |
| 3.3, 5, 6 and 10 V | 129 | 25 | 22 | 34 | 41 | 48 |
| **Everything** | 146 | 30 | 26 | **37** | 46 | 55 |

All have five metals. Three metals would save another 4 to 5 days in 25-wafer runs. Running all five options side by side changed the averages by three days at most.

The menu saves little money: a full tile costs us about $990 to $1,080 in direct costs, whichever option is chosen.

## Fewer options at first

Everyone in a run shares its masks and steps, so they must all pick the same option. In the first year we expect about one run a week:

| Options offered | Each one closes | Average wait to join |
|---:|---|---:|
| 1 | Every week | 3.5 days |
| 2 | Every 2 weeks | 7 days |
| 5 | Every 5 weeks | 17.5 days |

With five options, the wait to join would cost more than the shorter process saves. **We suggest starting with two:**

- **Quick: 3.3 V only.** Most circuit boards already supply 3.3 V, and these transistors resemble GF180MCU's, so designs may be easier to move.
- **Everything: 1.8 to 10 V.** For dense logic, or for driving motors, sensors and power.

Add 1.8 V only, or 1.8 and 3.3 V, when enough people ask. A 1.8 V-only chip packs logic more tightly, but most boards would need extra parts to talk to it.

## Charge pumps still need the right transistors

A charge pump makes a higher voltage on the chip from a lower one, usually at low current. It can save a second power supply. But the transistors that make, switch or receive that voltage must still survive it.

So we have three ways to support higher voltages:

| Approach | Extra process steps | Limits |
|---|---|---|
| Thick-oxide transistors, as planned | Yes: a third gate oxide and its implants | Handles the full voltage on every terminal |
| 3.3 V gate with a stretched drain | Perhaps few or none | Only the drain takes the high voltage. We must design and test it |
| Stacked 3.3 V transistors | None | More area, and careful design to share the voltage |

**The second is worth studying first.** If it works using our existing wells, the quick option might drive 5 to 10 V loads without the thick oxide. That is an experiment, not a promise.

```bash
python3 models/voltage_menu.py   # about 20 seconds on a fast desktop
```
