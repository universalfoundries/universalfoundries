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

## Open Control Software for Every Tool

**We want to replace the control software on every tool and instrument with open software.** Many 200 mm tools run on obsolete computers with closed software that nobody can inspect, fix or connect to properly.

Replacing it is not a new idea. Companies already sell new controllers and software for old tools, for example [Allwin21](https://allwin21.com/category/upgrade-service/). What we have not found is an open version covering a whole fab.

**Why it matters**

- **Speed:** a scheduler can only move wafers quickly if every tool reports its state and accepts commands.
- **Data:** full sensor records, instead of what an old interface chooses to report.
- **Survival:** the fab no longer depends on software its vendor has abandoned.
- **Sharing:** a university lab with the same tool can use the same software. This helps others even if we never own a fab.

**Order of work**

| Step | What changes | Risk |
|---|---|---|
| 1. Listen | Record what each tool does, alongside its original software | Low |
| 2. Command | Send approved recipes through an open interface, within fixed limits | Medium |
| 3. Replace | Swap the controller and software, one tool type at a time | High: the tool must be requalified |

Start where a mistake costs a mask or a measurement, not a batch of wafers: mask writers, probers and film-thickness tools. Leave tools that use toxic gas, high voltage or high-energy beams until last.

**What does not get rewritten:** hardware safety interlocks, emergency stops and gas safety systems. They stay independent of our software and always win.

**AI makes writing the code cheaper, not testing it.** Each tool still needs undocumented hardware worked out, time on a real machine, and test wafers that match the original. We must also write our own code rather than copy a vendor's, and check each tool's licence terms first.

This goes further than the plan in [`ai-instrumentation.md`](ai-instrumentation.md), which wraps old systems and replaces the factory-tracking software late. The two fit together: wrap first, replace tool by tool, and never switch a running fab all at once.

**A first project:** bring an old mask writer back to life with open control software, show that its masks match the original specification, and publish everything. It would give a real cost and time per tool, which we do not have today, and it could be the start of our own mask shop ([`mask-shop-first.md`](mask-shop-first.md)).

## Practical Reality Check & Retrofit Roadmap

For a deep technical dive into retrofitting an acquired legacy 200 mm fab — including legacy MES monoliths (PROMIS, WorkStream, FactoryWorks), SECS-I/HSMS/EDA Freeze 3 edge bridging, aftermarket tool sensors (OES, RF V/I probes, RGAs, vacuum-pump PdM), facility HVAC/UPW optimization, SEMI S2/E187 safety/cybersecurity, IATF 16949 / JEDEC JESD46 customer change control, and a 48-month **strangler-fig** modernization roadmap — see [`docs/ai-instrumentation.md`](ai-instrumentation.md).

Open architecture questions still to specify:
- **Standardizing the experiment schema:** Defining an open JSON/YAML schema for `ExperimentPlan`, `WaferSplit`, `SafetyEnvelope`, and `WaferProvenance` that works identically across hosted partner labs and an acquired 200 mm fab's Unified Namespace.
- **Asymmetric track isolation:** Formalizing how the commercial anchor track (IATF 16949 change-controlled) and the open-research track (Bayesian recipe tuning + high-Hz side-channel telemetry) share tools safely without triggering commercial PCNs.
