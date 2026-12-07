export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD or ''
  estimatedMinutes: number | null;
  completed: boolean;
  createdAt: number;
}

export type TaskStatus = 'completed' | 'overdue' | 'upcoming' | 'unscheduled';

export interface TaskValidationResult {
  valid: boolean;
  error?: string;
}

export function validateStudyTaskInput(input: {
  title: string;
  dueDate?: string;
  estimatedMinutes?: string | number | null;
}): TaskValidationResult {
  const trimmed = input.title.trim();
  if (!trimmed) {
    return { valid: false, error: 'Task title is required.' };
  }
  if (trimmed.length > 140) {
    return { valid: false, error: 'Task title must be 140 characters or fewer.' };
  }
  if (input.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)) {
    return { valid: false, error: 'Due date must be a valid YYYY-MM-DD date.' };
  }
  if (input.dueDate) {
    const [y, m, d] = input.dueDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
      return { valid: false, error: 'Due date is not a valid calendar date.' };
    }
  }
  if (
    input.estimatedMinutes !== undefined &&
    input.estimatedMinutes !== null &&
    input.estimatedMinutes !== ''
  ) {
    const num = Number(input.estimatedMinutes);
    if (!Number.isFinite(num) || num <= 0 || num > 1440) {
      return { valid: false, error: 'Estimated duration must be between 1 and 1440 minutes.' };
    }
  }
  return { valid: true };
}

export function getStudyTaskStatus(task: StudyTask, todayIsoDate: string): TaskStatus {
  if (task.completed) return 'completed';
  if (!task.dueDate) return 'unscheduled';
  if (task.dueDate < todayIsoDate) return 'overdue';
  return 'upcoming';
}

export function getLocalIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function sortStudyTasks(tasks: StudyTask[], todayIsoDate: string): StudyTask[] {
  const order: Record<TaskStatus, number> = {
    overdue: 0,
    upcoming: 1,
    unscheduled: 2,
    completed: 3,
  };

  return [...tasks].sort((a, b) => {
    const sa = getStudyTaskStatus(a, todayIsoDate);
    const sb = getStudyTaskStatus(b, todayIsoDate);
    if (order[sa] !== order[sb]) {
      return order[sa] - order[sb];
    }
    if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
      return a.dueDate.localeCompare(b.dueDate);
    }
    return b.createdAt - a.createdAt;
  });
}
