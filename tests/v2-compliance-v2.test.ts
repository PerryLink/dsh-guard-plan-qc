import { describe, it, expect } from 'vitest';
import { runGuardPlanQcV2 } from '../src/v2-compliance-v2.js';

describe('dsh-guard-plan-qc v2 compliance', () => {
  it('blocks guard plan with less than 24h continuous post coverage', () => {
    const res = runGuardPlanQcV2(
      { docId: 'GP-1', text: 'Gate A roster', fields: { dailyCoveredHours: 16 } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.passedDeterministicGate).toBe(false);
    expect(res.deterministicFindings[0]?.ruleId).toBe('GUARD-SHIFT-24H-01');
  });
});
