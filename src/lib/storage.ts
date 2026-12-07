import type { RecentToolEntry } from '../types/tools';

export const PREFERENCE_KEYS = {
  THEME: 'scholardesk_theme',
  FAVORITES: 'scholardesk_favorites',
  RECENTS: 'scholardesk_recents',
  POMODORO_SETTINGS: 'scholardesk_pomodoro_settings',
} as const;

export const STRUCTURED_KEYS = {
  STUDY_PLANNER: 'scholardesk_study_planner_v1',
  EXAM_COUNTDOWN: 'scholardesk_exam_countdown_v1',
  GPA_COURSES: 'scholardesk_gpa_v1',
  FLASHCARD_DECKS: 'scholardesk_flashcards_v1',
  QUIZZES: 'scholardesk_quizzes_v1',
  BUDGET: 'scholardesk_budget_v1',
  ATTENDANCE: 'scholardesk_attendance_v1',
} as const;

export const STORAGE_KEYS = {
  ...PREFERENCE_KEYS,
  ...STRUCTURED_KEYS,
} as const;

export const MAX_RECENT_TOOLS = 20;

export interface StorageReadResult<T> {
  value: T;
  error: boolean;
}

export function safeReadJSON<T>(key: string, fallback: T): StorageReadResult<T> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { value: fallback, error: false };
    }
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return { value: fallback, error: false };
    }
    const parsed = JSON.parse(raw) as T;
    return { value: parsed, error: false };
  } catch {
    return { value: fallback, error: true };
  }
}

export function safeWriteJSON<T>(key: string, value: T): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function safeReadString(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeWriteString(key: string, value: string): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function addRecentTool(
  current: RecentToolEntry[],
  toolId: string,
  nowMs: number = Date.now(),
  maxItems: number = MAX_RECENT_TOOLS
): RecentToolEntry[] {
  const deduped = current.filter((item) => item.toolId !== toolId);
  const updated = [{ toolId, visitedAt: nowMs }, ...deduped];
  return updated.slice(0, maxItems);
}

export function toggleFavoriteId(current: string[], toolId: string): string[] {
  if (current.includes(toolId)) {
    return current.filter((id) => id !== toolId);
  }
  return [...current, toolId];
}
