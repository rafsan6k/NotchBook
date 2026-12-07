import React, { useEffect, useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  ExamEntry,
  computeCountdown,
  sortExamEntries,
  validateExamInput,
} from '../../lib/tools/examCountdown';
import { STRUCTURED_KEYS } from '../../lib/storage';
import { useStructuredStore } from '../../hooks/useStructuredStore';

const sanitizeExamEntries = (raw: unknown): ExamEntry[] | null =>
  Array.isArray(raw) ? (raw as ExamEntry[]) : null;

export function ExamCountdownTool() {
  const [exams, setExams] = useStructuredStore<ExamEntry[]>(
    STRUCTURED_KEYS.EXAM_COUNTDOWN,
    [],
    { sanitize: sanitizeExamEntries }
  );

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dateTimeLocal, setDateTimeLocal] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [editDateTime, setEditDateTime] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    const updateNow = () => setNowMs(Date.now());
    const timer = window.setInterval(updateNow, 15000);
    const onVis = () => {
      if (document.visibilityState === 'visible') updateNow();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const timezoneName =
    typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'Local time';

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateExamInput({ title, dateTimeLocal });
    if (!check.valid) {
      setError(check.error ?? 'Invalid exam input.');
      return;
    }
    setError(null);
    const entry: ExamEntry = {
      id: crypto.randomUUID(),
      title: title.trim(),
      subject: subject.trim(),
      dateTimeLocal,
      notes: notes.trim(),
      createdAt: Date.now(),
    };
    setExams((prev) => [...prev, entry]);
    setTitle('');
    setSubject('');
    setDateTimeLocal('');
    setNotes('');
  };

  const startEdit = (exam: ExamEntry) => {
    setEditingId(exam.id);
    setEditTitle(exam.title);
    setEditSubject(exam.subject);
    setEditDateTime(exam.dateTimeLocal);
    setEditNotes(exam.notes);
    setEditError(null);
  };

  const saveEdit = (id: string) => {
    const check = validateExamInput({ title: editTitle, dateTimeLocal: editDateTime });
    if (!check.valid) {
      setEditError(check.error ?? 'Invalid exam details.');
      return;
    }
    setExams((prev) =>
      prev.map((ex) =>
        ex.id === id
          ? {
              ...ex,
              title: editTitle.trim(),
              subject: editSubject.trim(),
              dateTimeLocal: editDateTime,
              notes: editNotes.trim(),
            }
          : ex
      )
    );
    setEditingId(null);
    setEditError(null);
  };

  const deleteExam = (id: string) => {
    setExams((prev) => prev.filter((ex) => ex.id !== id));
  };

  const sorted = sortExamEntries(exams, nowMs);

  return (
    <div className="space-y-8">
      <form
        noValidate
        onSubmit={handleAddExam}
        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">Add Upcoming Exam</h2>
          <span className="text-xs text-[var(--ink-muted)]">
            Timezone: <span className="font-mono">{timezoneName}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="exam-title" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Exam title (required)
            </label>
            <input
              id="exam-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Organic Chemistry Final"
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>
          <div>
            <label htmlFor="exam-dt" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Exam date &amp; time (required)
            </label>
            <input
              id="exam-dt"
              type="datetime-local"
              value={dateTimeLocal}
              onChange={(e) => setDateTimeLocal(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
            />
          </div>
          <div>
            <label htmlFor="exam-subject" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Subject / Course (optional)
            </label>
            <input
              id="exam-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., CHEM 204"
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex-1 min-w-[220px]">
            <label htmlFor="exam-notes" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Room or revision notes (optional)
            </label>
            <input
              id="exam-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Hall B · Bring scientific calculator"
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add exam</span>
          </button>
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-[var(--status-error-ink)]">
            {error}
          </p>
        )}
      </form>

      {sorted.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--ink-primary)]">No exams tracked yet</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Add an upcoming exam above to see days and hours remaining.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sorted.map((exam) => {
            const cd = computeCountdown(exam.dateTimeLocal, nowMs);
            const isEditing = editingId === exam.id;

            return (
              <div
                key={exam.id}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <label htmlFor={`ex-t-${exam.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">
                        Title
                      </label>
                      <input
                        id={`ex-t-${exam.id}`}
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor={`ex-d-${exam.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">
                          Date &amp; time
                        </label>
                        <input
                          id={`ex-d-${exam.id}`}
                          type="datetime-local"
                          value={editDateTime}
                          onChange={(e) => setEditDateTime(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
                        />
                      </div>
                      <div>
                        <label htmlFor={`ex-s-${exam.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">
                          Subject
                        </label>
                        <input
                          id={`ex-s-${exam.id}`}
                          type="text"
                          value={editSubject}
                          onChange={(e) => setEditSubject(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor={`ex-n-${exam.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">
                        Notes
                      </label>
                      <input
                        id={`ex-n-${exam.id}`}
                        type="text"
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
                      />
                    </div>
                    {editError && (
                      <p role="alert" className="text-xs font-medium text-[var(--status-error-ink)]">
                        {editError}
                      </p>
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveEdit(exam.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-xs font-semibold"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[var(--border-hairline)] text-xs font-medium text-[var(--ink-primary)]"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs text-[var(--ink-muted)]">
                          {exam.subject ? <span>{exam.subject} · </span> : null}
                          <span className={cd.isPast ? 'text-[var(--ink-muted)]' : 'text-[var(--ink-teal)] font-medium'}>
                            {cd.isPast ? 'Past date' : 'Upcoming'}
                          </span>
                        </div>
                        <h3 className="mt-1 text-base font-semibold text-[var(--ink-primary)]">
                          {exam.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(exam)}
                          aria-label={`Edit "${exam.title}"`}
                          className="p-2 rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteExam(exam.id)}
                          aria-label={`Delete "${exam.title}"`}
                          className="p-2 rounded-md text-[var(--ink-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-ink)]"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 py-3 px-4 rounded-md bg-[var(--surface-elevated)] border border-[var(--border-hairline)]">
                      {cd.isPast ? (
                        <p className="text-sm font-medium text-[var(--ink-muted)]">Exam date passed</p>
                      ) : cd.days === 0 && cd.hours === 0 && cd.minutes === 0 ? (
                        <p className="text-sm font-mono font-semibold text-[var(--accent-primary)]">
                          Starting in &lt; 1 min
                        </p>
                      ) : (
                        <div className="flex items-baseline gap-4 font-mono tabular-nums">
                          <div>
                            <span className="text-2xl font-semibold text-[var(--accent-primary)]">{cd.days}</span>
                            <span className="ml-1 text-xs text-[var(--ink-muted)]">days</span>
                          </div>
                          <div>
                            <span className="text-2xl font-semibold text-[var(--ink-primary)]">{cd.hours}</span>
                            <span className="ml-1 text-xs text-[var(--ink-muted)]">hrs</span>
                          </div>
                          <div>
                            <span className="text-2xl font-semibold text-[var(--ink-primary)]">{cd.minutes}</span>
                            <span className="ml-1 text-xs text-[var(--ink-muted)]">min</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 text-xs text-[var(--ink-muted)] space-y-1">
                      <p className="font-mono tabular-nums">
                        Scheduled: {exam.dateTimeLocal.replace('T', ' ')}
                      </p>
                      {exam.notes && <p>{exam.notes}</p>}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
