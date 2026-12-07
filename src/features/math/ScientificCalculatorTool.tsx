import React, { useState } from 'react';
import { Copy, Delete, RotateCcw } from 'lucide-react';
import { AngleMode, evaluateExpression } from '../../lib/tools/calculator';

interface HistoryItem {
  expr: string;
  mode: AngleMode;
  result: string;
}

const KEYPAD_ROWS: { label: string; insert: string; variant?: 'op' | 'func' }[][] = [
  [
    { label: 'sin', insert: 'sin(', variant: 'func' },
    { label: 'cos', insert: 'cos(', variant: 'func' },
    { label: 'tan', insert: 'tan(', variant: 'func' },
    { label: '√', insert: 'sqrt(', variant: 'func' },
    { label: '(', insert: '(', variant: 'op' },
    { label: ')', insert: ')', variant: 'op' },
  ],
  [
    { label: 'ln', insert: 'ln(', variant: 'func' },
    { label: 'log', insert: 'log(', variant: 'func' },
    { label: 'x^y', insert: '^', variant: 'op' },
    { label: 'π', insert: 'pi', variant: 'func' },
    { label: 'e', insert: 'e', variant: 'func' },
    { label: 'n!', insert: '!', variant: 'op' },
  ],
  [
    { label: '7', insert: '7' },
    { label: '8', insert: '8' },
    { label: '9', insert: '9' },
    { label: '÷', insert: '/', variant: 'op' },
    { label: '%', insert: '%', variant: 'op' },
    { label: 'Ans', insert: 'Ans', variant: 'func' },
  ],
  [
    { label: '4', insert: '4' },
    { label: '5', insert: '5' },
    { label: '6', insert: '6' },
    { label: '×', insert: '*', variant: 'op' },
    { label: 'asin', insert: 'asin(', variant: 'func' },
    { label: 'acos', insert: 'acos(', variant: 'func' },
  ],
  [
    { label: '1', insert: '1' },
    { label: '2', insert: '2' },
    { label: '3', insert: '3' },
    { label: '−', insert: '-', variant: 'op' },
    { label: 'atan', insert: 'atan(', variant: 'func' },
    { label: 'abs', insert: 'abs(', variant: 'func' },
  ],
  [
    { label: '0', insert: '0' },
    { label: '.', insert: '.' },
    { label: 'e^x', insert: 'exp(', variant: 'func' },
    { label: '+', insert: '+', variant: 'op' },
    { label: '∛', insert: 'cbrt(', variant: 'func' },
    { label: 'log2', insert: 'log2(', variant: 'func' },
  ],
];

export function ScientificCalculatorTool() {
  const [expression, setExpression] = useState('');
  const [angleMode, setAngleMode] = useState<AngleMode>('DEG');
  const [ansValue, setAnsValue] = useState(0);
  const [resultText, setResultText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [copied, setCopied] = useState(false);

  const handleCalculate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const res = evaluateExpression(expression, angleMode, ansValue);
    if (!res.ok) {
      setError(res.error);
      setResultText(null);
      return;
    }
    setError(null);
    setResultText(res.formatted);
    setAnsValue(res.value);
    setHistory((prev) => [{ expr: expression, mode: angleMode, result: res.formatted }, ...prev].slice(0, 12));
  };

  const appendToken = (token: string) => {
    setError(null);
    setExpression((prev) => prev + token);
  };

  const handleCopy = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(resultText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCalculate} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="calc-expr" className="text-sm font-medium text-[var(--ink-primary)]">
            Expression
          </label>
          <div className="flex items-center gap-1 p-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)]">
            {(['DEG', 'RAD'] as AngleMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setAngleMode(mode)}
                aria-pressed={angleMode === mode}
                className={`px-3 py-1 rounded text-xs font-mono font-medium transition-colors ${
                  angleMode === mode
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <input
          id="calc-expr"
          type="text"
          value={expression}
          onChange={(e) => {
            setExpression(e.target.value);
            setError(null);
          }}
          placeholder="e.g., (2 + 3) * 4^2 or sin(30)"
          className="w-full px-4 py-3 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] font-mono text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
        />

        {/* Result or Error Bar */}
        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] px-4 py-3 flex items-center justify-between gap-3 min-h-[58px]">
          <div className="min-w-0">
            <span className="block text-xs text-[var(--ink-muted)]">
              Result ({angleMode} mode)
            </span>
            {error ? (
              <p role="alert" className="text-sm font-medium text-[var(--status-error-ink)]">
                {error}
              </p>
            ) : (
              <p
                data-testid="calc-result"
                className="text-xl font-mono font-semibold tabular-nums text-[var(--ink-primary)] truncate"
              >
                {resultText ?? '—'}
              </p>
            )}
          </div>
          {resultText && (
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy calculation result"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--ink-primary)]"
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            Calculate (=)
          </button>
          <button
            type="button"
            onClick={() => setExpression((prev) => prev.slice(0, -1))}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
          >
            <Delete className="w-4 h-4" aria-hidden="true" />
            <span>Backspace</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setExpression('');
              setResultText(null);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </form>

      {/* Keypad */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2" role="group" aria-label="Scientific keypad">
        {KEYPAD_ROWS.flat().map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={() => appendToken(btn.insert)}
            className={`py-2.5 px-2 rounded-md border text-sm font-mono font-medium transition-colors ${
              btn.variant === 'op'
                ? 'border-[var(--accent-primary)]/35 bg-[var(--accent-soft)] text-[var(--accent-primary)] hover:border-[var(--accent-primary)]'
                : btn.variant === 'func'
                  ? 'border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink-teal)] hover:border-[var(--border-strong)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Session History */}
      {history.length > 0 && (
        <div className="pt-4 border-t border-[var(--border-hairline)]">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-semibold text-[var(--ink-muted)]">Recent Calculations</h2>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              Clear history
            </button>
          </div>
          <ul className="space-y-1.5">
            {history.map((item, i) => (
              <li key={`${item.expr}-${i}`}>
                <button
                  type="button"
                  onClick={() => {
                    setExpression(item.expr);
                    setAngleMode(item.mode);
                  }}
                  className="w-full text-left px-3 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] flex items-center justify-between gap-3 text-xs font-mono hover:border-[var(--border-strong)]"
                >
                  <span className="text-[var(--ink-secondary)] truncate">
                    [{item.mode}] {item.expr}
                  </span>
                  <span className="font-semibold tabular-nums text-[var(--ink-primary)] shrink-0">
                    = {item.result}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
