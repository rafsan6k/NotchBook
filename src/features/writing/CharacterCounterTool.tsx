import React, { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { analyzeCharacters } from '../../lib/tools/writing';

export function CharacterCounterTool() {
  const [text, setText] = useState('');
  const [limit, setLimit] = useState('');
  const [copied, setCopied] = useState(false);

  const metrics = analyzeCharacters(text);
  const trimmedLimit = limit.trim();
  const limitNum = Number(trimmedLimit);
  const limitInvalid =
    trimmedLimit !== '' && (!Number.isFinite(limitNum) || limitNum <= 0 || !Number.isInteger(limitNum));
  const parsedLimit = trimmedLimit !== '' && !limitInvalid ? limitNum : null;
  const remaining = parsedLimit !== null ? parsedLimit - metrics.graphemesWithSpaces : null;

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">Characters (with spaces)</p>
          <p data-testid="cc-with-spaces" className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--accent-primary)]">
            {metrics.graphemesWithSpaces}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">Without spaces</p>
          <p data-testid="cc-no-spaces" className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
            {metrics.graphemesWithoutSpaces}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">Words</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
            {metrics.words}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">Lines</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
            {metrics.lines}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="w-full sm:w-56">
          <label htmlFor="cc-limit" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
            Optional character limit
          </label>
          <input
            id="cc-limit"
            type="number"
            min={1}
            step={1}
            value={limit}
            aria-invalid={limitInvalid}
            onChange={(e) => setLimit(e.target.value)}
            placeholder="e.g., 280 or 1500"
            className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-mono tabular-nums text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
          />
        </div>

        {limitInvalid ? (
          <p role="alert" className="text-xs text-[var(--status-error-ink)]">
            Enter a whole number greater than 0 for the character limit.
          </p>
        ) : (
          remaining !== null && (
            <p
              role="status"
              className={`text-sm font-mono tabular-nums font-medium ${
                remaining < 0 ? 'text-[var(--status-error-ink)]' : 'text-[var(--status-success-ink)]'
              }`}
            >
              {remaining >= 0 ? `${remaining} characters remaining` : `${Math.abs(remaining)} characters over limit`}
            </p>
          )
        )}
      </div>

      <div>
        <label htmlFor="char-counter-input" className="block text-sm font-medium text-[var(--ink-primary)] mb-2">
          Text input
        </label>
        <textarea
          id="char-counter-input"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste text (supports multilingual text and emoji)..."
          className="w-full p-4 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
          Model: Grapheme clusters ({metrics.graphemesWithSpaces}) · Unicode code points ({metrics.codePointsWithSpaces}) · UTF-16 units ({metrics.utf16UnitsWithSpaces})
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!text}
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] disabled:opacity-45 transition-colors"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>{copied ? 'Copied' : 'Copy text'}</span>
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() => setText('')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] disabled:opacity-45 transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>
    </div>
  );
}
