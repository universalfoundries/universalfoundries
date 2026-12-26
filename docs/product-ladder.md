# From Twenty Prototype Modules to Production: A Four-Rung Product Ladder

> **Status: Draft for critique (25 December 2026).** Models costs, mixed-queue turnaround, mask-writer limits, and annual fab profitability when we optimize daily shuttles for **20 ready-to-plug castellated COB modules on 5-wafer priority runs** and graduate successful chips through daily shuttle infill and background 25-wafer production cassettes, from [`models/product_ladder.py`](../models/product_ladder.py). Prices, carrier costs, and customer mixes are explicit assumptions, not quotes.

**This is an option under study, not our current plan.** Our standard run is [10 wafers](speed-curve.md), about 149 chips, with 5 wafers as the faster express option. This chapter asks what would change if 5-wafer runs with 20 mounted chips became the main service instead. We will look at it again when the wafer.space poll closes. Its break-even results are for the low end of our costs, a full schedule of sales, and prices nobody has tested.

**The question:** if most prototype customers cannot wire-bond bare dies at home and only need **about 20 working, breadboard- and PCB-ready castellated modules** to prove a new chip, why run 10 wafers on every shuttle? And if daily prototype shuttles run **5 wafers** instead, how do graduating customers bridge from **20 modules to 1,000, 10,000, or 30,000+ chips** — and what does that ladder do to the 85-tool fab's operating deficit or profitability?

## What we found

1. **For a 20-module prototype deliverable, 5-wafer priority runs beat 10-wafer runs on turnaround, prober load, and margin.** Five wafers (`130` raw dies per `3.48 × 3.48 mm` full tile) yield **77 good dies at bring-up (`58.9%`)** — **3.7×** the 21 good dies needed to ship **20 tested `0.1"` castellated COB modules** (`113` good dies, or **5.4×** headroom, on a `1.70 × 1.70 mm` quarter tile). Stopping wafer probe once 21 good dies are found (**smart KGD probing**) cuts prober time on a 70%-full full-tile run from **18.2 hours** (10 wafers, all dies) to **2.5 hours**, keeps `Bay 8` bonding to ~840 modules/day, costs **$761 direct** on a `$2,500` full tile (**+$1,739 net contribution**), and delivers packaged modules in **28.4 / 31.4 days** (`average / nine in ten`) instead of ~36 days on 10 wafers.
2. **Daily 5-wafer shuttle infill still covers the hardest `100 → 2,500` chip first-batch gap with $0 mask and wafer NRE.** At 360 shuttles a year (70% prototype fill, reserving **6 full-tile slots every run** for open process experiments plus 3 PCM tiles), **12 empty full-tile slots ride through the fab free every day** (`30` slots/day at 40% early fill). Because half and quarter tiles pack 2× and 4× per full slot, **1,000 packaged chips** take just **2.1 full slots** on **one daily shuttle** for a quarter tile (`$2.50/chip`), **4.4 slots** on **one shuttle** for a half tile (`$3.25/chip`), or **9.4 slots** across **1–2 daily shuttles** for a full tile (`$4.50/chip`). When an infill buyer books an entire shuttle's spare slots and wants twice the chips immediately, loading **10 wafers on that specific run** adds only **$0.43–$1.95/chip** in silicon cost with zero new masks.
3. **Priority queueing lets the same 85-tool line and single `Bay 0` SLX mask writer run 48–108 background 25-wafer production cassettes a year (`2,500 → 35,000+` chips) while 5-wafer prototypes lose only 0.8–2.3 days.** Three hundred sixty 3.3 V prototype shuttles (`18` new plates each) use **6,480 of one Mycronic SLX writer's 7,500 yearly plates**, leaving **1,020 spare plates (56 new 18-plate production reticles a year)** — while repeat cassettes pull stored plates from `Bay 1`'s nitrogen vault at **0 new plates**. At 48 background 25-wafer cassettes/yr, 5-wafer bare prototypes still return in **27.2 / 30.2 days** (`29.2 / 32.2 d` packaged COB) and 25-wafer production lots return in **45.2 / 52.0 days** packaged at **$1.34–$2.01/chip direct** (**$0.24/die** for consumer bare-KGD re-orders).
4. **Adding the production bridge adds $3.3–6.5M/yr in net contribution — enough to reach operating break-even at the low end of costs in Southeast Asia, but not at Pocatello, Idaho.** Earlier 85-tool budgets ([`used_tool_fab.py`](../models/used_tool_fab.py)) set production orders to zero because 50-wafer shuttles filled the whole fab. With 5-wafer prototype shuttles, daily infill plus 48–108 background 25-wafer cassettes lift full-cadence net contribution from **$21.0M/yr** (prototypes only, access-heavy mix) to **$24.3M/yr** (access mix + 48 cassettes) or **$29.5–31.7M/yr** (startup-led mix + 72–108 cassettes) — clearing Southeast Asia's **$21.7M/yr** low-end running cost with AI ([61–91 staff](fab-staffing.md#with-ai)) by **+$2.6–10.0M/yr**, and, with the startup-led mix, its **$26.8M/yr** 189-staff low end by **+$2.7–4.9M/yr**. Pocatello's low end with AI, **$36.8M/yr**, stays **$5.0M/yr** or more out of reach.

## The four rungs at a glance

| Rung & target order | Who uses it | How it runs in the 85-tool fab | Mask NRE | Typical packaged turnaround (`avg / p90`) | Customer price |
|---|---|---|---:|---:|---|
| **Rung 1: Fast Prototype**<br>*(1 or 20 COB modules, up to ~70 w/ add-on)* | Makers, classes, labs, startups proving first silicon | **5-wafer priority lot** (`first` at every tool) + smart KGD probe + `0.1"` castellated COB carrier (`21 × 51 mm`) | Included in slot | **28–30 / 31–33 d** | **$100** (1/40 slice)<br>**$500** (Quarter, 20 COB)<br>**$1,250** (Half, 20 COB)<br>**$2,500** (Full, 20 COB; **+$200** for all ~71 COB) |
| **Rung 2: Daily Shuttle Infill**<br>*(100 – 2,500 chips)* | Crowdfunding, beta pilots, first B2B shipments | Empty slots on daily **5-wafer** prototype shuttles *(or elastic **10-wafer** boost on infill-heavy shuttles)*; 44 mm SMT castellated reel or QFN-48 | **$0** | **29–31 / 32–35 d** | **$4.50/chip** (Full)<br>**$3.25/chip** (Half)<br>**$2.50/chip** (Quarter) |
| **Rung 3: Shared 25w Production**<br>*(2,500 – 10,000 chips)* | Startups scaling into 1k–10k/yr products | **Background 25-wafer cassette** (`15` copies/customer: 4 Full, 8 Half, or 16 Quarter designs sharing 1 SLX reticle) | **$518 – $2,070** *(included in unit price below)* | **45–48 / 52–57 d** | **$3.50/chip** (Full, ~8.0k chips)<br>**$2.50/chip** (Half, ~8.6k chips)<br>**$1.95/chip** (Quarter, ~8.9k chips) |
| **Rung 4: Dedicated 25w & Vault Re-Order**<br>*(10,000 – 145,000 chips/cassette, then partner foundry)* | Volume hardware, industrial & consumer COB products | **Background 25-wafer cassette** (`60` Full or `240` Quarter copies); repeat cassettes pull stored plates from `Bay 1` `N₂` vault | **$8,280** first run;<br>**$0** vault re-order | **45–54 / 52–65 d** | **$2.75 → $2.50/chip** (Full pkg)<br>**$1.55 → $1.45/chip** (Quarter pkg)<br>**$0.65/die** (Quarter bare KGD) |

---

## Rung 1: Why 5 wafers + 20 castellated COB modules is the right prototype unit

Our [die-size trade study](die-size-trade-study.md) fixed the full tile at **`3.48 × 3.48 mm`** (`3.56 mm` step pitch, `63` tiles/reticle, `26` shots/wafer), and our [sub-tile carrier study](subtile-carrier-plan.md) subdivided columns and rows along straight saw streets into **Half (`1.70 × 3.48 mm`)** and **Quarter (`1.70 × 1.70 mm`)** tiles wire-bonded onto a standardized **40-pin `0.1"` castellated COB module** ([`fab-walkthrough.md`](fab-walkthrough.md)).

Comparing 5-wafer / 20-COB prototype tiers against 10-wafer full-tile options at 70% paid fill (`42` paid full-slot equivalents per shuttle, `18` new 3.3 V plates at `$8,280`/run, bring-up yield `D₀ = 5 /cm²`, 6 seconds per die probed):

| Prototype offer | Wafers | Delivered units | Available KGD on run | Wafer prober hours / run | Direct cost / design | Price / design | Net contribution / full-tile slot |
|---|---:|---:|---:|---:|---:|---:|---:|
| **5w Full tile (`3.48×3.48 mm`) — 20 COB modules** | **5** | **20** | **77** | **2.5 h** | **$761** | **$2,500** | **+$1,739** |
| **5w Half tile (`1.70×3.48 mm`) — 20 COB modules** | **5** | **20** | **99** | **3.9 h** | **$531** | **$1,250** | **+$1,439** |
| **5w Quarter tile (`1.70×1.70 mm`) — 20 COB modules** | **5** | **20** | **113** | **7.0 h** | **$416** | **$500** | **+$338** |
| **5w Small slice (`1/40` full tile) — 1 COB + demo kit** | **5** | **1** | **77** | **4.8 h** | **$99** | **$100** | **+$40** |
| 5w Full tile + all-71 COB checkout upgrade (+$200) | 5 | 71 | 77 | 9.1 h | $853 | $2,700 | +$1,847 |
| 10w Full tile — all 149 bare dies (unpackaged baseline) | 10 | 149 | 153 | 18.2 h | $768 | $2,500 | +$1,732 |
| 10w Full tile — all 146 COB modules at $2,500 | 10 | 146 | 153 | 18.2 h | $1,046 | $2,500 | +$1,454 |

Three practical consequences jump out:

- **Ready-to-use hardware beats 149 loose bare dies at the exact same `$761–$768` direct cost:** A maker, university group, or three-person startup cannot wire-bond bare silicon, whereas 20 tested castellated modules plug straight into solderless breadboards on day one and reflow onto prototype PCBs. Any team that wants all ~71 working dies from its 5-wafer run mounted on COB can tick a **+$200 checkout upgrade** (`$92` extra foundry cost, raising net contribution to `+$1,847`/slot).
- **Smart KGD probing eliminates the single-prober bottleneck:** In [`fifty-chips-thirty-days.md`](fifty-chips-thirty-days.md), testing every die on a run took 13–24 hours on one prober. Stopping once 21 good dies are found (`20 / 0.97` COB yield) cuts full-tile probing to **2.5 hours per run** (7.0 hours even on an all-quarter-tile reticle) — freeing about a day of back-end queue time so 20-COB packaging adds ~2 net days outside the line instead of 3+.
- **Even two broken wafers do not trigger a re-run:** Losing 2 of the 5 wafers still leaves `~46` good full-tile dies (`~68` quarter-tile dies), more than twice the 21 KGD needed to ship all 20 COB modules on time.

---

## Rung 2: Daily 5-wafer shuttle infill (`100 – 2,500` chips, $0 NRE)

At 360 runs a year and 70% paid prototype fill (`42` of `60` customer slots sold), every daily 5-wafer shuttle still carries **18 unsold full-tile slots**. Reserving **6 full-tile slots on every shuttle (2,160 full tiles/yr)** for open process experiments ([`vision.md`](vision.md), [`first-experiment.md`](first-experiment.md)) leaves **12 empty full-tile slots every day** (`4,320` full-slot equivalents/yr; or **30 slots/day = `10,800`/yr** at 40% early fill).

Because the 18 mask plates and 5 wafers are already paid for and running anyway, filling an empty slot with a graduated customer's GDS costs **$0 in marginal masks, $0 in marginal wafers, and 0 extra cleanroom tool hours** — only wafer probing, volume SMT castellated-reel or strip QFN-48 packaging (`$1.10` per input KGD at `96%` yield), and `$120` batch shipping:

| Design tier | Copies / full slot | Good chips / full infill slot *(bring-up → mature)* | Full slots needed for **1,000 chips** *(mature)* | Incremental direct cost / chip *(bring-up → mature)* | Infill price / chip | Net fab contribution / full slot *(bring-up → mature)* | Extra silicon cost / chip for elastic **10-wafer boost** |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Full (`3.48×3.48 mm`)** | `1×` | **74 → 106** | **9.4 slots** *(1–2 daily runs)* | **$1.68 → $1.53** | **$4.50** | **+$208 → +$315** | +$1.95 |
| **Half (`1.70×3.48 mm`)** | `2×` | **189 → 228** | **4.4 slots** *(1 daily run)* | **$1.42 → $1.37** | **$3.25** | **+$346 → +$429** | +$0.90 |
| **Quarter (`1.70×1.70 mm`)** | `4×` | **434 → 477** | **2.1 slots** *(1 daily run)* | **$1.31 → $1.30** | **$2.50** | **+$516 → +$575** | +$0.43 |

- **1,000 chips in one month with zero NRE:** A hardware startup graduating from a Quarter or Half tile gets **1,000 packaged chips on a single daily 5-wafer shuttle** (`$2,500–$3,250` total bill, `$0` NRE); a Full-tile graduate gets 1,000 chips across 1–2 daily shuttles (`$4,500`).
- **Elastic 10-wafer boost when slots are tight:** If an infill buyer books all 12 empty slots on one shuttle (`~1,270` Full chips, `~2,740` Half chips, or `~5,720` Quarter chips) and wants double that batch on the same reticle, starting **10 wafers instead of 5** on that run adds `5 × ($450 + $45) = $2,475` (`+$0.43–$1.95/chip`) with zero extra mask plates.

---

## Rungs 3 & 4: Background 25-wafer production cassettes (`2,500 – 145,000` chips)

Above ~2,500 full-tile chips, dribbling across dozens of 5-wafer shuttles is slower and pricier than running a **full 25-wafer cassette** (`$12,375` wafer + saw cost, `$1,800` probe setup) in the background queue:

- **Rung 3 (Shared 25-wafer Production Reticle):** Four Full-tile graduates (`15` copies each = `60` tiles), eight Half-tile graduates (`15` half-copies each), or sixteen Quarter-tile graduates (`15` quarter-copies each) split one `$8,280` 18-plate in-house SLX mask set (`$518–$2,070` mask share per customer — folded straight into the per-chip price!). Every customer receives **~8,000–8,900 packaged chips** from one cassette.
- **Rung 4 (Dedicated 25-wafer Reticle & `Bay 1` `N₂`-Vault Re-Orders):** One product fills all `60` full tiles (`~31,800` packaged chips/cassette at mature yield) or `240` quarter tiles (`~143,000` packaged chips, or **`~147,500` tested bare KGD** at **`$0.24/die` direct** for consumer products with their own high-speed COB line). Once written, the 18 quartz plates sit in `Bay 1`'s nitrogen-purged reticle vault, so **repeat 25-wafer cassettes pay $0 mask cost and write 0 plates on `Bay 0`**.

| Production cassette option (mature yield) | Mask NRE / customer | Packaged chips / customer | Direct cost / chip | Suggested price / chip | Customer order total | Net fab contribution / 25w cassette |
|---|---:|---:|---:|---:|---:|---:|
| **Rung 3: Shared 25w (`4×` Full, 15 copies each)** | $2,070 *(incl.)* | **7,956** | **$2.01** | **$3.50** | $27,846 | **+$47,344** |
| **Rung 3: Shared 25w (`8×` Half, 15 copies each)** | $1,035 *(incl.)* | **8,564** | **$1.62** | **$2.50** | $21,410 | **+$60,078** |
| **Rung 3: Shared 25w (`16×` Quarter, 15 copies each)** | $518 *(incl.)* | **8,939** | **$1.45** | **$1.95** | $17,431 | **+$72,084** |
| **Rung 4a: Dedicated 25w Full (60 copies) — First run** | $8,280 *(incl.)* | **31,824** | **$1.97** | **$2.75** | $87,516 | **+$24,976** |
| **Rung 4b: Dedicated 25w Full (60 copies) — Vault re-order** | **$0** | **31,824** | **$1.71** | **$2.50** | $79,560 | **+$25,300** |
| **Rung 4a: Dedicated 25w Quarter (240 copies) — First run** | $8,280 *(incl.)* | **143,021** | **$1.39** | **$1.55** | $221,683 | **+$22,370** |
| **Rung 4b: Dedicated 25w Quarter (240 copies) — Vault re-order** | **$0** | **143,021** | **$1.34** | **$1.45** | $207,380 | **+$16,347** |
| **Rung 4c: Dedicated 25w Quarter bare KGD — Vault re-order** | **$0** | **147,490** *(bare)* | **$0.24** | **$0.65** | $95,868 | **+$59,775** |

### Does background production slow down 5-wafer prototypes or choke the mask writer?

Simulating **360 priority 5-wafer prototype shuttles a year** (`first` at every tool, so 5-wafer lots jump ahead of 25-wafer cassettes in every queue) alongside **0 to 144 background 25-wafer production cassettes a year** on our 85-tool line with shelf spares ([`fab_line_sim.py`](../models/fab_line_sim.py)):

| Background 25w cassettes / yr | Total customer wafers / yr | 5w prototype bare (`avg / p90`) | 5w prototype 20-COB smart-probed (`avg / p90`) | 25w production packaged (`avg / p90`) | Yearly SLX plates *(50% vault re-orders)* |
|---:|---:|---:|---:|---:|---:|
| **0** *(prototypes + infill only)* | 1,800 | **26.4 / 29.4 d** | **28.4 / 31.4 d** | — | 6,480 (`≤7,500` OK) |
| **24** *(2 / month)* | 2,400 | **26.8 / 29.9 d** | **28.8 / 31.9 d** | 42.8 / 48.2 d | 6,696 (`≤7,500` OK) |
| **48** *(~1 / week)* | 3,000 | **27.2 / 30.2 d** | **29.2 / 32.2 d** | 45.2 / 52.0 d | 6,912 (`≤7,500` OK) |
| **72** *(~1.4 / week)* | 3,600 | **27.8 / 30.8 d** | **29.8 / 32.8 d** | 48.1 / 56.8 d | 7,128 (`≤7,500` OK) |
| **108** *(~2 / week, 1-SLX ceiling)* | 4,500 | **28.5 / 31.7 d** | **30.5 / 33.7 d** | 53.7 / 65.2 d | 7,452 (`≤7,500` OK) |
| **144** *(partner handoff knee)* | 5,400 | 29.4 / 32.5 d | 31.4 / 34.5 d | 65.8 / 84.6 d | 7,776 (`>1 SLX`) |

*(Note: Monte Carlo means vary by `±0.2` days and `p90` by `±0.5` days across seeds.)*

Up to **72–108 background 25-wafer cassettes a year**, priority 5-wafer prototypes lose only **0.8–2.3 days**, background production lots finish in **7–9 weeks** (still twice as fast as typical commercial 200 mm low-volume lead times), and a **single Mycronic SLX mask writer** handles the entire plate load (`≤ 7,500` plates/yr) whenever half or more of background runs are `Bay 1` vault re-orders (up to **56 new production reticles/yr**). Past ~108 cassettes/yr, both the background queue and single-writer plate budget bend upward — marking the clean handoff point to a partner volume foundry.

---

## What the product ladder does to fab profitability and yearly support

We compare six operating stages against the 85-tool fab's annual running-cost ranges in **Southeast Asia** (`$26.8–47.1M/yr` at today's 189 staff; `$21.7–43.2M/yr` with AI, [`public_fab_budget.py`](../models/public_fab_budget.py)) and **Pocatello, Idaho** (`$54.0–74.4M/yr` at 189 US staff; `$36.8–61.1M/yr` with AI including mothballed excess halls and Idaho Power Schedule 19 electricity, [`eugene-and-brownfield-costs.md`](eugene-and-brownfield-costs.md)).

Two prototype reticle mixes are tested so public-access pricing is not hidden:
- **Access-heavy nonprofit mix:** `40%` of sold reticle area in `$2,500` Full tiles, `30%` in `$1,250` Half tiles, `20%` in `$500` Quarter tiles (sold near `$416` direct cost), and `10%` in `$100` Small student/maker slices (40 per tile, sold at `$1` over direct cost). Every shuttle also reserves **6 full-tile slots for free open process experiments**.
- **Startup-led mix:** `65%` Full tiles (`$2,500`), `25%` Half tiles (`$1,250`), `10%` Quarter tiles (`$500`), still reserving **6 free open-experiment full tiles on every shuttle**.

*(Positive numbers below mean **annual operating cash-flow surplus** before capital depreciation; negative numbers mean **annual public/philanthropic operating support required**, shown as `vs. low-end cost / vs. high-end cost`.)*

| Operating stage & customer mix | Total revenue | Prototype net | Production net | **Total net contribution** | vs. SE Asia **with AI** (`$21.7–43.2M`) | vs. SE Asia **today** (`$26.8–47.1M`) | vs. Pocatello **with AI** (`$36.8–61.1M`) |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Stage 1:** Early ramp (`120` runs/yr, `40%` fill, access mix + early infill) | $8.6M | $3.2M | $0.5M | **$3.7M** | −$18.0M / −$39.5M | −$23.1M / −$43.4M | −$33.0M / −$57.4M |
| **Stage 2:** Mid ramp (`240` runs/yr, `55%` fill, access mix + infill + `24` bg cassettes) | $25.0M | $10.2M | $2.1M | **$12.3M** | −$9.4M / −$30.8M | −$14.5M / −$34.8M | −$24.4M / −$48.8M |
| **Stage 3a:** Full `360` runs/yr, `70%` fill — **Prototypes ONLY** (access mix, `$0` prod) | $38.6M | $21.0M | $0.0M | **$21.0M** | −$0.7M / −$22.1M | −$5.8M / −$26.1M | −$15.7M / −$40.1M |
| **Stage 3b:** Full `360` runs/yr, `70%` fill — **Access mix + Infill + `48` bg cassettes** | $46.4M | $21.0M | $3.3M | **$24.3M** | **+$2.6M** / −$18.9M | −$2.5M / −$22.8M | −$12.5M / −$36.8M |
| **Stage 3c:** Full `360` runs/yr, `70%` fill — **Startup mix + Infill + `72` bg cassettes** | $47.6M | $25.2M | $4.3M | **$29.5M** | **+$7.8M** / −$13.7M | **+$2.7M** / −$17.6M | −$7.3M / −$31.6M |
| **Stage 3d:** Full `360` runs/yr, `70%` fill — **Startup mix + Infill + `108` bg cassettes** *(1-SLX max)* | $51.2M | $25.2M | $6.5M | **$31.7M** | **+$10.0M** / −$11.4M | **+$4.9M** / −$15.4M | −$5.0M / −$29.4M |

### What this tells us about sustainability

1. **Prototyping pays most of the fixed floor; the production ladder closes the last $3–6.5M/yr gap.** In an access-heavy nonprofit mix (`Stage 3a`), selling `$500` quarter tiles and `$100` student boards near cost leaves prototypes `$5.8M/yr` short of Southeast Asia's low-end 189-staff budget and `$0.7M/yr` short of the floor with AI. Monetizing the empty infill slots already riding on those 5-wafer shuttles plus 48–108 background 25-wafer cassettes adds **$3.3–6.5M/yr of high-margin contribution** without adding cleanroom tools or a second mask writer.
2. **Operating break-even is reachable in Southeast Asia at the low end of our cost range, but not in Pocatello, at the high end (`$43–61M/yr` with AI), or during Years 1–3.** Early ramp years (`Stages 1–2`) still need **$9–33M/yr** in operating support with AI (more at the high end of tool/facility upkeep), and capital to open (`$181–681M` with deep spares, [`spare-parts.md`](spare-parts.md)) still requires public or philanthropic grants. Treating the fab as public research infrastructure during build-out — with a credible path to self-funded operations once shuttles fill and graduates reorder — is far stronger than promising day-one commercial profit.
3. **Every `$500` quarter tile and `$100` student slice is protected by startup full/half tiles and repeat cassettes.** Rather than raising prices on students and hobbyists, the nonprofit covers its fixed floor when ~1 in 10 prototypes graduates into Rung 2 infill and Rungs 3–4 cassettes.

## Limits

- **`$1.50/module` COB carrier assembly and `$1.10/KGD` volume packaging are unquoted placeholders.** If small-lot 4-layer `21 × 51 mm` castellated carrier PCBs with ESD diodes, decoupling, and socket test cost `$3.50/module` instead of `$1.60`, a 20-module prototype adds `$38` in direct cost (`$761 → $799`, still minor at `$2,500`, though tighter on `$500` quarter tiles at `$416 → $454`). Getting three real PCB + wire-bond/glob-top quotes is an immediate homework item.
- **Demand at 360 runs/yr (`15,120` full-slot equivalents/yr) and `$2,500` pricing remain untested.** In our [first five-person `wafer.space` poll](maker-demand.md#a-first-very-small-poll), two of five respondents called `$2,500` too expensive (though `$500` quarter tiles and `$100` small boards were not listed).
- **Back-end `Bay 8` wire-bond and glob-top capacity scales with Rungs 2–4.** Bonding 840 prototype modules/day fits one automated wire-bonder cell (`Kulicke & Soffa 8090`, [`fab-walkthrough.md`](fab-walkthrough.md)), whereas packaging 1.5–3M production chips/yr across Rungs 2–4 (`4,000–8,000` chips/day) will either require 3–5 parallel wire bonders in `Bay 8` (~`$150–400k` used) or subcontracting volume QFN-48 / SMT-reel assembly to an OSAT once designs graduate past Rung 1.
- **3.3 V-only plate count (`18` new plates).** Mixed-voltage `1.8–10 V` runs need 21–24 plates ([`process-flow.md`](process-flow.md)), which would use `7,560–8,640` plates/yr at 360 runs and require a second SLX mask writer (`+$7–10M` capex, `+$2.8M/yr` opex) before adding new Rung 3/4 production reticles.

## Run it

```bash
python3 models/product_ladder.py
python3 models/product_ladder.py --json
```
