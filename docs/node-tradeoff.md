# Money Against Ambition: Which Process Node

> **Status: Draft (December 2026).** What each process node costs and what it buys, from [`models/node_tradeoff.py`](../models/node_tradeoff.py). Fab prices are anchored to real sales. Staff, running costs and process qualification below 180 nm are our guesses.

## What we found

1. **The curve has a step in it.** From 180 to 90 nm, used 200 mm fabs and tools exist, and the money to open rises gradually. At 65 nm most fabs move to 300 mm wafers, and the low estimate triples.
2. **Finer chips do not make small runs cheaper.** Masks cost so much more that each unit of logic in a shared run costs more at every node below 180 nm, not less.
3. **Speed suffers below 130 nm** if we have to buy masks: about 55 days, against 27.
4. **180 nm remains the best start,** with tools that could later reach 130 nm; 90 nm would also need a separate copper line. We found [no running fab for sale](fab-shortlist.md) that offers this at our size, so it may mean fitting out a cleanroom with used tools.

## The curve

5,000 wafers a month in Southeast Asia, before income from chips. Our plan is now a [smaller fab built from used tools](used-tool-fab.md), so use this table to compare nodes, not as the budget.

| Node | To open, $M | Each year, $M | Opening plus five years, $M | Logic in the same area | Days from run close | Open design kit |
|---|---:|---:|---:|---:|---:|---|
| **180 nm** | **155–322** | **32–37** | **315–506** | **1×** | **27** | GlobalFoundries |
| 130 nm | 163–386 | 35–41 | 337–593 | 1.9× | 30 | SkyWater, IHP |
| 90 nm | 200–521 | 41–50 | 404–773 | 4× | 55 | None we confirmed |
| 65 nm | 642–1,330 | 74–99 | 1,014–1,826 | 7.7× | 55 | [ICsprout, 55 nm](https://icsprout55-pdk-en.readthedocs.io/en/latest/) |
| 40 nm | 886–1,691 | 93–123 | 1,352–2,306 | 20× | 55 | None we found |
| 28 nm | 1,373–2,803 | 129–179 | 2,016–3,698 | 41× | 55 | None we found |

Logic is ideal scaling, which overstates the gain. Analog circuits, sensors and pads shrink much less.

## Where the fab prices come from

| Node | Low to high, $M | Anchor |
|---|---:|---|
| 180 nm | 70–100 | [`governance.md`](governance.md); similar sales in [`fab-deals-and-targets.md`](fab-deals-and-targets.md) |
| 130 nm | 70–130 | SilTerra, about $67M in 2021 |
| 90 nm | 87–200 | Infineon's Austin fab, 65–130 nm on 200 mm wafers, $86.5M in 2025 |
| 65 nm | 430–700 | [East Fishkill](https://www.eetasia.com/GlobalFoundries-Sells-Ex-IBM-Fab/), $430M, plus about $270M in planned spending |
| 40 nm | 600–900 | [Mie, Japan](https://www.taipeitimes.com/News/biz/archives/2019/09/26/2003722908): $506M for 84.1%, or about $602M for all of it |
| 28 nm | 930–1,500 | No used sale found. Based on new-fab costs from [CSET](https://cset.georgetown.edu/publication/ai-chips-what-they-are-and-why-they-matter/), raised 1.9 times for a small fab |

The upper ends at 130, 90, 40 and 28 nm are guesses.

**The Austin fab is an exception worth studying.** It reaches 65 nm on 200 mm wafers and sold for under $90M. But it came with a long supply contract, about 1,000 staff, and more than six times the capacity we want.

## Why finer is not cheaper for us

Masks for one shared run, split across 42 paid designs:

| Node | Mask cost per design | For the same amount of logic |
|---|---:|---:|
| 180 nm, our own masks | $219 | $219 |
| 130 nm, our own masks | $438 | $229 |
| 90 nm, bought | $3,600–14,300 | $900–3,600 |
| 65 nm, bought | $4,800–21,400 | $600–2,800 |
| 28 nm, bought | $19,000–95,200 | $500–2,300 |

Finer nodes pay off in large production volumes, where masks are spread over many wafers. We plan small runs of many designs. **What a finer node really buys is ability:** faster chips, lower power, and designs too big for 180 nm.

Our own masks here exclude the mask shop's yearly fixed cost, about $320 a design at 250 runs. Published mask prices disagree by two to five times.

## What this means

**These figures are for comparing nodes.** They predate the [reviews that raised our main budget](used-tool-fab.md), and are probably too low at every node.

- **Around $150–320M:** open at 180 nm. This gives the fastest turnaround and the lowest entry price.
- **Around $200–520M:** choose 200 mm tools that can reach 90 nm. Start at 180 nm and add finer steps later.
- **Above about $650M:** 65 nm on 300 mm wafers becomes possible. This is a different project, with more than double the yearly cost.
- **Above about $1.4B:** 28 nm.

There is a real case for the larger step. A [2026 conference keynote](https://www.pulp-platform.org/docs/date2026/DATE2026_luca_keynote.pdf) from an open hardware group says an open kit between 65 and 28 nm "would be a game changer", and mentions an open letter with over 300 signatures. If a government or major donor offered that scale of money, it would deserve its own plan.

## Limits

- **"180 nm" can mean different things.** The same keynote describes GlobalFoundries' open 180 nm kit as a high-voltage process that uses 500 nm transistors. If we used those, the gain from moving to a true 180 or 130 nm process would be larger than shown here. We need to choose which 180 nm we mean.
- **Below 180 nm, staff and running costs are guesses.** So are qualification costs at every node.
- **The used fabs sold are much larger than ours.** We assume we could not buy a small part of one for a small part of the price.
- **We assume bought masks from 90 nm down.** Owning finer mask tools would cut the days but cost more to open.
- **Mask counts for 90 nm and below are set to 37,** the middle of our 90 nm range. Finer nodes may need more.
- **We have not checked export rules** for publishing finer recipes.

```bash
python3 models/node_tradeoff.py
```
