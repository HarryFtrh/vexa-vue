/**
 * Parse XML text into a typed JS object via `fast-xml-parser`
 * (e.g. Coretax / e-Faktur XML or e-Report PBF Kemenkes XML).
 * Lazy-loaded so it adds 0 kB to the initial bundle.
 */
export async function parseXmlString<T = Record<string, unknown>>(xmlText: string): Promise<T> {
  const { XMLParser } = await import('fast-xml-parser');
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_'
  });
  return parser.parse(xmlText) as T;
}

/**
 * Serialize a JS object into formatted XML via `fast-xml-parser`.
 * Lazy-loaded so it adds 0 kB to the initial bundle.
 */
export async function buildXmlString(data: Record<string, unknown>): Promise<string> {
  const { XMLBuilder } = await import('fast-xml-parser');
  const builder = new XMLBuilder({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    format: true
  });
  return builder.build(data) as string;
}

export interface ZipFileEntry {
  filename: string;
  content: string | Uint8Array;
}

/**
 * Bundle multiple files (e.g. batch Faktur Pajak PDFs, Slip Gaji, or CDOB audit packs)
 * into a single `.zip` Uint8Array via `fflate`.
 */
export async function createZipArchive(entries: ZipFileEntry[]): Promise<Uint8Array> {
  const { strToU8, zipSync } = await import('fflate');
  const files: Record<string, Uint8Array> = {};
  for (const entry of entries) {
    files[entry.filename] = typeof entry.content === 'string' ? strToU8(entry.content) : entry.content;
  }
  return zipSync(files, { level: 6 });
}

/** Trigger browser download of a `.zip` bundle. */
export async function downloadZipArchive(archiveName: string, entries: ZipFileEntry[]): Promise<void> {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const bytes = await createZipArchive(entries);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: 'application/zip' });
  const safeName = archiveName.endsWith('.zip') ? archiveName : `${archiveName}.zip`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  a.click();
  URL.revokeObjectURL(url);
}
