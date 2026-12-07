import type { CategoryRecord, CategoryId } from '../types/tools';

export const CATEGORIES: CategoryRecord[] = [
  {
    id: 'study-productivity',
    name: 'Productivity',
    slug: 'study-productivity',
    shortLabel: 'Productivity',
    description: 'Timers, task lists, and exam countdowns to keep your study days on track.',
  },
  {
    id: 'math-science',
    name: 'Calculators',
    slug: 'math-science',
    shortLabel: 'Calculators',
    description: 'Calculators for everyday math, weighted GPAs, percentages, and unit conversions.',
  },
  {
    id: 'pdf-documents',
    name: 'PDF & Documents',
    slug: 'pdf-documents',
    shortLabel: 'PDF',
    description: 'Merge, split, compress, or convert documents right in your browser without uploading files.',
  },
  {
    id: 'writing-language',
    name: 'Text & Writing',
    slug: 'writing-language',
    shortLabel: 'Writing',
    description: 'Check word counts, character limits, reading time, and clean up messy formatting.',
  },
  {
    id: 'learning-revision',
    name: 'Study & Learning',
    slug: 'learning-revision',
    shortLabel: 'Learning',
    description: 'Create flashcards and simple practice quizzes to test what you know before exams.',
  },
  {
    id: 'student-life',
    name: 'Student Management',
    slug: 'student-life',
    shortLabel: 'Management',
    description: 'Keep tabs on your semester budget and course attendance without spreadsheets.',
  },
];

export function getCategoryById(id: CategoryId): CategoryRecord | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function getCategoryBySlug(slug: string): CategoryRecord | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
