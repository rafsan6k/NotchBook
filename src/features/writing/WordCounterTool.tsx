import React, { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { analyzeWords } from '../../lib/tools/writing';

export function WordCounterTool() {
  const [text, setText] = useState('');
  const [wpm, setWpm] = useState('200');
  const [copied, setCopied] = useState(false);

  const rawWpmNum = Number(wpm);
  const wpmInvalid =
    wpm.trim() === '' || !Number.isFinite(rawWpmNum) || rawWpmNum < 50 || rawWpmNum > 1000;
  const parsedWpm = wpmInvalid ? 200 : Math.round(rawWpmNum);
  const metrics = analyzeWords(text, parsedWpm);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">Words</p>
          <p data-testid="wc-words" className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--accent-primary)]">
            {metrics.words}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">Characters</p>
          <p data-testid="wc-chars" className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
            {metrics.charactersWithSpaces}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">No spaces</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
            {metrics.charactersWithoutSpaces}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">Sentences</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
            {metrics.sentences}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">Paragraphs</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
            {metrics.paragraphs}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
          <p className="text-xs text-[var(--ink-muted)]">Read time</p>
          <p className="mt-1 text-lg font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
            {metrics.readingTimeLabel}
          </p>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <label htmlFor="word-counter-input" className="text-sm font-medium text-[var(--ink-primary)]">
            Text to analyze
          </label>
          <div className="flex items-center gap-2">
            <label htmlFor="wc-wpm" className="text-xs text-[var(--ink-muted)]">
              Reading speed (WPM):
            </label>
            <input
              id="wc-wpm"
              type="number"
              min={50}
              max={1000}
              value={wpm}
              aria-invalid={wpmInvalid}
              onChange={(e) => setWpm(e.target.value)}
              className="w-20 px-2 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs font-mono tabular-nums text-[var(--ink-primary)]"
            />
          </div>
        </div>
        {wpmInvalid && (
          <p role="alert" className="mb-2 text-xs text-[var(--status-error-ink)]">
            Enter a reading speed between 50 and 1000 WPM (using default 200 WPM until corrected).
          </p>
        )}
        <textarea
          id="word-counter-input"
          rows={10}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste or type your essay, abstract, or notes here..."
          className="w-full p-4 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--ink-muted)]">
          Reading time assumes <span className="font-mono">{parsedWpm}</span> words per minute. Words are counted by whitespace-delimited tokens; characters count visual grapheme clusters.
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
