import React, { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { TextFormatOp, applyTextFormat } from '../../lib/tools/writing';

const OPERATIONS: { op: TextFormatOp; label: string }[] = [
  { op: 'uppercase', label: 'UPPERCASE' },
  { op: 'lowercase', label: 'lowercase' },
  { op: 'titlecase', label: 'Title Case' },
  { op: 'sentencecase', label: 'Sentence case' },
  { op: 'trim-spaces', label: 'Trim extra spaces' },
  { op: 'remove-blank-lines', label: 'Remove blank lines' },
  { op: 'normalize-line-breaks', label: 'Normalize line breaks' },
];

export function TextFormatterTool() {
  const [sourceText, setSourceText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [lastOperation, setLastOperation] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const runOperation = (op: TextFormatOp, label: string) => {
    const base = outputText || sourceText;
    const formatted = applyTextFormat(base, op);
    setOutputText(formatted);
    setLastOperation(label);
  };

  const handleReset = () => {
    setOutputText('');
    setLastOperation(null);
  };

  const handleCopy = async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard error
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="fmt-source" className="block text-sm font-medium text-[var(--ink-primary)] mb-2">
            Source text (remains unchanged)
          </label>
          <textarea
            id="fmt-source"
            rows={8}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Paste text here, then choose an operation below..."
            className="w-full p-4 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
          />
        </div>

        <div>
          <label htmlFor="fmt-output" className="block text-sm font-medium text-[var(--ink-primary)] mb-2">
            Formatted output {lastOperation ? `(${lastOperation})` : ''}
          </label>
          <textarea
            id="fmt-output"
            rows={8}
            readOnly
            value={outputText}
            placeholder="Choose a formatting operation below to generate output..."
            className="w-full p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
          />
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-medium text-[var(--ink-muted)]">
          Formatting operations (apply sequentially to output, or click Reset Output to start fresh from source):
        </p>
        <div className="flex flex-wrap gap-2">
          {OPERATIONS.map((item) => (
            <button
              key={item.op}
              type="button"
              disabled={!sourceText && !outputText}
              onClick={() => runOperation(item.op, item.label)}
              className="px-3.5 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] disabled:opacity-45 transition-colors"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2">
        <button
          type="button"
          disabled={!outputText}
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] disabled:opacity-45 transition-colors"
        >
          <Copy className="w-4 h-4" aria-hidden="true" />
          <span>{copied ? 'Copied output' : 'Copy output'}</span>
        </button>
        <button
          type="button"
          disabled={!outputText}
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] disabled:opacity-45 transition-colors"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Reset output</span>
        </button>
        <button
          type="button"
          disabled={!sourceText && !outputText}
          onClick={() => {
            setSourceText('');
            setOutputText('');
            setLastOperation(null);
          }}
          className="px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] disabled:opacity-45 transition-colors"
        >
          Clear all
        </button>
      </div>
    </div>
  );
}
