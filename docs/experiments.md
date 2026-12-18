# Starter Process-Experiment Archetypes

> **Status: Draft / Exploratory**

Before acquiring or financing a dedicated fab, the workflow — shared reticle, bounded process split, automated wafer-history capture, and independent replication — can be validated on partner nanofabs and existing open-silicon shuttles.

Below are four progressive experiment archetypes, ordered from lowest process intervention (characterization only) to novel device-layer integration.

## 1. Closing an Open-PDK Transistor Model Gap (Characterization & Replication)

- **Problem:** Open PDKs occasionally describe device variants in their design rules (for example, specific voltage or oxide-thickness native NMOS variants in mature 180 nm flows) that lack verified SPICE models in the open PDK release.
- **Experiment:** Fabricate a structured test array comparing unmodeled variants against well-modeled reference devices on the same die. Once silicon returns, fit a compact model to measured $I$-$V$ / $C$-$V$ curves.
- **Replication gate:** Hold out a subset of dies and ask an independent second team to evaluate the fitted model's predictions blindly before merging the model into the open PDK.
- **Why start here:** Requires zero custom fab steps — proves the measurement-to-model pipeline, data schema, and independent replication protocol first.

## 2. Post-CMOS Thin-Film Resistor Split (First Shared Process Variation)

- **Question:** Can a deposited thin-film resistor layer above CMOS hold stable sheet resistance across temperature, and how do geometry and film thickness trade off?
- **Shared masks:** Multiple participating teams contribute distinct resistor layouts on one shared reticle alongside common Van der Pauw / Kelvin test structures so results are directly comparable.
- **Wafer split:** A partner prototyping lab runs a baseline film and one thickness variant on separate wafers, with repeat wafers per condition.
- **Public output:** Sheet resistance and temperature coefficient of resistance (TCR) by wafer and die site, paired with the full process flow needed to reproduce the result.

## 3. Non-Volatile / One-Time-Programmable Antifuse Memory

- **Question:** How reliably can a small-area antifuse element store fixed weights (e.g., for compact neural-network inference) across wafer position and programming voltage?
- **Process fork:** Fork an established baseline flow, vary a single dielectric thickness or contact-interface step across split wafers, and publish programming yield, retention, and failure distributions openly.

## 4. Optical / Photonic Sensing Layer Above CMOS Readout

- **Question:** How does adding a post-processed optical sensing or waveguide layer above a standard CMOS readout chip affect sensitivity and uniformity across a 200 mm wafer?
- **Process fork:** Academic or independent photonics groups share a CMOS readout base wafer lot and run a controlled backend deposition/patterning split, publishing full wafer-map sensitivity and dark-current data.

## 90-Day Scoping Deliverable (Phase 0)

To move from concept to a real first run without large upfront capex, a small cross-functional working group (shuttle/designer coordinators, process/integration engineers, and automation engineers) can scope one **Archetype 1 or 2** experiment over 90 days and make a go/no-go funding decision based on three concrete artifacts:

1. A firm partner-lab feasibility review and itemized cost quote (masks, wafers, metrology),
2. Written open-publication and IP-hygiene terms signed off by all participants, and
3. A concrete independent-replication plan with named validation metrics.
