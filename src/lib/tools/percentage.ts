export type PercentageMode =
  | 'percent-of'
  | 'what-percent'
  | 'increase-decrease'
  | 'percent-change';

export interface PercentageResult {
  ok: true;
  value: number;
  formatted: string;
  formula: string;
  explanation: string;
}

export interface PercentageError {
  ok: false;
  error: string;
}

function fmt(n: number): string {
  if (Object.is(n, -0)) return '0';
  return String(Number(n.toFixed(6)));
}

export function calculatePercentage(
  mode: PercentageMode,
  aRaw: string,
  bRaw: string,
  direction: 'increase' | 'decrease' = 'increase'
): PercentageResult | PercentageError {
  if (aRaw.trim() === '' || bRaw.trim() === '') {
    return { ok: false, error: 'Enter both numeric inputs to calculate.' };
  }
  const a = Number(aRaw);
  const b = Number(bRaw);
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    return { ok: false, error: 'Both inputs must be valid finite numbers.' };
  }

  switch (mode) {
    case 'percent-of': {
      // a% of b
      const value = (a / 100) * b;
      return {
        ok: true,
        value,
        formatted: fmt(value),
        formula: `(${fmt(a)} ÷ 100) × ${fmt(b)} = ${fmt(value)}`,
        explanation: `${fmt(a)}% of ${fmt(b)} equals ${fmt(value)}.`,
      };
    }
    case 'what-percent': {
      // a is what % of b
      if (b === 0) {
        return { ok: false, error: 'Total / base value (Y) cannot be zero when dividing.' };
      }
      const value = (a / b) * 100;
      return {
        ok: true,
        value,
        formatted: `${fmt(value)}%`,
        formula: `(${fmt(a)} ÷ ${fmt(b)}) × 100 = ${fmt(value)}%`,
        explanation: `${fmt(a)} is ${fmt(value)}% of ${fmt(b)}.`,
      };
    }
    case 'increase-decrease': {
      // a increased/decreased by b%
      const factor = direction === 'increase' ? 1 + b / 100 : 1 - b / 100;
      const value = a * factor;
      const sign = direction === 'increase' ? '+' : '−';
      return {
        ok: true,
        value,
        formatted: fmt(value),
        formula: `${fmt(a)} × (1 ${sign} ${fmt(b)} ÷ 100) = ${fmt(value)}`,
        explanation: `${fmt(a)} ${direction}d by ${fmt(b)}% equals ${fmt(value)}.`,
      };
    }
    case 'percent-change': {
      // % change from a to b
      if (a === 0) {
        return {
          ok: false,
          error: 'Original value (From) cannot be zero because percentage change divides by the original value.',
        };
      }
      const value = ((b - a) / Math.abs(a)) * 100;
      const signed = value > 0 ? `+${fmt(value)}%` : `${fmt(value)}%`;
      const trend = value > 0 ? 'increase' : value < 0 ? 'decrease' : 'no change';
      return {
        ok: true,
        value,
        formatted: signed,
        formula: `((${fmt(b)} − ${fmt(a)}) ÷ |${fmt(a)}|) × 100 = ${signed}`,
        explanation: `Moving from ${fmt(a)} to ${fmt(b)} is a ${fmt(Math.abs(value))}% ${trend}.`,
      };
    }
  }
}
