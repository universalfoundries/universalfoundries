# Agent-Native Fab Control Plane Architecture

> **Status: Draft / Exploratory**

## Design Goal

Make semiconductor process experimentation **versioned, API-driven, and closed-loop** so AI agents can accelerate experiment design, execution coordination, and characterization — **without** giving software authority to bypass physical safety, tool protection, or human engineering sign-off.

## Separation of Authority

A safe agent-native fab splits responsibility across four distinct layers:

| Layer | Actor | Authority | Hard Boundary |
|---|---|---|---|
| **1. Experiment Proposal** | Researcher + Planning Agent | Proposes reticle layout, wafer split table, target parameters, and predicted electrical/metrology outcomes | Read-only against fab state; cannot queue lots or touch tools |
| **2. Engineering Approval** | Process Integration Engineer | Reviews recipe versions, contamination/material compatibility, thermal budget, and numeric operating envelopes; signs an immutable plan hash | Approves **bounds**, not open-ended tool access |
| **3. Execution Gatekeeper** | Fab Control Software (MES / APC / SECS-GEM Gateway) | Translates approved steps into bounded tool calls; validates every parameter against the signed envelope and logs immutable wafer telemetry | Cannot override equipment PLC interlocks or unapproved recipes |
| **4. Physical Safety & Halt** | Independent Equipment Interlocks + Cleanroom Operators | Hardware interlocks (gas, vacuum, RF, temperature, E-stop) and operator halt controls | Completely air-gapped from agent software; always wins |

## Experiment Lifecycle

### 1. Before the Run — Versioned Plan & Prediction
- A researcher (or agent) commits a structured experiment specification:
  - Target baseline process revision (Git-like immutable hash)
  - Proposed single-step or multi-split delta (wafer-to-condition mapping, repeats, control wafers)
  - Required common test structures on the shared reticle (for cross-team comparability)
  - Quantitative pre-run predictions (e.g., expected sheet resistance, $I_{DS}(V_{GS}, V_{DS})$, temperature coefficient of resistance, failure distribution)
- Automated pre-checks verify DRC/material-compatibility rules and estimate tool time, mask count, and metrology load.
- A qualified process engineer approves exact recipe versions and parameter bounds (min/max temperature, time, gas flow, power, dose).

### 2. At the Tool — Bounded Execution & Provenance
- The fab control plane executes steps via standard equipment interfaces (e.g., SECS/GEM / EDA-Interface A where supported, or human-guided MES travelers on legacy tools).
- Every tool request is checked deterministically against the signed experiment envelope before dispatch.
- Full lot/wafer/site provenance is recorded automatically: tool ID, chamber state, recipe version, sensor traces, queue times between steps, and inline metrology (ellipsometry, sheet resistance, CD-SEM, defectivity).
- Equipment interlocks remain hardware-enforced and independent; cleanroom operators can pause or abort any lot immediately.

### 3. After the Run — Closed-Loop Analysis & Independent Replication
- Electrical and physical metrology data are automatically linked to each wafer and die's fabrication history.
- Analysis agents compare measured distributions against pre-run predictions, flag wafer-edge or chamber-drift anomalies, and draft candidate follow-on splits.
- Before a fitted model or new process module is published as a verified baseline, an **independent team** validates predictions on held-out dies or repeated wafers.

## Practical Reality Check & Retrofit Roadmap

For a deep technical dive into retrofitting an acquired legacy 200 mm fab — including legacy MES monoliths (PROMIS, WorkStream, FactoryWorks), SECS-I/HSMS/EDA Freeze 3 edge bridging, aftermarket tool sensors (OES, RF V/I probes, RGAs, vacuum-pump PdM), facility HVAC/UPW optimization, SEMI S2/E187 safety/cybersecurity, IATF 16949 / JEDEC JESD46 customer change control, and a 48-month **strangler-fig** modernization roadmap — see [`docs/ai-instrumentation.md`](ai-instrumentation.md).

Open architecture questions still to specify:
- **Standardizing the experiment schema:** Defining an open JSON/YAML schema for `ExperimentPlan`, `WaferSplit`, `SafetyEnvelope`, and `WaferProvenance` that works identically across hosted partner labs and an acquired 200 mm fab's Unified Namespace.
- **Asymmetric track isolation:** Formalizing how the commercial anchor track (IATF 16949 change-controlled) and the open-research track (Bayesian recipe tuning + high-Hz side-channel telemetry) share tools safely without triggering commercial PCNs.
