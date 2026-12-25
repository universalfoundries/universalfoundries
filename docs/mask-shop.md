# Captive Automated 180 nm / 130 nm Photomask Shop: Physics, Automation & TCO

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [5-wafer runs on about 83 tools](fifty-chips-thirty-days.md).

> **Status: Technical Research Memo (December 2026).** Grounded in OEM specifications (Mycronic, Applied Materials/Etec, Heidelberg Instruments, KLA, SÜSS), ITRS optical lithography specs, secondary equipment benchmarks, and SPIE Photomask / BACUS literature.

For a standardized-tile MPW foundry ("the JLCPCB of semiconductors"), photomask cost and turnaround time (TAT) are the #1 unit-economics lever. At **180 nm–130 nm on 4×/5× steppers**, minimum mask features on a 6025 (6"×6"×0.25") chrome-on-quartz plate are **520–900 nm** — well inside optical laser pattern generator capability, eliminating the need for $30M+ leading-edge e-beam writers.

> **Could the mask shop come before the fab?** [`mask-shop-first.md`](mask-shop-first.md) compares our own masks on a rented line with buying everything and with owning a fab.

---

## 1. Key Technical & Economic Verdicts

| Question | Verdict |
|---|---|
| **Can cheap/older laser writers (Heidelberg DWL 4000 / VPG+) handle 180/130 nm CMOS?** | **No for critical layers.** Their registration/overlay (160–220 nm 3σ = 40–55 nm wafer error from the mask alone) and CDU (55–180 nm 3σ) blow the 180/130 nm CMOS budget (which requires ≤25–50 nm 3σ registration and ≤10–20 nm CDU). Usable only for coarse implant, well, pad, or passivation layers. |
| **Do two-pass physical "template" masks (pre-writing rings in downtime) save time/cost?** | **No — they fail both physics and economics.** Raster/SLM laser writers scan the entire active field regardless of pattern area (**0% write-time savings**). Latent-image storage fails on DUV CAR (post-exposure delay T-topping) and lacks chrome alignment marks on i-line DNQ. Pre-etching chrome + re-coating doubles process steps, adds a $250k–$600k spin-coater, hurts yield, and creates 30–60 nm stitch errors. |
| **What actually delivers the "template" win?** | **(1) Software pre-fractured templates** (cached static frame/scribe/ring/PCM MEBES/MIC jobdecks), **(2) Reusable frozen-layer masks** (permanent passivation/pad/seal-ring masks cut plates 15–25% in our early estimate, but only the pad plate, 1 of 27, carries over in our [current flow](process-flow.md); optional structured-ASIC frozen-FEOL tier cuts plates 50–70%), **(3) 4-in-1 Multi-Layer Masks (MLM)** (cuts plates ~70%, but fits only ~14 tiles instead of 63, so no saving per design), and **(4) Quartz blank reclamation** (cuts blank cost 30–60%). |
| **Older used writer (ALTA) vs. new solid-state (Mycronic SLX) on TCO?** | **Merchant wins below ~1,000 plates/yr** (unless used equipment is donated to the nonprofit + shared with fab litho). At **~1,300–1,750 plates/yr**, a **1-shift Mycronic SLX (4 FTEs) ties a 24/7 used ALTA (7 FTEs)** on full TCO (~$2,055/plate) while eliminating Ar-ion gas-laser obsolescence! Above **3,000 plates/yr**, a single SLX crushes multi-ALTA shops at **~$1,050/plate**. |
| **How does automation cut mask-shop cost?** | **Automated CI/CD MDP/fracturing** (-90% CAD labor), **AI Automatic Defect Classification (AI ADC)** on KLA/Lasertec D2DB scans (-80–95% manual defect review), and **algorithmic scrap-and-rewrite** (skip the $500k–$1.5M FIB/RAVE repair tool — rewriting a ~$385–$535 binary plate in 45 min is cheaper!). Total automated cell: **4 FTEs (1-shift)** or **7–8 FTEs (24/7)**. |

---

## 2. Mask Writer Specifications & Suitability (180 nm & 130 nm CMOS)

| System | Source & Scan | Min Feature (Mask) | CDU (3σ) | Reg / Overlay (3σ) | Write Time / Plate | Est. CapEx | CMOS Fit & Obsolescence Risk |
|---|---|---|---|---|---|---|---|
| **AMAT / Etec ALTA 3500 / 3700** | 364 nm Ar-ion gas laser, 32-beam raster | 450–500 nm | 15–25 nm | 25–35 nm | 60–120 min (2–4 pass) | $350k–$800k refurb *(+$150k donor chassis)* | **Good for 180 nm.** High risk: OEM EOL; Coherent large-frame Ar-ion tubes discontinued (2k–5k hr life = 1.5–3.5 rebuilds/yr 24/7); 30–45 kW draw. |
| **AMAT / Etec ALTA 4000 / 4300** | 257 nm FreD Ar-ion DUV, 32-beam raster | 260–350 nm | 10–15 nm | 20–25 nm | 90–210 min (4-pass) | $500k–$1.5M refurb | **Full 130 nm + Att-PSM.** Very high risk: scarce 257 nm FreD tubes + BBO crystals + CAR amine sensitivity. |
| **Mycronic SLX 1 / 2 / 3** | Solid-state 405/355 nm or 266 nm (SLX3) | 400–700 nm | 10–35 nm | 20–30 nm | **23–45 min** (1-pass); **85 min** (2-pass) | **$6.0M–$9.0M** new | **Gold-standard ALTA replacement.** >90% lower laser power (~6–10 kW total), >90% uptime, 6,500–8,500 plates/yr 24/7 capacity, zero obsolescence. |
| **Heidelberg VPG+ / DWL 4000** | 355/405 nm DPSS / diode | 500–750 nm | **55–180 nm** | **160–220 nm** | 20–330 min | $0.8M–$2.5M new | **Fails critical 180/130 nm CMOS specs.** Usable only for coarse implant, pad, passivation, or MEMS/packaging. |
| **Legacy 50 keV E-Beam** *(JEOL / NuFlare)* | VSB vector | <100–200 nm | <8–10 nm | <15–20 nm | 2–8 hrs (shot-dependent) | $0.5M–$2.0M used | Overkill for 180 nm; only needed at 130 nm if aggressive model-OPC/Alt-PSM exceeds 266 nm laser capability. |

---

## 3. Lean Automated Captive Mask-Shop BOM & Marginal Plate Cost

Buying **pre-coated** 6025 chrome-on-quartz blanks (from Hoya, AGC, Ulcoat, or Telic) eliminates an in-house resist spin-coater. Skipping FIB/RAVE repair in favor of **scrap-and-rewrite** eliminates another $0.5M–$1.5M tool and dedicated repair engineer.

### Equipment & Fit-Out CapEx
- **Lean Used ALTA Cell:** **$2.8M–$5.0M** (mid **$3.8M** — refurb ALTA + donor chassis, used Steag Hamatech/SÜSS develop/etch/clean track + optional used Tetra dry etch for 130 nm, used KLA 365/TeraScan D2DB inspection, used Leica LMS IPRO registration/CD, semi-auto pellicle mounter, MDP/AI-ADC compute cluster, co-located inside an existing 200 mm fab bay). *Note: as a 501(c)(3) nonprofit, retired ALTA/KLA/track tools are prime candidates for tax-deductible IDM donations.*
- **Hybrid New Mycronic SLX Cell (Best High-Volume Build):** **$10.5M–$14.0M** (mid **$12.0M** — new Mycronic SLX 2/3 paired with refurbished support track, inspection, metrology, and co-located cleanroom bay).

### Direct Marginal Cost per Shipped 6025 Plate
| Cost Component | 180 nm Binary (New Blank) | 180 nm Binary (Reclaimed Blank) | 130 nm Binary (Dry Etch) | 130 nm Att-PSM (MoSi) |
|---|---:|---:|---:|---:|
| Pre-coated 6025 blank | $280 | $140 *(30–60% savings, 1–3 cycles)* | $360 | $900 |
| 6025 pellicle | $160 | $160 | $200 | $250 |
| Chemicals, gases, DI water | $45 | $45 | $65 | $100 |
| Scrap-and-rewrite allowance (5–10%) | $50 | $40 | $65 | $150 |
| **Total Marginal Cost / Plate** | **~$535** | **~$385** | **~$690** | **~$1,400** |

---

## 4. Demand-Curve TCO Crossover: Merchant vs. Used ALTA vs. New Mycronic SLX

Full TCO per 180 nm binary plate (depreciation + PM/tubes/spares + facilities + 4 FTE 1-shift or 7 FTE 24/7 staffing + MDP software + marginal consumables):

| Demand Tier | Annual Volume (Plates/yr) | Merchant 180 nm (Std / Rush) | Merchant 130 nm Blended | Used ALTA Cell ($/plate) | Hybrid New SLX Cell ($/plate) | TCO Winner |
|---|---:|---:|---:|---:|---:|---|
| **12 shuttles/yr (4× MLM, ~14 tiles each)** | 84 | $1,600 / $2,400 | $3,000 | $23,407 | $32,653 | **Merchant** |
| **12 shuttles/yr (Full set)** | 300 | $1,600 / $2,400 | $3,000 | $6,950 | $9,510 | **Merchant** |
| **52 shuttles/yr (4× MLM, ~14 tiles each)** | 364 | $1,600 / $2,400 | $3,000 | $5,825 | $7,928 | **Merchant** |
| **52 shuttles/yr (Full set)** | 1,300 | $1,600 / $2,400 | $3,000 | **$2,581** *(24/7)* | **$2,587** *(1-shift!)* | **SLX 1-shift ties ALTA 24/7** & beats Merchant Rush / 130 nm |
| **250 shuttles/yr (4× MLM, ~14 tiles each)** | 1,750 | $1,600 / $2,400 | $3,000 | **$2,059** *(24/7)* | **$2,053** *(1-shift!)* | **SLX 1-shift beats ALTA 24/7** & beats Merchant Rush / 130 nm |
| **~120 shuttles/yr (Full set)** | 3,000 | $1,600 / $2,400 | $3,000 | **$1,430** *(1 ALTA maxed)* | **$1,633** *(24/7 SLX)* | Used ALTA edges on $/plate, but hits hard capacity ceiling |
| **250 shuttles/yr (Full set)** | 6,250 | $1,600 / $2,400 | $3,000 | **$1,166** *(2–3 ALTAs, high risk)* | **$1,049** *(1 SLX, 75% util)* | **New Mycronic SLX** wins on TCO, uptime, TAT & footprint |

**Key takeaway:** Because one Mycronic SLX is ~2.2× faster than an ALTA, it covers **up to ~1,850 plates/yr on a single shift (4 FTEs)** where an ALTA requires **24/7 staffing (7 FTEs)** plus frequent Ar-ion laser-tube rebuilds and 35 kW power. That labor and maintenance delta completely offsets the SLX's extra depreciation by **~1,300 plates/yr**.

**Recommended Phased Mask Strategy:**
1. **Phase 0–1 (below ~1,100–1,400 plates/yr):** Buy **full mask sets**, or 4-in-1 masks for a small pilot of up to about 13 designs, while building the automated KLayout/MDP pipeline and growing shuttle cadence. *(Corrected: this used to recommend 4-in-1 masks for every early shuttle, counting 63 tiles on a plate that fits about 14.)*
2. **Phase 2 (≥52 full-set shuttles/yr, >1,200 plates/yr):** Install a **single Mycronic SLX + refurbished support tools** inside the fab bay, running 1-shift initially and scaling smoothly to 24/7 (7,500+ plates/yr) with **AI ADC + scrap-and-rewrite + frozen reusable layers + quartz blank reclamation**.

---

## 5. Why Automating the Mask Shop Changes the Staffing Curve

1. **Deterministic CI/CD MDP & Fracturing (-90% CAD labor):** Fixed standardized tile grid + pre-fractured golden frame/scribe/PCM sub-cells → automated KLayout/OASIS intake → scripted CATS / Calibre MDP / BEAMER fracturing & software JDV in minutes.
2. **Deep-Learning AI Automatic Defect Classification (-80–95% operator review):** D2DB inspection on non-repeating MPW/MLM plates generates 50–500+ nuisance flags per plate. A CNN/ViT AI ADC model trained on KLA/Lasertec review patches + printability proxy auto-dispositions nuisance flags and routes genuine printable defects directly to **auto-scrap-and-rewrite**.
3. **Enclosed Automated Track + SMIF Handling (-50–65% operator touch):** Single enclosed track (Steag Hamatech ASP / SÜSS MaskTrack) + SMIF auto-loaders let **1 operator/shift** run the entire physical cell up to 3,000–6,000 plates/yr.

---

## 6. Closed-Loop Agentic Mask Optimization (OPC / ILT) Using Stepper Telemetry & Excess Shuttle Slots

Owning an in-house raster laser mask shop next door to our 248 nm KrF and 365 nm i-line scanners unlocks a second compounding advantage beyond 2-day turnaround: **agent-driven, scanner-calibrated Optical Proximity Correction (OPC) and Inverse Lithography Technology (ILT) trained continuously on excess ramp-up shuttle slots.**

1. **Why SLM Raster Writers Make Aggressive OPC Free of Write-Time Penalties:** On a vector variable-shaped e-beam writer, adding hammerheads, corner serifs, sub-resolution assist features (SRAFs), or smooth curvilinear ILT contours multiplies polygon/shot count and inflates merchant mask write times and prices. Because a **Mycronic SLX is a spatial-light-modulator (SLM) raster laser writer**, it scans the 6025 active field in **~35–45 minutes regardless of pattern density or contour curvature** (subject only to its ~400–520 nm 4× minimum mask feature / Mask Rule Check). Complex, agent-optimized mask shapes add **$0 in marginal write time or plate cost**.
2. **Turning Unsold Ramp-Up Slots into a High-Throughput Litho Calibration Loop:** While paid shuttle fill ramps from 15–40% toward steady state, every scheduled run carries dozens of unsold full, half, and quad tartan slots on wafers and masks that are already paid for. An open computational-lithography agent places structured calibration and A/B test tiles in those excess slots on every run:
   - **Per-scanner optical + resist + etch characterization:** Dense/isolated pitch sweeps, 2D line-end / T-junction / contact-hole arrays, aberration monitors, and Bossung focus-exposure verniers measured on our inline CD-SEMs and electrical Kelvin PCMs capture the real transfer function of *each individual* used KrF and i-line lens, PEB hotplate, and plasma etcher.
   - **Differentiable physics + learned residual fitting:** Agents fit an open differentiable forward model (Hopkins/SOCS partially coherent aerial-image kernel + learned neural resist-and-etch residual) to thousands of measured silicon contours per run, then solve the inverse problem (differentiable ILT / model-OPC) to propose mask pre-distortions that maximize depth-of-focus (DOF) and exposure latitude (EL).
   - **Sandboxed silicon A/B validation:** Candidate OPC/ILT rules run inside unsold emerald test slots first — never on customer tiles — until multi-lot Bossung process-window gains replicate cleanly.
3. **Three Concrete Payoffs for the Foundry:**
   - **Higher early yield on aged used scanners:** Pre-compensating lens flare, aberration drift, and iso-dense etch loading widens the 180 nm process window without buying newer lithography hardware.
   - **Offloading borderline layers from KrF (248 nm) to i-line (365 nm):** Aggressive model-OPC + SRAFs on mid-pitch metal and via layers lets cheaper, higher-uptime mercury-lamp i-line scanners carry layers that static rule decks force onto DUV KrF.
   - **Unlocking the 180 nm → 130 nm node shrink in house:** Pushing 248 nm KrF from 180 nm (k₁ ≈ 0.44) down to 130 nm (k₁ ≈ 0.34 at 0.68 NA) requires strong model-OPC / Att-PSM — normally gated behind million-dollar proprietary EDA OPC licenses. Building and publishing an open, silicon-calibrated OPC/ILT stack using our own excess ramp-up slots removes that software wall for us and for the entire open-silicon community.
