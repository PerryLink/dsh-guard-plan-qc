# Protective Equipment Plan Check (`dsh-guard-plan-qc`)

An offline, read-only DeepSeek Harness (DSH) plugin for safety officers and PPE coordinators. Reading JSON/YAML PPE allocation schedules, it runs 6 rules (`GP-001`–`GP-006`) checking required columns, parseable positive quantities, per-person ratio consistency, issue-date bounds, expiry ordering, and organization-defined mandatory PPE categories.

## Core Capabilities

- **Six Rules for Schedule Consistency**: Checks required fields (`GP-001`), positive numeric quantities (`GP-002`), headcount × per-person factor checks (`GP-003`), issue dates within period (`GP-004`), expiry dates later than issue dates (`GP-005`), and mandatory PPE category coverage (`GP-006`).
- **Spreadsheet-Friendly Parsing**: Parses quantities with units or full-width digits (`2双`, `1,200`, `１２`, `1.5`), separating unparseable cells from zero/negative values.
- **Explicit Skips & Honest Citations**: `factors` and `requiredCategories` ship empty and report under `skipped` until configured; without verbatim GB 39800.1—2020 text, all severities are capped at `warn`/`info`.
- **Read-Only, Non-Adjudicative Output**: Never modifies source files and returns structured `issues`, `skipped`, and parse `warnings`.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-guard-plan-qc
```

Run the bundled sample (`samples/quickstart/input/GP-001-unsafe.json`) in chat right after installation:

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

## Security & Scope Boundaries

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`; zero network requests, model calls, or file writes.
- **No Built-in Allocation Norms**: Does not hardcode per-person quotas or mandatory PPE lists, nor judge protection ratings or legal compliance.
