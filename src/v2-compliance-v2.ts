export type RuleVolatility = 'high' | 'medium' | 'low';
export type FindingSource = 'deterministic_rule' | 'semantic_llm';

export const VOLATILITY_FRESHNESS_DAYS: Readonly<Record<RuleVolatility, number>> = { high: 90, medium: 180, low: 365 };

export interface ComplianceRuleMeta {
  readonly ruleId: string;
  readonly sourceCitation: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly lastVerifiedAt: string;
  readonly volatility: RuleVolatility;
}

export interface ComplianceFinding {
  readonly ruleId: string;
  readonly severity: 'blocker' | 'warning' | 'info';
  readonly message: string;
  readonly source: FindingSource;
  readonly sourceCitation: string;
}

export interface ComplianceDocument {
  readonly docId: string;
  readonly text: string;
  readonly fields: Readonly<Record<string, string | number | boolean>>;
}

export type RuleEvaluator = (doc: ComplianceDocument, meta: ComplianceRuleMeta) => ComplianceFinding | null;

export interface HybridComplianceRule {
  readonly meta: ComplianceRuleMeta;
  readonly evaluate?: RuleEvaluator;
}

export interface ComplianceCheckOptions {
  readonly asOfDate: string;
  readonly offlineOnly?: boolean;
  readonly remoteLlmAllowed?: boolean;
  readonly semanticSuggestions?: readonly Omit<ComplianceFinding, 'source'>[];
}

export interface ComplianceCheckReport {
  readonly schemaVersion: 'ComplianceResult/v2';
  readonly domain: 'guard-plan-qc';
  readonly offlineOnlyEnforced: boolean;
  readonly disclaimer: string;
  readonly deterministicFindings: readonly ComplianceFinding[];
  readonly semanticFindings: readonly ComplianceFinding[];
  readonly freshnessWarnings: readonly string[];
  readonly passedDeterministicGate: boolean;
}

function daysBetween(laterIso: string, earlierIso: string): number {
  return Math.floor((Date.parse(`${laterIso}T00:00:00Z`) - Date.parse(`${earlierIso}T00:00:00Z`)) / 86_400_000);
}

export const DEFAULT_GUARD_PLAN_RULES: readonly HybridComplianceRule[] = [
  {
    meta: {
      ruleId: 'GUARD-SHIFT-24H-01',
      sourceCitation: 'Security Guarding Service Operation Standard (Continuous 24h Post Coverage)',
      effectiveFrom: '2022-01-01',
      effectiveTo: '2027-12-31',
      lastVerifiedAt: '2026-03-01',
      volatility: 'low',
    },
    evaluate: (doc, meta) => {
      const coveredHours = Number(doc.fields['dailyCoveredHours'] ?? 0);
      if (coveredHours < 24) {
        return {
          ruleId: meta.ruleId,
          severity: 'blocker',
          message: `Critical post coverage is ${coveredHours}h/day (must be 24h continuous).`,
          source: 'deterministic_rule',
          sourceCitation: meta.sourceCitation,
        };
      }
      return null;
    },
  },
];

export function runGuardPlanQcV2(
  doc: ComplianceDocument,
  rules: readonly HybridComplianceRule[] = DEFAULT_GUARD_PLAN_RULES,
  options: ComplianceCheckOptions = { asOfDate: '2026-06-01' },
): ComplianceCheckReport {
  const offlineOnly = options.offlineOnly ?? false;
  if (offlineOnly && options.remoteLlmAllowed) {
    throw new Error('Offline guard: remoteLlmAllowed is forbidden when offlineOnly is enforced.');
  }
  const deterministicFindings: ComplianceFinding[] = [];
  const freshnessWarnings: string[] = [];
  for (const rule of rules) {
    const { meta } = rule;
    const maxDays = VOLATILITY_FRESHNESS_DAYS[meta.volatility];
    if (options.asOfDate < meta.effectiveFrom || options.asOfDate > meta.effectiveTo) {
      freshnessWarnings.push(`Rule ${meta.ruleId} is outside effective dates.`);
    } else if (daysBetween(options.asOfDate, meta.lastVerifiedAt) > maxDays) {
      freshnessWarnings.push(`Rule ${meta.ruleId} exceeded ${maxDays}d freshness budget.`);
    }
    const finding = rule.evaluate?.(doc, meta);
    if (finding) deterministicFindings.push({ ...finding, source: 'deterministic_rule' });
  }
  return {
    schemaVersion: 'ComplianceResult/v2',
    domain: 'guard-plan-qc',
    offlineOnlyEnforced: offlineOnly,
    disclaimer: 'Security deployment plan quality pre-check only; final site safety sign-off required.',
    deterministicFindings,
    semanticFindings: (options.semanticSuggestions ?? []).map((s) => ({ ...s, source: 'semantic_llm' })),
    freshnessWarnings,
    passedDeterministicGate: !deterministicFindings.some((f) => f.severity === 'blocker'),
  };
}
