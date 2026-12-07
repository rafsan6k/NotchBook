import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import {
  DEFAULT_POMODORO_CONFIG,
  PomodoroConfig,
  PomodoroPhase,
  computeRemainingMs,
  formatTimerMs,
  getNextPomodoroState,
  getPhaseDurationMs,
  validatePomodoroConfig,
} from '../../lib/tools/pomodoro';
import { STORAGE_KEYS, safeReadJSON, safeWriteJSON } from '../../lib/storage';

const PHASE_LABELS: Record<PomodoroPhase, string> = {
  focus: 'Focus Session',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

function playOptInChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch {
    // Audio playback unavailable
  }
}

export function PomodoroTool() {
  const [config, setConfig] = useState<PomodoroConfig>(() => {
    const saved = safeReadJSON<PomodoroConfig>(STORAGE_KEYS.POMODORO_SETTINGS, DEFAULT_POMODORO_CONFIG);
    if (!saved.error && saved.value && validatePomodoroConfig(saved.value).valid) {
      return saved.value;
    }
    return DEFAULT_POMODORO_CONFIG;
  });

  const [draftConfig, setDraftConfig] = useState({
    focusMinutes: String(config.focusMinutes),
    shortBreakMinutes: String(config.shortBreakMinutes),
    longBreakMinutes: String(config.longBreakMinutes),
    sessionsBeforeLongBreak: String(config.sessionsBeforeLongBreak),
  });
  const [configError, setConfigError] = useState<string | null>(null);
  const [configSavedNotice, setConfigSavedNotice] = useState<string | null>(null);

  const [phase, setPhase] = useState<PomodoroPhase>('focus');
  const [completedFocusSessions, setCompletedFocusSessions] = useState(0);
  const [status, setStatus] = useState<'idle' | 'running' | 'paused'>('idle');
  const [remainingMs, setRemainingMs] = useState<number>(() => getPhaseDurationMs('focus', config));
  const endTimestampRef = useRef<number | null>(null);

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [notifyEnabled, setNotifyEnabled] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handlePhaseComplete = useCallback(
    (currentPhase: PomodoroPhase, currentCompleted: number) => {
      if (soundEnabled) {
        playOptInChime();
      }
      const { nextPhase, nextCompletedFocusSessions } = getNextPomodoroState(
        currentPhase,
        currentCompleted,
        config
      );
      if (notifyEnabled && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification(`${PHASE_LABELS[currentPhase]} complete`, {
            body: `Next up: ${PHASE_LABELS[nextPhase]}`,
          });
        } catch {
          // Ignore notification runtime failures
        }
      }
      setPhase(nextPhase);
      setCompletedFocusSessions(nextCompletedFocusSessions);
      setStatus('idle');
      endTimestampRef.current = null;
      setRemainingMs(getPhaseDurationMs(nextPhase, config));
      setStatusMessage(`${PHASE_LABELS[currentPhase]} finished. Ready for ${PHASE_LABELS[nextPhase]}.`);
    },
    [config, notifyEnabled, soundEnabled]
  );

  useEffect(() => {
    if (status !== 'running' || endTimestampRef.current === null) return;

    const tick = () => {
      if (endTimestampRef.current === null) return;
      const left = computeRemainingMs(endTimestampRef.current, Date.now());
      setRemainingMs(left);
      if (left <= 0) {
        handlePhaseComplete(phase, completedFocusSessions);
      }
    };

    tick();
    const id = window.setInterval(tick, 250);
    const onVisChange = () => {
      if (document.visibilityState === 'visible') {
        tick();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [status, phase, completedFocusSessions, handlePhaseComplete]);

  const startOrResume = () => {
    setStatusMessage(null);
    const duration = status === 'idle' ? getPhaseDurationMs(phase, config) : remainingMs;
    endTimestampRef.current = Date.now() + duration;
    setRemainingMs(duration);
    setStatus('running');
  };

  const pauseTimer = () => {
    if (endTimestampRef.current !== null) {
      setRemainingMs(computeRemainingMs(endTimestampRef.current, Date.now()));
    }
    endTimestampRef.current = null;
    setStatus('paused');
  };

  const resetTimer = () => {
    endTimestampRef.current = null;
    setStatus('idle');
    setRemainingMs(getPhaseDurationMs(phase, config));
    setStatusMessage(`Reset ${PHASE_LABELS[phase]} to ${config[phase === 'focus' ? 'focusMinutes' : phase === 'shortBreak' ? 'shortBreakMinutes' : 'longBreakMinutes']} minutes.`);
  };

  const skipPhase = () => {
    endTimestampRef.current = null;
    const { nextPhase, nextCompletedFocusSessions } = getNextPomodoroState(
      phase,
      completedFocusSessions,
      config
    );
    setPhase(nextPhase);
    setCompletedFocusSessions(nextCompletedFocusSessions);
    setStatus('idle');
    setRemainingMs(getPhaseDurationMs(nextPhase, config));
    setStatusMessage(`Skipped to ${PHASE_LABELS[nextPhase]}.`);
  };

  const applySettings = (e: React.FormEvent) => {
    e.preventDefault();
    setConfigSavedNotice(null);
    const candidate: PomodoroConfig = {
      focusMinutes: Number(draftConfig.focusMinutes),
      shortBreakMinutes: Number(draftConfig.shortBreakMinutes),
      longBreakMinutes: Number(draftConfig.longBreakMinutes),
      sessionsBeforeLongBreak: Number(draftConfig.sessionsBeforeLongBreak),
    };
    const check = validatePomodoroConfig(candidate);
    if (!check.valid) {
      setConfigError(check.error ?? 'Invalid timer configuration.');
      return;
    }
    setConfigError(null);
    setConfig(candidate);
    safeWriteJSON(STORAGE_KEYS.POMODORO_SETTINGS, candidate);
    if (status === 'idle') {
      setRemainingMs(getPhaseDurationMs(phase, candidate));
      setConfigSavedNotice('Timer durations updated.');
    } else {
      setConfigSavedNotice('Timer durations updated (applies on reset or next phase).');
    }
  };

  const toggleNotifications = async () => {
    if (notifyEnabled) {
      setNotifyEnabled(false);
      return;
    }
    if (typeof Notification === 'undefined') {
      setStatusMessage('Browser notifications are not supported on this device.');
      return;
    }
    if (Notification.permission === 'granted') {
      setNotifyEnabled(true);
    } else if (Notification.permission === 'denied') {
      setStatusMessage('Notification permission was blocked in browser settings.');
    } else {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        setNotifyEnabled(true);
      } else {
        setStatusMessage('Notification permission was not granted.');
      }
    }
  };

  const totalPhaseMs = getPhaseDurationMs(phase, config);
  const progressPct = totalPhaseMs > 0 ? Math.min(100, Math.max(0, ((totalPhaseMs - remainingMs) / totalPhaseMs) * 100)) : 0;

  return (
    <div className="space-y-8">
      {/* Main Timer Display */}
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas)] max-w-full">
            {(['focus', 'shortBreak', 'longBreak'] as PomodoroPhase[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  endTimestampRef.current = null;
                  setStatus('idle');
                  setPhase(p);
                  setRemainingMs(getPhaseDurationMs(p, config));
                  setStatusMessage(null);
                }}
                className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                  phase === p
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {PHASE_LABELS[p]}
              </button>
            ))}
          </div>

          <div className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
            Completed focus sessions:{' '}
            <span className="text-[var(--ink-primary)] font-semibold">{completedFocusSessions}</span>
            <span aria-hidden="true"> · </span>
            Cycle {(completedFocusSessions % config.sessionsBeforeLongBreak) + 1}/{config.sessionsBeforeLongBreak}
          </div>
        </div>

        <div className="text-center py-6">
          <p className="text-sm font-medium text-[var(--ink-secondary)] mb-2">
            {PHASE_LABELS[phase]} · {status === 'running' ? 'Running' : status === 'paused' ? 'Paused' : 'Ready'}
          </p>
          <div
            data-testid="pomodoro-display"
            className="text-6xl sm:text-7xl font-mono font-semibold tabular-nums tracking-tight text-[var(--ink-primary)]"
          >
            {formatTimerMs(remainingMs)}
          </div>

          <div className="mt-6 max-w-md mx-auto h-1.5 rounded-full bg-[var(--border-hairline)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent-primary)] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {status === 'running' ? (
            <button
              type="button"
              onClick={pauseTimer}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold text-sm hover:bg-[var(--accent-primary-hover)] transition-colors"
            >
              <Pause className="w-4 h-4" aria-hidden="true" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startOrResume}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold text-sm hover:bg-[var(--accent-primary-hover)] transition-colors"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>{status === 'paused' ? 'Resume' : 'Start timer'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={resetTimer}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--canvas)] transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={skipPhase}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--canvas)] transition-colors"
          >
            <SkipForward className="w-4 h-4" aria-hidden="true" />
            <span>Skip phase</span>
          </button>
        </div>

        <div className="mt-6 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            aria-pressed={soundEnabled}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
              soundEnabled
                ? 'border-[var(--accent-primary)]/50 bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" aria-hidden="true" /> : <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>Sound chime: {soundEnabled ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={toggleNotifications}
            aria-pressed={notifyEnabled}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
              notifyEnabled
                ? 'border-[var(--accent-primary)]/50 bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Bell className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Desktop notifications: {notifyEnabled ? 'On' : 'Off'}</span>
          </button>
        </div>

        {statusMessage && (
          <p role="status" className="mt-4 text-center text-sm font-medium text-[var(--status-success-ink)]">
            {statusMessage}
          </p>
        )}
      </div>

      {/* Duration Settings */}
      <form noValidate onSubmit={applySettings} className="space-y-4">
        <h2 className="text-sm font-semibold text-[var(--ink-primary)]">Session Durations</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="pomo-focus" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Focus (minutes)
            </label>
            <input
              id="pomo-focus"
              type="number"
              min={1}
              max={180}
              value={draftConfig.focusMinutes}
              onChange={(e) => setDraftConfig({ ...draftConfig, focusMinutes: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
            />
          </div>
          <div>
            <label htmlFor="pomo-short" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Short break (minutes)
            </label>
            <input
              id="pomo-short"
              type="number"
              min={1}
              max={60}
              value={draftConfig.shortBreakMinutes}
              onChange={(e) => setDraftConfig({ ...draftConfig, shortBreakMinutes: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
            />
          </div>
          <div>
            <label htmlFor="pomo-long" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Long break (minutes)
            </label>
            <input
              id="pomo-long"
              type="number"
              min={1}
              max={90}
              value={draftConfig.longBreakMinutes}
              onChange={(e) => setDraftConfig({ ...draftConfig, longBreakMinutes: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
            />
          </div>
          <div>
            <label htmlFor="pomo-cycle" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Sessions before long break
            </label>
            <input
              id="pomo-cycle"
              type="number"
              min={1}
              max={12}
              value={draftConfig.sessionsBeforeLongBreak}
              onChange={(e) => setDraftConfig({ ...draftConfig, sessionsBeforeLongBreak: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
            />
          </div>
        </div>

        {configError && (
          <p role="alert" className="text-sm font-medium text-[var(--status-error-ink)]">
            {configError}
          </p>
        )}
        {configSavedNotice && (
          <p role="status" className="text-sm font-medium text-[var(--status-success-ink)]">
            {configSavedNotice}
          </p>
        )}

        <button
          type="submit"
          className="px-4 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-elevated)] transition-colors"
        >
          Apply timer settings
        </button>
      </form>
    </div>
  );
}
