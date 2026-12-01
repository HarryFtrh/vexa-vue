import { describe, expect, it } from 'vitest';
import { computeJsonAuditDiff, computeTextAuditDiff } from './auditDiff';

describe('auditDiff utilities', () => {
  it('detects added and removed fields in JSON audit records', () => {
    const segments = computeJsonAuditDiff(
      { creditLimit: 50_000_000, status: 'Active' },
      { creditLimit: 75_000_000, status: 'Active' }
    );
    expect(segments.some((s) => s.removed && s.value.includes('50000000'))).toBe(true);
    expect(segments.some((s) => s.added && s.value.includes('75000000'))).toBe(true);
  });

  it('detects line changes in plain text documents', () => {
    const segments = computeTextAuditDiff('Line A\nLine B\n', 'Line A\nLine C\n');
    expect(segments.some((s) => s.removed && s.value.includes('Line B'))).toBe(true);
    expect(segments.some((s) => s.added && s.value.includes('Line C'))).toBe(true);
  });
});
