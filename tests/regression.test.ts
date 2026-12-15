import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial } from '../src/parse.ts'
import { runCheck } from '../src/check.ts'
import type { Ruleset } from '../src/shared/rules.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'guard-plan-qc.yaml')

async function loadPack(): Promise<Ruleset> {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: { disabledRules?: string[]; onlyRules?: string[] } = {}) {
  return {
    plugin: 'dsh-guard-plan-qc',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: overrides.disabledRules ?? [],
    onlyRules: overrides.onlyRules ?? [],
  }
}

async function run(material: unknown, overrides: Parameters<typeof runOptions>[0] = {}) {
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), await loadPack(), runOptions(overrides))
}

describe('regression: aliases and rule selection', () => {
  it('resolves alias column names in GP-001', async () => {
    const report = await run({ rows: [{ 名称: '安全帽', 规格: 'V型', 数量: '10' }] }, { onlyRules: ['GP-001'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'GP-001')).toHaveLength(0)
  })

  it('does not execute a disabled rule', async () => {
    const report = await run({ rows: [{ 品名: '安全帽' }] }, { disabledRules: ['GP-001'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'GP-001')).toHaveLength(0)
    expect(report.skipped.some((entry) => entry.rule === 'GP-001')).toBe(true)
  })

  it('runs only the selected rule', async () => {
    const report = await run({ rows: [{ 品名: '安全帽' }] }, { onlyRules: ['GP-002'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'GP-001')).toHaveLength(0)
  })
})
