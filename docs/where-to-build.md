# Idaho, Southeast Asia or India?

> **Status: Draft for critique (25 December 2026).** Web research and rough costs from [`models/north_america_sites.py`](../models/north_america_sites.py), done by AI. We have contacted nobody. We have not chosen a place, so this gives the best case for each.

**The question:** our [main budget](public-fab-budget.md) assumes Southeast Asia, but our [best building lead](pocatello-site.md) is in Pocatello, Idaho. India is another serious option. What does each choice really trade?

**Our planning case is that AI does most of the desk work and robots load the tools.** The repair and safety people stay. That means [61 to 91 staff](fab-staffing.md#with-ai), not 189. We used to plan on 19, which is not practical. Today's staffing is shown as the fallback.

## What we found

1. **With AI, Idaho costs about $40–70M more than Southeast Asia over ten years.** That is for a new building in Asia, because we found no empty one. It is about $4–7M a year.
2. **If the AI savings come only after we open, the gap grows** to about $110–120M, or about $160M if they take five more years.
3. **If they never come, Idaho costs about $200M more.**
4. **Only Idaho has a building we can point to.** We found no empty 200 mm cleanroom in Southeast Asia or India, though [one large plant in Malaysia](malaysia-and-mexico.md) wants someone to share or buy it. If the right space appeared, Asia would win on cost.
5. **India's largest chip grant is not open to a fab like ours.** It asks for 300 mm wafers and at least 40,000 wafers a month. We plan about 300 a month on 200 mm wafers.
6. **India already runs a public 180 nm line.** It could be a rival or our best partner.
7. **The big US tax credit is about to close.** It needs construction to begin by 31 December 2026, and we cannot do that.

## Side by side

| | Pocatello, Idaho | Southeast Asia (Malaysia first) | India |
|---|---|---|---|
| **Building** | [Idle 180 nm fab](pocatello-site.md), probably without its tools | None found; assume new | None found; assume new |
| **Chip workers** | About 342 laid off in 2026. A small town | Deepest: Malaysia has several working 200 mm fabs | Many engineers and designers. Few have run a wafer fab, but that is growing |
| **Pay assumed, with benefits** | $135,000 | $40,000 | $20,000–40,000 (our guess) |
| **Cloud AI** | Yes | [Yes](https://www.anthropic.com/supported-countries) | Yes |
| **Buying advanced AI servers** | No export license | [US license needed](https://www.gtlaw.com/en/insights/2026/11/bis-interim-final-rule-targets-remote-access-to-advanced-semiconductors-rescinds-ai-diffusion-rule) for Malaysia, Singapore, Thailand and Indonesia, with an exception that might cover a US nonprofit | Not named in that rule |
| **Tariffs on chips sold to the US** | None | Malaysia's minister saw [no sign of a chip tariff](https://borneobulletin.com.bn/malaysias-semiconductor-exports-to-us-remain-exempt-from-tariffs/) in October. Could change | An [interim deal at 17%](https://www.econiti.org/daily-news/2026-12-15/2026-12-15-india-us-interim-trade-deal-17-percent-tariff/) for covered goods was reached on 14 December. We do not know how chips are treated |
| **Public money** | [35% US tax credit](https://uscode.ecfr.io/title/26/section/48d), about to end | [Tax breaks](https://wpf.com.my/articles/nif-semiconductor-companies/), worth little to a nonprofit | [Large, but aimed at far bigger fabs](https://www.prameyanews.com/semicon-20-sets-investment-thresholds-offers-40-fab-subsidy-rs-15-crore-startup-funding) |

## What it might cost

$M, for 85 tools. "Ten years" adds the cost to open and ten years of running, at a 5% discount rate:

| | **Ten years, with AI** | Ten years, today | To open, today | Each year, today |
|---|---:|---:|---:|---:|
| **Pocatello, existing cleanroom** | 490–1,151 | 710–1,453 | 292–878 | 54–74 |
| New building in Southeast Asia | 418–1,112 | 504–1,259 | 297–895 | 27–47 |
| New building in India | 407–1,112 | 464–1,259 | 286–895 | 23–47 |
| *Existing cleanroom in Southeast Asia, if one appears* | 345–908 | 420–1,035 | 213–671 | 27–47 |
| *Existing cleanroom in India, if one appears* | 335–908 | 382–1,035 | 204–671 | 23–47 |

The cost to open is close in both places at today's staffing. The difference is mostly in running costs, so it depends on staff:

| Staff running the fab | Southeast Asia, compared with Pocatello | India, compared with Pocatello |
|---:|---:|---:|
| **61 (AI, smaller crew)** | $4–72M cheaper | $4–82M cheaper |
| **91 (AI, larger crew)** | $38–99M cheaper | $38–116M cheaper |
| 126 | $84–134M cheaper | $84–158M cheaper |
| 189 (today) | $193–205M cheaper | $193–246M cheaper |
| *19 (later goal, if robots can repair tools)* | *$36M cheaper to $39M dearer* | *$39M cheaper to $39M dearer* |

That table assumes the build speeds up as well. The main table pairs the smaller crew with our low costs and the larger with our high ones, which gives $38–72M.

### If the AI savings come late

Here the fab is built at today's pace, and the smaller crew comes later. Ten-year cost of Pocatello, compared with a new building in Southeast Asia:

| Smaller crew starts | Pocatello costs more by |
|---|---:|
| On opening day | $112–121M |
| 2 years after opening | $134–139M |
| 5 years after opening | $162–164M |
| Not within ten years | $193–205M |

Robots that can also repair tools would cut the gap further. To be ready for them, we wrote [design rules for a robot-ready fab](robot-ready-fab.md).

- **These gaps are smaller than our uncertainty.** Each total could be off by hundreds of millions of dollars.
- **Part of the gap is an old benchmark.** Our budget assumes a US fab costs about $9M a year more, apart from pay. Without that, Asia's lead at today's staffing falls to about $92–121M.
- **Buildings, tools and permits cost the same everywhere here.** New buildings in Asia are probably cheaper, which would help Asia.
- **Pocatello's figures include a guessed purchase price and restart cost.** Nobody has inspected it.
- **No fab has shown the AI savings.** Robot prices are not included. At [about $4M at most](robot-ready-fab.md) for loading, they are small beside these totals.

## The best case for each

**Idaho.** There is a real 180 nm building, already sized for us, in a town that wants it reopened. AI servers need no export license, and chips for US customers pay no import tariff. With AI it costs about $4–7M a year more than a new building in Asia, which real quotes for power, taxes and upkeep could shrink or widen.

**Southeast Asia.** It has people who run 200 mm fabs today, along with suppliers and repair shops. That is the scarcest thing for a new team with old tools. It also stays affordable if the AI savings never come, which makes it the safer bet on cost.

**India.** It has a huge number of chip designers and students, and a government that pays for chips. [SCL Mohali](https://aitecharchive.com/articles/semiconductor-laboratory-india-scl-mohali-4500-crore-180nm-upgrade) already makes 180 nm chips on 200 mm wafers and has run [122 student designs from 46 institutions](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jan/doc2026117760001.pdf). An agreement to share an open process and design kit there might reach users years before our own fab.

## Public money, more closely

**India**
- [The 40% fab grant](https://www.prameyanews.com/semicon-20-sets-investment-thresholds-offers-40-fab-subsidy-rs-15-crore-startup-funding) needs 300 mm wafers, 40,000 wafers a month, ₹20,000 crore of investment and ₹7,500 crore of past yearly revenue. We meet none of these.
- A 35% grant for sensor, power and similar fabs needs at least 500 wafers a month and ₹200 crore of revenue. We would miss both as planned.
- **Research support of up to 75% is the one to ask about.** We could not find who may apply.
- Gujarat [adds up to 30%](https://engineering.industry-report.net/2026/12/18/viksit-gujarat-semiconductor-policy-2-0-capex-support-land-power/) on top of central support. If we cannot get the first, we probably cannot get the second.
- Used tools may need [about 80% of their life left](https://carnegieendowment.org/india/research/2025/10/revisiting-the-usage-of-refurbished-equipment-in-indias-semiconductor-ecosystem) to count under older rules. Most of ours would be over 20 years old.

The thresholds come from one press report. The official documents would not open for us.

**United States**
- The [35% credit](https://uscode.ecfr.io/title/26/section/48d) covers only property whose construction begins by 31 December 2026. A [Senate bill](https://www.govinfo.gov/bulkdata/BILLS/119/2/s/BILLS-119s5809is.xml) would extend it to 2031. We found no sign that it has passed.
- Even then, **the price of a used tool or an old building would not count.** Money we spend ourselves to recondition them [could](https://www.govinfo.gov/content/pkg/FR-2024-10-23/pdf/2024-23857.pdf). Every $100M that counted would be worth $35M.
- We did not find a clear answer on whether a nonprofit can receive it as cash. A tax lawyer should say.
- We have not yet found what Idaho or Pocatello would offer.

## What would change our minds

| If we learned that… | It points to |
|---|---|
| Pocatello's cleanroom is badly decayed, polluted or no longer for sale | Asia |
| The US credit is extended and a nonprofit can use it | Idaho |
| An Asian fab would lease us space and let us publish everything | That country |
| Malaysia will not let us import [tools over five years old](malaysia-and-mexico.md#the-five-year-rule) | Idaho, or another Asian country |
| India's research support is open to us, or SCL wants an open process | India, at least as a partner |
| Our first pilots show that AI does not cut staff much | Asia |
| The US widens its license rule or its chip tariffs | Idaho |

## What we suggest

1. **Do not pick a country yet.** Nothing we are doing now depends on it. The open process, the design kit and the models work anywhere.
2. **Show Idaho beside Southeast Asia in the budget,** so nobody mistakes the cheaper number for our only plan.
3. **Settle Pocatello first.** Who owns it, what is inside, and what condition is it in? It is the only real building we have, and those answers could end its case or make it.
4. **Talk to SCL Mohali about the open process,** whatever we decide about the fab.
5. **Ask one experienced person in each place** to attack this page.

## Limits

- **"None found" is not proof.** Spare fabs are often sold privately.
- **"Southeast Asia" is mostly Malaysia here.** We did not study Vietnam, Thailand or the Philippines.
- **We left out** local taxes, land, power prices in Asia, water, earthquakes, shipping times, visas, and how freely we could publish.
- **Trade and grant rules change quickly.** Check them again before any decision.

See also [what it takes to break even in Pocatello (and what would force us overseas)](pocatello-breakeven.md), [Malaysia or Mexico, up close](malaysia-and-mexico.md), [Canada and Mexico](north-america-sites.md) and [the two empty US fabs](eugene-and-brownfield-costs.md).

## Run it

```bash
python3 models/north_america_sites.py
```
