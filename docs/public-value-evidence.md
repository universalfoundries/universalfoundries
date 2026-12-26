# Public Value: What the Evidence Shows So Far

> **Status: Draft (updated 25 December 2026).** What open chip design kits have produced, how other fields value open data, and how many people would need to use ours. The calculation is in [`models/public_fab_budget.py`](../models/public_fab_budget.py), section 8, for the 85-tool plan with 10-wafer runs. Literature counts were taken on 22 December 2026.

## What we found

1. **Open design kits clearly bring in designs.** We found hundreds of projects that exist because the kits are open.
2. **Published measurements of working chips are rare.** Most of the output we found is designs and simulations.
3. **Other fields put a high value on open data,** but those studies cover hundreds of thousands of users and rely on what users say.
4. **At full planned demand, chip access alone can cover yearly support,** if each design is worth what it would cost on bought wafers. At a tenth of it, we would also need roughly 4,500–15,800 regular users of our data.

## What open design kits have produced

| Kit | What we can count |
|---|---|
| SkyWater 130 nm and GlobalFoundries 180 nm | [Google reported](https://opensource.googleblog.com/2023/11/open-source-pdks-joining-linux-foundation-chips-alliance.html) 360 designs made from over 600 submissions, from 19 countries, by November 2023. Those runs were free to designers |
| IHP 130 nm | [IHP says](https://www.ihp-microelectronics.com/services/research-and-prototyping-service/open-source-design-enablement) its open libraries have been used in over a hundred designs it has made |
| Papers | 61 arXiv abstracts mention these kits, Tiny Tapeout or an "open-source PDK"; 53 are from 2026 |

**Few of those papers report measured hardware.** From the abstracts, we count about six of 61. Examples:

- [Transistor models at 77 K](https://arxiv.org/abs/2604.21625) on SkyWater's process, with the models released. The kit did not cover that temperature.
- [A video memory chip](https://arxiv.org/abs/2606.24916) checked against its software model.
- [A sensor array](https://arxiv.org/abs/2610.27432) that detects two immune-system proteins.

**IHP's open runs show the same gap.** We searched file names in its eight public run repositories from [December 2023](https://github.com/IHP-GmbH/TO_Dec2023) to [September 2025](https://github.com/IHP-GmbH/TO_Sep2025), which hold about 87 project folders. We found simulation data but no file that was clearly a measurement of a finished chip. IHP does publish measurements of its own transistors in its [design kit](https://github.com/IHP-GmbH/IHP-Open-PDK).

**What this suggests for us:** opening the design kit is not enough to get measured data shared. If the fab tests every chip and publishes the results for open designs by default, it would fill a gap we can see today.

## How other fields value open data

| Resource | Yearly cost | Users | Stated value per user, a year |
|---|---:|---:|---:|
| [Protein Data Bank, US](https://cdn.rcsb.org/rcsb-pdb/general_information/about_pdb/Economic%20Impacts%20of%20the%20PDB.pdf) (2017 study) | $6.9M | 295,465 | $2,573 |
| [EMBL-EBI biology data](https://www.embl.org/documents/wp-content/uploads/2026/05/EMBL-EBI_impact_report_2026.pdf) (2026 study) | about £110M | about 520,000 | £3,352 |

These are the studies' lower measures. Both also publish far larger figures based on time saved, which we do not use.

- **They are not independent.** The Protein Data Bank study borrowed its value per user from an earlier EMBL-EBI survey.
- **They are not neutral.** Both reports were prepared for or about the resource being valued, and 17% of EMBL-EBI users who explained their answer said they guessed or had no clear basis.
- **Chip data may be worth less or more.** Nobody we found has surveyed its users.

## How many users we would need

We count each paid design at $9,762, its cost on bought wafers ([`demand-test.md`](demand-test.md)), and each data user at $2,573–4,500 a year. Southeast Asia, existing cleanroom, average of the first five operating years:

| Demand | Designs a year | Data users needed to cover yearly support | With opening cost spread over 20 years |
|---|---:|---:|---:|
| Full | 6,785 | 0 | 0–2,300 |
| Half | 3,980 | 0–1,700 | 0–14,800 |
| A quarter | 1,990 | 1,500–10,500 | 3,900–23,600 |
| A tenth | 794 | 4,500–15,800 | 6,900–28,900 |

**Read the zeros with care.** $9,762 is what the design would cost elsewhere, not what a designer would pay. Many designs would not happen at that price, so this probably overstates the value of access.

**We do not know how many regular users open chip data has today.** SkyWater's kit has 3,854 GitHub stars and 500 copies ("forks"), but neither counts active users.

## What this means

- **The strongest argument is access plus open data,** not either alone.
- **Data can be tested before the fab exists.** Measuring and publishing chips from existing shared runs would show whether people use the results.
- **We should not quote a benefit-to-cost ratio.** We have no evidence for one.

## Limits

- arXiv misses most conference papers, and we read abstracts, not full papers. A search of the wider literature index failed because it was limiting requests.
- "Open-source PDK" is a broad search term, so some papers may use other kits. Much of the 2026 jump may reflect AI design tools.
- We searched IHP's file names and did not open every project. Measurements may be published elsewhere.
- The pound conversion ($1.34) is our assumption.

## What to find out next

1. **Survey current users:** what they used, what it saved them, and what data they wish they had. Tiny Tapeout and wafer.space users are the obvious start.
2. **Ask designers on past open runs** whether they measured their chips, and why they did or did not publish.
3. **Search conference papers** for measured chips built with open kits.
