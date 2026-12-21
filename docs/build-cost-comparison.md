# Custom Chip or Catalogue Parts: The Decision from the Customer's Side

> **Status: Analysis for discussion (December 2026).** Computed by [`models/bom_compare.py`](../models/bom_compare.py) using the segments and prices in [`subtile-carrier-plan.md`](subtile-carrier-plan.md). The product part lists are illustrative, not teardowns. Catalogue prices marked *checked* were looked up on distributor listings this month; the others are placeholders.

Every customer has an alternative to taping out: build the product from off-the-shelf chips. Some will tape out anyway because they want to make a chip. For the rest, a custom chip has to make the whole build cheaper.

## Two assumptions that set the frame

1. **Design engineering costs the customer almost nothing.** AI-assisted design does the work, starting from a library of free, silicon-tested IP blocks that the fab publishes. The model sets engineering cost to zero and lets it be raised.
2. **So a custom chip wins by simplifying the rest of the build:** fewer parts, fewer solder joints, a smaller board, fewer part numbers to buy and stock, and no programming step on the line.

## What each customer compares us against

| | Hobbyists, universities, clubs | Startups and small businesses | Volume products |
|---|---|---|---|
| The alternative | A $4 development board, or a $10–$50 FPGA board | A microcontroller plus analog and interface chips, or a small FPGA | Microcontrollers and commodity chips that cost cents |
| What we deliver | 25 carrier modules for $500 | A carrier module at $3.25–$5.00 | Tested bare die at $0.75–$1.10 |
| What decides it | Wanting to make a chip; fitting a semester; analog, which an FPGA cannot do | Total build cost and part count | Cents per unit |

## Five example products

| Product | Units a year | Catalogue build | Custom build | Saving | Parts on the board | Solder joints |
|---|---:|---:|---:|---:|---:|---:|
| Class or club project | 25 | $4.00 | $20.00 | −$16.00 | n/a | n/a |
| Sensor instrument (mixed-signal) | 4,000 | $8.01 | $5.18 | **+$2.82 (35%)** | 33 → 7 | 142 → 16 |
| Product that ships an FPGA today | 4,000 | $8.37 | $4.98 | **+$3.38 (40%)** | 21 → 2 | 106 → 4 |
| Light-and-sound toy | 300,000 | $0.39 | $0.97 | −$0.58 | 12 → 5 | 46 → 8 |
| Consumer sensor device (scale, thermometer) | 300,000 | $0.97 | $1.03 | −$0.05 | 19 → 6 | 125 → 10 |

The custom build is our chip at its modelled price, whatever is still on the board, and three prototype spins spread over the product's life.

| Product | Chip must cost less than | Our price | Our direct cost | Result |
|---|---:|---:|---:|---|
| Sensor instrument | $6.82 | $4.00 | $2.68 | Wins at our price |
| Product that ships an FPGA today | $7.38 | $4.00 | $2.68 | Wins at our price |
| Light-and-sound toy | $0.17 | $0.75 | $0.36 | Loses, even at direct cost |
| Consumer sensor device | $0.70 | $0.75 | $0.36 | Wins only if priced near cost |

## What this says

1. **Hobbyists, universities and clubs are not making a cost decision.** A module is $20 against a $4 board. They come to make a chip, to learn, and for analog. For them the price only has to be within reach, and the turnaround has to fit a term.
2. **Startups and small businesses win clearly, by about a third of build cost.** The board drops from 33 parts to 7 in one case and 21 to 2 in the other.
3. **Most of that saving is replacing expensive chips, not simplifying assembly.** In the sensor instrument, $6.54 of the $8.01 is integrated circuits; board, assembly, passives and programming together are $1.47. The precision converter and the FPGA are what pay for the custom chip. Simplifying the build is real and customers will feel it in part count, but at this scale it is the smaller share of the money.
4. **The zero-engineering assumption carries the startup case.** Over a three-year product life the saving is about $34,000 to $41,000 in total. Design effort costing more than that erases the win. The case is only as good as the IP library and the design tools.
5. **A simple toy does not work today.** Its whole catalogue build is $0.39, and the chips in it cost cents. Everything a custom chip removes from that build, chips included, is worth about $0.18 a unit, so our die would have to cost under $0.17. Its direct cost is $0.36.
6. **A consumer product with a sensor in it is the volume case to aim at.** It has a converter, a display driver and a touch controller to absorb, so the die only has to come in under $0.70. We can do that at cost but not at the modelled price.
7. **For volume products the die itself has to get cheaper.** Three things would do it, and none is in the models yet: a tile smaller than a quarter with pads on one or two sides; no wafer probe, with self-test in the chip; and delivery as a sawn wafer, which is how chip-on-board assemblers already take parts.

## Why anyone ships an FPGA, and what replaces it

With a fab like this most low-volume products that ship an FPGA could ship custom logic instead. They use an FPGA today for five reasons, and the fab removes two of them:

| Reason for an FPGA | Removed by this fab? |
|---|---|
| A custom chip costs too much up front and takes months | Yes: $500–$2,500 and under 30 days |
| Volume is too low to justify a chip | Yes, for the same reason |
| The design can be changed in minutes | No: our loop is a month |
| Bugs can be fixed after the product ships | No: a logic bug means a respin and scrapped stock |
| It needs the speed or density of an advanced process | No: fast or large designs will not fit or meet timing here |

So the FPGA stays as the development tool and custom logic becomes what ships. A customer works the design out on an FPGA, where iteration is free, and tapes out once it is stable. The fab should make that path as short as it can:

- **Publish an FPGA model of every IP block.** Digital blocks (processor core, memory interface, serial ports, timers) are published as the same source that goes to silicon, with a build for a common FPGA board, so a customer's system runs on the bench before any tape-out. Analog blocks cannot run on an FPGA; each gets a model with the same register interface and timing, backed on the development board by an off-the-shelf part that stands in for it. The customer's software and logic see the same thing either way.
- **Offer an FPGA development board on the carrier pinout.** The customer builds their product around it, then replaces it with the silicon module without changing their board.
- **One set of design files for both.** What ran on the FPGA goes into the tape-out flow unchanged; anything FPGA-specific is confined to the board support.
- **Consider a small block of reprogrammable logic as an IP block,** so a shipped chip can be patched in the field. That is the one FPGA advantage a custom chip otherwise gives up. Open-source versions are reported for the open processes; their maturity is not checked here.

FPGA models also lower the risk that carries the startup case (point 4 above): a design proven on the bench against the published models is less likely to need a second spin.

## Which IP blocks to build first

Ranked by how many of the example products use the block, then by catalogue cost removed per unit:

| IP block | Products using it | Catalogue cost removed | Parts removed |
|---|---:|---:|---:|
| LDO and power-on reset | 3 | $0.43 | 11 |
| Sigma-delta / SAR converter | 2 | $3.04 | 10 |
| RISC-V core, memory, ROM or flash interface | 2 | $1.06 | 10 |
| High-current output drivers | 2 | $0.39 | 8 |
| Trimmed RC oscillator | 2 | $0.38 | 5 |
| Customer logic as standard cells (FPGA replacement) | 1 | $6.54 | 11 |
| Programmable-gain front end | 1 | $1.22 | 5 |
| Bandgap reference | 1 | $0.51 | 3 |
| USB full-speed PHY | 1 | $0.46 | 4 |

Two things stand out. The unglamorous blocks, a regulator, a reset circuit and an oscillator, remove the most parts across the most products, and every design needs them. And the converter is where the dollars are. This gives the unsold-slot experiments in [`mpw-business-model.md`](mpw-business-model.md) §2 an order of work: the blocks that take the most cost and parts out of customers' builds go first.

## What it means for the plan

- **Publish the IP library as a product, with this ranking.** Each block needs measured silicon data, because a customer replacing a precision converter is trusting ours, and an FPGA model, so designs are proven on the bench first.
- **Sell FPGA replacement directly.** A $6.50 FPGA with its configuration flash, oscillator and two regulators becomes one module at about $4.
- **Offer a reference chip on the carrier pinout** made of those blocks, so a customer's design is the reference plus their own part.
- **Solve program storage.** A microcontroller replacement needs it and the open processes lack embedded flash. Flash on the carrier covers startups. Volume products need mask ROM or one-time-programmable memory.
- **Say where we compete.** We do: analog, mixed-signal, drivers, sensor interfaces, FPGA replacement. We do not: radios, heavy compute, memory-heavy parts, or any job a ten-cent microcontroller does alone.
- **Add a smaller, untested, wafer-delivered tier to the models** before promising volume customers anything.

## What is not known

- Real part lists and prices for products like these. Ours are illustrative.
- Whether the open processes can deliver a converter that replaces a $2.80 part.
- What design actually costs a customer with today's tools.
- The die cost of a sub-quarter tile delivered untested on a sawn wafer.
- How closely an FPGA model backed by a stand-in part can match an analog block's real behaviour.

**Catalogue prices checked this month:** WCH CH32V003 at about $0.12–$0.14 in 5,000s ([LCSC](https://www.lcsc.com/product-image/C5346357.html), [JLCPCB](https://jlcpcb.com/partdetail/WCH_Jiangsu_Qin_Heng-CH32V003F4U6/C5299908)); Padauk PMS150C at about $0.024–$0.03 ([LCSC](https://www.lcsc.com/product-image/C129127.html)); Lattice iCE40UP5K at about $5.90 in 100s and higher at Western distributors ([LCSC](https://www.lcsc.com/product-detail/C2678152.html)); assembly at about $0.0016 a joint with a per-order fee for each non-stock part ([JLCPCB](https://jlcpcb.com/help/article/pcb-assembly-price)).

```bash
python3 models/bom_compare.py
```
