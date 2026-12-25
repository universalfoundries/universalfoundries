# Lean Heterogeneous Fab Strategy: Donated Tools, KGD-Tolerant MPW & Future Humanoid Tending

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [5-wafer runs on about 83 tools](fifty-chips-thirty-days.md).

> **Status: Draft / Strategic Architecture Memo**

Conventional semiconductor foundries optimize for **95%+ wafer yield** and **high-volume uniformity** (100,000+ wafers/month). That forces them into uniform, matched OEM tool fleets and $20M–$100M+ of rigid overhead wafer/cassette automation (OHT, standardized SMIF/FOUP EFEMs).

A **nonprofit, standardized-tile MPW foundry** serving long-tail, low-volume customers operates in a completely different optimization regime. Relaxing three conventional fab constraints simultaneously unlocks a radically lower-CapEx operating model:

---

## 1. Donated, Heterogeneous 200 mm Tools (Zero-CapEx Equipment Intake)

When IDMs (NXP, Microchip, TI, Infineon, onsemi, Renesas) retire 200 mm lines or consolidate sites, odd-lot vintage tools often have near-zero or negative net salvage value once rigging, decommissioning, and broker fees are subtracted.

> **Challenged in review (v2):** a reviewer with shuttle and PDK experience reports that tools normally reach the market when a failed foundry's creditors are recovering funds, not as donations. We have no named example of a donated 200 mm tool set yet. Until we do, read "donated" below as "acquired cheaply, possibly at auction", and see [`v2-disagreement-map.md`](v2-disagreement-map.md), row 8.

- **Why commercial fabs reject odd-lot tools:** A volume fab running 18 identical Applied Materials Centura chambers will not add one orphaned Lam or TEL chamber because it breaks recipe portability, spare-parts pooling, and automated load-port geometry.
- **Why a 501(c)(3) open foundry can accept them:**
  1. **Tax-deductible equipment donations** reduce upfront CapEx dramatically while giving donors a clean ESG/workforce/tax exit (see [`docs/governance.md`](governance.md)).
  2. **Software & AI unification replaces mechanical uniformity:** Instead of forcing identical hardware, every heterogeneous tool is wrapped with a standardized SEMI E187 edge gateway (SECS-I/HSMS, PLC tap, or zero-touch KVM+OCR) and aftermarket FDC sensors (OES, RF V/I, RGA, pump vibration) feeding one on-prem Unified Namespace (see [`docs/ai-instrumentation.md`](ai-instrumentation.md)). The AI control plane tracks each individual chamber's baseline drift and calibration offsets explicitly.
  3. **Selective spares discipline:** Even with donated gear, maintain a realistic spares/refurb budget and prefer tool families with strong third-party ISP/refurbisher ecosystems (or accept paired "donor chassis" units for parts).

### Bringing old equipment back to life

If tools are not donated, reviving them is another way to get them cheaply. A machine that no longer runs is worth less to others than to a team that can fix it.

- **What we would do:** replace obsolete computers and control software with open versions ([`agent-architecture.md`](agent-architecture.md)), add sensors, and publish repair guides, drawings of replacement parts and test results.
- **How AI helps:** reading old manuals and circuit diagrams, working out undocumented signals, writing drivers and diagnosing faults.
- **Who else gains:** any lab or small fab with the same model.

**What software cannot fix:** worn vacuum parts, pumps, power supplies, lenses and contamination from earlier use. Restarting a whole idle fab has typically taken 12–24 months and $30–100M ([`fab-deals-and-targets.md`](fab-deals-and-targets.md)), so tools that are still running are worth more than cold ones. We also compete with refurbishers and other fabs for good machines.

**The number to find:** the full cost and time to bring one dead tool back to its original specification, against the price of a refurbished one.

---

## 2. Skip Heavy Cassette/AMHS Automation — Stay Human-Ergonomic

In a low-wafer-volume, high-mix MPW fab (e.g., 200–2,000 WSPM rather than 30,000 WSPM), full overhead hoist transport (OHT) and tool-specific robotic EFEM unification are economically upside-down:
- **Zero bespoke AMHS CapEx:** Operating with open-cassette / SMIF-box manual transfers lets you install and swap heterogeneous donated tools in weeks instead of spending $20M–$50M+ retrofitting uniform load ports and ceiling tracks.
- **AI-guided human tending (Years 1–3):** Cleanroom operators wear/carry lightweight MES/AI dispatch tablets (with barcode/RFID cassette scanning) that optimize lot routing, Q-time limits, and tool loading across mismatched bays while capturing structured operational telemetry.

---

## 3. The KGD-Tolerant MPW Yield Advantage

Why do commodity fabs spend tens of millions chasing the last 20–30 percentage points of wafer yield? Because at $0.50/die and 10M-unit orders, 40% yield destroys unit cost and violates automotive zero-defect reliability tails.

**Long-tail MPW flips the math completely:**
- Because 200 mm furnaces, wet benches, and batch tools are physically designed around **25-wafer cassettes** (half-cassettes just force dummy filler wafers anyway), standardizing on **one full 25-wafer cassette per shuttle** — or **two cassettes (50 wafers)** for early ramp / aggressive process splits — costs very little extra in marginal silicon (~$11.2k internal marginal wafer cost for 25 wafers; photomasks drive the dominant shuttle cost) while printing **650 raw dies per `3.48 × 3.48 mm` tile** (1,300 on 50 wafers; 26 scanner shots per wafer).
- Most long-tail prototype, academic, startup, and low-volume specialty customers need **10 to 100 working chips** — not 1,000.

| Electrical Yield | 1 Full Cassette (25w, 650 raw) | 2 Cassettes (50w, 1,300 raw) | Fulfills 50-Chip Order? | Fulfills 100-Chip Order? |
|---:|---:|---:|---|---|
| **80%** *(mature volume fab)* | 520 | 1,040 | Yes (10.4× surplus) | Yes (5.2× surplus) |
| **50%** *(lean heterogeneous fab)* | 325 | 650 | Yes (6.5× surplus) | Yes (3.3× surplus) |
| **35%** *(early ramp / donated tools)* | 227 | 455 | Yes (4.5× surplus) | Yes (2.3× surplus) |
| **20%** *(aggressive R&D / early bring-up)* | 130 | 260 | Yes (2.6× surplus) | Yes (1.3× surplus) |
| **10%** *(experimental floor)* | 65 | 130 | Yes (1.3× surplus) | On 2 cassettes (1.3× surplus) |
| **5%** *(extreme novel process)* | 32 | 65 | On 2 cassettes (1.3× surplus) | No — needs 4 cassettes |

> **Challenged in review (v2):** the "not 1,000" in the bullet above is the assumption a reviewer disputes most. They see the growth in ~1,000-part orders at about $1 a part, on processes yielding above 90%, with self-test in the chip instead of wafer probe. At 1,000 chips the table above stops working in the fab's favour: 50% yield needs four cassettes for one tile. [`cost-per-die.md`](cost-per-die.md) §5 prices that order with and without probe; [`v2-disagreement-map.md`](v2-disagreement-map.md) rows 1, 3 and 4 hold both positions.

### Turning Lower Yield Into a Strength via Automated KGD Selection
Living comfortably at **30%–60% yield** while still delighting customers requires shifting investment from *heroic zero-particle fab perfection* to **world-class automated wafer probe & Known-Good-Die (KGD) selection**:

1. **Standardized Tile Test Harness:** Because every tile shares a fixed padring footprint, power-rail layout, and optional JTAG/scan/BIST wrapper, **one shared automated wafer prober + standardized probe card** can test every customer design across the entire wafer without bespoke probe-card NRE.
2. **Automated KGD Binning & Pick-and-Place:** Test results generate a wafer-level KGD map (KLARF/STDF) driving an automated die sorter that picks **only verified working dies** into each customer's waffle pack or standard QFN/QFP package. Customers receive 100% tested working chips regardless of whether raw wafer yield was 40% or 85%.
3. **Defect Maps Feed the Self-Improving Foundry:** Paradoxically, a 40%–60% yield fab with full wafer-level KGD mapping + tool-history provenance produces *far richer spatial failure data* than a 98% yield fab — letting AI root-cause analytics rapidly pinpoint which vintage chamber, pump, or cleanroom zone is shedding particles and drive yield steadily upward over time.

### Honest Engineering Guardrail: Random Particles vs. Parametric & Latent Reliability
- **Random particle yield loss (acceptable for KGD MPW):** A localized particle kills die `(x, y)` cleanly; automated wafer probe rejects that die and ships good neighbors.
- **Systematic parametric failures (NOT acceptable):** Gate-oxide thickness, threshold voltage ($V_{th}$), and lithography CD/overlay must still hit spec across the wafer — otherwise *zero* dies work! That is why critical litho/metrology/mask specs (see [`docs/mask-shop.md`](mask-shop.md)) cannot be compromised even when particle yield targets are relaxed.
- **Latent reliability / infant mortality:** Higher particle density correlates with higher latent-defect risk (dies that pass room-temp test but fail early in field use). Mitigate via **automated $I_{DDQ}$ leakage screening, elevated-voltage/temperature burn-in options**, and **explicit quality-tier labeling** (*Prototype KGD* and *Screened Commercial KGD* — explicitly *not* safety-critical automotive AEC-Q100 until a line is independently qualified).

---

## 4. Year 3–5 Horizon: Cleanroom Humanoid Robots for Heterogeneous Tool Tending

Keeping the fab **human-ergonomic** rather than pouring CapEx into rigid 1990s-style mechanical AMHS creates a natural upgrade path as general-purpose **humanoid (or bimanual mobile-manipulator) robots** mature over the next 3–5 years:

- **Why humanoids fit a donated heterogeneous fab uniquely well:** Traditional fab automation fails on mismatched legacy tools because every machine has different load-port heights, manual door latches, button panels, and open-cassette grips. General-purpose humanoids are built explicitly to operate unmodified human-ergonomic environments.
- **Cleanroom engineering requirements to plan for:**
  - *Particle & ESD hygiene:* Standard factory humanoids shed particles from gearboxes and joints. Cleanroom deployment requires **sealed/low-outgassing joints, cleanroom shrouding/gaiters, ESD-dissipative grippers/chassis, and smooth low-turbulence motion** — far easier to qualify in a KGD-tolerant **ISO Class 5–6** 180 nm bay than an ISO Class 2–3 leading-edge fab.
  - *Safety & deterministic control:* Robots take high-level cassette-transfer dispatch orders from the AI MES/Unified Namespace while hardware force-limiting (ISO 10218 / ISO/TS 15066) and tool SEMI S2 interlocks remain hardwired and independent.
- **Could we move faster than others?** Large chipmakers have already started. Samsung was [reported in November 2026](https://en.sedaily.com/finance/2026/11/08/robots-take-over-photoresist-swaps-wafer-tests-at-korean) to be testing two-armed humanoids, on wheels and on legs, for swapping photoresist containers, and is considering them for older wafer-cleaning equipment. They have more money and robotics staff than we will. Our possible advantages are narrower:
  - *Cheaper mistakes:* a dropped 200 mm prototype wafer costs far less than one from a leading-edge line.
  - *Fewer approvals:* no large customer has to sign off a change on the open research line.
  - *Tools that talk:* with our own control software, a robot can ask a tool for its state instead of reading its screen.
  - *Shared learning:* published tasks, data and failures could attract robot makers who need a real fab to test in.
- **A robot must earn its place.** At our volumes, a person or a simple cart may be cheaper for years. The first use should be night shifts, where a waiting cassette adds directly to turnaround.
- **It can be tested early:** a mock-up bay with one old tool and dummy wafers needs no cleanroom.
- **Staged adoption (no day-one dependency):**
  - **Years 1–3:** Human operators + AI dispatch tablets run the floor, standardizing cassette barcodes, tool-loading SOPs, and physical bay clearances — and recording clean operational task traces.
  - **Years 3–5:** Introduce cleanroom-shrouded mobile manipulators / humanoids first on **repetitive night-shift cassette shuttling and furnace/wet-bench tending**, then expand to multi-bay tool loading as reliability and cleanroom particle ratings prove out.
