import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  AttendanceCourse,
  AttendanceStatus,
  ExcusedRule,
  computeAttendanceStats,
} from '../../lib/tools/studentLife';
import { getLocalIsoDate } from '../../lib/tools/studyPlanner';
import { STRUCTURED_KEYS } from '../../lib/storage';
import { useStructuredStore } from '../../hooks/useStructuredStore';

interface SavedAttendanceState {
  rule: ExcusedRule;
  courses: AttendanceCourse[];
}

const SAMPLE_COURSES: AttendanceCourse[] = [
  {
    id: 'att-1',
    name: 'Calculus II',
    targetPercent: 75,
    sessions: [],
  },
];

const DEFAULT_ATTENDANCE_STATE: SavedAttendanceState = {
  rule: 'exclude',
  courses: SAMPLE_COURSES,
};

function sanitizeAttendanceState(raw: unknown): SavedAttendanceState | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<SavedAttendanceState>;
  const rule: ExcusedRule =
    candidate.rule === 'exclude' ||
    candidate.rule === 'count-as-attended' ||
    candidate.rule === 'count-in-denominator'
      ? candidate.rule
      : 'exclude';
  const courses = Array.isArray(candidate.courses) ? candidate.courses : SAMPLE_COURSES;
  return { rule, courses };
}

export function AttendanceTrackerTool() {
  const [activeCourseId, setActiveCourseId] = useState<string>(SAMPLE_COURSES[0].id);
  const [attState, setAttState] = useStructuredStore<SavedAttendanceState>(
    STRUCTURED_KEYS.ATTENDANCE,
    DEFAULT_ATTENDANCE_STATE,
    {
      sanitize: sanitizeAttendanceState,
      onHydrate: (loaded) => {
        setActiveCourseId((prev) => (loaded.courses.some((c) => c.id === prev) ? prev : loaded.courses[0]?.id ?? ''));
      },
    }
  );

  const { rule, courses } = attState;
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseTarget, setNewCourseTarget] = useState('75');
  const [courseError, setCourseError] = useState<string | null>(null);
  const [confirmDeleteCourseId, setConfirmDeleteCourseId] = useState<string | null>(null);

  const [sessionDate, setSessionDate] = useState(() => getLocalIsoDate());
  const [sessionStatus, setSessionStatus] = useState<AttendanceStatus>('attended');
  const [sessionNote, setSessionNote] = useState('');
  const [sessionError, setSessionError] = useState<string | null>(null);

  const activeCourse = courses.find((c) => c.id === activeCourseId) ?? courses[0] ?? null;

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim()) {
      setCourseError('Enter a course name.');
      return;
    }
    const target = Number(newCourseTarget);
    if (!Number.isFinite(target) || target < 1 || target > 100) {
      setCourseError('Target attendance percentage must be between 1 and 100.');
      return;
    }
    setCourseError(null);
    const created: AttendanceCourse = {
      id: crypto.randomUUID(),
      name: newCourseName.trim(),
      targetPercent: target,
      sessions: [],
    };
    setAttState((prev) => ({ ...prev, courses: [...prev.courses, created] }));
    setActiveCourseId(created.id);
    setNewCourseName('');
    setConfirmDeleteCourseId(null);
  };

  const handleDeleteCourse = (courseId: string) => {
    const remaining = courses.filter((c) => c.id !== courseId);
    setAttState((prev) => ({ ...prev, courses: prev.courses.filter((c) => c.id !== courseId) }));
    setActiveCourseId(remaining[0]?.id ?? '');
    setConfirmDeleteCourseId(null);
  };

  const handleLogSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(sessionDate)) {
      setSessionError('Select a valid session date (YYYY-MM-DD).');
      return;
    }
    const [y, m, d] = sessionDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
      setSessionError('Select a valid calendar date.');
      return;
    }
    setSessionError(null);
    const session = {
      id: crypto.randomUUID(),
      date: sessionDate,
      status: sessionStatus,
      note: sessionNote.trim(),
    };
    setAttState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === activeCourse.id ? { ...c, sessions: [session, ...c.sessions] } : c
      ),
    }));
    setSessionNote('');
  };

  const handleUpdateSessionStatus = (sessionId: string, nextStatus: AttendanceStatus) => {
    if (!activeCourse) return;
    setAttState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === activeCourse.id
          ? {
              ...c,
              sessions: c.sessions.map((s) => (s.id === sessionId ? { ...s, status: nextStatus } : s)),
            }
          : c
      ),
    }));
  };

  const handleDeleteSession = (sessionId: string) => {
    if (!activeCourse) return;
    setAttState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === activeCourse.id
          ? { ...c, sessions: c.sessions.filter((s) => s.id !== sessionId) }
          : c
      ),
    }));
  };

  const stats = activeCourse ? computeAttendanceStats(activeCourse.sessions, rule) : null;

  return (
    <div className="space-y-6">
      {/* Rule & Course Selection */}
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="att-course-select" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Select Course
            </label>
            <select
              id="att-course-select"
              value={activeCourse?.id ?? ''}
              onChange={(e) => {
                setActiveCourseId(e.target.value);
                setConfirmDeleteCourseId(null);
              }}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
            >
              {courses.length === 0 && <option value="">No courses added</option>}
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (Target {c.targetPercent}%)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="att-rule-select" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Excused session denominator rule
            </label>
            <select
              id="att-rule-select"
              value={rule}
              onChange={(e) => setAttState((prev) => ({ ...prev, rule: e.target.value as ExcusedRule }))}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
            >
              <option value="exclude">Exclude excused sessions from denominator</option>
              <option value="count-as-attended">Count excused sessions as attended</option>
              <option value="count-in-denominator">Count excused in total sessions only</option>
            </select>
          </div>
        </div>

        <form noValidate onSubmit={handleAddCourse} className="flex flex-wrap items-end gap-3 pt-3 border-t border-[var(--border-hairline)]">
          <div className="flex-1 min-w-[180px]">
            <label htmlFor="att-new-course" className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Add course
            </label>
            <input
              id="att-new-course"
              type="text"
              value={newCourseName}
              onChange={(e) => setNewCourseName(e.target.value)}
              placeholder="e.g., Data Structures"
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>
          <div className="w-32">
            <label htmlFor="att-new-target" className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Target %
            </label>
            <input
              id="att-new-target"
              type="number"
              min={1}
              max={100}
              value={newCourseTarget}
              onChange={(e) => setNewCourseTarget(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add course</span>
          </button>
        </form>
        {courseError && <p role="alert" className="text-xs text-[var(--status-error-ink)]">{courseError}</p>}
      </div>

      {!activeCourse || !stats ? (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--ink-primary)]">No courses configured</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">Add a course above to start tracking class sessions.</p>
        </div>
      ) : (
        <>
          {/* Stats Summary */}
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                {activeCourse.name}
              </h2>
              {confirmDeleteCourseId === activeCourse.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--status-error-ink)]">Delete course?</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(activeCourse.id)}
                    className="px-2.5 py-1 rounded bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-xs font-medium"
                  >
                    Confirm delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteCourseId(null)}
                    className="px-2.5 py-1 rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-xs text-[var(--ink-primary)]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteCourseId(activeCourse.id)}
                  className="text-xs text-[var(--ink-muted)] hover:text-[var(--status-error-ink)] transition-colors"
                >
                  Delete course
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono tabular-nums">
              <div>
                <p className="text-xs font-sans text-[var(--ink-muted)]">Attendance %</p>
                <p
                  data-testid="att-percentage"
                  className={`mt-1 text-2xl font-semibold ${
                    stats.percentage === null
                      ? 'text-[var(--ink-muted)]'
                      : stats.percentage >= activeCourse.targetPercent
                        ? 'text-[var(--status-success-ink)]'
                        : 'text-[var(--status-error-ink)]'
                  }`}
                >
                  {stats.percentage !== null ? `${stats.percentage}%` : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs font-sans text-[var(--ink-muted)]">Attended</p>
                <p className="mt-1 text-xl font-semibold text-[var(--ink-primary)]">{stats.attended}</p>
              </div>
              <div>
                <p className="text-xs font-sans text-[var(--ink-muted)]">Absent</p>
                <p className="mt-1 text-xl font-semibold text-[var(--ink-primary)]">{stats.absent}</p>
              </div>
              <div>
                <p className="text-xs font-sans text-[var(--ink-muted)]">Excused</p>
                <p className="mt-1 text-xl font-semibold text-[var(--ink-primary)]">{stats.excused}</p>
              </div>
              <div>
                <p className="text-xs font-sans text-[var(--ink-muted)]">Target</p>
                <p className="mt-1 text-xl font-semibold text-[var(--ink-primary)]">{activeCourse.targetPercent}%</p>
              </div>
            </div>

            <p className="text-xs text-[var(--ink-muted)]">
              Calculation rule: <span className="font-mono">{stats.ruleDescription}</span> ({stats.numerator}/{stats.denominator}).
            </p>
          </div>

          {/* Log Session Form */}
          <form
            noValidate
            onSubmit={handleLogSession}
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
          >
            <div className="sm:col-span-3">
              <label htmlFor="att-date" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                Session date
              </label>
              <input
                id="att-date"
                type="date"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="att-status" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                Status
              </label>
              <select
                id="att-status"
                value={sessionStatus}
                onChange={(e) => setSessionStatus(e.target.value as AttendanceStatus)}
                className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
              >
                <option value="attended">Attended</option>
                <option value="absent">Absent</option>
                <option value="excused">Excused</option>
              </select>
            </div>

            <div className="sm:col-span-4">
              <label htmlFor="att-note" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                Topic / note (optional)
              </label>
              <input
                id="att-note"
                type="text"
                value={sessionNote}
                onChange={(e) => setSessionNote(e.target.value)}
                placeholder="e.g., Integration by parts"
                className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full px-4 py-2 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
              >
                Log session
              </button>
            </div>
            {sessionError && (
              <p role="alert" className="sm:col-span-12 text-xs text-[var(--status-error-ink)]">
                {sessionError}
              </p>
            )}
          </form>

          {/* Session History */}
          {activeCourse.sessions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
              <p className="text-sm font-medium text-[var(--ink-primary)]">No sessions recorded for {activeCourse.name}</p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">Log your first class above.</p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-lg overflow-hidden">
              {activeCourse.sessions.map((s) => (
                <li key={s.id} className="px-4 py-3 bg-[var(--surface)] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-mono tabular-nums text-[var(--ink-primary)]">
                      {s.date}
                      {s.note ? <span className="font-sans text-[var(--ink-secondary)]"> · {s.note}</span> : null}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor={`sess-stat-${s.id}`} className="sr-only">
                      Status for session on {s.date}
                    </label>
                    <select
                      id={`sess-stat-${s.id}`}
                      value={s.status}
                      onChange={(e) => handleUpdateSessionStatus(s.id, e.target.value as AttendanceStatus)}
                      className="px-2.5 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--ink-primary)]"
                    >
                      <option value="attended">Attended</option>
                      <option value="absent">Absent</option>
                      <option value="excused">Excused</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteSession(s.id)}
                      aria-label={`Delete session on ${s.date}`}
                      className="p-1.5 rounded-md text-[var(--ink-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-ink)]"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
