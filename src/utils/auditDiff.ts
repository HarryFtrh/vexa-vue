import { diffJson, diffLines } from 'diff';

export interface DiffSegment {
  value: string;
  added: boolean;
  removed: boolean;
}

/**
 * Compute a structured before/after JSON diff for ERP & CDOB BPOM Audit Trails.
 */
export function computeJsonAuditDiff(
  before: Record<string, unknown>,
  after: Record<string, unknown>
): DiffSegment[] {
  return diffJson(before, after).map((part) => ({
    value: part.value,
    added: Boolean(part.added),
    removed: Boolean(part.removed)
  }));
}

/**
 * Compute a line-by-line text diff for contracts, SOPs, or approval notes.
 */
export function computeTextAuditDiff(before: string, after: string): DiffSegment[] {
  return diffLines(before, after).map((part) => ({
    value: part.value,
    added: Boolean(part.added),
    removed: Boolean(part.removed)
  }));
}
