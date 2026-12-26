# Which Fab Could We Actually Get?

> **Status: Draft (22 December 2026).** A check of which 200 mm fabs can reach 180, 130 or 90 nm, and whether any is available. From public sources only; we have not contacted anyone. It updates parts of [`fab-deals-and-targets.md`](fab-deals-and-targets.md).

## What we found

1. **We found no running fab for sale that fits our plan.** The ones that reach 130 or 90 nm are six to ten times our size, and none is openly listed. The ones that are listed are too coarse, closed, or empty buildings.
2. **The market has tightened.** Used 200 mm fabs are fuller than last year, so our $70–100M price may be too low.
3. **Tools may be easier to get than a fab.** Samsung is leaving 200 mm chipmaking by 2030, and sold about 300 tools from one closed line this autumn.
4. **South Korea is giving used 200 mm tools to public chip labs for free.** That is the closest thing we have seen to our own idea.

## The candidates

| Fab | Finest process | Size, wafers a month | Available? | Fit |
|---|---|---:|---|---|
| **LFoundry**, Avezzano, Italy | [90 nm in volume](https://lfoundry.com/en/company) | 40,000 | Not listed. Told unions in October it is [open to partners](https://www.fim-cisl.it/2026/10/08/lfoundry-annunciati-investimenti-per-100mln-per-il-sito-di-avezzano-disponibilita-ad-una-partnership-con-aziende-italiane-dei-semiconduttori-preoccupazioni-per-i-90-lavoratori-in-somministrazione-i/) in Italy | **Best partner lead** |
| **NXP ATMC**, Austin, US | 90 nm, from secondary sources | Not found | Not listed. NXP is reported to be leaving 200 mm over about ten years | Watch |
| **Magnachip**, Gumi, South Korea | [130 nm](https://www.sec.gov/Archives/edgar/data/1325702/000119312526108435/mx-20251231.htm) | 36,000 | Whole company was for sale in 2025; no deal found | Partner lead; about 20% was reported idle in 2026 |
| **SilTerra**, Kulim, Malaysia | [110 nm](https://www.silterra.com/technology) | About 46,000 | No. Owners [settled in October](https://theedgemalaysia.com/node/821148) and plan to expand | Partner lead, right location |
| **Microchip Fab 2**, Tempe, US | 250 nm | Not found | Yes, but shut since May 2025 | Too coarse |
| **LA Semiconductor**, Pocatello, US | 180 nm; [sellers say](https://www.semiconductor-digest.com/la-semiconductor-launches-sale-process-for-domestic-wafer-fabrication-facility/) its lithography can reach 130 nm | Not found | In receivership; closed in 2026 | Right process, but idle; tools and ownership unclear ([more](pocatello-site.md)) |
| **Former SK hynix**, Eugene, US | None; no process tools confirmed | – | [Yes](https://evertiq.com/design/2026-10-14-former-sk-hynix-200mm-fab-in-oregon-up-for-sale) | A shell, for used tools ([compared with Pocatello](eugene-and-brownfield-costs.md)) |

**Canada and Mexico:** we found no empty 200 mm cleanroom in either ([comparison](north-america-sites.md)).

**Size is the real problem.** LFoundry has about 1,300 employees. Our budget assumes about 189 operating staff (up to 275 during build-up), plus an open-data team. We could not afford to run a fab like that, even if someone gave it to us.

## The market has moved

- Samsung's S7 line stopped this autumn, removing about 50,000 wafers a month. It [reportedly plans to close](https://www.thelec.net/news/articleView.html?idxno=15285) its last two 200 mm lines by the end of 2030.
- TSMC told customers in August 2025 that it will phase out 150 mm (6-inch) production and "further consolidate 8-inch capacity" ([Reuters / The Star](https://www.thestar.com.my/tech/tech-news/2025/08/12/tsmc-to-phase-out-6-inch-wafer-production-over-two-years)), closing 150 mm Fab 2 and 200 mm Fab 5 by the end of 2027 ([TrendForce](https://www.trendforce.com/news/2025/08/13/news-tsmc-reportedly-phases-out-legacy-production-closing-6-inch-fab-2-and-8-inch-fab-5-by-2027/)). Some 200 mm work and tools may move to its affiliate VIS ([TrendForce](https://www.trendforce.com/news/2026/02/10/news-tsmc-reportedly-set-to-shift-80-of-8-inch-output-to-affiliate-vis-doubling-its-capacity/)) rather than the open market.
- The average 200 mm fab was [expected to run](https://www.thelec.net/news/articleView.html?idxno=5549) 85–90% full in 2026, up from 75–80% in 2025. Some foundries planned price rises of 5–20%.

Closures free up tools, but strong demand means others want them too.

## Three ways forward

| | How it works | For | Against |
|---|---|---|---|
| **A. A line inside a large fab** | Partner with LFoundry, SilTerra or Magnachip, and run our service on their tools | Uses trained staff and working tools; fastest start | We do not control the queue. Publishing recipes needs their consent |
| **B. Used tools in a smaller cleanroom** | Fit out a building with 85 used 200 mm tools from closing lines | Right size; 130 nm possible later; full control | About $213–671M in an existing cleanroom ($297–895M in a new building) and three to five years, less if AI delivers ([estimate](used-tool-fab.md)); we must prove our own process |
| **C. Buy a small, coarse fab** | A site like the ones onsemi sold | A working team from day one | Little chance of going finer. Several such buyers went bankrupt |

**B looks like the best match for the fab we describe.** It is the only one that gives us control and the right size. It also lets us develop our own open process. A could start sooner and avoid most of the opening cost, but we would depend on the partner to publish.

## What about a 150 mm fab?

TSMC's exit from 150 mm (6-inch) wafers, and slack demand elsewhere — X-FAB ran its 150 mm lines about half full in 2025 while its 200 mm lines were nearly full ([`economics-benchmarks.md`](economics-benchmarks.md)) — raise the question of going smaller.

- **For:** an intact 150 mm line or cleanroom may be easier to get than a 200 mm one. At roughly half the area (about 13–14 full scanner fields per wafer instead of 26), a 5-wafer shared run still prints 65–70 raw full-size dies per slot (or 650–700 on a 50-wafer run), enough for prototypes.
- **Against:** used 200 mm tools are only $10–32M of a $170–671M existing-cleanroom budget ($240–895M with a new building, [`used-tool-fab.md`](used-tool-fab.md)); buildings, gases, water, the 6025 mask shop and round-the-clock staff shrink little with wafer size. Most KrF scanners and polishers for 180 and 130 nm were built for 200 mm, as were the open design kits and the partner foundries that would take production orders. Two 150 mm fabs sold by onsemi (Oudenaarde and Niigata) also went bankrupt ([`fab-deals-and-targets.md`](fab-deals-and-targets.md)).
- **When to reconsider:** if an equipped, working 150 mm line is offered cheaply or donated intact, or if a coarser 250–350 nm i-line process turns out to serve our customers well enough.

## Why South Korea stands out

- **Tools:** Samsung's lines reportedly [run 65 to 180 nm processes](https://www.vlsi.kr/en/samsung-8inch-foundry-exit-2030-en/). Two are still open and due to close by 2030.
- **A public program:** in August, DB HiTek [gave used 200 mm tools](https://www.digitaltoday.co.kr/en/view/89896/db-hitek-to-transfer-used-equipment-free-of-charge-to-public-nanofabs) to public research fabs at no cost, under a government scheme running to 2033. Samsung has [made a similar transfer](https://view.asiae.co.kr/en/article/2026111017340386941).
- **People:** experienced 200 mm engineers may become available as lines close.

Against it: wages are well above Southeast Asia's, and tools given to national labs may not be open to a foreign nonprofit. Our budget does not include South Korea yet.

## What tools might cost

Korean press puts the Samsung sale at several tens of billions of won for about 300 tools, as they stood. At a rough 1,450 won to the dollar, 30–90 billion won is **$20–60M, or about $70,000–200,000 a tool.** That excludes moving, refurbishing and installing them, which could cost more than the tools. The price is a press estimate; neither company has confirmed it.

## Limits

- Process nodes for NXP and Samsung come from secondary sources.
- Reports disagree on the size of the Korean program by a factor of ten, so we do not quote it.
- "Not listed" means we found no public listing. Fab sales are often private.

## What to do next

1. **Check the cost of route B.** [`used-tool-fab.md`](used-tool-fab.md) has a first estimate, which needs a fab engineer's review.
2. **Talk to ATREG,** the broker for the Eugene site and several past fab sales.
3. **Ask people who know Korea** whether a foreign nonprofit could join its public fab program.
4. **Approach LFoundry and SilTerra** about hosting an open line.
