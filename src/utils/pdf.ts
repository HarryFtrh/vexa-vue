export interface StampPdfOptions {
  watermarkText?: string;
  signaturePngDataUrl?: string;
  signaturePosition?: { x: number; y: number; width: number; height: number; pageIndex?: number };
}

/**
 * Stamp an existing PDF with a diagonal watermark (e.g. DRAFT / VOID / COPY)
 * and/or a PNG digital signature from VSignaturePad via `pdf-lib`.
 * Lazy-loaded so it adds 0 kB to the initial bundle.
 */
export async function stampPdfDocument(
  pdfBytes: Uint8Array | ArrayBuffer,
  options: StampPdfOptions
): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, degrees, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.load(pdfBytes);
  const pages = doc.getPages();

  if (options.watermarkText) {
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    for (const page of pages) {
      const { width, height } = page.getSize();
      page.drawText(options.watermarkText, {
        x: width * 0.2,
        y: height * 0.45,
        size: 48,
        font,
        color: rgb(0.75, 0.2, 0.2),
        opacity: 0.22,
        rotate: degrees(35)
      });
    }
  }

  if (options.signaturePngDataUrl && pages.length > 0) {
    const base64 = options.signaturePngDataUrl.split(',')[1] ?? options.signaturePngDataUrl;
    const raw = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const pngImage = await doc.embedPng(raw);
    const pos = options.signaturePosition ?? {
      x: 400,
      y: 72,
      width: 140,
      height: 56,
      pageIndex: pages.length - 1
    };
    const targetPage = pages[pos.pageIndex ?? pages.length - 1] ?? pages[0];
    targetPage.drawImage(pngImage, {
      x: pos.x,
      y: pos.y,
      width: pos.width,
      height: pos.height
    });
  }

  return doc.save();
}

/**
 * Render a PDF page onto an HTMLCanvasElement via `pdfjs-dist` (for Document Vault / Invoice preview).
 * Lazy-loaded so it adds 0 kB to the initial bundle.
 */
export async function renderPdfPageToCanvas(
  source: string | Uint8Array | ArrayBuffer,
  canvas: HTMLCanvasElement,
  pageNumber = 1,
  scale = 1.35
): Promise<{ totalPages: number }> {
  const pdfjs = await import('pdfjs-dist');
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
  }
  const loadingTask = pdfjs.getDocument(typeof source === 'string' ? { url: source } : { data: source });
  const pdf = await loadingTask.promise;
  const clampedPage = Math.min(Math.max(1, pageNumber), pdf.numPages);
  const page = await pdf.getPage(clampedPage);
  const viewport = page.getViewport({ scale });

  const ctx = canvas.getContext('2d');
  if (!ctx) return { totalPages: pdf.numPages };

  canvas.width = viewport.width;
  canvas.height = viewport.height;
  await page.render({ canvas, canvasContext: ctx, viewport }).promise;
  return { totalPages: pdf.numPages };
}
