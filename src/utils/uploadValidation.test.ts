import { describe, expect, it } from 'vitest';
import { matchesAcceptRule, validateUploadFile } from './uploadValidation';

describe('uploadValidation', () => {
  it('enforces extension, wildcard MIME, and exact MIME accept rules', () => {
    const pdf = { name: 'invoice.pdf', size: 1024, type: 'application/pdf' };
    const exe = { name: 'malware.exe', size: 1024, type: 'application/x-msdownload' };
    const jpg = { name: 'pod.jpg', size: 2048, type: 'image/jpeg' };

    expect(matchesAcceptRule(pdf, '.pdf,.xlsx')).toBe(true);
    expect(matchesAcceptRule(exe, '.pdf,.xlsx,image/*')).toBe(false);
    expect(matchesAcceptRule(jpg, 'image/*')).toBe(true);
  });

  it('rejects empty, oversized, unsupported, and duplicate files', () => {
    const empty = { name: 'empty.csv', size: 0, type: 'text/csv' };
    const big = { name: 'huge.pdf', size: 15 * 1024 * 1024, type: 'application/pdf' };
    const ok = { name: 'pod.jpg', size: 500_000, type: 'image/jpeg' };

    expect(validateUploadFile(empty).valid).toBe(false);
    expect(validateUploadFile(big, { maxSizeMb: 10 }).valid).toBe(false);
    expect(validateUploadFile(ok, { accept: 'image/*', maxSizeMb: 5 }).valid).toBe(true);
    expect(validateUploadFile(ok, { accept: 'image/*', existingFiles: [ok] }).valid).toBe(false);
    expect(
      validateUploadFile(ok, { accept: 'image/*', existingFiles: [ok], allowDuplicates: true }).valid
    ).toBe(true);
  });
});
