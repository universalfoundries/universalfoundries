# The Wiring-Only Tile: A Postponed Study

> **Status: Draft for critique (25 December 2026).** A chip tile whose transistors are made in advance, so a run only has to add the wiring. The drawing and checks are in [`tile/`](../tile/), using GlobalFoundries' public GF180MCU rules and models. It was made by AI, and no chip or process engineer has checked it. **Nothing here has been placed and routed as a full chip, or made in silicon.**

**Postponed, and not part of our plan.** It would cut average turnaround from 55 days to about 30, but:

- **We have no evidence of demand.** For purely digital designs, an FPGA works the same day and can be reprogrammed.
- **It gives up the best reasons to make a 180 nm chip:** custom analog, sensors and higher voltages.
- **It adds no performance** over our full process.

We keep this page in case demand appears, perhaps from teaching. The plan is to [make the full process faster](turnaround-levers.md) instead.

## What we found

1. **It costs little space.** Five open designs took 0.99 to 1.02 times the area of normal cells, in rows of the same height.
2. **The array passes the public design rules.** We drew 384 columns and wired 136 small logic gates on them. All 651 rules we ran pass, and every gate computes the right answer.
3. **Real designs fit.** A small RISC-V processor fills about 55% of a quarter tile's logic, or 9% of a full tile's.
4. **It buys speed, not a lower price.** A full tile costs us about $1,270 instead of $1,450.
5. **It cannot serve everyone.** Dense 1.8 V logic, large memories and hand-shaped analog still need the full process.

## How it works

![Two rows of the array, with gates wired on top](images/wiring-only-array.png)

*Green is silicon, red is gates and yellow is the well for the P transistors. All of that is made in advance. The black contacts and the blue and purple metal are the designer's.*

- **Every column is the same:** one P transistor above one N transistor, 0.80 µm wide and 4.48 µm tall.
- **The two gates in a column are separate.** Flip-flops need that, because they often drive the two sides differently.
- **There are no gaps.** To separate two circuits, the wiring switches off the column between them.
- **The designer gets 11 layers:** contacts, five metals, four via layers and the pad opening. The pad plate never changes, so each run needs **10 new plates, not 26.**

We use 3.3 V transistors, because they are the simplest to bring up first. That means the ready-made wafers can skip every 1.8 V step.

## What fits

| | Full tile | Quarter tile |
|---|---:|---:|
| Usable core, mm² | 8.5 | 1.3 |
| Logic, mm² | 5.0 | 0.8 |
| Logic, in simple gates (NAND2) | about 209,000 | about 33,000 |
| Memory, built in | 4 KB, in eight blocks | 512 bytes, in one block |
| Analog corner, mm² | 0.9 | 0.15 |
| Power and spare, mm² | 0.95 | 0.14 |

This split is our first guess. We assume a design can use 45% of the columns, close to what is usually quoted for GF180MCU's own cells. The memory size is GF180MCU's published 5 V block; ours would need its own design.

| Open design | Transistor columns | Share of a full tile's logic | Share of a quarter tile's |
|---|---:|---:|---:|
| SERV, a tiny RISC-V processor | 4,900 | 1% | 5% |
| PicoRV32, a small RISC-V processor | 55,000 | 9% | 55% |
| PicoRV32, with its registers in memory | 21,900 | 3% | 22% |
| SHA-256 hashing | 84,600 | 13% | 84% |
| AES encryption | 111,900 | 18% | Does not fit |

**Keep registers in memory.** Moving PicoRV32's registers out of the logic cuts it by 60%.

## Who it suits

| Good fit | Poor fit |
|---|---|
| Small processors, controllers, interfaces | Dense logic that needs 1.8 V |
| Teaching and first chips | More than a few KB of memory |
| Digital parts of a sensor or motor controller | Precise or unusual analog, custom sensors |
| Trying an idea before a full-process run | Large 5 to 10 V power switches |

The analog corner would hold ready-made transistors in several sizes, resistors and capacitors, to be joined by wiring. That suits simple amplifiers, references and oscillators. We have not designed it yet.

## What it does to a run

| | Full process | Wiring only |
|---|---:|---:|
| Steps after the run closes | 146 | 62 |
| New mask plates | 26 | 10 |
| Runs a year from one mask writer | 288 | 750, more than the fab can use |
| Average turnaround, simulated | 55 days | about 30 days |
| The same, with every other improvement | about 30 days | about 15 days |
| Direct cost, full tile | $1,447 | $1,272 |
| Direct cost, quarter tile | $505 | $461 |

A 25-wafer run costs about $902 a full tile and $387 a quarter tile, for half the chips. That could suit wiring-only runs well, because a prototype rarely needs hundreds of chips.

## How we checked it

| Question | How | Result |
|---|---|---|
| Can it be made? | All the transistor and wiring rules in [wafer.space's copy](https://github.com/wafer-space/gf180mcu) of the GF180MCU rule deck | 651 rules, no violations |
| Does that check work? | We broke the drawing three ways | All three caught |
| Do the gates work? | Read the circuits back from the drawing | 136 of 136 correct |
| Do flip-flops work with one transistor size? | Simulated the published circuit with our sizes, typical, slow and hot, fast and cold | Works in all three |
| How fast is it? | Simulated an inverter driving four others, without wiring | 103 ps, against 220 ps for the published cells at 3.3 V |
| How much space? | Synthesized five open designs both ways | 0.99 to 1.02 times the area |

**Read the last two with care:**

- **The published cells use 5 V transistors,** which are slow at 3.3 V. Cells drawn for 3.3 V would be about as fast as ours.
- **Our rows are taller,** at 4.48 µm against 3.92. Compared with 3.3 V cells in the shorter row, we would need about 14% more area. Our narrower columns still make the array about 18% smaller than today's public cells.
- **The rules are GlobalFoundries',** not ours. Our own process will have its own, and the array must be redrawn for it.
- **We left out** the density and antenna checks, which need a whole chip.

## What others have done

Ready-made transistor arrays are an old idea, often called gate arrays. We found two public projects to learn from:

- [**SASIC**](https://github.com/shalan/SASIC-Old), by Mohamed Shalan, is a design toolchain for SKY130. The ready-made wafers would hold whole logic cells, and only the top three metals would change. That needs even fewer plates, about six for us. The catch is a fixed mix of cells, so some go unused.
- [**OCEAN**](https://github.com/JohnDMcMaster/ocean) is an older tool for filling "sea of gates" chips like ours. Its code is public, but we saw no license, so we should ask before reusing it.

We found no open transistor array for GF180MCU. **If we publish this one, others could use it on today's shuttles.**

## If we pick it up again

First, find people who would use it. Then:

1. **Place and route a real processor on it.** This is the biggest open question. Gates here use some of the lower metals for their own wiring, and that could limit how full the tile can be.
2. **Draw the flip-flop and about 15 other cells.** Flip-flops matter most, because each takes 14 to 16 columns.
3. **Ask Mohamed Shalan and wafer.space to review it.**
4. **Put a test tile on a GF180MCU shuttle.** That would prove the idea years before our fab opens.
5. **Then design the memory, analog corner and pads.**

```bash
python3 models/wiring_tile.py   # what fits, plates and cost
```

The steps to repeat the drawing and checks are in [`tile/README.md`](../tile/README.md).
