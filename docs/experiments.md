# Starter Process-Experiment Archetypes

> **Status: Draft / Exploratory**

Before acquiring or financing a dedicated fab, the workflow — shared reticle, bounded process split, automated wafer-history capture, and independent replication — can be validated on partner nanofabs and existing open-silicon shuttles.

Below are six progressive experiment archetypes, ordered from lowest process intervention (characterization, open IP validation, and closed-loop mask OPC) to novel device-layer integration.

## First Test of the Thesis: Can an Open Group Beat the Lab?

[`vision.md`](vision.md) claims that an open fab learns faster because everyone can help. This tests that without a fab.

- **Set-up:** a partner lab publishes the recipe, sensor data and measurements from a set of wafers, and keeps the next run's results secret.
- **Two contests:** predict the hidden results, then propose settings that improve the process.
- **Who competes:** outside teams, AI agents working alone, and the lab's own engineers with the same data and deadline.
- **Judging:** fix the measures in advance. Run the best proposals on real wafers, with repeats, and have a second team check the results.
- **The thesis gains support if** outside entries beat the lab's engineers by more than the normal wafer-to-wafer variation. **It is in trouble if** they do not, or if few people take part.

One contest is not proof. It would show whether open data attracts useful work, at the cost of a lab project. We have no partner or quote yet.

## First Step Toward Our Own Process: Which Masks Can Transistors Share?

Our [process draft](process-flow.md) shares wells and PMOS implants across every voltage. Published processes support that up to 3.3 V. Above it, we are guessing, and a wrong guess costs up to three more masks and about five days on a run with every voltage.

- **Why it can start early:** our 5 to 10 V transistors have gates of 0.5 µm or longer. A university line that already makes 0.35 µm transistors, such as [Berkeley's](https://nanolab.berkeley.edu/public/process/baseline/baseline.shtml), may be able to make them.
- **What to split:** PMOS with and without the pocket implant, at three well doses, with a gate oxide of about 15 nm. Repeat each on a second wafer.
- **What to measure:** turn-on voltage, leakage and breakdown, at several gate lengths.
- **What decides it:** we keep sharing if turn-on voltage is within 0.1 V of [our targets](process-flow.md#targets) and breakdown is above 8.5 V for 5 and 6 V, and 13.2 V for 10 V. Otherwise we add the fallback mask that fixes the failure.
- **Second step, on a finer line:** the 1.8 V and 3.3 V transistors, with 3.3 V gates from 0.28 to 0.40 µm.

We would publish every result, including failures. They would also give our transistor simulator a third process to be tested on. We have no partner or quote yet, and the 0.1 V limit is our choice.

## 1. Closing an Open-PDK Transistor Model Gap (Characterization & Replication)

- **Problem:** Open PDKs occasionally describe device variants in their design rules (for example, specific voltage or oxide-thickness native NMOS variants in mature 180 nm flows) that lack verified SPICE models in the open PDK release.
- **Experiment:** Fabricate a structured test array comparing unmodeled variants against well-modeled reference devices on the same die. Once silicon returns, fit a compact model to measured $I$-$V$ / $C$-$V$ curves.
- **Replication gate:** Hold out a subset of dies and ask an independent second team to evaluate the fitted model's predictions blindly before merging the model into the open PDK.
- **Why start here:** Requires zero custom fab steps — proves the measurement-to-model pipeline, data schema, and independent replication protocol first.

## 2. Free, Silicon-Proven Open IP Library (Drop-In Customer & AI Building Blocks)

- **Problem:** Analog, mixed-signal, and memory IP (PLLs, SAR/Sigma-Delta ADCs, bandgaps/LDOs, SRAM/ROM compilers, USB/SPI/CAN/Ethernet PHYs, ESD/I/O cells) typically costs $100k–$1M+ in commercial licenses and is the #1 cause of first-silicon bring-up failure — especially for small teams and AI chip-design agents.
- **Experiment:** Automatically allocate unsold MPW shuttle slots to tape out, PVT-characterize, and regress open-licensed IP hard macros on the **exact** standardized `3.48 × 3.48 mm` tile and QFN-48 padframe at near-zero marginal silicon cost.
- **Public output:** Measured silicon waveforms, PVT/mismatch distributions, and drop-in open-licensed views (GDSII/OASIS, LEF, Liberty `.lib`, SPICE netlists, Verilog models) merged directly into the foundry's open PDK so every customer — and every AI EDA agent — can drop in royalty-free, fab-verified building blocks and focus solely on their differentiating logic.
- **Which blocks first, and FPGA models (v2):** [`build-cost-comparison.md`](build-cost-comparison.md) ranks blocks by how much cost and how many parts they remove from customers' off-the-shelf builds: regulator, power-on reset and oscillator across the most products, the data converter and FPGA-replacement logic for the most dollars. Each published block should also ship an FPGA model, so a customer can prove a design on the bench before taping out.
- **Why this compounds:** Every shuttle that runs at <100% paid fill expands the foundry's free silicon-proven IP catalog, making the next shuttle dramatically easier and lower-risk for long-tail customers to tape out on.

## 3. Closed-Loop Agentic Mask Optimization (Open OPC / ILT Calibrated to Real Steppers)

- **Problem:** Pushing mature 248 nm KrF and 365 nm i-line scanners to tight yield windows at 180 nm — and shrinking toward 130 nm — relies on Optical Proximity Correction (OPC) and sub-resolution assist features (SRAFs), which normally require million-dollar closed EDA licenses and ignore the individual lens-aberration and etch-loading signatures of used tools.
- **Experiment:** Use excess unsold ramp-up shuttle slots to run structured 2D litho/etch calibration gauges (dense-iso pitch sweeps, line-end pull-back arrays, contact sidelobe monitors, Bossung focus-exposure verniers, and electrical Kelvin CD ladders), then pit agent-generated model-OPC and curvilinear Inverse Lithography Technology (ILT) mask variants against baseline rule-OPC side by side on the next shuttle. Because a raster SLM laser mask writer (Mycronic SLX) writes a 6025 plate in ~35–45 minutes regardless of polygon or curve complexity, complex ILT/OPC test tiles add zero mask write-time cost.
- **Public output:** The first open, silicon-calibrated computational-lithography corpus (paired mask OASIS clips, scanner focus/dose logs, top-down CD-SEM contours, and post-etch electrical CDs) plus open differentiable OPC/ILT recipes validated to widen 180 nm depth-of-focus, shift borderline layers from KrF to cheaper i-line, and bridge the 180 nm → 130 nm node shrink.

## 4. Post-CMOS Thin-Film Resistor Split (First Shared Process Variation)

- **Question:** Can a deposited thin-film resistor layer above CMOS hold stable sheet resistance across temperature, and how do geometry and film thickness trade off?
- **Shared masks:** Multiple participating teams contribute distinct resistor layouts on one shared reticle alongside common Van der Pauw / Kelvin test structures so results are directly comparable.
- **Wafer split:** A partner prototyping lab runs a baseline film and one thickness variant on separate wafers, with repeat wafers per condition.
- **Public output:** Sheet resistance and temperature coefficient of resistance (TCR) by wafer and die site, paired with the full process flow needed to reproduce the result.

## 5. Non-Volatile / One-Time-Programmable Antifuse Memory

- **Question:** How reliably can a small-area antifuse element store fixed weights (e.g., for compact neural-network inference) across wafer position and programming voltage?
- **Process fork:** Fork an established baseline flow, vary a single dielectric thickness or contact-interface step across split wafers, and publish programming yield, retention, and failure distributions openly.

## 6. Optical / Photonic Sensing Layer Above CMOS Readout

- **Question:** How does adding a post-processed optical sensing or waveguide layer above a standard CMOS readout chip affect sensitivity and uniformity across a 200 mm wafer?
- **Process fork:** Academic or independent photonics groups share a CMOS readout base wafer lot and run a controlled backend deposition/patterning split, publishing full wafer-map sensitivity and dark-current data.

## 90-Day Scoping Deliverable (Phase 0)

To move from concept to a real first run without large upfront capex, a small cross-functional working group (shuttle/designer coordinators, process/integration engineers, and automation engineers) can scope one **Archetype 1, 2, or 3** experiment over 90 days and make a go/no-go funding decision based on three concrete artifacts:

1. A firm partner-lab feasibility review and itemized cost quote (masks, wafers, metrology),
2. Written open-publication and IP-hygiene terms signed off by all participants, and
3. A concrete independent-replication plan with named validation metrics.

**An alternative Phase 0 raised in review (v2):** a reviewer who runs a shuttle through a commercial foundry points out that the customer-facing half of this plan already works without owning a fab, and that the open question is what changes when a fab is run for that kind of shuttle. A paying shuttle through a merchant foundry, on the standard tile, would test demand, price and the intake pipeline before any process experiment does. It is now scoped in [`demand-test.md`](demand-test.md); see also [`v2-disagreement-map.md`](v2-disagreement-map.md), row 9.
