import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Download, ImagePlus, Trash2 } from 'lucide-react';
import {
  IMAGE_MAX_COUNT,
  IMAGE_MAX_FILE_BYTES,
  PdfImageFitOption,
  PdfOrientationOption,
  PdfPageSizeOption,
  detectImageFormatByMagic,
  formatFileSize,
  imagesToPdfBuffer,
} from '../../lib/tools/pdfUtils';

interface QueuedImage {
  id: string;
  name: string;
  size: number;
  format: 'jpeg' | 'png';
  bytes: Uint8Array;
  previewUrl: string;
}

export function ImageToPdfTool() {
  const [images, setImages] = useState<QueuedImage[]>([]);
  const imagesRef = useRef<QueuedImage[]>([]);
  imagesRef.current = images;
  const [pageSize, setPageSize] = useState<PdfPageSizeOption>('a4');
  const [orientation, setOrientation] = useState<PdfOrientationOption>('portrait');
  const [fitMode, setFitMode] = useState<PdfImageFitOption>('contain');
  const [marginPt, setMarginPt] = useState('24');
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [outputInfo, setOutputInfo] = useState<{ pages: number; size: number } | null>(null);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, []);

  const clearDownload = () => {
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }
    setOutputInfo(null);
  };

  const handleSelectImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (selected.length === 0) return;

    setError(null);
    clearDownload();

    if (images.length + selected.length > IMAGE_MAX_COUNT) {
      setError(`You can combine up to ${IMAGE_MAX_COUNT} images per PDF.`);
      return;
    }

    const added: QueuedImage[] = [];
    for (const file of selected) {
      if (file.size === 0) {
        setError(`"${file.name}" is empty (0 bytes).`);
        return;
      }
      if (file.size > IMAGE_MAX_FILE_BYTES) {
        setError(`"${file.name}" exceeds the ${formatFileSize(IMAGE_MAX_FILE_BYTES)} per-image limit.`);
        return;
      }

      const bytes = new Uint8Array(await file.arrayBuffer());
      const format = detectImageFormatByMagic(bytes);
      if (!format) {
        setError(`"${file.name}" is not a valid JPEG or PNG image (checked binary header).`);
        return;
      }

      const previewUrl = URL.createObjectURL(new Blob([bytes], { type: format === 'png' ? 'image/png' : 'image/jpeg' }));
      added.push({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        format,
        bytes,
        previewUrl,
      });
    }

    setImages((prev) => [...prev, ...added]);
  };

  const moveImage = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    clearDownload();
    setImages((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const removeImage = (id: string) => {
    clearDownload();
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleConvert = async () => {
    if (images.length === 0 || isProcessing) return;
    setError(null);
    clearDownload();

    const parsedMargin = marginPt.trim() === '' ? 0 : Number(marginPt);
    if (!Number.isFinite(parsedMargin) || parsedMargin < 0 || parsedMargin > 72) {
      setError('Margin must be a number between 0 and 72 pt.');
      return;
    }

    setIsProcessing(true);

    try {
      const res = await imagesToPdfBuffer(
        images.map((i) => ({ name: i.name, bytes: i.bytes, format: i.format })),
        { pageSize, orientation, fitMode, marginPt: parsedMargin }
      );
      if (!res.ok) {
        setError(res.error);
        return;
      }
      const blob = new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setOutputInfo({ pages: res.pageCount, size: res.bytes.byteLength });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-6">
        <label htmlFor="img-to-pdf-input" className="block text-sm font-medium text-[var(--ink-primary)] mb-1">
          Select JPEG or PNG images
        </label>
        <p className="text-xs text-[var(--ink-muted)] mb-4">
          Accepted formats: JPEG (.jpg, .jpeg) and PNG (.png). Limits: up to {IMAGE_MAX_COUNT} images, max{' '}
          {formatFileSize(IMAGE_MAX_FILE_BYTES)} per image.
        </p>
        <input
          id="img-to-pdf-input"
          type="file"
          accept="image/jpeg,image/png,.jpg,.jpeg,.png"
          multiple
          onChange={handleSelectImages}
          className="block w-full text-sm text-[var(--ink-muted)] file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[var(--accent-primary)] file:text-[var(--accent-primary-ink)] hover:file:bg-[var(--accent-primary-hover)]"
        />
      </div>

      {/* Layout Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="img-pdf-size" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
            Page size
          </label>
          <select
            id="img-pdf-size"
            value={pageSize}
            onChange={(e) => {
              clearDownload();
              setPageSize(e.target.value as PdfPageSizeOption);
            }}
            className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
          >
            <option value="a4">A4 (210 × 297 mm)</option>
            <option value="letter">US Letter (8.5 × 11 in)</option>
            <option value="fit">Fit page to each image</option>
          </select>
        </div>

        <div>
          <label htmlFor="img-pdf-orient" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
            Orientation
          </label>
          <select
            id="img-pdf-orient"
            disabled={pageSize === 'fit'}
            value={orientation}
            onChange={(e) => {
              clearDownload();
              setOrientation(e.target.value as PdfOrientationOption);
            }}
            className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] disabled:opacity-50"
          >
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>
        </div>

        <div>
          <label htmlFor="img-pdf-fit" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
            Image fit
          </label>
          <select
            id="img-pdf-fit"
            value={fitMode}
            onChange={(e) => {
              clearDownload();
              setFitMode(e.target.value as PdfImageFitOption);
            }}
            className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
          >
            <option value="contain">Contain (no cropping)</option>
            <option value="cover">Fill page (may crop edges)</option>
          </select>
        </div>

        <div>
          <label htmlFor="img-pdf-margin" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
            Margin (pt, 0–72)
          </label>
          <input
            id="img-pdf-margin"
            type="number"
            min={0}
            max={72}
            value={marginPt}
            onChange={(e) => {
              clearDownload();
              setMarginPt(e.target.value);
            }}
            className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-[var(--status-error-border)] bg-[var(--status-error-bg)] p-4 text-sm text-[var(--status-error-ink)]">
          {error}
        </div>
      )}

      {images.length > 0 && (
        <div className="space-y-4">
          <ul className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-lg overflow-hidden">
            {images.map((img, index) => (
              <li
                key={img.id}
                className="px-4 py-3 bg-[var(--surface)] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={img.previewUrl}
                    alt={img.name}
                    className="w-10 h-10 rounded object-cover border border-[var(--border-hairline)] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--ink-primary)] truncate">
                      {index + 1}. {img.name}
                    </p>
                    <p className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                      {img.format.toUpperCase()} · {formatFileSize(img.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveImage(index, -1)}
                    aria-label={`Move "${img.name}" up`}
                    className="p-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] disabled:opacity-35"
                  >
                    <ArrowUp className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={index === images.length - 1}
                    onClick={() => moveImage(index, 1)}
                    aria-label={`Move "${img.name}" down`}
                    className="p-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] disabled:opacity-35"
                  >
                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(img.id)}
                    aria-label={`Remove "${img.name}"`}
                    className="p-1.5 rounded-md text-[var(--ink-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-ink)]"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <button
            type="button"
            disabled={isProcessing}
            onClick={handleConvert}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold disabled:opacity-50 hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            <ImagePlus className="w-4 h-4" aria-hidden="true" />
            <span>{isProcessing ? 'Generating PDF...' : 'Create PDF from images'}</span>
          </button>
        </div>
      )}

      {downloadUrl && outputInfo && (
        <div
          role="status"
          className="rounded-lg border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-5 flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <p className="text-sm font-semibold text-[var(--ink-primary)]">PDF created successfully</p>
            <p className="text-xs font-mono tabular-nums text-[var(--ink-muted)] mt-0.5">
              {outputInfo.pages} page{outputInfo.pages === 1 ? '' : 's'} · {formatFileSize(outputInfo.size)}
            </p>
          </div>
          <a
            href={downloadUrl}
            download="images-document.pdf"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--accent-secondary)] text-[var(--accent-secondary-ink)] text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}
