# AI Instrumentation & Control-Plane Modernization in a Legacy 200 mm Fab

> **Status: Draft / Technical Research Memo**

A key strategic question for Universal Foundries is what becomes possible when you acquire an existing mature-node 200 mm fab and instrument it aggressively with modern sensors and AI — including whether you can **replace** legacy manufacturing control systems (MES, APC, R2R, FDC, dispatching) for tighter integration and closed-loop optimization.

The short engineering answer: **yes on aggressive sensor retrofits, facility optimization, and an AI-native data/control plane — via a strangler-fig overlay, not a day-one "big-bang" MES rip-and-replace.**

---

## 1. Maturity Triage: What Works Today vs. Frontier vs. High-Risk

| Tier | Capabilities | Recommended Posture for an Acquired 200 mm Fab |
|---|---|---|
| **Proven in Production Today** | • Non-invasive aftermarket tool sensors (OES, RF V/I probes, foreline RGAs, vacuum-pump vibration/MCSA)<br>• Edge protocol gateways (RS-232/SECS-I → HSMS/GEM; PLC/OPC-UA taps; non-intrusive KVM+OCR for "blind" tools)<br>• Dual-streaming telemetry into an on-prem Unified Namespace (MQTT/Kafka + time-series DB)<br>• Sub-fab vacuum-pump PdM & AI supervisory cleanroom HVAC / chiller / UPW optimization<br>• Multivariate FDC, EWMA/ML R2R, targeted Virtual Metrology (VM), and brownfield bay/tool-load AMHS retrofits | **Deploy in Phase 1–2.** Immediate OPEX/yield ROI, zero WIP disruption, and no customer PCNs while read-only or advisory. |
| **Cutting-Edge (2024–2026 Pilots & Leading-Edge Rollouts)** | • "Human-first, computer-last" Bayesian recipe optimization (Lam Research, *Nature* 2023 — 50% experimental cost-to-target reduction)<br>• Graph Attention Network (GAT) Virtual Metrology (Intel Foundry et al., 2026)<br>• Evolution Strategies / Event-Driven RL fab dispatching & congestion-aware MCS routing (Infineon et al., 2025; Yeganeh et al., 2026; Yin et al., 2026)<br>• SEMI EDA / Interface A Freeze 3 (SEMI E179: HTTP/2 + gRPC + Protobuf)<br>• Cleanroom maintenance cobots & LLM/knowledge-graph root-cause copilots | **Deploy selectively in Phase 2–3.** Apply Bayesian recipe tuning to the open-research track and new-process bring-up first; shadow-test RL dispatchers against a calibrated fab digital twin before granting dispatch authority. |
| **Impractical / High-Risk (Do Not Do)** | • Day-one big-bang rip-and-replace of a live legacy 200 mm MES<br>• Allowing non-deterministic AI models to bypass hardwired PLC / EMO safety interlocks<br>• Unbounded autonomous recipe rewriting on qualified commercial/automotive (IATF 16949) production lots without PCN/PPAP<br>• Dropping a generic open-source discrete-manufacturing MES in place of wafer genealogy / RMS | **Avoid.** Creates severe WIP-scrap and downtime risk, violates SEMI S2/E187, and risks breaching anchor customer qualification agreements. |

---

## 2. Legacy 200 mm Software & Tool-Connectivity Reality

### Legacy MES Monoliths
Operating 1990s–2010s 200 mm fabs typically run battle-tested monolithic MES stacks built for 24/7 zero-downtime re-entrant wafer tracking (500+ process steps, split/merge lots, reticle tracking, single-wafer genealogy):
- **PROMIS** (Applied SmartFactory; historically OpenVMS on VAX/Alpha, modernized builds on RHEL)
- **WorkStream** (historically Tandem NonStop / Guardian / TAL)
- **Applied Materials FactoryWorks**, **IBM SiView**, **Siemens Opcenter (Camstar)**, **Eyelit**, or **Critical Manufacturing**

Modifying these monoliths directly is hazardous because WIP sits in the line for weeks, decades of undocumented Equipment Automation Programs (EAPs) and custom scripts are tightly coupled to tool dispatch, and anchor customers audit unbroken lot/wafer genealogy.

### Heterogeneous Tool Protocols & Edge Bridging
A vintage 200 mm tool fleet spans multiple connectivity generations:
1. **Non-GEM ("blind") tools** (older wet benches, furnaces, ashers, DOS/OS2/WinNT controllers): bridge via read-only **PLC taps (Modbus/OPC-UA)** or **zero-touch KVM video splitters + edge OCR** capturing wafer IDs, recipe names, timers, and alarms without modifying the tool OS.
2. **SECS-I (RS-232) & HSMS/GEM (SEMI E4/E5/E30/E37):** Standard for control, alarms (`S5F1`), collection events (`S6F11`), and remote commands (`S2F41`), but bandwidth-limited (~0.5–2 Hz traces). Bridge with industrial edge gateways (commercial Cimetrix/PEER Group or open-source `secsgem` / `secs4net`) translating northbound to MQTT/Kafka/gRPC.
3. **High-Hz Side-Channel DAQ (Emulating EDA Freeze 3 / SEMI E179):** Because legacy SECS-I/HSMS cannot carry 10–100+ Hz multi-sensor traces, aftermarket physical sensors bypass the tool controller completely and stream into an edge DAQ/IPC time-synced with MES/GEM lot/wafer context.

---

## 3. Facility-Wide AI Instrumentation Opportunities

### Tool-Level Aftermarket Sensor Retrofits
Legacy 200 mm tools are generally out of OEM warranty (removing the strict OEM firmware/warranty lock-in common on 300 mm tools), making decoupled aftermarket sensing especially practical:
- **Optical Emission Spectroscopy (OES):** Fiber-optic probes on chamber viewports (e.g., Verity Instruments) for plasma endpoint detection, species drift, chamber-clean verification, and virtual etch-rate prediction.
- **RF V/I Impedance Probes:** Inline post-matchbox probes (e.g., Impedans Octiv, Bird) measuring $V$, $I$, phase $\Phi$, and harmonics to catch micro-arcing, matchbox wear, and plasma density drift invisible to generator power readings.
- **Residual Gas Analyzers (RGA):** Foreline/spare-flange mass specs (e.g., INFICON, MKS) detecting vacuum leaks, moisture/$\text{O}_2$, and seasoning state before wafers enter.
- **Inline / Integrated Optical Metrology & Pyrometry:** Non-contact wafer temperature sensing and scatterometry/ellipsometry (e.g., Nova, Onto, KLA) reducing queue-time metrology bottlenecks.
- **Vibration & Motor Current Signature Analysis (MCSA):** Accelerometers + clamp-on current transducers on dry/turbo vacuum pumps and wafer robots. *Production benchmark:* STMicroelectronics Catania + Edwards EdCentra cut unplanned vacuum-pump breakdowns from ~10/year to ~1.5/year with 2–4 weeks advance warning.
- **Cleanroom Particle & Airborne Molecular Contamination (AMC) Grids:** Continuous SEMI F21 monitoring (acids, bases, VOCs, dopants) feeding filter-change prediction and dynamic airflow control.

### Facility & Sub-Fab Optimization (Immediate OPEX Lever)
Utilities (cleanroom HVAC/FFUs/MAUs, chillers, UPW, exhaust, sub-fab pumps) represent **40%–50% of total fab electricity spend**. Deploying AI as a **supervisory layer above existing BMS/PLCs** (which keep hard ISO-class and safety bounds) delivers documented savings without touching wafer recipes:
- **Dynamic FFU/MAU cleanroom airflow control:** 15%–20% fan energy reduction with zero particle excursions.
- **Dual-temperature chiller staging (6–7 °C dehumidification vs. 15–18 °C dry coils):** ~12% chiller electricity reduction.
- **UPW RO pressure & condition-based membrane cleaning:** ~9% UPW pumping energy reduction.
- **Brownfield 200 mm AMHS & Dispatch:** Following the Bosch Reutlingen / Fabmatics playbook, localized robotic tool-loading cells, box-opening transfer units, and AMRs paired with AI advisory dispatch slash queue times without needing 300 mm ceiling OHT infrastructure.

---

## 4. Replacing vs. Wrapping Control Systems: The Strangler-Fig Architecture

> **Longer-term aim:** open control software on every tool, replaced one type at a time after wrapping. See [`agent-architecture.md`](agent-architecture.md).

No production-hardened pure open-source *semiconductor* MES exists today (generic open-source MES tools lack wafer genealogy, re-entrant split/merge, reticle tracking, and SEMI E10 state models). However, open-source edge and data-plane components (`secsgem`, `secs4net`, MQTT Sparkplug B / Kafka, TimescaleDB / ClickHouse, PyTorch / BoTorch, Ignition / Tulip HMIs) are mature.

The cleanest path to an **AI-native control plane** in an acquired 200 mm fab is a **strangler-fig overlay** that progressively decouples intelligence from the legacy MES monolith:

1. **Preserve the legacy MES as WIP system-of-record initially**, tapping it read-only (CDC + HSMS/edge proxies) into an on-prem Unified Namespace (UNS).
2. **Build all new intelligence on the AI-native plane** — FDC, PdM, yield/wafer-map analytics, Virtual Metrology, Bayesian experiment planning for the open-research track, and shadow-mode RL/Evolution-Strategies dispatching.
3. **Run open-track vs. commercial-track control asymmetrically:**
   - **Commercial anchor track (IATF 16949 / ISO 9001):** Strict change-control discipline. Read-only FDC/PdM/HVAC AI requires no customer PCN; closed-loop AI R2R or metrology deferral requires updated PFMEA, split-lot validation, and formal JEDEC JESD46 / ZVEI DeQuMa PCN (90–180 days notice) + PPAP only where ROI justifies it.
   - **Open-research track:** Built AI-native from day one — versioned experiment plans, Bayesian recipe optimization ("human-first, computer-last"), bounded tool parameter envelopes, and full high-Hz sensor traces published alongside electrical results.
4. **Retire legacy MES hardware/OS risk in Phase 3** by migrating core WIP/genealogy/RMS onto a modern API-first semiconductor MES (e.g., Critical Manufacturing, Eyelit, Siemens Opcenter) or clean microservices behind the already-validated edge gateway layer.

---

## 5. Non-Negotiable Safety, Cybersecurity & Qualification Rules

- **Hardwired Safety Always Wins (SEMI S2 / S8 / S10):** Hardwired EMO circuits and safety-rated PLCs retain absolute veto over gas, RF, vacuum, thermal, and robot actuators. Any added edge IPC, sensor tap, or viewport modification triggers a delta SEMI S10 risk assessment and S2/EHS review.
- **OT Air-Gapping & SEMI E187 Cybersecurity:** Legacy OS/2, WinNT/XP, or VxWorks tool controllers must never be exposed to IT/cloud networks. Edge gateways enforce SEMI E187 inside a segmented OT DMZ; closed-loop inference runs **on-premises** (local GPU cluster/edge IPC), never dependent on external cloud WAN links.
- **Deterministic Guardrails Around Every Agent Action:** Even in Phase 3 closed-loop APC/R2R, numeric min/max bounds and automatic open-loop fallback on sensor/confidence loss live in deterministic gateway/PLC code — never inside an LLM or neural policy.

---

## 6. Phased 48-Month Retrofit Roadmap

| Phase | Horizon | Focus | PCN / WIP Risk |
|---|---|---|---|
| **Phase 1: Instrument & Shadow** | Months 1–9 | SEMI E187 edge gateways + UNS data lake; vacuum-pump PdM; OES / RF V-I / RGA retrofits on bottleneck etch/CVD; supervisory AI on HVAC/chillers/UPW | **Zero** (read-only on process tools; 10–15% utility OPEX savings) |
| **Phase 2: Human-in-the-Loop AI** | Months 9–24 | Multivariate FDC auto-hold; shadow-mode Virtual Metrology; Bayesian recipe optimization on the **open-research track**; digital-twin + advisory RL/ES dispatch & localized 200 mm bay AMHS | **Low** (open track only; commercial anchor flows untouched) |
| **Phase 3: Bounded Autonomy & MES Modernization** | Months 24–48 | Phased strangler-fig migration off legacy OpenVMS/Tandem MES to API-first MES; bounded closed-loop VM+R2R (with formal PCN/PPAP on commercial lines where justified, or baked into new qualifications); SEMI EDA Freeze 3 on refreshed tools | **Managed** (parallel shadow validation + formal change control) |

---

## Primary References

- Kanarik et al. (Lam Research, 2023), *Human–machine collaboration for improving semiconductor process development*, **Nature** 616, 707–711 (`doi:10.1038/s41586-023-05773-7`)
- Stöckermann et al. (Infineon Technologies et al., May 2025), *Scalability of Reinforcement Learning Methods for Dispatching in Semiconductor Frontend Fabs*, `arXiv:2505.11135`
- Han et al. (Intel Foundry & ASU, June 2026), *Graph Attention-Based Virtual Metrology for Film Deposition Processes*, `arXiv:2606.00923`
- Yeganeh et al. (June 2026), *Event-Driven Reinforcement Learning Enables Long-Horizon Control in Semiconductor Fabrication*, `arXiv:2606.10705`
- Yin et al. (Aug 2026), *Learning-Assisted Congestion-Aware Route Scheduling for Semiconductor Fab Material Control Systems*, `arXiv:2608.30520`
- JobShopLab (June 2025), *A Production Scheduling Framework for Reinforcement Learning Under Real-World Constraints*, `arXiv:2506.13566`
- Standards: SEMI E4/E5/E30/E37 (SECS/GEM/HSMS), SEMI E120/E125/E132/E134/E179 (EDA Freeze 2/3), SEMI S2/S8/S10 (Safety), SEMI E187 (Fab Cybersecurity), JEDEC JESD46, ZVEI DeQuMa, IATF 16949.
- Open-source SECS/GEM libraries: `github.com/bparzella/secsgem`, `github.com/mkjeff/secs4net`.
