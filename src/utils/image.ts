export interface CompressImageOptions {
  maxSizeMB?: number;
  maxWidthOrHeight?: number;
  initialQuality?: number;
  useWebWorker?: boolean;
}

/**
 * Compress an image file client-side before upload (e.g. Proof of Delivery,
 * QC photos, maintenance tickets, or attendance check-ins).
 * Lazy-loads `browser-image-compression` so it adds 0 kB to the initial bundle.
 */
export async function compressImageFile(file: File, options: CompressImageOptions = {}): Promise<File> {
  if (!file.type.startsWith('image/')) return file;
  const { default: imageCompression } = await import('browser-image-compression');
  return imageCompression(file, {
    maxSizeMB: options.maxSizeMB ?? 0.8,
    maxWidthOrHeight: options.maxWidthOrHeight ?? 1600,
    initialQuality: options.initialQuality ?? 0.82,
    useWebWorker: options.useWebWorker ?? true
  });
}
