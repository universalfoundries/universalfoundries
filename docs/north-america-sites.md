# Could We Build in Canada or Mexico?

> **Status: Draft for critique (25 December 2026).** Web research and rough costs from [`models/north_america_sites.py`](../models/north_america_sites.py), done by AI. We have contacted nobody, and no fab engineer, trade lawyer or local expert has checked it.

**We have since looked harder at Mexico,** beside Malaysia: see [Malaysia or Mexico, up close](malaysia-and-mexico.md).

**The question:** we have studied [two empty fabs in the US](eugene-and-brownfield-costs.md). Is there a better place outside the US, but close by, where we can use AI freely and ship chips without heavy tariffs?

## What we found

1. **Pocatello is still the site to beat.** We found no empty 200 mm cleanroom in Canada or Mexico, so either would probably need a new building. That wipes out most of what lower pay saves.
2. **Bromont, Quebec has the best neighbors.** It has a shared 200 mm center and a working chip foundry. But a new fab there costs about the same as Pocatello, and the center's published terms do not fit an open process.
3. **Mexico is cheapest on paper at today's staffing,** but no company makes wafers there now. One [small plant](malaysia-and-mexico.md) is due to open in 2027. If AI cuts staff to 61–91, much of the saving goes.
4. **AI services work in both.** Neither country is named in the new US rule on advanced AI chips.
5. **Tariffs look manageable for 180 nm chips today,** but they changed many times in 2026.
6. **Leasing space in a working fab may not be cheap.** We had assumed ordinary industrial rent.

## The places compared

| | Bromont, Quebec | Mexico | Pocatello, Idaho |
|---|---|---|---|
| **What is there** | [C2MI](https://www.c2mi.ca/en/), a shared center with [MEMS and packaging lines on 200 mm wafers](https://www.c2mi.ca/wp-content/uploads/2018/05/Discover-C2MI.pdf). Teledyne's foundry nearby offers [MEMS, high-voltage CMOS and CCDs](https://www.c2mi.ca/en/partenaire/teledyne-dalsa/) | Chip design, packaging and testing. [No company makes wafers](https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/02/promoting-the-development-of-the-semiconductor-ecosystem-in-mexico_ab1c92e8/02c81dec-en.pdf) (OECD, 2026) | [An idle 180 nm fab](pocatello-site.md), probably without its tools |
| **Empty 200 mm cleanroom** | None found | None found | Yes |
| **People who know wafer fabs** | Some | Few. Motorola moved its wafer work to Asia in 1999 | Some, laid off in 2026 |
| **Power, all in** | About 5 US cents a kWh | About 11 to 12 (Monterrey) | About 7 |
| **Water** | Not checked | Scarce in the north and center (OECD) | Not checked |
| **Possible public partner** | Canada and Quebec fund C2MI | The government [hopes for a fab by 2030](https://www.gob.mx/presidencia/prensa/presidenta-claudia-sheinbaum-anuncia-creacion-del-centro-nacional-de-diseno-de-semiconductores-kutsari), owner undecided | Not checked |

Power prices are our sums from [published rates](https://calderandvale.com/en/insights/manufacturing-mexico-vs-canada-cost-2026) and assume a steady load.

**C2MI's rules clash with ours.** [It says](https://www.c2mi.ca/en/services/intellectual-property/) that it "owns all intellectual property relating to the manufacturing processes developed or operated at C2MI." We want to publish our process. We would need different terms before doing process work there. It does not say whether outsiders may install their own tools or rent space.

## What it might cost

$M, for 85 tools. "Ten years" adds the cost to open and ten years of running, at a 5% discount rate:

| | To open | Each year | Ten years | Ten years, with AI |
|---|---:|---:|---:|---:|
| **Pocatello, existing cleanroom** | 292–878 | 54–74 | 710–1,453 | 490–1,151 |
| New building in the US | 367–1,031 | 54–74 | 780–1,601 | 541–1,286 |
| New building in Quebec | 334–999 | 42–66 | 655–1,510 | 505–1,243 |
| New building in Mexico | 289–901 | 25–48 | 479–1,272 | 415–1,117 |
| *Existing cleanroom in Quebec, if one appears* | 240–758 | 42–66 | 561–1,269 | 430–1,033 |
| *Existing cleanroom in Mexico, if one appears* | 207–676 | 25–48 | 396–1,047 | 342–912 |

- **Quebec and Pocatello are too close to call.**
- **Mexico's lead is less solid than it looks.** Part of it is our budget's older assumption that a US fab costs about $9M a year more to run, apart from pay. We gave Quebec the US figure and Mexico our overseas one. That gap is a benchmark, not a quote.
- **Training is missing.** We did not price training a wafer workforce from scratch, which would raise Mexico's cost.
- **Buildings, tools and permits cost the same everywhere here.** That is a guess.
- **"With AI" means [61 to 91 staff](fab-staffing.md#with-ai).** That is our belief, and no fab has shown it.

Pay is $75,000–105,000 a person in Quebec and $25,000–45,000 in Mexico, with benefits. These are our guesses from [Canadian manufacturing pay](https://calderandvale.com/en/insights/manufacturing-mexico-vs-canada-cost-2026) and [Mexican engineers' salaries](https://www.salary.com/research/mx-salary/benchmark/electronics-engineer-ii-salary/mx/guadalajara), raised for experienced staff.

## Using AI there

- **Cloud AI is available.** [Anthropic](https://www.anthropic.com/supported-countries), [OpenAI](https://developers.openai.com/api/docs/supported-countries) and [Google](https://aistudio.google.com/docs/available-regions) all list Canada and Mexico. They also list Malaysia, Singapore, Thailand, Taiwan, South Korea and Japan.
- **Buying AI servers is harder in parts of Southeast Asia.** Since 19 November 2026, [a US rule](https://www.gtlaw.com/en/insights/2026/11/bis-interim-final-rule-targets-remote-access-to-advanced-semiconductors-rescinds-ai-diffusion-rule) requires a license to send advanced AI chips to Indonesia, Malaysia, Singapore, Thailand or Brazil. There is an exception for users with a US headquarters or parent, which might cover a US nonprofit. The list can grow.
- **Our main budget assumes Southeast Asia,** so this matters for the main plan too.

## Tariffs into the US

| | Canada | Mexico |
|---|---|---|
| **The 50% tariff on listed Canadian goods** | Applies [even to goods that qualify under the USMCA trade deal](https://www.everycrsreport.com/reports/R49349.html). Chips (8541, 8542) and chipmaking tools (8486) are **not** on the [official August list](https://content.govdelivery.com/attachments/USDHSCBP/2026/08/21/file_attachments/3754630/Section%20338%20Canada%20HTS%20LIST%20Final.pdf). It has changed since, and we have not checked every change | Does not apply |
| **The 25% chip tariff** | [Covers certain advanced chips](https://globaltaxnews.ey.com/news/2026-0209-us-section-232-proclamation-imposes-25-percent-tariff-on-certain-semiconductors), not chips like ours as we read it. It could widen | The same |
| **USMCA trade deal** | In force, but the US [declined to extend it](https://micromex.com/usmca-joint-review-2026/) in July 2026, so it is reviewed every year | The same. Goods that qualify enter free |

A US fab avoids these tariffs on chips for US customers. It would still pay any tariffs on imported tools, and foreign customers could face their own. We have not checked either.

## What does it cost to rent cleanroom?

Our [earlier study](eugene-and-brownfield-costs.md) said a leased bay would be cheapest, at $16–30 per square foot a year. That is a guess at ordinary industrial rent. Two real deals suggest that fitted cleanroom costs more:

- **Micron at Wolfspeed, New York, December 2026.** [Micron paid $275M up front](https://www.sec.gov/Archives/edgar/data/0000895419/000119312526500457/d77365d8k.htm) for about 40,000 square feet of cleanroom for five years, plus about 23 acres of land for far longer. It covers ground rent and shared running costs. If it were all for the cleanroom, that is $1,375 per square foot a year. It was part of a $600M partnership, so treat it as a ceiling, not a price.
- **A customer at SkyWater, Minnesota, 2020.** It leased part of the fab for its own equipment for [about $21M over 4.5 years](https://www.sec.gov/Archives/edgar/data/0001819974/000181997426000014/skyt-20260329.htm). The filing gives no area that we found.

**At today's staffing, a leased bay beats Pocatello only below about $39–101 per square foot a year.** It beats a new US building below about $132–267. So we should not call leasing the cheapest choice until someone quotes a rent.

## What we suggest

1. **Keep Pocatello as the lead site.** The first question there is still who owns it and what is left inside.
2. **Treat C2MI as a possible partner, not a home.** It could package chips or make MEMS parts for us, under terms that leave our process open.
3. **Watch Mexico's plan for a public fab.** If the government wants a partner for an open 180 nm fab, that would change the picture. Without one, we would not go first.
4. **Ask any working fab three things before leasing:** the rent with gas, water and waste included, whether we can run our own tools, and whether we can publish everything.

## Limits

- **"None found" is not proof.** Fab sales and spare cleanroom are often private.
- **We did not study specific plots, taxes, grants, permits or building costs.**
- **C2MI's brochure is from about 2018.** Its equipment and rules may have changed.
- **Trade rules change quickly.** Check them again, with a trade lawyer, before any decision.

## Run it

```bash
python3 models/north_america_sites.py
python3 models/brownfield_sites.py     # section 5 has the break-even rents
```
