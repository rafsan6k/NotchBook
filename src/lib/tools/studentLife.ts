export type BudgetEntryType = 'income' | 'expense';

export interface BudgetEntry {
  id: string;
  type: BudgetEntryType;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  note: string;
}

export interface BudgetSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
}

export const CURRENCY_OPTIONS = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
  { code: 'CAD', symbol: 'CA$', label: 'CAD (CA$)' },
  { code: 'AUD', symbol: 'A$', label: 'AUD (A$)' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥)' },
] as const;

export function validateBudgetInput(input: {
  amount: string;
  category: string;
  date: string;
}): { valid: boolean; parsedAmount?: number; error?: string } {
  const num = Number(input.amount);
  if (input.amount.trim() === '' || !Number.isFinite(num) || num <= 0) {
    return { valid: false, error: 'Amount must be a positive number greater than zero.' };
  }
  if (!input.category.trim()) {
    return { valid: false, error: 'Select or enter a category.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    return { valid: false, error: 'Enter a valid YYYY-MM-DD date.' };
  }
  return { valid: true, parsedAmount: Number(num.toFixed(2)) };
}

export function computeBudgetSummary(entries: BudgetEntry[]): BudgetSummary {
  let totalIncome = 0;
  let totalExpenses = 0;
  for (const e of entries) {
    if (e.type === 'income') {
      totalIncome += e.amount;
    } else {
      totalExpenses += e.amount;
    }
  }
  totalIncome = Number(totalIncome.toFixed(2));
  totalExpenses = Number(totalExpenses.toFixed(2));
  const balance = Number((totalIncome - totalExpenses).toFixed(2));
  return { totalIncome, totalExpenses, balance };
}

export type AttendanceStatus = 'attended' | 'absent' | 'excused';
export type ExcusedRule = 'exclude' | 'count-as-attended' | 'count-in-denominator';

export interface AttendanceSession {
  id: string;
  date: string;
  status: AttendanceStatus;
  note: string;
}

export interface AttendanceCourse {
  id: string;
  name: string;
  targetPercent: number;
  sessions: AttendanceSession[];
}

export interface AttendanceStats {
  attended: number;
  absent: number;
  excused: number;
  totalSessions: number;
  numerator: number;
  denominator: number;
  percentage: number | null;
  ruleDescription: string;
}

export function computeAttendanceStats(
  sessions: AttendanceSession[],
  rule: ExcusedRule
): AttendanceStats {
  let attended = 0;
  let absent = 0;
  let excused = 0;

  for (const s of sessions) {
    if (s.status === 'attended') attended++;
    else if (s.status === 'absent') absent++;
    else excused++;
  }

  let numerator = attended;
  let denominator = attended + absent;
  let ruleDescription = 'Attended ÷ (Attended + Absent) — Excused sessions excluded';

  if (rule === 'count-as-attended') {
    numerator = attended + excused;
    denominator = attended + absent + excused;
    ruleDescription = '(Attended + Excused) ÷ All Sessions — Excused counted as present';
  } else if (rule === 'count-in-denominator') {
    numerator = attended;
    denominator = attended + absent + excused;
    ruleDescription = 'Attended ÷ All Sessions — Excused counted in total sessions only';
  }

  const percentage = denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : null;

  return {
    attended,
    absent,
    excused,
    totalSessions: sessions.length,
    numerator,
    denominator,
    percentage,
    ruleDescription,
  };
}
