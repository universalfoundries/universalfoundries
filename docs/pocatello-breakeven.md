# What It Takes to Break Even in Pocatello — and What Would Force Us Overseas

> **Status: Draft for critique (25 December 2026).** Decomposes the annual operating gap and opening-capital gap at [Pocatello, Idaho](pocatello-site.md) against [Kulim, Malaysia](malaysia-and-mexico.md) under our [61–91 person AI crew by role](fab-staffing.md#with-ai), tests discounted and donated 200 mm equipment, and sets explicit go/no-go thresholds for staying in the United States versus moving overseas, from [`models/pocatello_breakeven.py`](../models/pocatello_breakeven.py). Public sources and explicit assumptions only ([`SCOPE.md`](../SCOPE.md)); no fab engineer, tax lawyer, or Bannock County assessor has checked it.

**The question:** once we replace our old 19-person `10×` staffing guess with a realistic **61–91 person AI crew** (keeping tool-repair and gas-safety technicians on every shift), our default model puts Pocatello at **$36.8–$61.1M a year** to run — leaving even our strongest product-ladder sales case **$5.0M a year short at the low end and $29.4M short at the high end** ([`product-ladder.md`](product-ladder.md)). What would actually have to change to reach a break-even operating point in Idaho, how much do discounted or donated tools help, and if we ultimately have to go overseas, **what exact numbers will tell us Pocatello could not work?**

## What we found

1. **About $8.0–$9.3M a year of Pocatello's apparent deficit is coastal/big-fab benchmark padding, not Idaho reality.** Our default US budget inherits `$135,000` coastal fab pay and `$24.0–$39.3M/yr` of non-staff fixed cost backed out of a 5,000-wafer-a-month commercial US foundry (`+$8.7M/yr` above Southeast Asia before counting a single salary). Yet at 300–375 wafers a month, Pocatello's [Idaho Power Schedule 19](https://www.idahopower.com/accounts-service/understand-your-bill/pricing/idaho-pricing/business/schedule-19/) electricity (**7.1–7.5 ¢/kWh**) is **cheaper than Malaysia's 11.5 ¢/kWh industrial tariff** ([`malaysia-and-mexico.md`](malaysia-and-mexico.md)), [2025 Idaho Department of Labor OEWS wages for Pocatello](https://lmi.idaho.gov/wp-content/uploads/2025/08/Pocatello_ID_2025.pdf) put our role-weighted 61–91 crew at **$102–$119k loaded**, and [Idaho's cleanroom sales-tax exemption (§ 63-3622NN)](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH36/SECT63-3622NN/) plus 501(c)(3) / [county property-tax exemption (§ 63-602NN)](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH6/SECT63-602NN/) and subleasing the detached southeast warehouses bring Pocatello's bottom-up running cost down to **$27.5–$53.1M/yr** — leaving a **true structural US gap of +$6.1–$9.9M/yr** over Malaysia (`$21.4–$43.2M/yr`).
2. **Donated or discounted 200 mm tools cut opening capital by $15–$86M (making Pocatello cheaper to open than a new building in Malaysia), but barely move yearly running costs.** Keeping capital and yearly costs strictly separate: 80% donated US IDM wafer tools and donor carcasses cut Pocatello's opening budget (including [deep spares](spare-parts.md)) from **$209–$688M** to **$194–$640M** (**−$15–$48M**), and if ~35% of tools (~30 machines) are still hooked up inside `Fab 10` from receivership, skipping `$250–500k/tool` rigging and hookup drops opening to **$180–$602M** (**−$29–$86M**, below Malaysia's `$250–$779M` new-building cost). Because used tools are a small slice of capital and ongoing pump/laser/quartz rebuilds still cost cash, donated tools trim annual running cost by **at most $0.5–$1.4M/yr** (and we count **$0/yr** in our main operating table).
3. **At the low end of bottom-up Idaho costs ($27.5M/yr), Pocatello reaches operating break-even at 360 runs/yr and 70% fill — either on our current 10-wafer standard plan at $3,000 a full tile (+$3.2M/yr) or on the 5-wafer / 20-COB product ladder at $2,500–$3,000 (+$2.0–$11.1M/yr) — while keeping $500 quarter tiles, $100 student boards, and 2,160 free open-experiment tiles/yr untouched.** `$3,000` for a 30-day full tile is still less than a third of the `$9,750–$15,000` price of 4-to-9-month commercial 180/130 nm shuttles ([`ecosystem.md`](ecosystem.md)).
4. **Pocatello does NOT break even if demand stalls at mid-ramp (240 runs/yr, 55% fill: −$12 to −$41M/yr), if old tools force 189 staff (+$14.5–$15.0M/yr payroll penalty vs. Malaysia), if non-staff upkeep lands at the high end ($53.1M/yr), or if private investors require capital payback (+$23–$89M/yr).** Clearing the 91-staff high-end floor without raising student/maker prices would require **$14.6–$23.5M/yr in net margin from US research contracts** (such as DoE / Idaho National Laboratory, NSF, or NASA open-process awards) — an unproven revenue stream that exists only in the US, and whose absence would point us to Malaysia.

---

## 1. Separating Real US Costs From 5,000-WSPM Benchmark Padding

Why does our default model charge Pocatello **$36.8–$61.1M a year** against **$21.4–$43.2M a year** for a new building in Malaysia (`61` staff at the low end, `91` at the high end)? Putting every line side by side exposes two very different gaps:

| Annual operating cost bucket (`61` low / `91` high AI crew) | Malaysia (`new building`) | Pocatello (`default model`) | Pocatello (`bottom-up Idaho`) | Where the bottom-up Idaho figure comes from |
|---|---:|---:|---:|---|
| **Loaded pay per person** | $25–$40k | $135k | **$102–$119k** | [2025 Idaho Dept. of Labor OEWS for Pocatello MSA](https://lmi.idaho.gov/wp-content/uploads/2025/08/Pocatello_ID_2025.pdf) (`SOC 17-3023` electronics techs `$81.0k` mean / `$92.5k` 75th pct; `SOC 49-9041` mechanics `$65.5k` / `$78.3k`; `SOC 49-9021` HVAC/chillers `$54.5k`; `SOC 17-2112` engineers `$110.7k` / `$135.4k`) × ~1.32 benefits/shift load across the [61–91 role mix](fab-staffing.md#with-ai) |
| **Staff payroll (61–91 staff)** | $1.5–$3.6M | $8.2–$12.3M | **$6.2–$10.9M** | Saves **$2.0M/yr** (61 staff) to **$1.4M/yr** (91 staff at 75th-pct wages) versus coastal `$135k` |
| **Non-staff fab fixed (before grid Δ)** | $15.3–$30.5M | $24.0–$39.3M | **$17.2–$33.8M** | Default adds `+$8.7M/yr` from a 5,000-WSPM US foundry benchmark ([`economics-benchmarks.md`](economics-benchmarks.md)). Bottom-up keeps `+$2.2–$3.8M/yr` for higher US insurance, RCRA hazmat disposal, and vendor day rates, less `$0.25–$0.55M/yr` from [Idaho Code § 63-3622NN](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH36/SECT63-3622NN/) (6% cleanroom sales-tax exemption) |
| **Electric tariff Δ vs. US industrial ref** | +$0.6M to −$0.0M | −$0.3M to −$1.2M | **−$0.3M to −$1.2M** | Idaho Power Schedule 19 (**7.1–7.5 ¢/kWh**) saves **$0.8–$1.2M/yr** against Malaysia's TNB medium-voltage rate (**11.5 ¢/kWh**, [`malaysia-and-mexico.md`](malaysia-and-mexico.md)) at 19.3–30.7 GWh/yr |
| **Excess-shell carry (498,500 sq ft unused)** | $0 | $0.81–$1.83M | **$0.28–$0.68M** | 501(c)(3) / Bannock County [Idaho Code § 63-602NN](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH6/SECT63-602NN/) property-tax exemption + subleasing the 100,000 sq ft detached SE warehouses ([`eugene-and-brownfield-costs.md`](eugene-and-brownfield-costs.md)) |
| **Tool replacement ($2–5M) + open team ($2–4M)** | $4.0–$9.0M | $4.0–$9.0M | **$4.0–$9.0M** | Kept identical across all three columns so capital tool donations are not double-counted in opex |
| **Total annual running cost** | **$21.4–$43.2M** | **$36.8–$61.1M** | **$27.5–$53.1M** | **Removes $8.0–$9.3M/yr of benchmark padding; +$6.1–$9.9M/yr real US premium remains** |

**What this means:** Pocatello is genuinely more expensive to run than Malaysia — by **+$6.1–$9.9M a year** once both run a 61–91 person AI crew, almost entirely because US repair technicians earn `$102–$119k` loaded instead of `$25–$40k` and US liability/hazmat services cost more. That `$6–$10M/yr` gap is real, understandable, and small enough to test against concrete revenue and equipment levers.

---

## 2. Discounted & Donated Equipment: Big Opening Relief, Small Yearly Relief

Staying in the United States makes discounted or donated equipment **substantially easier to secure** than shipping 20-year-old tools overseas, for three concrete legal and logistical reasons:

1. **Zero export-control or foreign age-cap friction:** Transferring used 200 mm KrF scanners, high-current implanters, and plasma etchers from a retiring US IDM line (TI, Intel, NXP, onsemi, Analog Devices, Microchip) to a domestic 501(c)(3) in Idaho requires **no BIS EAR export license** and faces **no 5-year used-equipment import restriction** like Malaysia's DOE rule ([`malaysia-and-mexico.md#the-five-year-rule`](malaysia-and-mexico.md#the-five-year-rule)).
2. **Tax treatment differs sharply between old IDM tools and new OEM hardware:** Under [26 U.S.C. § 170(e)(4)](https://www.law.cornell.edu/uscode/text/26/170), C-corporations donating *newly manufactured* scientific research equipment (<2 years old, original use with the donee) get an enhanced deduction up to **2× cost basis** — **strictly provided the research takes place within the United States**. That helps us solicit OEM educational discounts or donations on new `Bay 0` mask/inspection subsystems, OES/RF sensor kits, and cleanroom robots. By contrast, 20-year-old used IDM wafer tools already have a **$0 depreciated tax basis**, so US IDMs donate or deep-discount them to avoid `$15–$50k/tool` decommissioning, rigging-out, storage, and auction fees while gaining open-PDK and workforce-training value.
3. **In-place tools inside `Fab 10` save the $250–$500k/tool hookup bill too:** As [`used-tool-fab.md`](used-tool-fab.md) showed, moving and hooking up 85 tools (`$21–$42M` before contingency) costs more than buying them (`$10–$32M`). If even a third of our 85 tools (~30 machines — wet benches, furnaces, tracks, metrology, scrubbers not pulled under Macquarie's lease order, [`pocatello-site.md`](pocatello-site.md)) remain installed inside `Fab 10`, we save purchase, rigging, and toxic-gas/exhaust hookup together.

Effect on Pocatello's opening budget (including [Strategy B donor carcasses & module pool](spare-parts.md), `$3.1–$9.6M` with contingency), keeping opening capital strictly separate from base annual operating cost:

| Equipment-sourcing tier at Pocatello (61–91 AI crew) | Opening budget *(w/ deep spares)* | Upfront capex saved vs. `E0` | Implied 10-yr capital charge `@ 5%` *(if unsubsidized)* | Optional yearly replacement-buy saving *(not counted below)* |
|---|---:|---:|---:|---:|
| **`E0`:** Full secondary-market price + deep spares | **$209–$688M** | $0 | $27.1–$89.1M/yr | $0 |
| **`E1`:** 50% liquidation/bulk discount on used tools & donors | **$202–$663M** | **−$7–$25M** | $26.2–$85.9M/yr | −$0.28–$0.70M/yr |
| **`E2`:** 80% donated US IDM wafer tools & donors *(pay refurb + hookup)* | **$194–$640M** | **−$15–$48M** | $25.1–$82.9M/yr | −$0.49–$1.23M/yr |
| **`E3`:** 35% tools intact in `Fab 10` + 80% donated rest + 25% `§170(e)(4)` OEM | **$180–$602M** | **−$29–$86M** | $23.3–$78.0M/yr | −$0.56–$1.40M/yr |

Two lessons stand out:
- **`E2` and `E3` make Pocatello $56–$177M cheaper to open than a brand-new building in Malaysia (`$250–$779M`).**
- **Even nearly free tools leave $180–$602M to open.** Refurbishment, cleanroom recommissioning, gas/water systems, the `$12–$25M` mask shop, `$20–$50M` process qualification, contingency, and build-phase payroll still dominate. If private investors demanded a 5% 10-year return on that `$180–$602M` (`+$23–$78M/yr`), no open shuttle pricing could pay it — **opening capex still has to come from public/philanthropic grants in any country.**

---

## 3. Getting Closer to Operating Break-Even: Demand, Mix & Pricing Matrix

To avoid flattering Pocatello, the matrix below **caps prototype slot fill at 70%** (`42` of `60` customer slots sold, keeping **6 free open-experiment full tiles on every shuttle**), takes **$0 annual opex credit from donated tools**, and leaves **$0 of unproven R&D contracts** in the numbers. It shows **mid-demand (`240` runs/yr, `55%` fill)** alongside **full cadence (`360` runs/yr, `70%` fill)**, for **both** our **current 10-wafer standard baseline** ([`speed-curve.md`](speed-curve.md)) and the **5-wafer / 20-COB four-rung product ladder** ([`product-ladder.md`](product-ladder.md)), testing a **+20% price move on Full (`$2,500 → $3,000`) and Half (`$1,250 → $1,500`) tiles** while holding **`$500` Quarter tiles and `$100` Student boards fixed**:

| Demand, plan & full-tile price *(fill ≤ 70%; $500 Quarter & $100 Small unchanged)* | Annual net contribution | vs. Pocatello **default** (`$36.8–$61.1M`) | vs. Pocatello **bottom-up** (`$27.5–$53.1M`) | vs. Malaysia **new** (`$21.4–$43.2M`) |
|---|---:|---:|---:|---:|
| **Mid-demand:** `240` runs, `55%` fill, Access mix, `$2,500` Full + `24` bg | **$12.3M** | −$24.4M / −$48.8M | −$15.1M / −$40.8M | −$9.0M / −$30.8M |
| **Mid-demand:** `240` runs, `55%` fill, Access mix, `$3,000` Full + `24` bg | **$15.1M** | −$21.6M / −$46.0M | −$12.3M / −$38.0M | −$6.3M / −$28.1M |
| **Current 10w standard:** `360` runs, `70%` fill, Startup mix, `$2,500` Full (`0` bg) | **$23.8M** | −$12.9M / −$37.3M | −$3.6M / −$29.3M | **+$2.5M** / −$19.3M |
| **Current 10w standard:** `360` runs, `70%` fill, Startup mix, `$3,000` Full (`0` bg) | **$30.6M** | −$6.1M / −$30.5M | **+$3.2M** / −$22.5M | **+$9.3M** / −$12.5M |
| **5w/20-COB ladder:** `360` runs, `70%` fill, Access mix, `$2,500` Full + `48` bg | **$24.3M** | −$12.5M / −$36.8M | −$3.2M / −$28.8M | **+$2.9M** / −$18.9M |
| **5w/20-COB ladder:** `360` runs, `70%` fill, Access mix, `$3,000` Full + `48` bg | **$29.6M** | −$7.2M / −$31.5M | **+$2.1M** / −$23.5M | **+$8.2M** / −$13.6M |
| **5w/20-COB ladder:** `360` runs, `70%` fill, Startup mix, `$2,500` Full + `72` bg | **$29.5M** | −$7.3M / −$31.6M | **+$2.0M** / −$23.6M | **+$8.1M** / −$13.7M |
| **5w/20-COB ladder:** `360` runs, `70%` fill, Startup mix, `$2,500` Full + `108` bg | **$31.7M** | −$5.0M / −$29.4M | **+$4.3M** / −$21.4M | **+$10.4M** / −$11.4M |
| **5w/20-COB ladder:** `360` runs, `70%` fill, Startup mix, `$3,000` Full + `108` bg | **$38.5M** | **+$1.8M** / −$22.6M | **+$11.1M** / −$14.6M | **+$17.2M** / −$4.6M |

### What this table proves

1. **There is a real, non-magical low-end break-even path in Pocatello:** If bottom-up Idaho costs hold near the low end (`$27.5M/yr`, 61 staff), Pocatello runs **+$2.0M to +$4.3M/yr in the black at `$2,500`** on the startup-led product ladder, and **+$2.1M to +$11.1M/yr in the black at `$3,000`** across **every** full-cadence 360-run plan — **including the current 10-wafer standard baseline (`+$3.2M/yr`) and the access-heavy nonprofit mix (`+$2.1M/yr`)** — without touching `$500` Quarter tiles or `$100` Student boards. At `$3,000` Full + 108 background cassettes (`$38.5M` net), Pocatello even clears the unadjusted `$36.8M` default US benchmark (`+$1.8M/yr`), breaks even down to **256 runs/yr**, or absorbs up to **169 staff** before losing money.
2. **Neither Pocatello nor Malaysia breaks even at mid-demand (`240` runs/yr, `55%` fill) or at the high cost end (`$43–$53M/yr`) on shuttle sales alone.** If tool maintenance, specialty gases, and spare rebuilds land near the high end (`$53.1M/yr` bottom-up in Pocatello), shuttle and production-cassette revenue still leaves a **−$14.6M to −$23.5M/yr** gap even at `$3,000` Full.
3. **The US-only lever that could close the high-end gap (unproven):** Sitting on US soil 50 miles south of **Idaho National Laboratory (INL)** makes Pocatello eligible for domestic DoE, NSF, NASA, and university microelectronics research contracts (rad-hard-by-process splits, harsh-environment sensors, power/high-voltage modules, and reserved domestic fast-turn shuttles). SkyWater's commercial precedent earns tens of millions a year from similar "Technology-as-a-Service" contracts ([`economics-benchmarks.md`](economics-benchmarks.md)), **but we have zero committed contracts**, and any award that forbade open publication would violate [`governance.md`](governance.md). Treat US R&D contracts as the high-end upside test for Idaho, not money in the bank.

---

## 4. Why We Would Go Overseas: Six Falsifiable Go / No-Go Gates

If we ultimately conclude we cannot build in the United States and must go to Malaysia (or host inside a partner foundry), we will know **exactly which assumption broke**. These six measurable checks settle the US-vs.-overseas decision before we commit capital:

| Decision gate | What keeps Pocatello viable (Stay in US) | What breaks Pocatello and forces us overseas (Go to Malaysia / Partner) |
|---|---|---|
| **1. `Fab 10` condition & environmental liability** | Cleanroom, sub-fab, chillers, and UPW were laid up cleanly (<`$31M` restart), environmental Phase I/II ring-fences pre-2026 liability, and ≥20–30 usable tools or skids remain on site | Wet/unpurged decay, stripped switchgear, or unringfenced TCE/PFAS cleanup pushes facility restart past **`~$55–$65M`**, wiping out Pocatello's brownfield capex lead over a new Malaysian shell |
| **2. Shuttle demand volume** ([`demand-test.md`](demand-test.md)) | Phase-1 bought-wafer shuttles and waitlists show a credible ramp past **`260–335` runs/yr** (`11,000–14,000` paid full-slot equivalents/yr) | Steady-state demand plateaus at **`≤ 200–240` runs/yr** (`55%` fill), where Pocatello burns **`$12–$41M/yr`** — `$6–$10M/yr` worse than Malaysia every year |
| **3. `$2,500–$3,000` full-tile price acceptance** | Startup, university-grant, and commercial prototype buyers readily pay **`$3,000`** for 30-day packaged full tiles (~1/3 of commercial MPW prices), letting `$500` Quarter and `$100` Student tiers stay at cost | Demand collapses above `$2,000–$2,500` *and* >60% of reticle area goes to `$500`/`$100` access tiers, capping net contribution near `$21–$24M/yr` (viable at Malaysia's `$21.4M` low end, **−$3.5 to −$6.5M/yr** short in Pocatello) |
| **4. AI + repair crew headcount** ([`fab-staffing.md`](fab-staffing.md)) | Standardized chassis families, donor modules, and AI desk automation hold operating staff to **`61–91`** (or `≤ 120–165` if `$3,000` Full + low-end non-staff costs hold) | 25-year-old tools require **`180+` full-time staff** indefinitely. At `189` staff, Pocatello pays **+$14.5–$15.0M/yr more payroll** than Malaysia forever — swamping cheap Idaho power |
| **5. High-end upkeep vs. US open-R&D contracts** | Either non-staff upkeep stays near the **`$27.5M/yr`** bottom-up low end, **or** DoE/INL, NSF, NASA, and university programs fund **`$15–$24M/yr`** in open-published R&D runs | Upkeep lands near **`$53M+/yr`** (91 staff + heavy OEM laser/scanner service) **and** federal agencies refuse to fund open-published R&D (demanding proprietary/ITAR restrictions we must decline) |
| **6. Years 1–3 ramp-up bridge & capex grants** | Grants cover the `$180–$209M+` opening budget **plus** a pre-committed **`$45–$80M` 3-year operating reserve** before taking title to 554,000 sq ft | Funders offer partial capex or require commercial debt/equity payback (`+$23–$89M/yr`), leaving an under-funded 554k sq ft US plant exposed to the exact cash crunch that felled LA Semiconductor |

## Limits

- **Bottom-up non-staff US costs (`+$2.2–$3.8M/yr` above Asia) are still an engineering estimate, not vendor quotes.** Real quotes for semiconductor all-risk property insurance on 554,000 sq ft in Bannock County, RCRA solvent/fluoride waste hauling, ultra-pure bulk nitrogen/oxygen delivery in eastern Idaho, and ASML `PAS 5500` support are the only way to confirm whether `$27.5M/yr` is reachable.
- **Pocatello OEWS technician supply is thin.** The [2025 Pocatello MSA report](https://lmi.idaho.gov/wp-content/uploads/2025/08/Pocatello_ID_2025.pdf) counts only ~50 employed `SOC 17-3023` electronics technicians and ~50 `SOC 49-9041` industrial mechanics after LA Semiconductor's ~342-person spring 2026 layoff. Hiring 55–84 technicians in Pocatello means rehiring laid-off `Fab 10` alumni before they leave town and training new cohorts with Idaho State University next door; waiting two years could force relocation bonuses closer to `$135k` coastal pay.
- **501(c)(3) property-tax exemption on mixed shuttle sales needs Idaho tax-counsel review.** While [Idaho Code § 63-3622NN](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH36/SECT63-3622NN/) applies to for-profit and nonprofit cleanrooms alike, Bannock County property-tax exemption under `§ 63-602` / `§ 63-602NN` depends on how commercial prototype and production-cassette sales are structured between the 501(c)(3) and any taxable operating subsidiary ([`governance.md`](governance.md)).

## Run it

```bash
python3 models/pocatello_breakeven.py
python3 models/pocatello_breakeven.py --json
```
