import React, { useState } from 'react';
import { PercentageMode, calculatePercentage } from '../../lib/tools/percentage';

const MODES: { id: PercentageMode; label: string; aLabel: string; bLabel: string }[] = [
  { id: 'percent-of', label: 'X% of Y', aLabel: 'Percentage (X %)', bLabel: 'Base value (Y)' },
  { id: 'what-percent', label: 'X is what % of Y', aLabel: 'Part value (X)', bLabel: 'Total / base value (Y)' },
  {
    id: 'increase-decrease',
    label: 'Increase / Decrease by %',
    aLabel: 'Starting value',
    bLabel: 'Percentage (%)',
  },
  { id: 'percent-change', label: '% Change (From → To)', aLabel: 'Original value (From)', bLabel: 'New value (To)' },
];

export function PercentageCalculatorTool() {
  const [mode, setMode] = useState<PercentageMode>('percent-of');
  const [valA, setValA] = useState('15');
  const [valB, setValB] = useState('200');
  const [direction, setDirection] = useState<'increase' | 'decrease'>('increase');

  const activeMode = MODES.find((m) => m.id === mode)!;
  const result = calculatePercentage(mode, valA, valB, direction);

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)]">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            aria-pressed={mode === m.id}
            className={`px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              mode === m.id
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
        <div>
          <label htmlFor="pct-a" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
            {activeMode.aLabel}
          </label>
          <input
            id="pct-a"
            type="number"
            step="any"
            value={valA}
            onChange={(e) => setValA(e.target.value)}
            className="w-full px-3 py-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
          />
        </div>

        {mode === 'increase-decrease' && (
          <div>
            <label htmlFor="pct-dir" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Direction
            </label>
            <select
              id="pct-dir"
              value={direction}
              onChange={(e) => setDirection(e.target.value as 'increase' | 'decrease')}
              className="w-full px-3 py-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--ink-primary)]"
            >
              <option value="increase">Increase (+)</option>
              <option value="decrease">Decrease (−)</option>
            </select>
          </div>
        )}

        <div>
          <label htmlFor="pct-b" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
            {activeMode.bLabel}
          </label>
          <input
            id="pct-b"
            type="number"
            step="any"
            value={valB}
            onChange={(e) => setValB(e.target.value)}
            className="w-full px-3 py-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
          />
        </div>
      </div>

      {/* Result */}
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-6">
        {result.ok ? (
          <div className="space-y-2">
            <p className="text-xs text-[var(--ink-muted)]">Result</p>
            <p
              data-testid="pct-result"
              className="text-3xl font-mono font-semibold tabular-nums text-[var(--accent-primary)]"
            >
              {result.formatted}
            </p>
            <p className="text-sm text-[var(--ink-primary)]">{result.explanation}</p>
            <p className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
              Formula: {result.formula}
            </p>
          </div>
        ) : (
          <p role="alert" className="text-sm font-medium text-[var(--status-error-ink)]">
            {result.error}
          </p>
        )}
      </div>
    </div>
  );
}
