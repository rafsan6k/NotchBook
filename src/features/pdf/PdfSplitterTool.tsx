import React, { useEffect, useState } from 'react';
import { Download, Scissors } from 'lucide-react';
import {
  PDF_MAX_FILE_BYTES,
  formatFileSize,
  inspectPdfBytes,
  parsePageRangeExpression,
  splitPdfBuffer,
} from '../../lib/tools/pdfUtils';

export function PdfSplitterTool() {
  const [sourceFile, setSourceFile] = useState<{
    name: string;
    size: number;
    pageCount: number;
    bytes: Uint8Array;
  } | null>(null);
  const [rangeInput, setRangeInput] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [outputInfo, setOutputInfo] = useState<{ pages: number; size: number } | null>(null);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const clearDownload = () => {
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }
    setOutputInfo(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    clearDownload();

    if (file.size === 0) {
      setError('Selected file is empty (0 bytes).');
      return;
    }
    if (file.size > PDF_MAX_FILE_BYTES) {
      setError(`File exceeds the ${formatFileSize(PDF_MAX_FILE_BYTES)} browser limit.`);
      return;
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const check = await inspectPdfBytes(bytes, file.name);
    if (!check.ok) {
      setSourceFile(null);
      setError(check.error);
      return;
    }

    setSourceFile({
      name: file.name,
      size: file.size,
      pageCount: check.pageCount,
      bytes,
    });
    setRangeInput(check.pageCount > 1 ? `1-${Math.min(2, check.pageCount)}` : '1');
  };

  const parsedRange = sourceFile
    ? parsePageRangeExpression(rangeInput, sourceFile.pageCount)
    : null;

  const handleSplit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceFile || isProcessing) return;
    clearDownload();

    const parsed = parsePageRangeExpression(rangeInput, sourceFile.pageCount);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }

    setError(null);
    setIsProcessing(true);
    try {
      const res = await splitPdfBuffer(sourceFile.bytes, sourceFile.name, parsed.pages);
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
        <label htmlFor="pdf-split-input" className="block text-sm font-medium text-[var(--ink-primary)] mb-1">
          Select a PDF file to extract pages from
        </label>
        <p className="text-xs text-[var(--ink-muted)] mb-4">
          Accepted format: single unencrypted PDF (.pdf), max {formatFileSize(PDF_MAX_FILE_BYTES)}.
        </p>
        <input
          id="pdf-split-input"
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="block w-full text-sm text-[var(--ink-muted)] file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[var(--accent-primary)] file:text-[var(--accent-primary-ink)] hover:file:bg-[var(--accent-primary-hover)]"
        />
      </div>

      {sourceFile && (
        <form onSubmit={handleSplit} className="space-y-4">
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-[var(--ink-primary)]">{sourceFile.name}</p>
              <p className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                {sourceFile.pageCount} total page{sourceFile.pageCount === 1 ? '' : 's'} · {formatFileSize(sourceFile.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearDownload();
                setSourceFile(null);
                setError(null);
              }}
              className="text-xs text-[var(--ink-muted)] hover:text-[var(--status-error-ink)] transition-colors"
            >
              Remove file
            </button>
          </div>

          <div>
            <label htmlFor="split-range" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Pages or ranges to extract (1–{sourceFile.pageCount}, e.g., 1-3, 5)
            </label>
            <input
              id="split-range"
              type="text"
              value={rangeInput}
              onChange={(e) => {
                setRangeInput(e.target.value);
                clearDownload();
                setError(null);
              }}
              placeholder="e.g., 1-3, 5"
              className="w-full px-3 py-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] font-mono text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>

          {parsedRange && parsedRange.ok ? (
            <p className="text-xs text-[var(--ink-secondary)]">
              Preview: <span className="font-mono font-medium text-[var(--ink-primary)]">{parsedRange.pages.length}</span> page
              {parsedRange.pages.length === 1 ? '' : 's'} will be extracted in order:{' '}
              <span className="font-mono">
                {parsedRange.pages.slice(0, 15).join(', ')}
                {parsedRange.pages.length > 15 ? ', ...' : ''}
              </span>
            </p>
          ) : parsedRange && !parsedRange.ok ? (
            <p role="alert" className="text-xs text-[var(--status-error-ink)]">
              {parsedRange.error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isProcessing || !parsedRange?.ok}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold disabled:opacity-50 hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            <Scissors className="w-4 h-4" aria-hidden="true" />
            <span>{isProcessing ? 'Extracting pages...' : 'Extract pages to PDF'}</span>
          </button>
        </form>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-[var(--status-error-border)] bg-[var(--status-error-bg)] p-4 text-sm text-[var(--status-error-ink)]">
          {error}
        </div>
      )}

      {downloadUrl && outputInfo && (
        <div
          role="status"
          className="rounded-lg border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-5 flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <p className="text-sm font-semibold text-[var(--ink-primary)]">Extracted PDF ready</p>
            <p className="text-xs font-mono tabular-nums text-[var(--ink-muted)] mt-0.5">
              {outputInfo.pages} page{outputInfo.pages === 1 ? '' : 's'} · {formatFileSize(outputInfo.size)}
            </p>
          </div>
          <a
            href={downloadUrl}
            download="extracted-pages.pdf"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--accent-secondary)] text-[var(--accent-secondary-ink)] text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download extracted PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}
