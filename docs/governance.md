# Governance, Access & Sovereign Funding Models

> **Status: Draft / Exploratory** (Not legal or tax advice.)

## Core Governance Question

**Who decides what the fab makes, how scarce tool time is allocated, and what gets published?**

A foundry that accepts external money — whether from commercial wafer buyers, philanthropic donors, or national governments — faces constant pressure to privatize capacity or restrict publication. Governance has to protect the open-science mission by design.

## Core Principles

1. **Multi-stakeholder board with community and staff seats.** Users/researchers and fab operating staff elect dedicated seats alongside independent directors. Sponsors and anchor customers can fund runs or buy commercial capacity without acquiring a veto over open-track publication.
2. **Transparent access and pricing.** Publish selection criteria, scheduling rules, itemized run pricing (masks, wafer processing, metrology/testing), and clear reporting of who received subsidized slots and why.
3. **Open licenses with upfront IP hygiene.** Collective process recipes, test structures, and characterization datasets release under open licenses permitting reuse and modification. Any third-party PDK or tool-vendor restriction must be flagged *before* a project is accepted.
4. **Separation of commercial and open-research tracks.** Commercial anchor customers may run proprietary designs on standard baseline flows to keep the fab financially viable, while the reserved open-research track operates under strict public-release rules.

## Preferred Structure: Nonprofit Parent + Wholly Owned Taxable Subsidiary

> Reviewers of v1 proposed three alternatives: a joint venture with a separate operating company, a member consortium, and a for-profit purchase. [`ownership-and-early-loading.md`](ownership-and-early-loading.md) compares all four, explains why this draft still prefers the structure below, and says what would change that.

To serve **for-profit commercial customers** (proprietary MPW tiles, small-batch graduation reorders, anchor wafer supply agreements, and commercial ATS/NRE) *without* jeopardizing charitable tax-exempt status or triggering excessive Unrelated Business Income Tax (UBIT), a clean two-entity architecture (analogous to public-interest foundation + operating-subsidiary structures) separates mission from commercial commerce:

- **Nonprofit Parent (e.g., 501(c)(3) Scientific/Educational Foundation or European Equivalent):**
  - Holds the public-interest charter, open PDKs, published process recipes, open-source EDA/fab-automation software, and community/staff board governance.
  - Operates the **exempt mission tracks:** open-access published MPW runs, university/independent researcher subsidies, open process-variation experiments, workforce training/fellowships, and automated self-improvement experiment slots.
  - Receives philanthropic grants, public R&D awards, and **tax-deductible surplus equipment/facility donations** from IDMs retiring mature 200 mm and mask-shop tools.
- **Wholly Owned Taxable Operating Subsidiary (C-Corp / PBC):**
  - Contracts directly with **for-profit customers** for confidential/proprietary MPW tiles, small-batch graduation production lots, anchor commercial WSAs, and proprietary NRE.
  - Pays standard corporate tax on commercial profits and flows net dividends/royalties upward to cross-subsidize the nonprofit parent's open-access research and subsidized researcher slots.
  - Operates under a binding **capacity-reservation and non-veto covenant** with the nonprofit parent so commercial demand cannot crowd out open-track shuttle cadence or block publication of collective process research.

### Why Nonprofit Status Directly Improves Fab TCO & Recruiting
Beyond governance alignment, a credible public-interest nonprofit mission creates tangible operating-model advantages over a conventional venture-backed foundry:
1. **Equipment & Facility Donations:** IDMs retiring 200 mm tools, mask writers, metrology, or cleanroom shells often face negative net salvage value (decommissioning/scrapping costs). Donating usable equipment to a qualified scientific/educational nonprofit offers a charitable tax deduction and workforce goodwill, reducing upfront CapEx.
2. **Open-Source & Veteran-Engineer Talent Leverage:** Attracts open-source software, AI, and EDA engineers motivated by open silicon — alongside senior/late-career fab process and equipment engineers who want to publish, modernize legacy tools, and mentor rather than work inside a closed corporate IDM — plus university visiting researchers and fellowships.
3. **Grant, Tax & Software Leverage:** Unlocks philanthropic science funding, public R&D grants, academic/nonprofit software and metrology licensing tiers, tax-exempt facility financing, and (for exempt educational/research real estate) local property-tax relief.

### Exploratory Capital Roadmap ($2M → $150M–$300M)

> **Update, 22 December 2026:** this roadmap describes our earlier plan to buy a fab. The current plan builds a smaller one from used tools, at a higher cost: see [`used-tool-fab.md`](used-tool-fab.md).

Unlike leading-edge greenfield fabs ($10B+), acquiring and modernizing an existing mature-node 200 mm facility with a captive automated mask shop and AI control plane fits inside a realistic **few-hundred-million-dollar** public-interest capital envelope:

| Phase | Indicative Envelope | Primary Uses of Funds | Natural Capital Sources |
|---|---:|---|---|
| **Phase 0–1: Launch & Proof** | **$2M – $5M** | Nonprofit + taxable subsidiary formation, standardized 3.48×3.48 mm QFN-48 tile & BIST spec, automated open-PDK tape-out CI/CD, first hosted 25-wafer MPW + process-experiment runs | Seed philanthropic grants, founding donors, shuttle participant fees |
| **Phase 2: Dedicated 200 mm Fab** | **$120M – $180M** | Existing 200 mm fab acquisition & environmental ring-fencing (~$70M–$100M precedent range), captive Mycronic SLX mask cell (~$12M), Phase 1–2 AI sensor/edge instrumentation (~$10M–$15M), 24-month operating & working-capital runway | Major philanthropy, sovereign / Chips Act FOAK R&D grants, 501(c)(3) equipment donations, anchor wafer supply contracts |
| **Phase 3: Sub-30-Day Scale & Network** | **$200M – $300M** *(cumulative)* | Weekly/daily 25-wafer shuttles (<30-day turnaround), automated KGD probe/sort & standard packaging lines, open process-fork library, overseas sovereign sister sites | Earned MPW/graduation cash flow (via taxable subsidiary) + multilateral/sovereign co-funding |

*(Exploratory nonprofit/public-infrastructure capital sizing for open discussion — not a securities offering or binding budget.)*

*(All entity, tax-exemption, UBIT, and transfer-pricing boundaries require review by qualified nonprofit tax counsel before incorporation.)*

## Entity & Funding Archetypes

| Structure | Strengths | Key Risks & Safeguards Needed |
|---|---|---|
| **Independent Nonprofit (e.g., US 501(c)(3) or European Foundation)** | Clean public-interest mission; eligible for philanthropic grants and university collaborations; naturally brand-neutral | Hard to raise $50M–$150M acquisition capital alone; UBIT / commercial-revenue limits if commercial wafer sales dominate (may require a wholly owned taxable operating subsidiary) |
| **Public-Interest Operating Co. + Nonprofit Mission Trust** | Separates commercial wafer production contracts (operating subsidiary) from open-research governance, IP stewardship, and grantmaking (nonprofit parent / golden share) | More complex legal/accounting setup; requires strict transfer-pricing and capacity-reservation covenants so commercial demand doesn't crowd out open runs |
| **Overseas / Sovereign Government-Backed Public R&D Fab** | Can fund full capex ($50M–$200M+) and multi-year operating subsidies that commercial markets won't finance; aligns with national semiconductor workforce and R&D mandates | **Export controls, nationality restrictions, and publication delays**; risk of political re-prioritization across election cycles |

## Specific Design Questions for Overseas / Government-Funded Models

Because sovereign or multilateral public funding (e.g., national chips programs, regional innovation ministries, or public research consortia outside the US) is one of the most realistic paths to financing a dedicated open foundry, several questions need explicit answers early:

1. **Technology-node sweet spot for open publication:** Planar mature-node CMOS (~100–180 nm on 200 mm wafers) sits well below leading-edge export-control thresholds in most jurisdictions, making broad international open publication far more feasible than FinFET/EUV nodes — *provided* specific controlled materials, radiation-hardening, or dual-use military payloads are kept strictly out of the open track.
2. **Fundamental research & open-data carve-outs:** Structure the open track so recipes and characterization data are published openly from inception, maximizing compatibility with academic "fundamental research" norms across jurisdictions.
3. **Dual-mandate alignment:** What do host governments need in return for funding a fab? Typically:
   - Local skilled jobs and fab-engineering workforce training,
   - Domestic university and startup access to physical silicon,
   - Local industrial anchor capacity for mature-node chips (automotive, power, sensors, medical, industrial).
   An open foundry that combines **reserved local/commercial utility** with **globally open process R&D** can serve both mandates simultaneously.
4. **Sponsor non-veto covenant:** Even when a host government funds capex, the charter should define clear, pre-agreed boundaries (e.g., export-law compliance is mandatory; arbitrary commercial or political censorship of published open-track science is prohibited).

## Open Questions & Related Research

See [`docs/fab-deals-and-targets.md`](fab-deals-and-targets.md) for the late-2026 jurisdictional breakdown (including EU Chips Act Pillar 2 **First-of-a-Kind (FOAK)** State aid rules, South Korea's proposed $3.1B public-private mature-node foundry initiative, Malaysia's NSS/MIMOS ecosystem, Gulf sovereign LP co-investment + CFIUS friction, and CERCLA/PFAS liability ring-fencing).

Remaining governance design questions:
- Which ownership structure, and what founding-member purchase commitments, carry the fab through its loss-making years? See [`ownership-and-early-loading.md`](ownership-and-early-loading.md).
- What legal structure best allows a single governance framework to start with **hosted multi-lab shuttles** in Year 1 and later hold or partner with a **sovereign-backed or acquired physical fab** without a painful reorganization?
- How should an **ATS / sponsored-R&D revenue tier** (modeled on SkyWater's TaaS business) be governed alongside the open-research track so industrial NRE revenue cross-subsidizes open runs without compromising sponsor non-veto rules?
