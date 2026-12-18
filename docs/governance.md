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
- What legal structure best allows a single governance framework to start with **hosted multi-lab shuttles** in Year 1 and later hold or partner with a **sovereign-backed or acquired physical fab** without a painful reorganization?
- How should an **ATS / sponsored-R&D revenue tier** (modeled on SkyWater's TaaS business) be governed alongside the open-research track so industrial NRE revenue cross-subsidizes open runs without compromising sponsor non-veto rules?
