export interface ExamEntry {
  id: string;
  title: string;
  subject: string;
  dateTimeLocal: string; // YYYY-MM-DDTHH:mm
  notes: string;
  createdAt: number;
}

export interface CountdownBreakdown {
  isPast: boolean;
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  label: string;
}

export function validateExamInput(input: {
  title: string;
  dateTimeLocal: string;
}): { valid: boolean; error?: string } {
  if (!input.title.trim()) {
    return { valid: false, error: 'Exam title is required.' };
  }
  if (!input.dateTimeLocal) {
    return { valid: false, error: 'Exam date and time are required.' };
  }
  const parsed = parseLocalDateTimeMs(input.dateTimeLocal);
  if (parsed === null) {
    return { valid: false, error: 'Enter a valid local date and time.' };
  }
  return { valid: true };
}

export function parseLocalDateTimeMs(dateTimeLocal: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(dateTimeLocal);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const dt = new Date(year, month - 1, day, hour, minute, 0, 0);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day ||
    dt.getHours() !== hour ||
    dt.getMinutes() !== minute
  ) {
    return null;
  }
  return dt.getTime();
}

export function computeCountdown(dateTimeLocal: string, nowMs: number = Date.now()): CountdownBreakdown {
  const targetMs = parseLocalDateTimeMs(dateTimeLocal);
  if (targetMs === null) {
    return {
      isPast: true,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      label: 'Invalid date',
    };
  }
  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return {
      isPast: true,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      label: 'Exam passed',
    };
  }

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  parts.push(`${hours}h`);
  parts.push(`${minutes}m`);

  return {
    isPast: false,
    totalMs: diffMs,
    days,
    hours,
    minutes,
    label: parts.join(' '),
  };
}

export function sortExamEntries(entries: ExamEntry[], nowMs: number = Date.now()): ExamEntry[] {
  return [...entries].sort((a, b) => {
    const ta = parseLocalDateTimeMs(a.dateTimeLocal) ?? 0;
    const tb = parseLocalDateTimeMs(b.dateTimeLocal) ?? 0;
    const aPast = ta <= nowMs;
    const bPast = tb <= nowMs;
    if (aPast !== bPast) {
      return aPast ? 1 : -1;
    }
    if (!aPast) {
      return ta - tb; // Nearest upcoming first
    }
    return tb - ta; // Most recently passed first
  });
}
