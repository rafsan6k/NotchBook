export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';

export interface PomodoroConfig {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
}

export const DEFAULT_POMODORO_CONFIG: PomodoroConfig = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  sessionsBeforeLongBreak: 4,
};

export interface PomodoroValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePomodoroConfig(config: PomodoroConfig): PomodoroValidationResult {
  if (!Number.isInteger(config.focusMinutes) || config.focusMinutes < 1 || config.focusMinutes > 180) {
    return { valid: false, error: 'Focus duration must be a whole number between 1 and 180 minutes.' };
  }
  if (!Number.isInteger(config.shortBreakMinutes) || config.shortBreakMinutes < 1 || config.shortBreakMinutes > 60) {
    return { valid: false, error: 'Short break duration must be a whole number between 1 and 60 minutes.' };
  }
  if (!Number.isInteger(config.longBreakMinutes) || config.longBreakMinutes < 1 || config.longBreakMinutes > 90) {
    return { valid: false, error: 'Long break duration must be a whole number between 1 and 90 minutes.' };
  }
  if (
    !Number.isInteger(config.sessionsBeforeLongBreak) ||
    config.sessionsBeforeLongBreak < 1 ||
    config.sessionsBeforeLongBreak > 12
  ) {
    return { valid: false, error: 'Sessions before long break must be between 1 and 12.' };
  }
  return { valid: true };
}

export function getPhaseDurationMs(phase: PomodoroPhase, config: PomodoroConfig): number {
  const minutes =
    phase === 'focus'
      ? config.focusMinutes
      : phase === 'shortBreak'
        ? config.shortBreakMinutes
        : config.longBreakMinutes;
  return minutes * 60 * 1000;
}

export function getNextPomodoroState(
  currentPhase: PomodoroPhase,
  completedFocusSessions: number,
  config: PomodoroConfig
): { nextPhase: PomodoroPhase; nextCompletedFocusSessions: number } {
  if (currentPhase === 'focus') {
    const nextCount = completedFocusSessions + 1;
    const isLongBreak = nextCount % config.sessionsBeforeLongBreak === 0;
    return {
      nextPhase: isLongBreak ? 'longBreak' : 'shortBreak',
      nextCompletedFocusSessions: nextCount,
    };
  }
  return {
    nextPhase: 'focus',
    nextCompletedFocusSessions: completedFocusSessions,
  };
}

export function computeRemainingMs(endTimestampMs: number, nowMs: number): number {
  return Math.max(0, endTimestampMs - nowMs);
}

export function formatTimerMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
