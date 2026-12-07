export type ScaleId = 'us-4.0' | 'us-4.3' | 'percentage-4.0' | 'custom';

export interface GradeMapping {
  label: string;
  points: number;
  minPercent?: number;
}

export interface GradingScale {
  id: ScaleId;
  name: string;
  maxPoints: number;
  description: string;
  grades: GradeMapping[];
}

export const GRADING_SCALES: Record<Exclude<ScaleId, 'custom'>, GradingScale> = {
  'us-4.0': {
    id: 'us-4.0',
    name: 'US Standard 4.0 Scale',
    maxPoints: 4.0,
    description: 'Common US college 4.0 scale (A = 4.0, A- = 3.7, B+ = 3.3, ... F = 0.0).',
    grades: [
      { label: 'A', points: 4.0 },
      { label: 'A-', points: 3.7 },
      { label: 'B+', points: 3.3 },
      { label: 'B', points: 3.0 },
      { label: 'B-', points: 2.7 },
      { label: 'C+', points: 2.3 },
      { label: 'C', points: 2.0 },
      { label: 'C-', points: 1.7 },
      { label: 'D+', points: 1.3 },
      { label: 'D', points: 1.0 },
      { label: 'F', points: 0.0 },
    ],
  },
  'us-4.3': {
    id: 'us-4.3',
    name: '4.3 Plus/Minus Scale',
    maxPoints: 4.3,
    description: 'Used by select universities awarding 4.3 for A+ (A+ = 4.3, A = 4.0, A- = 3.7).',
    grades: [
      { label: 'A+', points: 4.3 },
      { label: 'A', points: 4.0 },
      { label: 'A-', points: 3.7 },
      { label: 'B+', points: 3.3 },
      { label: 'B', points: 3.0 },
      { label: 'B-', points: 2.7 },
      { label: 'C+', points: 2.3 },
      { label: 'C', points: 2.0 },
      { label: 'C-', points: 1.7 },
      { label: 'D+', points: 1.3 },
      { label: 'D', points: 1.0 },
      { label: 'F', points: 0.0 },
    ],
  },
  'percentage-4.0': {
    id: 'percentage-4.0',
    name: 'Percentage to 4.0 Mapping',
    maxPoints: 4.0,
    description: 'Maps numeric percentage marks (0–100%) to a standard 4.0 grade point table.',
    grades: [
      { label: 'A (93–100%)', points: 4.0, minPercent: 93 },
      { label: 'A- (90–92%)', points: 3.7, minPercent: 90 },
      { label: 'B+ (87–89%)', points: 3.3, minPercent: 87 },
      { label: 'B (83–86%)', points: 3.0, minPercent: 83 },
      { label: 'B- (80–82%)', points: 2.7, minPercent: 80 },
      { label: 'C+ (77–79%)', points: 2.3, minPercent: 77 },
      { label: 'C (73–76%)', points: 2.0, minPercent: 73 },
      { label: 'C- (70–72%)', points: 1.7, minPercent: 70 },
      { label: 'D+ (67–69%)', points: 1.3, minPercent: 67 },
      { label: 'D (60–66%)', points: 1.0, minPercent: 60 },
      { label: 'F (< 60%)', points: 0.0, minPercent: 0 },
    ],
  },
};

export interface CourseEntry {
  id: string;
  name: string;
  credits: string;
  gradeLabel: string;
  customPoints: string;
  percentValue: string;
}

export interface GpaCalculationResult {
  ok: true;
  gpa: number;
  gpaRounded2: string;
  gpaRounded4: string;
  unweightedGpa: number;
  unweightedRounded2: string;
  totalCredits: number;
  totalQualityPoints: number;
  courseCount: number;
}

export interface GpaCalculationError {
  ok: false;
  error: string;
}

export function mapPercentToGradePoint(percent: number): { points: number; label: string } {
  const table = GRADING_SCALES['percentage-4.0'].grades;
  for (const row of table) {
    if (row.minPercent !== undefined && percent >= row.minPercent) {
      return { points: row.points, label: row.label };
    }
  }
  return { points: 0.0, label: 'F (< 60%)' };
}

export function calculateWeightedGpa(
  courses: CourseEntry[],
  scaleId: ScaleId,
  maxCustomPoints: number = 4.0
): GpaCalculationResult | GpaCalculationError {
  if (courses.length === 0) {
    return { ok: false, error: 'Add at least one course to calculate GPA.' };
  }
  if (scaleId === 'custom' && (!Number.isFinite(maxCustomPoints) || maxCustomPoints <= 0 || maxCustomPoints > 100)) {
    return { ok: false, error: 'Custom max scale value must be between 0.1 and 100.' };
  }

  let totalCredits = 0;
  let totalQualityPoints = 0;
  let totalRawGradePoints = 0;

  for (let i = 0; i < courses.length; i++) {
    const c = courses[i];
    const rowLabel = c.name.trim() || `Course ${i + 1}`;
    const credits = Number(c.credits);
    if (c.credits.trim() === '' || !Number.isFinite(credits) || credits <= 0) {
      return {
        ok: false,
        error: `${rowLabel}: Credits must be a positive number greater than 0.`,
      };
    }

    let gp: number;
    if (scaleId === 'custom') {
      const gpTrimmed = c.customPoints.trim();
      gp = Number(gpTrimmed);
      if (gpTrimmed === '' || !Number.isFinite(gp) || gp < 0 || gp > maxCustomPoints) {
        return {
          ok: false,
          error: `${rowLabel}: Grade point must be between 0 and ${maxCustomPoints}.`,
        };
      }
    } else if (scaleId === 'percentage-4.0') {
      const pct = Number(c.percentValue);
      if (c.percentValue.trim() === '' || !Number.isFinite(pct) || pct < 0 || pct > 100) {
        return {
          ok: false,
          error: `${rowLabel}: Percentage must be between 0 and 100.`,
        };
      }
      gp = mapPercentToGradePoint(pct).points;
    } else {
      const scale = GRADING_SCALES[scaleId];
      const found = scale.grades.find((g) => g.label === c.gradeLabel);
      if (!found) {
        return {
          ok: false,
          error: `${rowLabel}: Select a valid grade for the ${scale.name}.`,
        };
      }
      gp = found.points;
    }

    totalCredits += credits;
    totalQualityPoints += gp * credits;
    totalRawGradePoints += gp;
  }

  const gpa = totalQualityPoints / totalCredits;
  const unweightedGpa = totalRawGradePoints / courses.length;
  return {
    ok: true,
    gpa,
    gpaRounded2: gpa.toFixed(2),
    gpaRounded4: gpa.toFixed(4),
    unweightedGpa,
    unweightedRounded2: unweightedGpa.toFixed(2),
    totalCredits: Number(totalCredits.toFixed(4)),
    totalQualityPoints: Number(totalQualityPoints.toFixed(4)),
    courseCount: courses.length,
  };
}
