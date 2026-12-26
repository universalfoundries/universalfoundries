# Testing Our Biggest Guesses With Real People

> **Status: Parked for later (25 December 2026).** Our first designer poll is currently running externally on `wafer.space` ([`maker-demand.md#a-first-very-small-poll`](maker-demand.md#a-first-very-small-poll)), and 10-wafer runs are now our standard baseline alongside 5-wafer express runs ([`speed-curve.md`](speed-curve.md)). The ready-to-deploy Cloudflare Pages + D1 poll and five practitioner field-check cards described below are parked in [`poll/`](../poll/README.md) so `wrangler pages deploy site` does not launch a duplicate poll until we choose to activate it. Public experience and public sources only ([`SCOPE.md`](../SCOPE.md)).

Simulations can tell us whether 85 tools and 360 runs a year are internally consistent. **They cannot tell us what chip designers actually prefer to buy, whether an unhooked donor machine in a warehouse really caps an old tool's outage at a week, or whether Pocatello's chilled-water and ultra-pure-water pipes were drained cleanly before staff were laid off.** Those answers have to come from people who build chips and people who have maintained 200 mm fabs.

## 1. The Designer Poll: 73 Chips in 29 Days vs. 149 Chips in 33 Days

[`speed-curve.md`](speed-curve.md) surfaced a sharp trade-off in our 85-tool, 3.3 V line: because photomasks and 24/7 fab operations dominate the cost of a run, **doubling a shared run from 5 wafers to 10 wafers adds only about $75 in silicon cost per full-size design, halves the cost per good chip ($34–52 down to $17–26), and adds only about four days (29 days `p90` to 33 days `p90`).** Mixing 25% 5-wafer priority express runs alongside 75% 10-wafer standard runs delivers express chips in **28 days `p90`** and standard chips in **33 days `p90`**.

At [`universalfoundries.org/poll.html`](https://universalfoundries.org/poll.html), designers vote anonymously (one salted daily hash in Cloudflare D1, zero email or IP stored) on four operational choices:

| Choice | Options tested | How the result changes our baseline plan |
|---|---|---|
| **Run size & turnaround** (at the same ~$2,500–$3,900 full-tile price) | **A.** 5-wafer express (~73 chips, 28–29d `p90`)<br>**B.** 10-wafer standard (~149 chips, 33d `p90`)<br>**C.** 25-wafer pilot (~377 chips, 51d `p90`) | If **≥60%** choose **B (10 wafers)**, 10-wafer runs become our default scheduled shuttle and 5-wafer runs become a 25% priority express tier. If **≥60%** choose **A**, we keep 5-wafer runs as the default |
| **Tartan sub-tile tier** ([`subtile-carrier-plan.md`](subtile-carrier-plan.md)) | **Full** (`3.48×3.48 mm`, ~350k gates)<br>**Half** (`1.70×3.48 mm`, ~150k gates)<br>**Quad** (`1.70×1.70 mm`, ~60k gates) | Sets the default split-column / split-row tartan reticle preset in `Bay 0` and `Bay 7` |
| **Delivery format** | **40-pin 0.1" COB breadboard module** (+3d)<br>**44 mm SMT castellated reel** (+3d)<br>**Bare tested KGD waffle pack** | Sizes `Bay 8`'s wire-bond, glob-top, and carrier-tape capacity ([`fab-walkthrough.md`](fab-walkthrough.md)) |
| **Builder segment** | Indie / Maker · University / Lab · Hardware Startup · Established Product Team | Checks whether startup/product buyers cluster on 10–25 wafers while classes and makers cluster on 5-wafer quad tiles |

## 2. Five Falsifiable Field Checks for 200 mm Engineers & Former Site Staff

Alongside the 18 detailed technical questions in [`engineer-questions.md`](engineer-questions.md), [`poll.html#field-checks`](https://universalfoundries.org/poll.html#field-checks) routes veteran equipment, mask, process, and facilities engineers directly to five concrete checks where one real practitioner answer outweighs another month of desk research:

| Field check | Assumption on trial | What would force a plan revision |
|---|---|---|
| **1. Brownfield facility & cold layup** ([`pocatello-site.md`](pocatello-site.md), [`eugene-and-brownfield-costs.md`](eugene-and-brownfield-costs.md)) | `Fab 10` (`L1 + B1`, 40k sq ft cleanroom) and `Fab 9`'s 7k sq ft probe room + assembly lab can run while ~450k sq ft of older halls are mothballed | If central chillers, boilers, or air handlers cannot be valved off from legacy wings, or if unpurged UPW/scrubber decay pushes cold-restart refit past our $16–81M building/services budget |
| **2. Donor carcasses & multi-week outages** ([`spare-parts.md`](spare-parts.md)) | Holding ~1 unhooked donor carcass per standardized chassis family plus shelf spares cuts 3-week outages to ~1 week (`p90 ≤ 29` days on 85 tools) | If key failures (Cymer KrF laser chambers, Zeiss projection optics, implanter HV/magnet supplies) still require OEM-only field service or >3-week waits even with a donor carcass on site |
| **3. Four-way wet benches & post-AlCu chlorine corrosion** ([`equipment-gaps.md`](equipment-gaps.md)) | Separating wet cleans four ways and adding post-metal solvent spray, UV resist cure, and cassette washers covers contamination control without outgrowing `Fab 10` | If additional sulfuric/ozone or backside-etch benches are mandatory for <1 ppb gate-oxide lifetime, pushing tool count and cleanroom area higher |
| **4. Captive SLX mask shop with zero FIB repair** ([`mask-shop.md`](mask-shop.md)) | 1 Mycronic SLX + 1 enclosed 6025 MaskTrack + 1 KLA inspector in ~2,000 sq ft deliver 18 plates/day using 45-min scrap-and-rewrite instead of FIB repair | If end-to-end develop/etch/clean/inspect/pellicle cycle time exceeds ~6 hours or first-pass defect-free yield on 180 nm binary plates falls below ~75% |
| **5. Minimum EHS shift crew & 5-wafer lot setup** ([`fab-staffing.md`](fab-staffing.md), [`small-fab-evidence.md`](small-fab-evidence.md)) | 30 minutes setup per 5-wafer lot visit, and an AI case of 61–91 staff, with 6–12 repair people on every shift who double as the emergency team | If toxic-gas / HF buddy-system rules require ≥8–12 certified technicians on site every shift regardless of software automation (~35–55 total staff floor) |

## 3. Keeping Public Input Clean (`SCOPE.md`)

Every form, pre-filled GitHub issue template, and guided [`/review`](https://universalfoundries.org/review.html) interview enforces three guardrails:

1. **No confidential or NDA material:** Former employees of any semiconductor plant are asked strictly for general 200 mm engineering judgment or publicly observable facts — never proprietary recipes, customer lists, confidential broker CIMs, or NDA terms.
2. **No personal data in public issues:** The `/api/poll` endpoint stores no names, emails, or IP addresses, and public GitHub issue templates strip email fields automatically.
3. **Model-linked updates:** When practitioner feedback moves an input (such as setup minutes, outage duration, donor-carcass count, or mothballing $/sq ft), we update the corresponding JSON assumption file, rerun `python3 -m unittest discover -s models`, and publish the before-and-after shift in turnaround and cost.
