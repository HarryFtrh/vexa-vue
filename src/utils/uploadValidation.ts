export interface FileLike {
  name: string;
  size: number;
  type: string;
}

export interface UploadValidationOptions {
  accept?: string;
  maxSizeMb?: number;
  allowDuplicates?: boolean;
  existingFiles?: FileLike[];
}

export interface UploadValidationResult {
  valid: boolean;
  reason?: string;
}

/**
 * Validate a file's MIME type or extension against an HTML `accept` string
 * (enforced on drag-and-drop where browsers ignore the `<input accept>` attribute).
 */
export function matchesAcceptRule(file: FileLike, accept?: string): boolean {
  if (!accept || accept.trim() === '' || accept.trim() === '*/*') return true;
  const rules = accept
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0 || rules.includes('*/*')) return true;

  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();

  return rules.some((rule) => {
    if (rule.startsWith('.')) {
      return fileName.endsWith(rule);
    }
    if (rule.endsWith('/*')) {
      const prefix = rule.slice(0, -1);
      return fileType.startsWith(prefix);
    }
    return fileType === rule;
  });
}

/**
 * Validate a file before upload: non-empty, MIME/extension match, max size, and duplicate check.
 */
export function validateUploadFile(
  file: FileLike,
  options: UploadValidationOptions = {}
): UploadValidationResult {
  const { accept = '*/*', maxSizeMb = 10, allowDuplicates = false, existingFiles = [] } = options;

  if (file.size <= 0) {
    return { valid: false, reason: 'File is empty (0 bytes)' };
  }

  if (!matchesAcceptRule(file, accept)) {
    return { valid: false, reason: `Unsupported file type (allowed: ${accept})` };
  }

  const maxBytes = maxSizeMb * 1024 * 1024;
  if (file.size > maxBytes) {
    return { valid: false, reason: `Exceeds ${maxSizeMb} MB limit` };
  }

  if (
    !allowDuplicates &&
    existingFiles.some((existing) => existing.name === file.name && existing.size === file.size)
  ) {
    return { valid: false, reason: 'Duplicate file already queued' };
  }

  return { valid: true };
}
