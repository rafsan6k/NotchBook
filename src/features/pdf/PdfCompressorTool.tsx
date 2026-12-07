import React, { useEffect, useState } from 'react';
import { Download, Minimize2 } from 'lucide-react';
import {
  PDF_MAX_FILE_BYTES,
  compressPdfBuffer,
  formatFileSize,
  inspectPdfBytes,
} from '../../lib/tools/pdfUtils';

export function PdfCompressorTool() {
  const [sourceFile, setSourceFile] = useState<{
    name: string;
    size: number;
    pageCount: number;
    bytes: Uint8Array;
  } | null>(null);
  const [useObjectStreams, setUseObjectStreams] = useState(true);
  const [stripMetadata, setStripMetadata] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [report, setReport] = useState<{
    originalSize: number;
    outputSize: number;
    savedBytes: number;
    reductionPercent: number;
    isSmaller: boolean;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const clearResult = () => {
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }
    setReport(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    clearResult();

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
  };

  const handleCompress = async () => {
    if (!sourceFile || isProcessing) return;
    setError(null);
    clearResult();
    setIsProcessing(true);

    try {
      const res = await compressPdfBuffer(sourceFile.bytes, sourceFile.name, {
        useObjectStreams,
        stripMetadata,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      const blob = new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setReport({
        originalSize: res.originalSize,
        outputSize: res.outputSize,
        savedBytes: res.savedBytes,
        reductionPercent: res.reductionPercent,
        isSmaller: res.isSmaller,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-6">
        <label htmlFor="pdf-compress-input" className="block text-sm font-medium text-[var(--ink-primary)] mb-1">
          Select a PDF file to optimize
        </label>
        <p className="text-xs text-[var(--ink-muted)] mb-4">
          Accepted format: unencrypted PDF (.pdf), max {formatFileSize(PDF_MAX_FILE_BYTES)}. Performs lossless structural optimization in browser memory; embedded images are not lossy-recompressed.
        </p>
        <input
          id="pdf-compress-input"
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="block w-full text-sm text-[var(--ink-muted)] file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[var(--accent-primary)] file:text-[var(--accent-primary-ink)] hover:file:bg-[var(--accent-primary-hover)]"
        />
      </div>

      {sourceFile && (
        <div className="space-y-4">
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-[var(--ink-primary)]">{sourceFile.name}</p>
              <p className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                Original size: {formatFileSize(sourceFile.size)} · {sourceFile.pageCount} page{sourceFile.pageCount === 1 ? '' : 's'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearResult();
                setSourceFile(null);
                setError(null);
              }}
              className="text-xs text-[var(--ink-muted)] hover:text-[var(--status-error-ink)] transition-colors"
            >
              Remove file
            </button>
          </div>

          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4 space-y-2.5">
            <p className="text-xs font-semibold text-[var(--ink-primary)]">Optimization Options</p>
            <label className="flex items-center gap-2.5 text-sm text-[var(--ink-primary)]">
              <input
                type="checkbox"
                checked={useObjectStreams}
                onChange={(e) => setUseObjectStreams(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent-primary)]"
              />
              <span>Pack PDF objects using compressed object streams (lossless)</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm text-[var(--ink-primary)]">
              <input
                type="checkbox"
                checked={stripMetadata}
                onChange={(e) => setStripMetadata(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent-primary)]"
              />
              <span>Clear document info metadata (author, producer, keywords)</span>
            </label>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={handleCompress}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold disabled:opacity-50 hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            <Minimize2 className="w-4 h-4" aria-hidden="true" />
            <span>{isProcessing ? 'Optimizing PDF...' : 'Optimize PDF'}</span>
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-[var(--status-error-border)] bg-[var(--status-error-bg)] p-4 text-sm text-[var(--status-error-ink)]">
          {error}
        </div>
      )}

      {report && downloadUrl && (
        <div
          role="status"
          className={`rounded-lg border p-5 space-y-4 ${
            report.isSmaller
              ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)]'
              : 'border-[var(--status-warn-border)] bg-[var(--status-warn-bg)]'
          }`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono tabular-nums">
            <div>
              <p className="text-xs text-[var(--ink-muted)] font-sans">Original size</p>
              <p className="text-lg font-semibold text-[var(--ink-primary)]">
                {formatFileSize(report.originalSize)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--ink-muted)] font-sans">Output size</p>
              <p className="text-lg font-semibold text-[var(--ink-primary)]">
                {formatFileSize(report.outputSize)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--ink-muted)] font-sans">Net change</p>
              <p className="text-lg font-semibold text-[var(--ink-primary)]">
                {report.isSmaller
                  ? `-${report.reductionPercent.toFixed(1)}% (${formatFileSize(report.savedBytes)} saved)`
                  : report.outputSize > report.originalSize
                    ? `+${Math.abs(report.reductionPercent).toFixed(1)}% (${formatFileSize(Math.abs(report.savedBytes))} larger — not reduced)`
                    : '0% change (unchanged)'}
              </p>
            </div>
          </div>

          {!report.isSmaller && (
            <p className="text-xs text-[var(--status-warn-ink)]">
              This PDF is already compressed or primarily contains pre-compressed image/font streams. Lossless re-saving did not reduce its byte size—keep your original file.
            </p>
          )}

          {report.isSmaller && (
            <a
              href={downloadUrl}
              download={`optimized-${sourceFile?.name ?? 'document.pdf'}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--accent-secondary)] text-[var(--accent-secondary-ink)] text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download optimized PDF</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
