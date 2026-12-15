import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial } from '../src/parse.ts'
import { runCheck } from '../src/check.ts'
import { buildView } from '../src/view.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'guard-plan-qc.yaml')

async function run(material: unknown) {
  const pack = await loadRuleset(await readFile(rulesPath, 'utf8'))
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, {
    plugin: 'dsh-guard-plan-qc',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
  })
}

describe('round 2: warnings and generated-wording guard', () => {
  it('includes parser warnings in the report and view', async () => {
    const report = await run({ rows: [{ 品名: '安全帽' }] })
    expect(report.warnings.length).toBeGreaterThan(0)
    const view = buildView(report)
    expect(view.warnings).toEqual(report.warnings)
    expect(view.markdown).toContain('材料解析提示')
  })

  it('guards generated labels but not material text', async () => {
    const report = await run({ rows: [{ 品名: '安全帽' }] })
    const view = buildView({ ...report, target: '不合规材料', warnings: ['材料含违规字样'] })
    expect(view.markdown).toContain('不合规材料')
    expect(view.warnings).toEqual(['材料含违规字样'])
    const materialProbe = {
      id: 'material-probe',
      ruleId: 'PROBE-002',
      severity: 'warn' as const,
      locator: {},
      found: '材料原文含违规字样',
      expected: '字段应填写',
      basis: '依据说明',
    }
    const materialView = buildView({ ...report, issues: [...report.issues, materialProbe] })
    expect(materialView.markdown).toContain('材料原文含违规字样')
    const authorProbe = {
      id: 'author-probe',
      ruleId: 'PROBE-001',
      severity: 'warn' as const,
      locator: {},
      found: '材料原文',
      expected: '该材料构成违规',
      basis: '探针',
    }
    expect(() => buildView({ ...report, issues: [...report.issues, authorProbe] })).toThrow(/forbidden/)
    expect(() => buildView({ ...report, plugin: '违规插件' })).toThrow(/forbidden/)
  })
})
