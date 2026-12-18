# Repository Scope & Public Boundary

This repository is **public by default** because open criteria, auditable economics, and shared process recipes are central to the Universal Foundries concept. Keeping it public requires discipline about what belongs here and what does not.

## What Belongs in This Repository

- **Exploratory architecture and governance RFCs**, clearly marked as drafts.
- **Parameterized economic and operating models** built from:
  - Cited public precedents (e.g., public SEC filings, press releases, published shuttle pricing, academic/national lab cost benchmarks), and
  - Explicit illustrative ranges labeled as assumptions to be refined.
- **Open technical specifications** for experiment plans, wafer provenance schemas, safety envelopes, and replication protocols.
- **Constructive technical critique** via Issues and Pull Requests.

## What Must Never Enter This Repository

1. **Confidential quotes, NDAs, or broker materials:** Do not commit non-public host-lab quotes, fab M&A teasers/CIMs, vendor price sheets marked confidential, or private anchor-customer terms. If real confidential numbers inform a model update, convert them into anonymized sensitivity ranges in a private workspace first and commit only the public range.
2. **Unfiled or proprietary IP:** Do not submit proprietary PDK rules, closed foundry recipes, export-controlled technical data (EAR/ITAR or equivalent national controls), or unfiled inventions belonging to any company or university.
3. **Personal data (PII) or private donor/partner identities:** Do not list individual contact details, unannounced donors, or candid private assessments of specific people or facilities.
4. **Legal or tax advice:** Governance and entity-structure notes are working hypotheses for discussion, not legal or tax counsel.

## Citation & Number Discipline

- Separate **cited primary facts** from **illustrative model assumptions** in both prose and `models/assumptions.json`.
- When citing a precedent (e.g., an acquisition price or utility rate), name the source and date, and state explicitly that a precedent is not a cost estimate for a specific site.
- Prefer PRs that tighten an assumption with a public source or domain-expert reasoning over vague directional comments.
