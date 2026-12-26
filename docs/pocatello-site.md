# An Empty 180 nm Fab in Pocatello, Idaho

> **Status: Draft (25 December 2026).** From public sources only. No offer has been made. It expands one entry in [`fab-shortlist.md`](fab-shortlist.md) and grounds the `1:1` brownfield building view in [`fab-walkthrough.md`](fab-walkthrough.md) and the [3D fab tour](https://universalfoundries.org/fab-tour.html?site=pocatello).

**This is the best match we have found for an existing cleanroom.** Located at **2300 W. Buckskin Road, Pocatello, Idaho**, it already made 180 nm chips on 200 mm wafers, and it is empty. We don't know whether its tools are still there, so we treat it as a building, not a working fab.

## What is there

From the [September 2025 sale notice](https://www.semiconductor-digest.com/la-semiconductor-launches-sale-process-for-domestic-wafer-fabrication-facility/), the [November 1997 AMI Fab 10 opening release](https://www.wirelessdesignonline.com/doc/ami-opens-8-inch-wafer-fab-facility-0001), historical AMI/onsemi SEC filings, and [OpenStreetMap building geometry](https://www.openstreetmap.org/way/610295141):

| Feature | Public record | How it compares with our 85-tool plan |
|---|---|---|
| **Process heritage** | 200 mm (8-inch) wafers, 0.18–1.5 µm CMOS/BCD/analog/mixed-signal; sellers say lithography can reach **0.13 µm** | Exact match for our **180 nm → 130 nm** roadmap |
| **`Fab 10` (200 mm core)** | Opened Nov 1997 ([`way/610295141`](https://www.openstreetmap.org/way/610295141), ~95 × 112 m, 93,700 sq ft ground footprint); ~175,000 sq ft across two levels (`L1` cleanroom + `B1` sub-fab) with a **40,000 sq ft** 200 mm cleanroom, **clean-linked** to `Fab 9` | Our 85 wafer tools + `Bay 0` mask shop draw **~35,000–38,000 sq ft** — fitting inside `Fab 10` alone |
| **Combined wafer cleanroom** | **Over 57,000 sq ft** across `Fab 10` + clean-linked `Fab 9` ([`way/610295139`](https://www.openstreetmap.org/way/610295139), 144,900 sq ft ground footprint), plus **16,000 sq ft** for cleanroom expansion | Leaves ~19,000+ sq ft of built cleanroom (plus 16,000 sq ft expansion shell) in reserve for donor spare tools or expanding to 111 tools |
| **Back-end test & packaging rooms** | A dedicated **7,000 sq ft probe and test lab cleanroom** plus an on-site **prototype assembly lab** | Direct physical match for `Bay 7` (shared-padring KGD probe + tartan saw) and `Bay 8` (0.1" castellated COB packaging) |
| **Power & campus utilities** | Dedicated 46,400 sq ft **dual-line 138 kV electrical substation** ([`way/591053340`](https://www.openstreetmap.org/way/591053340)) 470 m WNW, plus ~35,600 sq ft of central utility and gas/chemical outbuildings (`way/610295142`–`45`) | Heavy semiconductor power feed and utility shells are already sited; working condition is unverified |
| **Total buildings & land** | **Over 554,000 sq ft** of buildings on **31 acres** (AMI reported 443,000 sq ft on 33 acres in 2003 SEC filings; onsemi later reported ~575,000 gross sq ft) | **~11× larger** than the ~47,500 sq ft compact building our 12 bays need — creating real upkeep and mothballing overhead |

*(In the [3D tour's Pocatello view](https://universalfoundries.org/fab-tour.html?site=pocatello), exterior building shells follow public OpenStreetMap polygons at 1:1 meter scale; internal bay partitions are an illustrative fit because interior blueprints are not public.)*

## How it got here

- **1970s–1997:** American Microsystems, Inc. (AMI) built the Buckskin Road campus (`Fab 9` and older lines) and in November 1997 opened **`Fab 10`**, a 175,000 sq ft 8-inch submicron building clean-linked to `Fab 9`. ON Semiconductor (onsemi) acquired AMI in 2008.
- **October 2022:** onsemi sold the fab to LA Semiconductor [for $80M](https://www.idahostatejournal.com/freeaccess/after-months-of-uncertainty-la-semiconductors-april-10-layoff-date-arrives/article_192c8ba1-bf34-4c75-a9b0-6ae79891fd1d.html).
- **December 2024:** onsemi sued, and a court put FTI Consulting in charge as receiver.
- **September 2025:** the fab went up for sale through Macquarie.
- **Spring 2026:** the staff, about 342 people, were laid off.
- **September 2026:** there were [no qualified bids](https://www.idahostatejournal.com/news/local/nearly-a-year-into-receivership-la-semiconductors-pocatello-plant-sits-empty-as-sale-stalls-and/article_99afe0a5-ebbc-4d3a-84ef-505ba7c38417.html). The receiver was arranging to hand the property to the lender, Evergreen Advantage. We found no later news.

The mayor calls reopening it the city's top economic development priority. Idaho State University's accelerator center and advanced technical education complex sit right next door on Alvin Ricken Drive.

## Are the tools still there?

The evidence points both ways:

- **Gone:** in December 2024 [a federal court](https://www.courtlistener.com/opinion/10178220/macquarie-equipment-capital-inc-v-la-semiconductor-llc/) ordered LA Semiconductor to return leased equipment that Macquarie valued at about $118M.
- **Still there, at least in part:** the 2025 sale notice offered "installed equipment", and in September 2026 a county commissioner said the "type of equipment" was making a buyer harder to find.

If they are gone, the site still offers a two-level 200 mm cleanroom, sub-fab, test cleanroom, and prototype assembly lab that we could fit out with [85 used tools](used-tool-fab.md) — saving much of the $84–224M greenfield building premium.

## What would worry us

- **Decay.** Idle tools, ultra-pure water loops, chillers, scrubbers, and air systems get worse quickly once a plant is cold.
- **Pollution.** Chips have been made there since 1970. We found no public record of Superfund or major off-site contamination at this address, but we have not seen a Phase I/II environmental survey.
- **Size and carrying cost.** Over 554,000 sq ft of buildings is ~11× the ~47,500 sq ft floor area our lean 12-bay plant needs. Heating, roof and fire-system upkeep, security, and property taxes on ~450,000+ sq ft of unused halls could weigh heavily unless older wings can be cleanly mothballed or shared ([modeled alongside Eugene, Oregon](eugene-and-brownfield-costs.md)).
- **US operating costs.** In [`used-tool-fab.md`](used-tool-fab.md), running an 85-tool fab in the US costs **$54–74M a year** with a conventional 189-person crew ($24M a year more than Malaysia) — dropping to **$36–61M a year** if AI does most of the desk work and the crew falls to [61–91](fab-staffing.md#with-ai). Replacing inherited coastal/5,000-wafer US benchmarks with 2025 Pocatello MSA wages, Idaho cleanroom tax exemptions, and detached warehouse subleasing brings that floor to **$27.5–53.1M a year** — and donated or in-place tools cut opening capital by **$15–86M** (modeled alongside six go/no-go overseas gates in [`pocatello-breakeven.md`](pocatello-breakeven.md)).
- **It has failed once** as an independent commercial foundry. Multi-year operating support ([`public-fab-budget.md`](public-fab-budget.md)) would have to be secured before taking title.
- **Jobs.** The town lost about 342. Our plan relies on AI and automation, and would employ far fewer people on site (roughly 189 at today's methods, or 61–91 with AI, mostly in repair and safety). Any honest pitch to local leaders has to say so upfront.
- **Process rights.** The old recipes and PDKs may belong to onsemi or others. We plan to develop and publish our own open process.

## What we need to find out

1. Who owns the building and any remaining tools today?
2. Is the campus still available, and on what terms?
3. Were `Fab 10`'s air handlers, UPW loop, chillers, gas lines, and waste treatment laid up wet/purged or shut off cold?
4. What do environmental surveys show, and who holds historical liability?
5. Could unused office and warehouse buildings outside `Fab 10` and the `Fab 9` test/assembly wing be mothballed or leased to university/industrial tenants so they do not burden fab operating costs?

If you worked there or know the site, please [open an issue](https://github.com/universalfoundries/universalfoundries/issues) (public knowledge only — please do not share NDA or confidential broker material, per [`SCOPE.md`](../SCOPE.md)).
