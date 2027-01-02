# dsh-guard-plan-qc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline read-only local plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,469** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-guard-plan-qc); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-guard-plan-qc` is an offline, read-only DeepSeek Harness (DSH) plugin for safety officers and PPE coordinators. It reads a JSON or YAML PPE allocation schedule (header headcount and period plus one row per item) and checks it against `rules/guard-plan-qc.yaml` (`GP-001`–`GP-006`) for required columns, positive numeric quantities, per-person ratio consistency, issue-date bounds, expiry ordering, and required category coverage.

![dsh-guard-plan-qc tool card screenshot](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/GP-001-unsafe.json`)*


2. Enable it in your profile patch (works out of the box with `rules/guard-plan-qc.yaml`):

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
```

3. Verify registration and run the bundled sample (run `pnpm run build` first to emit `lib/`):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-guard-plan-qc'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-guard-plan-qc'
node samples/quickstart/run.mjs --json
```

Expected output summary: `{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}` (matching `samples/quickstart/expected/result.json`). Uninstall via `dsh plugin --profile <name> remove dsh-guard-plan-qc`.

**First-run chat prompt:** *"Run `guard_plan_qc` on my PPE allocation schedule to check required fields, issue/expiry date logic, and mandatory PPE categories."*

## Core Capabilities

- **Six rules for schedule consistency**: Validates required fields (`GP-001`), parseable positive quantities (`GP-002`), headcount × per-person factor checks (`GP-003`), issue dates within the declared period (`GP-004`), expiry dates later than issue dates (`GP-005`), and required PPE categories (`GP-006`).
- **Spreadsheet-friendly quantity parsing**: Reads quantities as strings supporting units and full-width digits (such as `2双`, `1,200`, `１２`, `1.5`), separating unparseable cells from zero/negative counts.
- **Explicit skips and honest citations**: `factors` and `requiredCategories` default to empty and self-report in `skipped`; because verbatim GB 39800.1—2020 text is not bundled, every rule declares that gap honestly and caps severity at `warn` or `info`.
- **Read-only, non-adjudicative output**: Never edits source files and returns structured `issues`, `skipped`, `clean`, `execution`, and parse `warnings`.

## How It Works

The plugin combines header declarations (`headcount`, `periodFrom`, `periodTo`) with `rows[]` in a pure in-memory rules engine, splitting findings into `issues[]` and unexecuted checks into `skipped[]` with zero network or model calls.

![dsh-guard-plan-qc architecture flow](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## Commands, Tools & UI

- **Tool**: `guard_plan_qc` (accepts JSON/YAML file paths or inline material; full parameter and rule reference in [docs/configuration.md](docs/configuration.md)).
- **UI**: Renders directly through the DSH host tool result card without registering extra client slots or slash commands.

## Configuration

Top-level options include `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs`; rule-level options support `requiredFields`, `factors`, and `requiredCategories`. See [docs/configuration.md](docs/configuration.md) for the full reference.

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Purely local, read-only ESM plugin (`network: false`, `writes: []`) with zero network requests, model calls, or file writes.
- **No Built-in Allocation Norms**: Does not hardcode per-person quotas or mandatory PPE lists, nor does it judge hazard suitability, protection ratings, or legal compliance.
- **Citation Guardrails**: Verbatim GB 39800.1—2020 excerpts are not bundled; `check:citations` and `rules/citations-baseline.json` enforce severity caps so findings never overstate statutory authority.

## Compatibility

- **Host & Runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode), Node.js `^24.22.3 || >=26.13.1`, and `pnpm@11.28.5`.
- **History**: See [CHANGELOG.md](CHANGELOG.md).

## Extensions & Advanced Usage

- **Organization Templates**: Copy `rules/guard-plan-qc.yaml`, configure `GP-001` `requiredFields`, `GP-003` `factors`, and `GP-006` `requiredCategories`, and point `rulesFile` to your custom YAML.
- **Chat Conversion**: Export Excel schedules to JSON/YAML or let the assistant convert tabular data in chat before invoking `guard_plan_qc`.

## FAQ

**Does the plugin tell me which PPE items or quantities my site needs?**
No. Per-person `factors` and `requiredCategories` depend on site-specific hazard identification; both ship empty and report under `skipped` until configured by your organization.

**Are unparseable cells (like 「若干」) and zero quantities reported the same way?**
No. `GP-002` distinguishes unparseable text from numeric values that are zero or negative because each requires a different fix.

**Will 「安全帽」 match a required category named 「安全头盔」?**
No. `GP-006` uses literal substring matching across item names and specifications; include common aliases in `requiredCategories` or standardize register naming.

## Ecosystem & Interoperability

Part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family, complementing safety-check plugins such as `dsh-hazchem-check`, `dsh-hazplan-check`, and `dsh-hidden-risk-map`. See all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs type-checking, Vitest tests, citation guards (`check:citations`), README sync checks, self-contained verification, and lockfile checks. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
