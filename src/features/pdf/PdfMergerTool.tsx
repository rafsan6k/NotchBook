import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Download, FileUp, Trash2 } from 'lucide-react';
import {
  PDF_MAX_FILE_BYTES,
  PDF_MAX_MERGE_COUNT,
  PDF_MAX_TOTAL_BYTES,
  formatFileSize,
  inspectPdfBytes,
  mergePdfBuffers,
} from '../../lib/tools/pdfUtils';

interface QueuedPdf {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
}

export function PdfMergerTool() {
  const [files, setFiles] = useState<QueuedPdf[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [outputSummary, setOutputSummary] = useState<{ size: number; pages: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const revokePreviousDownload = () => {
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }
    setOutputSummary(null);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (selected.length === 0) return;

    setError(null);
    revokePreviousDownload();

    if (files.length + selected.length > PDF_MAX_MERGE_COUNT) {
      setError(`You can merge up to ${PDF_MAX_MERGE_COUNT} PDF files at once.`);
      return;
    }

    let runningTotal = files.reduce((acc, f) => acc + f.size, 0);
    const additions: QueuedPdf[] = [];

    for (const file of selected) {
      if (file.size === 0) {
        setError(`"${file.name}" is empty (0 bytes).`);
        return;
      }
      if (file.size > PDF_MAX_FILE_BYTES) {
        setError(`"${file.name}" exceeds the ${formatFileSize(PDF_MAX_FILE_BYTES)} per-file limit.`);
        return;
      }
      runningTotal += file.size;
      if (runningTotal > PDF_MAX_TOTAL_BYTES) {
        setError(`Combined total size exceeds the ${formatFileSize(PDF_MAX_TOTAL_BYTES)} browser memory limit.`);
        return;
      }

      const buf = new Uint8Array(await file.arrayBuffer());
      const check = await inspectPdfBytes(buf, file.name);
      if (!check.ok) {
        setError(check.error);
        return;
      }

      additions.push({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        pageCount: check.pageCount,
        bytes: buf,
      });
    }

    setFiles((prev) => [...prev, ...additions]);
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= files.length) return;
    revokePreviousDownload();
    setFiles((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const removeItem = (id: string) => {
    revokePreviousDownload();
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleMerge = async () => {
    if (isProcessing || files.length < 2) return;
    setError(null);
    revokePreviousDownload();
    setIsProcessing(true);

    try {
      const res = await mergePdfBuffers(files.map((f) => ({ name: f.name, bytes: f.bytes })));
      if (!res.ok) {
        setError(res.error);
        return;
      }
      const blob = new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setOutputSummary({ size: res.bytes.byteLength, pages: res.pageCount });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-6">
        <label htmlFor="pdf-merge-input" className="block text-sm font-medium text-[var(--ink-primary)] mb-1">
          Select PDF files to merge
        </label>
        <p className="text-xs text-[var(--ink-muted)] mb-4">
          Accepted format: PDF (.pdf). Limits: up to {PDF_MAX_MERGE_COUNT} files, max{' '}
          {formatFileSize(PDF_MAX_FILE_BYTES)} per file, {formatFileSize(PDF_MAX_TOTAL_BYTES)} combined.
        </p>
        <input
          ref={fileInputRef}
          id="pdf-merge-input"
          type="file"
          accept=".pdf,application/pdf"
          multiple
          onChange={handleFileSelect}
          className="block w-full text-sm text-[var(--ink-muted)] file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[var(--accent-primary)] file:text-[var(--accent-primary-ink)] hover:file:bg-[var(--accent-primary-hover)]"
        />
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-[var(--status-error-border)] bg-[var(--status-error-bg)] p-4 text-sm text-[var(--status-error-ink)]">
          {error}
        </div>
      )}

      {files.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>{files.length} file{files.length === 1 ? '' : 's'} queued in merge order</span>
            <button
              type="button"
              onClick={() => {
                revokePreviousDownload();
                setFiles([]);
                setError(null);
              }}
              className="hover:text-[var(--status-error-ink)] transition-colors"
            >
              Clear list
            </button>
          </div>

          <ul className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-lg overflow-hidden">
            {files.map((f, index) => (
              <li
                key={f.id}
                className="px-4 py-3 bg-[var(--surface)] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--ink-primary)] truncate">
                    {index + 1}. {f.name}
                  </p>
                  <p className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                    {f.pageCount} page{f.pageCount === 1 ? '' : 's'} · {formatFileSize(f.size)}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveItem(index, -1)}
                    aria-label={`Move "${f.name}" up`}
                    className="p-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] disabled:opacity-35"
                  >
                    <ArrowUp className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={index === files.length - 1}
                    onClick={() => moveItem(index, 1)}
                    aria-label={`Move "${f.name}" down`}
                    className="p-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] disabled:opacity-35"
                  >
                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(f.id)}
                    aria-label={`Remove "${f.name}"`}
                    className="p-1.5 rounded-md text-[var(--ink-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-ink)]"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={files.length < 2 || isProcessing}
              onClick={handleMerge}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold disabled:opacity-50 hover:bg-[var(--accent-primary-hover)] transition-colors"
            >
              <FileUp className="w-4 h-4" aria-hidden="true" />
              <span>{isProcessing ? 'Merging PDFs...' : 'Merge PDFs'}</span>
            </button>
            {files.length < 2 && (
              <span className="text-xs text-[var(--ink-muted)]">
                Add at least 1 more PDF file to enable merging.
              </span>
            )}
          </div>
        </div>
      )}

      {downloadUrl && outputSummary && (
        <div
          role="status"
          className="rounded-lg border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-5 flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <p className="text-sm font-semibold text-[var(--ink-primary)]">
              Merged PDF ready
            </p>
            <p className="text-xs font-mono tabular-nums text-[var(--ink-muted)] mt-0.5">
              {outputSummary.pages} total pages · {formatFileSize(outputSummary.size)}
            </p>
          </div>
          <a
            href={downloadUrl}
            download="merged-document.pdf"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--accent-secondary)] text-[var(--accent-secondary-ink)] text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download merged PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}
