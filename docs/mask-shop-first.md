# Mask Shop First: Own the Masks, Rent the Wafer Line

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [5-wafer runs on about 83 tools](fifty-chips-thirty-days.md).

> **Status: Option under study (December 2026).** Early planning, not a decision. Costs come from [`models/mask_shop_model.py`](../models/mask_shop_model.py) and the estimates in [`mask-shop.md`](mask-shop.md). Foundries have accepted outside masks under contract, but none has agreed to use ours, and nobody has quoted for a tool.

## The idea

Between buying everything and owning a fab there is a middle step: **make our own masks, and run them on an existing foundry's line.**

- **It saves time.** Our masks would be ready in about 4 days including shipping, against 21–35 days bought.
- **It costs far less than a fab.** We estimate $4–12M to set up, against $150–300M to buy and modernize a fab.
- **It still helps if we build a fab later,** and other labs could use the masks before then.

**It does not make chips cheap straight away.** Whether it saves money depends on volume and on what we would otherwise pay for masks.

## When it beats buying masks

A run needs about 20 new plates for 42 paid designs. Reused layers work with bought masks too, so both sides count 20.

**Our newer [process flow](process-flow.md) needs 25.** The plates a year below do not change, but each run uses more, so the runs and designs a year to break even fall by a fifth. Mask costs a design rise by about a quarter. We have not redone the tables.

| Price of a bought mask | Break-even, plates a year | Runs a year | Designs a year |
|---|---:|---:|---:|
| $1,600 (180 nm, standard service) | 2,500–3,100 | 126–155 | 5,300–6,500 |
| $2,400 (180 nm, rush) | 1,430 | 71 | 3,000 |
| $3,000 (130 nm, blended) | 1,080 | 54 | 2,300 |

The lower figure in a range is a used ALTA writer, the higher a new Mycronic SLX. **Against rush service, which is the fair comparison if speed is the goal, the shop pays from about 3,000 designs a year.** Tiny Tapeout closed 2,684 designs in 2026, but those are small and many share one chip.

## Three ways to run the same shuttles

Masks and wafers for each paid design, with each option's yearly fixed cost included:

| Designs a year | Buy both, $1,600 masks | Buy both, $3,000 masks | **Own masks, buy wafers** | Own masks and fab |
|---:|---:|---:|---:|---:|
| 1,092 | $1,655 | $2,321 | **$3,608** | $28,624 |
| 2,184 | $1,655 | $2,321 | **$2,372** | $14,567 |
| 4,200 | $1,655 | $2,321 | **$1,938** | $7,980 |
| 10,500 | $1,655 | $2,321 | **$1,457** | $3,498 |

This uses the new SLX, wafers at $1,500, and shuttles only. Packaging is extra and the same for all. Production orders would lower the last column, because they help fill the fab.

**Owning the mask shop makes the fab harder to justify on cost.** The shop captures most of the saving on masks, so the fab must pay for itself on cheaper wafers alone. That takes about **11,400 designs a year** with production orders as planned, or 26,700 wafers a year from any mix of customers. The case for a fab would rest on speed, open data and process research.

## What it does for turnaround

Days from a run closing to chips, with 24 mask layers:

| Masks | Mask days | Line at 2 days a layer | Line at 0.75 days a layer |
|---|---:|---:|---:|
| Bought, standard | 35 | 89 | 59 |
| Bought, rush | 21 | 75 | 45 |
| **Ours, shipped to a partner** | **4** | **58** | **28** |
| Ours, in our own fab | 2 | 56 | 26 |

**At a normal line pace, our own masks are what bring a rented line under 60 days.** Owning the fab as well saves only two more days, unless it also runs faster or has shorter queues. These figures leave out waiting for a slot on the partner's line, which could be the longest step.

## Would a foundry run our masks?

**Probably some would, if we pass their checks. The idea is not unusual, but we would be an unusual supplier.** Published contracts show foundries accepting masks made elsewhere:

| Foundry and customer | What the contract says about masks |
|---|---|
| [ASMC, for Monolithic Power, 2001](https://www.sec.gov/Archives/edgar/data/1280452/000119312504183868/dex105.htm) † | The customer supplies masks that meet ASMC's specification. Lots start only once they pass. |
| [Sony, for Lanstar, 1996](https://lawinsider.com/contracts/9oijjFSgwVz) | The customer "shall provide Sony with a full reticle set compliant with Sony's requirements" |
| [A seller of UMC wafers, for Pixelplus, 2005](https://contracts.onecle.com/pixelplus/united-microelectronics.mfg.2005.11.22.shtml) | The customer may deliver a mask set if the seller agrees, or pick a mask shop that "meets Seller's qualifications" |
| [X-FAB, for Power Integrations, 2010](https://lawinsider.com/contracts/aHVQiZjPDCv) | X-FAB makes or buys the masks. If price or quality is not acceptable, the customer can name the vendor. |
| [TSMC, for Altera, 1995](https://www.sec.gov/Archives/edgar/data/0000768251/000089161895000470/0000891618-95-000470.txt/seq-5) † | The customer picks from TSMC's list of acceptable mask vendors |
| [GlobalFoundries, for Everspin, 2014](https://www.sec.gov/Archives/edgar/data/1438423/000119312516706479/d180963dex1020.htm) † | GlobalFoundries orders from a qualified mask maker "unless otherwise agreed" |

† Read as search excerpts, not in full.

**What this does not prove.** These deals are 12 to 30 years old. They are individual contracts, mostly with companies buying production wafers, and the masks probably came from established suppliers. We found no foundry's current public policy either way.

**Research fabs are the easier start.** UCSB's Nanofab tells industrial users of its steppers, including an ASML PAS 5500/300, to [get quotes from mask vendors themselves](https://wiki.nanofab.ucsb.edu/wiki/Stepper_Mask-Making_Guidelines_(Generic)). It is not a 180 nm chip line, but it could show that our masks print correctly.

**We would need data from the foundry, too.** A usable mask carries the foundry's alignment marks and test structures, and usually its corrections to the pattern. In the TSMC contract, TSMC sends some of this straight to the mask vendor. We would probably have to sign for it as a mask supplier and could not publish it.

**A way to earn approval, in steps:**

1. Measure our masks against a commercial supplier's, using an independent lab.
2. Print them at a research fab.
3. Ask a foundry to run **one coarse layer** of ours, in a lot where some wafers use the commercial mask for the same layer.
4. Move to critical layers, then full sets.

Each step needs a foundry's time and wafers, so expect to pay for it. We found no public figure for how long approval takes.

**If no foundry agrees,** the shop could still serve labs, or an approved mask maker could sell us faster service. That second route might capture much of the time saving without owning a tool.

## Bringing up an old mask writer first

This is a good first hardware project: it tests reviving an old tool, writing open control software, and running a mask shop, all without a fab.

1. **Start with a Heidelberg DWL-type writer,** ideally one still running. Write open control software, then publish measured line widths and placement errors. Its masks suit university labs, sensors and coarse chip layers. **It is not accurate enough for the critical layers of 180 nm chips** ([`mask-shop.md`](mask-shop.md), Section 2).
2. **Then try an ALTA-type writer,** which is accurate enough. Its argon laser tubes are discontinued. The prize is a modern solid-state laser and new controls. We do not know whether anyone has done this, and it is a hard optics project.

A web search in December 2026 turned up used DWL200 and ALTA 4700i listings without prices. We have not contacted a seller.

**A writer alone is not a mask shop.** Developing, etching, cleaning, inspection and placement measurement make up much of the $3–5M estimate for a used set-up.

## Could it live by selling masks?

Only at volume. With no chips of our own, it would need to sell about 1,400 plates a year at $2,400, or 2,500–3,100 at $1,600. Selling spare capacity to labs could still help cover costs.

## A correction: 4-in-1 masks are not a cheap shortcut

Earlier versions of our model priced 4-in-1 masks, which put four layers on one plate, at $400 a design. That was wrong. Each layer gets only a quarter of the plate, so about **14 tiles fit, not 63**. The mask cost is about **$1,870 for each paid design**, no better than a full set at rush prices.

They still suit a small pilot, because the bill for the run is much smaller: $16,800 of masks instead of $40,000–75,000.

## What would rule this out

- **No foundry will approve us as a mask supplier,** or approval takes too long or costs too much. This is the first thing to ask.
- **The partner's queue is longer than the days we save.**
- **Bought masks are cheap and quick enough.** We need real quotes at our volume.
- **An old writer cannot hold its accuracy,** or costs more to revive than a refurbished one.

## Questions to ask first

**A partner foundry:** Do you accept masks from outside suppliers today, and which ones? What would a new supplier have to show, how long does that take, and what does it cost? Would you give a mask supplier your alignment marks and pattern corrections? Would you try one coarse layer first? What does a priority slot cost, and how long is the queue?

**A mask supplier:** What do 26 plates cost, on standard and rush service, if we order every week? **What is the fastest you could deliver, and at what price?** Which foundries have approved you?

**Labs with an old writer:** Is it running? What fails most often? Would you share a machine, or your logs?

```bash
python3 models/mask_shop_model.py
```
