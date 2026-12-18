# Operating & Business Models

> **Status: Draft / Exploratory.** Default values in [`assumptions.json`](assumptions.json) are transparent starting hypotheses designed to be challenged and refined via PRs — not quotes, budgets, or commitments.

## What This Model Compares

[`foundry_model.py`](foundry_model.py) evaluates three capacity archetypes on a consistent annual accounting basis:

1. **Hosted / Partner-Lab Shared Runs (`hosted_shuttle`)**
   - No fab ownership; pools multiple teams onto shared process-variation reticles at partner prototyping labs/shuttles.
   - Tests the workflow, data schema, and independent replication at ~$1M–$2M/year scale.
2. **Acquired 200 mm Legacy Fab (`acquired_200mm_fab`)**
   - Acquires an operating ~100–180 nm planar CMOS 200 mm line with existing staff and anchor commercial wafer contracts, reserving a fixed slice (default 15%) of active capacity for open process experiments.
   - Uses **SkyWater Technology's June 2025 Infineon Austin Fab 25 acquisition announcement** ($73M closing + ~$20M working capital + long-term supply agreement) as a **public transaction precedent** for order-of-magnitude capital sizing — *not* a cost estimate for any target fab.
3. **Overseas / Sovereign Public R&D Fab (`sovereign_public_fab`)**
   - Models a government-backed public R&D 200 mm facility outside the US where public grants cover most upfront capex (default 90%) and provide a multi-year operating subsidy, allowing a much higher open-research capacity share (default 45%) alongside regional industrial anchor orders.

## Running the Model

```bash
# Default side-by-side comparison
python3 models/foundry_model.py

# Include utilization, ASP, government subsidy, and shuttle-pooling sensitivity tables
python3 models/foundry_model.py --sensitivity

# Output JSON for plotting or notebooks
python3 models/foundry_model.py --json

# Test a private local scenario (gitignored via *.local.json)
cp models/assumptions.json models/my-scenario.local.json
python3 models/foundry_model.py --assumptions models/my-scenario.local.json --sensitivity
```

## Key Assumptions We Want Fab Engineers to Challenge

1. **Staffing & fixed opex floor at 6,000–10,000 WSPM:** Are 190–260 FTEs, $10M–$14M utilities, and $9M–$12M tool maintenance/spares realistic for a 24/7 mature-node 200 mm line running mixed commercial + R&D splits?
2. **R&D disruption penalty (`extra_variable_cost_per_open_wafer_usd` + utilization drag):** Custom splits consume disproportionately more engineering time, qualification wafers, and chamber-cleaning downtime than standard commercial lots. How should we model the true throughput penalty of process experiments on a mixed-use line?
3. **Sustaining capex & environmental liabilities:** Legacy 200 mm tools (steppers/scanners, implanters, wet benches) face obsolescence and spare-parts cliffs. What sustaining capex reserve is realistic over a 10-year horizon?
4. **Regional opex differences:** For overseas / government-backed scenarios (e.g., Europe, Japan, Taiwan, Southeast Asia, Middle East), how do loaded fab-staff salaries, electricity/UPW rates, and public grant structures shift the breakeven curve?
5. **Mask-set accounting:** In `hosted_shuttle`, each run includes an explicit mask-set budget (`mask_set_cost_per_run_usd`). In the two 200 mm fab archetypes, `Allocated full cost / open lot` reflects pro-rata fab fixed opex plus wafer variable cost, excluding custom photomasks (which range from $0 on mask-free process splits to $10k–$100k+ depending on custom layer count).

