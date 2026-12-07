import React, { useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  CourseEntry,
  GRADING_SCALES,
  ScaleId,
  calculateWeightedGpa,
} from '../../lib/tools/gpa';
import { STRUCTURED_KEYS } from '../../lib/storage';
import { useStructuredStore } from '../../hooks/useStructuredStore';

interface SavedGpaState {
  scaleId: ScaleId;
  maxCustomPoints: number;
  courses: CourseEntry[];
}

const DEFAULT_COURSES: CourseEntry[] = [
  { id: 'c-1', name: 'Calculus I', credits: '4', gradeLabel: 'A', customPoints: '4.0', percentValue: '94' },
  { id: 'c-2', name: 'Academic Writing', credits: '3', gradeLabel: 'B+', customPoints: '3.3', percentValue: '88' },
];

const DEFAULT_GPA_STATE: SavedGpaState = {
  scaleId: 'us-4.0',
  maxCustomPoints: 4,
  courses: DEFAULT_COURSES,
};

function sanitizeGpaState(raw: unknown): SavedGpaState | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<SavedGpaState>;
  const scaleId: ScaleId =
    candidate.scaleId === 'us-4.0' ||
    candidate.scaleId === 'us-4.3' ||
    candidate.scaleId === 'percentage-4.0' ||
    candidate.scaleId === 'custom'
      ? candidate.scaleId
      : 'us-4.0';
  const maxCustomPoints =
    typeof candidate.maxCustomPoints === 'number' && Number.isFinite(candidate.maxCustomPoints) && candidate.maxCustomPoints > 0
      ? candidate.maxCustomPoints
      : 4;
  const courses = Array.isArray(candidate.courses) ? candidate.courses : DEFAULT_COURSES;
  return { scaleId, maxCustomPoints, courses };
}

export function GpaCalculatorTool() {
  const [maxCustomPointsInput, setMaxCustomPointsInput] = useState<string>('4');
  const [gpaState, setGpaState] = useStructuredStore<SavedGpaState>(
    STRUCTURED_KEYS.GPA_COURSES,
    DEFAULT_GPA_STATE,
    {
      sanitize: sanitizeGpaState,
      onHydrate: (loaded) => {
        setMaxCustomPointsInput(String(loaded.maxCustomPoints));
      },
    }
  );

  const { scaleId, courses } = gpaState;
  const [showScaleTable, setShowScaleTable] = useState(false);

  const parsedMaxCustom = maxCustomPointsInput.trim() === '' ? NaN : Number(maxCustomPointsInput);

  const handleMaxCustomChange = (rawVal: string) => {
    setMaxCustomPointsInput(rawVal);
    const parsed = rawVal.trim() === '' ? NaN : Number(rawVal);
    if (Number.isFinite(parsed) && parsed > 0) {
      setGpaState((prev) => ({ ...prev, maxCustomPoints: parsed }));
    }
  };

  const addCourse = () => {
    setGpaState((prev) => ({
      ...prev,
      courses: [
        ...prev.courses,
        {
          id: crypto.randomUUID(),
          name: '',
          credits: '3',
          gradeLabel: 'A',
          customPoints: '4.0',
          percentValue: '90',
        },
      ],
    }));
  };

  const updateCourse = (id: string, patch: Partial<CourseEntry>) => {
    setGpaState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const removeCourse = (id: string) => {
    setGpaState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }));
  };

  const resetCourses = () => {
    setGpaState((prev) => ({
      ...prev,
      courses: [
        { id: crypto.randomUUID(), name: '', credits: '3', gradeLabel: 'A', customPoints: '4.0', percentValue: '90' },
      ],
    }));
  };

  const handleScaleChange = (nextScale: ScaleId) => {
    setGpaState((prev) => {
      if (nextScale === 'us-4.0' || nextScale === 'us-4.3') {
        const validLabels = new Set(GRADING_SCALES[nextScale].grades.map((g) => g.label));
        return {
          ...prev,
          scaleId: nextScale,
          courses: prev.courses.map((c) => (validLabels.has(c.gradeLabel) ? c : { ...c, gradeLabel: 'A' })),
        };
      }
      return { ...prev, scaleId: nextScale };
    });
  };

  const result = calculateWeightedGpa(courses, scaleId, parsedMaxCustom);
  const displayMax = Number.isFinite(parsedMaxCustom) && parsedMaxCustom > 0 ? parsedMaxCustom : '—';
  const currentScaleInfo =
    scaleId === 'custom'
      ? {
          name: `Custom Scale (0–${displayMax})`,
          description: `Enter numeric grade points directly from 0 up to ${displayMax}.`,
        }
      : GRADING_SCALES[scaleId];

  return (
    <div className="space-y-6">
      {/* Scale Configuration */}
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="w-full sm:w-72">
            <label htmlFor="gpa-scale" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Grading Scale
            </label>
            <select
              id="gpa-scale"
              value={scaleId}
              onChange={(e) => handleScaleChange(e.target.value as ScaleId)}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
            >
              <option value="us-4.0">US Standard 4.0 Scale</option>
              <option value="us-4.3">4.3 Plus/Minus Scale</option>
              <option value="percentage-4.0">Percentage to 4.0 Mapping</option>
              <option value="custom">Custom Numeric Points</option>
            </select>
          </div>

          {scaleId === 'custom' && (
            <div className="w-full sm:w-44">
              <label htmlFor="gpa-custom-max" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                Max scale value
              </label>
              <input
                id="gpa-custom-max"
                type="number"
                step="0.1"
                min={0.1}
                max={100}
                value={maxCustomPointsInput}
                onChange={(e) => handleMaxCustomChange(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
              />
            </div>
          )}

          {scaleId !== 'custom' && (
            <button
              type="button"
              onClick={() => setShowScaleTable((v) => !v)}
              aria-expanded={showScaleTable}
              className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
            >
              {showScaleTable ? 'Hide scale mapping' : 'View selected scale mapping'}
            </button>
          )}
        </div>

        <p className="text-xs text-[var(--ink-secondary)]">{currentScaleInfo.description}</p>

        {showScaleTable && scaleId !== 'custom' && (
          <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {GRADING_SCALES[scaleId].grades.map((g) => (
              <div
                key={g.label}
                className="px-2.5 py-1.5 rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] flex items-center justify-between text-xs"
              >
                <span className="font-medium text-[var(--ink-primary)]">{g.label}</span>
                <span className="font-mono tabular-nums text-[var(--ink-muted)]">{g.points.toFixed(1)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Course Rows */}
      <div className="space-y-3">
        {courses.map((course, idx) => (
          <div
            key={course.id}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)]"
          >
            <div className="sm:col-span-5">
              <label
                htmlFor={`course-name-${course.id}`}
                className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5"
              >
                Course {idx + 1} name
              </label>
              <input
                id={`course-name-${course.id}`}
                type="text"
                value={course.name}
                onChange={(e) => updateCourse(course.id, { name: e.target.value })}
                placeholder={`Course ${idx + 1}`}
                className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor={`course-credits-${course.id}`}
                className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5"
              >
                Credits (&gt; 0)
              </label>
              <input
                id={`course-credits-${course.id}`}
                type="number"
                step="0.5"
                min={0.5}
                value={course.credits}
                onChange={(e) => updateCourse(course.id, { credits: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
              />
            </div>

            <div className="sm:col-span-3">
              {scaleId === 'custom' ? (
                <>
                  <label
                    htmlFor={`course-gp-${course.id}`}
                    className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5"
                  >
                    Grade points (0–{displayMax})
                  </label>
                  <input
                    id={`course-gp-${course.id}`}
                    type="number"
                    step="0.1"
                    min={0}
                    max={Number.isFinite(parsedMaxCustom) ? parsedMaxCustom : 100}
                    value={course.customPoints}
                    onChange={(e) => updateCourse(course.id, { customPoints: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
                  />
                </>
              ) : scaleId === 'percentage-4.0' ? (
                <>
                  <label
                    htmlFor={`course-pct-${course.id}`}
                    className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5"
                  >
                    Percentage (0–100)
                  </label>
                  <input
                    id={`course-pct-${course.id}`}
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    value={course.percentValue}
                    onChange={(e) => updateCourse(course.id, { percentValue: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
                  />
                </>
              ) : (
                <>
                  <label
                    htmlFor={`course-grade-${course.id}`}
                    className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5"
                  >
                    Grade
                  </label>
                  <select
                    id={`course-grade-${course.id}`}
                    value={course.gradeLabel}
                    onChange={(e) => updateCourse(course.id, { gradeLabel: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
                  >
                    {GRADING_SCALES[scaleId].grades.map((g) => (
                      <option key={g.label} value={g.label}>
                        {g.label} ({g.points.toFixed(1)})
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>

            <div className="sm:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() => removeCourse(course.id)}
                aria-label={`Remove ${course.name || `Course ${idx + 1}`}`}
                className="p-2 rounded-md text-[var(--ink-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-ink)]"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={addCourse}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add course</span>
        </button>
        <button
          type="button"
          onClick={resetCourses}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Reset courses</span>
        </button>
      </div>

      {/* Output Summary */}
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-6">
        {result.ok ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <p className="text-xs text-[var(--ink-muted)]">Weighted GPA</p>
              <p
                data-testid="gpa-value"
                className="mt-1 text-4xl font-mono font-semibold tabular-nums text-[var(--accent-primary)]"
              >
                {result.gpaRounded2}
              </p>
              <p className="mt-1 text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                Exact (4 dp): {result.gpaRounded4} · Unweighted: {result.unweightedRounded2}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--ink-muted)]">Total Credits</p>
              <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
                {result.totalCredits}
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Across {result.courseCount} course{result.courseCount === 1 ? '' : 's'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--ink-muted)]">Total Quality Points</p>
              <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
                {result.totalQualityPoints}
              </p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Formula: sum(grade × credits) ÷ sum(credits)
              </p>
            </div>
          </div>
        ) : (
          <p role="alert" className="text-sm font-medium text-[var(--status-error-ink)]">
            {result.error}
          </p>
        )}
      </div>
    </div>
  );
}
