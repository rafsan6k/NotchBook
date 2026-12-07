import React, { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  StudyTask,
  TaskStatus,
  getLocalIsoDate,
  getStudyTaskStatus,
  sortStudyTasks,
  validateStudyTaskInput,
} from '../../lib/tools/studyPlanner';
import { STRUCTURED_KEYS } from '../../lib/storage';
import { useStructuredStore } from '../../hooks/useStructuredStore';

type FilterMode = 'all' | 'upcoming' | 'overdue' | 'completed';

const sanitizeStudyTasks = (raw: unknown): StudyTask[] | null =>
  Array.isArray(raw) ? (raw as StudyTask[]) : null;

export function StudyPlannerTool() {
  const [tasks, setTasks] = useStructuredStore<StudyTask[]>(
    STRUCTURED_KEYS.STUDY_PLANNER,
    [],
    { sanitize: sanitizeStudyTasks }
  );

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterMode>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editMinutes, setEditMinutes] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const [confirmClearCompleted, setConfirmClearCompleted] = useState(false);

  const today = getLocalIsoDate();

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateStudyTaskInput({ title, dueDate, estimatedMinutes });
    if (!check.valid) {
      setFormError(check.error ?? 'Invalid task input.');
      return;
    }
    setFormError(null);
    const newTask: StudyTask = {
      id: crypto.randomUUID(),
      title: title.trim(),
      subject: subject.trim(),
      dueDate,
      estimatedMinutes: estimatedMinutes.trim() ? Number(estimatedMinutes) : null,
      completed: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
    setTitle('');
    setSubject('');
    setDueDate('');
    setEstimatedMinutes('');
  };

  const startEdit = (task: StudyTask) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditSubject(task.subject);
    setEditDueDate(task.dueDate);
    setEditMinutes(task.estimatedMinutes !== null ? String(task.estimatedMinutes) : '');
    setEditError(null);
  };

  const saveEdit = (taskId: string) => {
    const check = validateStudyTaskInput({
      title: editTitle,
      dueDate: editDueDate,
      estimatedMinutes: editMinutes,
    });
    if (!check.valid) {
      setEditError(check.error ?? 'Invalid task input.');
      return;
    }
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              title: editTitle.trim(),
              subject: editSubject.trim(),
              dueDate: editDueDate,
              estimatedMinutes: editMinutes.trim() ? Number(editMinutes) : null,
            }
          : t
      )
    );
    setEditingId(null);
    setEditError(null);
  };

  const toggleComplete = (taskId: string) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)));
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const clearCompleted = () => {
    setTasks((prev) => prev.filter((t) => !t.completed));
    setConfirmClearCompleted(false);
  };

  const sorted = sortStudyTasks(tasks, today);
  const filtered = sorted.filter((task) => {
    if (filter === 'all') return true;
    const status = getStudyTaskStatus(task, today);
    if (filter === 'upcoming') return status === 'upcoming' || status === 'unscheduled';
    return status === filter;
  });

  const counts = {
    all: tasks.length,
    upcoming: tasks.filter((t) => {
      const s = getStudyTaskStatus(t, today);
      return s === 'upcoming' || s === 'unscheduled';
    }).length,
    overdue: tasks.filter((t) => getStudyTaskStatus(t, today) === 'overdue').length,
    completed: tasks.filter((t) => t.completed).length,
  };

  const renderStatusText = (status: TaskStatus) => {
    switch (status) {
      case 'completed':
        return <span className="text-[var(--status-success-ink)] font-medium">Completed</span>;
      case 'overdue':
        return <span className="text-[var(--status-error-ink)] font-medium">Overdue</span>;
      case 'upcoming':
        return <span className="text-[var(--accent-primary)] font-medium">Upcoming</span>;
      case 'unscheduled':
        return <span className="text-[var(--ink-muted)]">No due date</span>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Add Task Form */}
      <form
        noValidate
        onSubmit={handleAddTask}
        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-4"
      >
        <h2 className="text-sm font-semibold text-[var(--ink-primary)]">Add Study Task</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="task-title" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Task title (required)
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Complete Chapter 5 Problem Set"
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>
          <div>
            <label htmlFor="task-subject" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Subject (optional)
            </label>
            <input
              id="task-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Linear Algebra"
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>
          <div>
            <label htmlFor="task-due" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Due date (optional)
            </label>
            <input
              id="task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="w-full sm:w-52">
            <label htmlFor="task-duration" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Estimated duration (minutes)
            </label>
            <input
              id="task-duration"
              type="number"
              min={1}
              max={1440}
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(e.target.value)}
              placeholder="e.g., 45"
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-mono tabular-nums text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add task</span>
          </button>
        </div>

        {formError && (
          <p role="alert" className="text-sm font-medium text-[var(--status-error-ink)]">
            {formError}
          </p>
        )}
      </form>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)]">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'upcoming', label: `Upcoming (${counts.upcoming})` },
              { id: 'overdue', label: `Overdue (${counts.overdue})` },
              { id: 'completed', label: `Completed (${counts.completed})` },
            ] as { id: FilterMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                filter === tab.id
                  ? 'bg-[var(--surface-elevated)] text-[var(--ink-primary)] border border-[var(--border-strong)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {counts.completed > 0 && (
          <div>
            {confirmClearCompleted ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[var(--ink-secondary)]">Remove {counts.completed} completed?</span>
                <button
                  type="button"
                  onClick={clearCompleted}
                  className="px-2.5 py-1 rounded bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-medium"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearCompleted(false)}
                  className="px-2.5 py-1 rounded border border-[var(--border-hairline)] text-[var(--ink-primary)]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearCompleted(true)}
                className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--status-error-ink)]"
              >
                Clear completed
              </button>
            )}
          </div>
        )}
      </div>

      {/* Task List */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--ink-primary)]">
            {tasks.length === 0 ? 'No study tasks yet' : 'No tasks match this filter'}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            {tasks.length === 0
              ? 'Add your first assignment or revision task above. Saved locally on this device.'
              : 'Switch tabs above to view other tasks.'}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-lg overflow-hidden">
          {filtered.map((task) => {
            const status = getStudyTaskStatus(task, today);
            const isEditing = editingId === task.id;

            return (
              <li key={task.id} className="p-4 bg-[var(--surface-elevated)]">
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="sm:col-span-2">
                        <label htmlFor={`edit-title-${task.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">
                          Title
                        </label>
                        <input
                          id={`edit-title-${task.id}`}
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--ink-primary)]"
                        />
                      </div>
                      <div>
                        <label htmlFor={`edit-subject-${task.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">
                          Subject
                        </label>
                        <input
                          id={`edit-subject-${task.id}`}
                          type="text"
                          value={editSubject}
                          onChange={(e) => setEditSubject(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--ink-primary)]"
                        />
                      </div>
                      <div>
                        <label htmlFor={`edit-due-${task.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">
                          Due date
                        </label>
                        <input
                          id={`edit-due-${task.id}`}
                          type="date"
                          value={editDueDate}
                          onChange={(e) => setEditDueDate(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--ink-primary)]"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="w-40">
                        <label htmlFor={`edit-min-${task.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">
                          Minutes
                        </label>
                        <input
                          id={`edit-min-${task.id}`}
                          type="number"
                          min={1}
                          max={1440}
                          value={editMinutes}
                          onChange={(e) => setEditMinutes(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveEdit(task.id)}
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
                    {editError && (
                      <p role="alert" className="text-xs font-medium text-[var(--status-error-ink)]">
                        {editError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <input
                        id={`complete-${task.id}`}
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleComplete(task.id)}
                        aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'completed'}`}
                        className="mt-1 w-4 h-4 accent-[var(--accent-primary)]"
                      />
                      <div className="min-w-0">
                        <label
                          htmlFor={`complete-${task.id}`}
                          className={`block text-sm font-medium cursor-pointer ${
                            task.completed
                              ? 'line-through text-[var(--ink-muted)]'
                              : 'text-[var(--ink-primary)]'
                          }`}
                        >
                          {task.title}
                        </label>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                          {renderStatusText(status)}
                          {task.subject && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{task.subject}</span>
                            </>
                          )}
                          {task.dueDate && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">Due {task.dueDate}</span>
                            </>
                          )}
                          {task.estimatedMinutes !== null && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{task.estimatedMinutes} min</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(task)}
                        aria-label={`Edit "${task.title}"`}
                        className="p-2 rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink-primary)]"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        aria-label={`Delete "${task.title}"`}
                        className="p-2 rounded-md text-[var(--ink-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-ink)]"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
