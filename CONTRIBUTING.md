# Contributing to Universal Foundries

Universal Foundries is vendor-neutral and open to contributors across semiconductor engineering, shuttle operations, academic nanofabs, AI/automation systems, and public R&D policy.

## Ways to Contribute

- **Review v1 and send a feedback memo:** Follow [`docs/review-guide.md`](docs/review-guide.md) and open a *v2 feedback* issue. This is the most useful contribution right now.
- **Challenge the operating models:** Open an issue or PR against [`models/assumptions.json`](models/assumptions.json) or [`models/foundry_model.py`](models/foundry_model.py) if a staffing ratio, mask cost, utility rate, yield assumption, or capital structure is off. Include your reasoning or a public citation.
- **Propose or critique an experiment:** Suggest a concrete shared process experiment in [`docs/experiments.md`](docs/experiments.md) with clear metrology and independent replication criteria.
- **Refine the agent safety envelope:** Help ground [`docs/agent-architecture.md`](docs/agent-architecture.md) in real SECS/GEM, MES, APC, and cleanroom operational constraints.
- **Pressure-test governance & funding structures:** Add perspectives on nonprofit charters, public-private consortia, or overseas/sovereign R&D facilities in [`docs/governance.md`](docs/governance.md).

## Before You Open a PR

1. Read [`SCOPE.md`](SCOPE.md) — confirm your contribution contains **no NDA material, confidential quotes, closed PDK/process data, or export-controlled technical information**.
2. If you modify `models/`, run:
   ```bash
   python3 -m unittest discover -s models
   python3 models/foundry_model.py
   ```
3. Mark speculative numbers clearly as assumptions, and cite primary sources for factual precedents.

## Licensing of Contributions

By submitting a pull request, you agree that your contributions are licensed under the repository's dual license ([`LICENSE`](LICENSE)):
- Documentation and prose under **CC-BY-4.0**
- Code and scripts under **Apache-2.0**
