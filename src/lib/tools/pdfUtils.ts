export const PDF_MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB per file
export const PDF_MAX_TOTAL_BYTES = 60 * 1024 * 1024; // 60 MB total
export const PDF_MAX_MERGE_COUNT = 15;

export const IMAGE_MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per image
export const IMAGE_MAX_COUNT = 20;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function hasPdfMagicHeader(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  // Look for %PDF- within first 1024 bytes (standard PDF allowance)
  const limit = Math.min(bytes.length - 4, 1024);
  for (let i = 0; i < limit; i++) {
    if (
      bytes[i] === 0x25 && // %
      bytes[i + 1] === 0x50 && // P
      bytes[i + 2] === 0x44 && // D
      bytes[i + 3] === 0x46 && // F
      bytes[i + 4] === 0x2d // -
    ) {
      return true;
    }
  }
  return false;
}

export function detectImageFormatByMagic(bytes: Uint8Array): 'jpeg' | 'png' | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'jpeg';
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'png';
  }
  return null;
}

export interface PageRangeParseResult {
  ok: true;
  pages: number[]; // 1-based page numbers in requested order
}

export interface PageRangeParseError {
  ok: false;
  error: string;
}

export function parsePageRangeExpression(
  input: string,
  totalPages: number
): PageRangeParseResult | PageRangeParseError {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter at least one page number or range (e.g., "1-3, 5").' };
  }
  if (totalPages < 1) {
    return { ok: false, error: 'Document has no pages.' };
  }

  const parts = trimmed.split(',').map((p) => p.trim());
  const pages: number[] = [];

  for (const part of parts) {
    if (!part) {
      return { ok: false, error: 'Remove extra commas in page range expression.' };
    }
    if (/^\d+$/.test(part)) {
      const pageNum = Number(part);
      if (pageNum < 1 || pageNum > totalPages) {
        return {
          ok: false,
          error: `Page ${pageNum} is out of range. This PDF has ${totalPages} page${totalPages === 1 ? '' : 's'}.`,
        };
      }
      pages.push(pageNum);
    } else if (/^\d+\s*-\s*\d+$/.test(part)) {
      const [startStr, endStr] = part.split('-').map((s) => s.trim());
      const start = Number(startStr);
      const end = Number(endStr);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        return {
          ok: false,
          error: `Range "${part}" exceeds document bounds (1–${totalPages}).`,
        };
      }
      if (start > end) {
        return {
          ok: false,
          error: `Range "${part}" is reversed. Start page must be less than or equal to end page.`,
        };
      }
      for (let p = start; p <= end; p++) {
        pages.push(p);
      }
    } else {
      return {
        ok: false,
        error: `Invalid syntax "${part}". Use numbers and ranges separated by commas, like "1-3, 5".`,
      };
    }
  }

  if (pages.length === 0) {
    return { ok: false, error: 'No pages selected.' };
  }
  if (pages.length > 500) {
    return { ok: false, error: 'Selection exceeds 500 output pages limit.' };
  }

  return { ok: true, pages };
}

function classifyPdfLoadError(err: unknown, fileName: string): string {
  const msg = err instanceof Error ? err.message.toLowerCase() : '';
  if (msg.includes('encrypt') || msg.includes('password')) {
    return `"${fileName}" is encrypted or password-protected. Decrypt it before processing in the browser.`;
  }
  return `"${fileName}" could not be parsed as a valid PDF. The file may be corrupt or unsupported.`;
}

export async function inspectPdfBytes(
  bytes: Uint8Array,
  fileName: string
): Promise<{ ok: true; pageCount: number } | { ok: false; error: string }> {
  if (!hasPdfMagicHeader(bytes)) {
    return {
      ok: false,
      error: `"${fileName}" does not contain a valid %PDF- header.`,
    };
  }
  try {
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    return { ok: true, pageCount: doc.getPageCount() };
  } catch (err) {
    return { ok: false, error: classifyPdfLoadError(err, fileName) };
  }
}

export async function mergePdfBuffers(
  files: { name: string; bytes: Uint8Array }[]
): Promise<{ ok: true; bytes: Uint8Array; pageCount: number } | { ok: false; error: string }> {
  if (files.length < 2) {
    return { ok: false, error: 'Select at least 2 PDF files to merge.' };
  }
  try {
    const { PDFDocument } = await import('pdf-lib');
    const merged = await PDFDocument.create();

    for (const file of files) {
      if (!hasPdfMagicHeader(file.bytes)) {
        return { ok: false, error: `"${file.name}" is not a valid PDF file.` };
      }
      try {
        const src = await PDFDocument.load(file.bytes, { ignoreEncryption: false });
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      } catch (err) {
        return { ok: false, error: classifyPdfLoadError(err, file.name) };
      }
    }

    const out = await merged.save({ useObjectStreams: true });
    return { ok: true, bytes: out, pageCount: merged.getPageCount() };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to merge PDF documents.',
    };
  }
}

export async function splitPdfBuffer(
  bytes: Uint8Array,
  fileName: string,
  pagesOneBased: number[]
): Promise<{ ok: true; bytes: Uint8Array; pageCount: number } | { ok: false; error: string }> {
  if (!hasPdfMagicHeader(bytes)) {
    return { ok: false, error: `"${fileName}" is not a valid PDF file.` };
  }
  try {
    const { PDFDocument } = await import('pdf-lib');
    const src = await PDFDocument.load(bytes, { ignoreEncryption: false });
    const total = src.getPageCount();
    const zeroBased = pagesOneBased.map((p) => p - 1);
    for (const idx of zeroBased) {
      if (idx < 0 || idx >= total) {
        return { ok: false, error: `Page ${idx + 1} is out of document bounds (1–${total}).` };
      }
    }

    const outDoc = await PDFDocument.create();
    const copied = await outDoc.copyPages(src, zeroBased);
    copied.forEach((p) => outDoc.addPage(p));

    const out = await outDoc.save({ useObjectStreams: true });
    return { ok: true, bytes: out, pageCount: outDoc.getPageCount() };
  } catch (err) {
    return { ok: false, error: classifyPdfLoadError(err, fileName) };
  }
}

export async function compressPdfBuffer(
  bytes: Uint8Array,
  fileName: string,
  options: { useObjectStreams: boolean; stripMetadata: boolean }
): Promise<
  | {
      ok: true;
      bytes: Uint8Array;
      originalSize: number;
      outputSize: number;
      savedBytes: number;
      reductionPercent: number;
      isSmaller: boolean;
    }
  | { ok: false; error: string }
> {
  if (!hasPdfMagicHeader(bytes)) {
    return { ok: false, error: `"${fileName}" is not a valid PDF file.` };
  }
  try {
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });

    if (options.stripMetadata) {
      doc.setTitle('');
      doc.setAuthor('');
      doc.setSubject('');
      doc.setKeywords([]);
      doc.setProducer('');
      doc.setCreator('');
    }

    const out = await doc.save({
      useObjectStreams: options.useObjectStreams,
      addDefaultPage: false,
    });

    const originalSize = bytes.byteLength;
    const outputSize = out.byteLength;
    const savedBytes = originalSize - outputSize;
    const reductionPercent = originalSize > 0 ? (savedBytes / originalSize) * 100 : 0;

    return {
      ok: true,
      bytes: out,
      originalSize,
      outputSize,
      savedBytes,
      reductionPercent,
      isSmaller: outputSize < originalSize,
    };
  } catch (err) {
    return { ok: false, error: classifyPdfLoadError(err, fileName) };
  }
}

export type PdfPageSizeOption = 'a4' | 'letter' | 'fit';
export type PdfOrientationOption = 'portrait' | 'landscape';
export type PdfImageFitOption = 'contain' | 'cover';

export async function imagesToPdfBuffer(
  images: { name: string; bytes: Uint8Array; format: 'jpeg' | 'png' }[],
  options: {
    pageSize: PdfPageSizeOption;
    orientation: PdfOrientationOption;
    fitMode: PdfImageFitOption;
    marginPt: number;
  }
): Promise<{ ok: true; bytes: Uint8Array; pageCount: number } | { ok: false; error: string }> {
  if (images.length === 0) {
    return { ok: false, error: 'Add at least one JPEG or PNG image.' };
  }
  try {
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.create();

    for (const img of images) {
      const detected = detectImageFormatByMagic(img.bytes);
      if (!detected) {
        return { ok: false, error: `"${img.name}" is not a valid JPEG or PNG image.` };
      }
      const embedded =
        detected === 'png' ? await doc.embedPng(img.bytes) : await doc.embedJpg(img.bytes);
      const iw = embedded.width;
      const ih = embedded.height;

      let pageW: number;
      let pageH: number;

      if (options.pageSize === 'fit') {
        pageW = iw + options.marginPt * 2;
        pageH = ih + options.marginPt * 2;
      } else {
        // A4 = 595.28 x 841.89 pt, Letter = 612 x 792 pt
        const baseW = options.pageSize === 'a4' ? 595.28 : 612;
        const baseH = options.pageSize === 'a4' ? 841.89 : 792;
        if (options.orientation === 'landscape') {
          pageW = baseH;
          pageH = baseW;
        } else {
          pageW = baseW;
          pageH = baseH;
        }
      }

      const page = doc.addPage([pageW, pageH]);
      const availW = Math.max(1, pageW - options.marginPt * 2);
      const availH = Math.max(1, pageH - options.marginPt * 2);

      const scale =
        options.fitMode === 'cover'
          ? Math.max(availW / iw, availH / ih)
          : Math.min(availW / iw, availH / ih);

      const drawW = iw * scale;
      const drawH = ih * scale;
      const x = (pageW - drawW) / 2;
      const y = (pageH - drawH) / 2;

      page.drawImage(embedded, { x, y, width: drawW, height: drawH });
    }

    const out = await doc.save({ useObjectStreams: true });
    return { ok: true, bytes: out, pageCount: doc.getPageCount() };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to create PDF from images.',
    };
  }
}
