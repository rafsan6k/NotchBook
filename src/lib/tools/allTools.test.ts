import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';

import { CATEGORIES } from '../../data/categories';
import { TOOL_REGISTRY, filterAndSortTools, getToolById } from '../../data/toolRegistry';
import {
  addRecentTool,
  MAX_RECENT_TOOLS,
  PREFERENCE_KEYS,
  STRUCTURED_KEYS,
  toggleFavoriteId,
} from '../storage';
import {
  clearAllStructuredData,
  isIndexedDbAvailable,
  readStructuredJSON,
  writeStructuredJSON,
} from '../indexedDb';
import {
  DEFAULT_POMODORO_CONFIG,
  computeRemainingMs,
  formatTimerMs,
  getNextPomodoroState,
  validatePomodoroConfig,
} from './pomodoro';
import { getStudyTaskStatus, sortStudyTasks, validateStudyTaskInput } from './studyPlanner';
import { computeCountdown, sortExamEntries, validateExamInput } from './examCountdown';
import { evaluateExpression } from './calculator';
import { calculateWeightedGpa, mapPercentToGradePoint } from './gpa';
import { calculatePercentage } from './percentage';
import { convertUnit } from './unitConverter';
import {
  compressPdfBuffer,
  detectImageFormatByMagic,
  hasPdfMagicHeader,
  imagesToPdfBuffer,
  mergePdfBuffers,
  parsePageRangeExpression,
  splitPdfBuffer,
} from './pdfUtils';
import { analyzeCharacters, analyzeWords, applyTextFormat } from './writing';
import { parseImportedDeckJson, reorderCards, scoreQuiz, validateQuizQuestion } from './learning';
import { computeAttendanceStats, computeBudgetSummary, validateBudgetInput } from './studentLife';

test('Registry contains exactly 18 tools across 6 categories with valid references', () => {
  assert.equal(CATEGORIES.length, 6);
  assert.equal(TOOL_REGISTRY.length, 18);

  const slugs = new Set<string>();
  const ids = new Set<string>();
  for (const tool of TOOL_REGISTRY) {
    assert.ok(!slugs.has(tool.slug), `Duplicate slug: ${tool.slug}`);
    assert.ok(!ids.has(tool.id), `Duplicate id: ${tool.id}`);
    slugs.add(tool.slug);
    ids.add(tool.id);
    assert.equal(tool.status, 'available');
    assert.equal(tool.route, `/tools/${tool.slug}`);
  }

  for (const tool of TOOL_REGISTRY) {
    for (const relId of tool.relatedToolIds) {
      assert.ok(getToolById(relId), `Missing related tool id: ${relId}`);
    }
  }
});

test('Search and category filtering combine accurately', () => {
  const mathTools = filterAndSortTools(TOOL_REGISTRY, { categoryId: 'math-science' });
  assert.equal(mathTools.length, 4);

  const gpaMatch = filterAndSortTools(TOOL_REGISTRY, {
    categoryId: 'math-science',
    query: 'weighted',
  });
  assert.equal(gpaMatch.length, 1);
  assert.equal(gpaMatch[0].id, 'gpa-calculator');

  const noMatch = filterAndSortTools(TOOL_REGISTRY, { query: 'nonexistent-xyz-999' });
  assert.equal(noMatch.length, 0);
});

test('Recents history is bounded to 20, newest first, deduplicated; favorites toggle cleanly', () => {
  let recents = addRecentTool([], 'pomodoro-timer', 100);
  recents = addRecentTool(recents, 'gpa-calculator', 200);
  recents = addRecentTool(recents, 'pomodoro-timer', 300);
  assert.equal(recents.length, 2);
  assert.equal(recents[0].toolId, 'pomodoro-timer');
  assert.equal(recents[0].visitedAt, 300);

  let many: typeof recents = [];
  for (let i = 0; i < 25; i++) {
    many = addRecentTool(many, `tool-${i}`, i);
  }
  assert.equal(many.length, MAX_RECENT_TOOLS);
  assert.equal(many[0].toolId, 'tool-24');

  let favs = toggleFavoriteId([], 'gpa-calculator');
  assert.deepEqual(favs, ['gpa-calculator']);
  favs = toggleFavoriteId(favs, 'gpa-calculator');
  assert.deepEqual(favs, []);
});

test('01. Pomodoro timer transitions, validation, and wall-clock calculations', () => {
  assert.equal(validatePomodoroConfig(DEFAULT_POMODORO_CONFIG).valid, true);
  assert.equal(validatePomodoroConfig({ ...DEFAULT_POMODORO_CONFIG, focusMinutes: 0 }).valid, false);

  // Focus -> short break -> ... -> 4th focus -> long break
  let state = getNextPomodoroState('focus', 0, DEFAULT_POMODORO_CONFIG);
  assert.equal(state.nextPhase, 'shortBreak');
  assert.equal(state.nextCompletedFocusSessions, 1);

  state = getNextPomodoroState('focus', 3, DEFAULT_POMODORO_CONFIG);
  assert.equal(state.nextPhase, 'longBreak');
  assert.equal(state.nextCompletedFocusSessions, 4);

  assert.equal(computeRemainingMs(10_000, 3_500), 6_500);
  assert.equal(computeRemainingMs(10_000, 15_000), 0);
  assert.equal(formatTimerMs(90_000), '01:30');
});

test('02. Study Planner validation, status classification, and sorting', () => {
  assert.equal(validateStudyTaskInput({ title: '   ' }).valid, false);
  assert.equal(validateStudyTaskInput({ title: 'Read ch 4', dueDate: '2026-02-30' }).valid, false);
  assert.equal(validateStudyTaskInput({ title: 'Read ch 4', dueDate: '2026-12-10', estimatedMinutes: 45 }).valid, true);

  const overdueTask = {
    id: '1',
    title: 'Past task',
    subject: 'Math',
    dueDate: '2026-12-01',
    estimatedMinutes: 30,
    completed: false,
    createdAt: 1,
  };
  const upcomingTask = {
    id: '2',
    title: 'Future task',
    subject: 'Bio',
    dueDate: '2026-12-15',
    estimatedMinutes: 60,
    completed: false,
    createdAt: 2,
  };
  const doneTask = {
    id: '3',
    title: 'Done task',
    subject: 'Chem',
    dueDate: '2026-12-01',
    estimatedMinutes: null,
    completed: true,
    createdAt: 3,
  };

  assert.equal(getStudyTaskStatus(overdueTask, '2026-12-07'), 'overdue');
  assert.equal(getStudyTaskStatus(upcomingTask, '2026-12-07'), 'upcoming');
  assert.equal(getStudyTaskStatus(doneTask, '2026-12-07'), 'completed');

  const sorted = sortStudyTasks([doneTask, upcomingTask, overdueTask], '2026-12-07');
  assert.deepEqual(sorted.map((t) => t.id), ['1', '2', '3']);
});

test('03. Exam Countdown calculates remaining time across date boundaries and marks past exams', () => {
  assert.equal(validateExamInput({ title: '', dateTimeLocal: '2026-12-20T09:00' }).valid, false);
  assert.equal(validateExamInput({ title: 'Physics Final', dateTimeLocal: '2026-12-20T09:00' }).valid, true);

  const now = new Date(2026, 11, 7, 8, 0, 0).getTime(); // Dec 7 2026 08:00
  const cd = computeCountdown('2026-12-09T10:30', now);
  assert.equal(cd.isPast, false);
  assert.equal(cd.days, 2);
  assert.equal(cd.hours, 2);
  assert.equal(cd.minutes, 30);

  const pastCd = computeCountdown('2026-12-01T09:00', now);
  assert.equal(pastCd.isPast, true);
  assert.equal(pastCd.label, 'Exam passed');

  const sorted = sortExamEntries(
    [
      { id: 'past', title: 'Past', subject: '', dateTimeLocal: '2026-12-01T09:00', notes: '', createdAt: 1 },
      { id: 'later', title: 'Later', subject: '', dateTimeLocal: '2026-12-20T09:00', notes: '', createdAt: 2 },
      { id: 'sooner', title: 'Sooner', subject: '', dateTimeLocal: '2026-12-10T09:00', notes: '', createdAt: 3 },
    ],
    now
  );
  assert.deepEqual(sorted.map((e) => e.id), ['sooner', 'later', 'past']);
});

test('04. Scientific Calculator safely evaluates expressions and handles domain/syntax errors', () => {
  const r1 = evaluateExpression('(2 + 3) * 4^2');
  assert.equal(r1.ok, true);
  if (r1.ok) assert.equal(r1.value, 80);

  const r2 = evaluateExpression('sin(30) + cos(60)', 'DEG');
  assert.equal(r2.ok, true);
  if (r2.ok) assert.ok(Math.abs(r2.value - 1) < 1e-12);

  const r3 = evaluateExpression('sin(pi / 2)', 'RAD');
  assert.equal(r3.ok, true);
  if (r3.ok) assert.ok(Math.abs(r3.value - 1) < 1e-12);

  const r4 = evaluateExpression('log(100) + sqrt(16) + 5!');
  assert.equal(r4.ok, true);
  if (r4.ok) assert.equal(r4.value, 126);

  assert.equal(evaluateExpression('1 / 0').ok, false);
  assert.equal(evaluateExpression('sqrt(-4)').ok, false);
  assert.equal(evaluateExpression('ln(0)').ok, false);
  assert.equal(evaluateExpression('(2 + 3').ok, false);
  assert.equal(evaluateExpression('()').ok, false);
  assert.equal(evaluateExpression('2++3').ok, false);
  assert.equal(evaluateExpression('--3').ok, false);
  assert.equal(evaluateExpression('process.exit(1)').ok, false);
});

test('05. GPA Calculator computes weighted GPA accurately and rejects zero/negative credits', () => {
  const res = calculateWeightedGpa(
    [
      { id: '1', name: 'Calculus', credits: '4', gradeLabel: 'A', customPoints: '', percentValue: '' },
      { id: '2', name: 'History', credits: '3', gradeLabel: 'B+', customPoints: '', percentValue: '' },
    ],
    'us-4.0'
  );
  // (4*4.0 + 3*3.3) / 7 = 25.9 / 7 = 3.7; unweighted = (4.0 + 3.3)/2 = 3.65
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.ok(Math.abs(res.gpa - 3.7) < 1e-9);
    assert.equal(res.gpaRounded2, '3.70');
    assert.equal(res.unweightedRounded2, '3.65');
  }

  const badCredit = calculateWeightedGpa(
    [{ id: '1', name: 'Lab', credits: '0', gradeLabel: 'A', customPoints: '', percentValue: '' }],
    'us-4.0'
  );
  assert.equal(badCredit.ok, false);

  const blankCustom = calculateWeightedGpa(
    [{ id: '1', name: 'Lab', credits: '3', gradeLabel: 'A', customPoints: '   ', percentValue: '' }],
    'custom',
    4
  );
  assert.equal(blankCustom.ok, false);

  assert.equal(mapPercentToGradePoint(95).points, 4.0);
  assert.equal(mapPercentToGradePoint(55).points, 0.0);
});

test('06. Percentage Calculator handles all 4 modes and zero-denominator errors', () => {
  const p1 = calculatePercentage('percent-of', '15', '200');
  assert.equal(p1.ok, true);
  if (p1.ok) assert.equal(p1.value, 30);

  const p2 = calculatePercentage('what-percent', '45', '60');
  assert.equal(p2.ok, true);
  if (p2.ok) assert.equal(p2.value, 75);

  const p3 = calculatePercentage('increase-decrease', '100', '20', 'decrease');
  assert.equal(p3.ok, true);
  if (p3.ok) assert.equal(p3.value, 80);

  const p4 = calculatePercentage('percent-change', '50', '75');
  assert.equal(p4.ok, true);
  if (p4.ok) assert.equal(p4.value, 50);

  assert.equal(calculatePercentage('what-percent', '10', '0').ok, false);
  assert.equal(calculatePercentage('percent-change', '0', '10').ok, false);
});

test('07. Unit Converter passes reference vectors and blocks incompatible conversions', () => {
  const len = convertUnit(1, 'mi', 'm');
  assert.equal(len.ok, true);
  if (len.ok) assert.ok(Math.abs(len.value - 1609.344) < 1e-6);

  const temp1 = convertUnit(100, 'C', 'F');
  assert.equal(temp1.ok, true);
  if (temp1.ok) assert.ok(Math.abs(temp1.value - 212) < 1e-9);

  const temp2 = convertUnit(0, 'C', 'K');
  assert.equal(temp2.ok, true);
  if (temp2.ok) assert.ok(Math.abs(temp2.value - 273.15) < 1e-9);

  assert.equal(convertUnit(-300, 'C', 'K').ok, false); // below absolute zero
  assert.equal(convertUnit(10, 'm', 'kg').ok, false); // incompatible dimensions
});

test('08-11. PDF utils validate magic headers, parse ranges, and merge/split/compress real PDFs', async () => {
  assert.equal(hasPdfMagicHeader(new TextEncoder().encode('%PDF-1.7\n')), true);
  assert.equal(hasPdfMagicHeader(new TextEncoder().encode('NOT A PDF')), false);
  assert.equal(detectImageFormatByMagic(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'png');
  assert.equal(detectImageFormatByMagic(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), 'jpeg');
  assert.equal(detectImageFormatByMagic(new Uint8Array([0x00, 0x01])), null);

  const rangeOk = parsePageRangeExpression('1-2, 4, 2', 5);
  assert.equal(rangeOk.ok, true);
  if (rangeOk.ok) assert.deepEqual(rangeOk.pages, [1, 2, 4, 2]);
  assert.equal(parsePageRangeExpression('3-1', 5).ok, false);
  assert.equal(parsePageRangeExpression('6', 5).ok, false);

  // Build two real 1-page PDFs with pdf-lib
  const docA = await PDFDocument.create();
  docA.addPage([400, 400]);
  const bytesA = await docA.save();

  const docB = await PDFDocument.create();
  docB.addPage([400, 400]);
  docB.addPage([400, 400]);
  const bytesB = await docB.save();

  const merged = await mergePdfBuffers([
    { name: 'a.pdf', bytes: bytesA },
    { name: 'b.pdf', bytes: bytesB },
  ]);
  assert.equal(merged.ok, true);
  if (merged.ok) {
    assert.equal(merged.pageCount, 3);
    const split = await splitPdfBuffer(merged.bytes, 'merged.pdf', [2, 3]);
    assert.equal(split.ok, true);
    if (split.ok) {
      assert.equal(split.pageCount, 2);
    }
    const comp = await compressPdfBuffer(merged.bytes, 'merged.pdf', {
      useObjectStreams: true,
      stripMetadata: true,
    });
    assert.equal(comp.ok, true);
    if (comp.ok) {
      assert.equal(comp.originalSize, merged.bytes.byteLength);
      assert.equal(comp.outputSize, comp.bytes.byteLength);
    }
  }

  // Minimal 1x1 PNG test for imagesToPdfBuffer
  const tinyPng = Uint8Array.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
    0xde, 0x00, 0x00, 0x00, 0x0c, 0x49, 0x44, 0x41, 0x54, 0x08, 0xd7, 0x63, 0xf8, 0xcf, 0xc0, 0x00,
    0x00, 0x03, 0x01, 0x01, 0x00, 0x18, 0xdd, 0x8d, 0xb0, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e,
    0x44, 0xae, 0x42, 0x60, 0x82,
  ]);
  const imgPdf = await imagesToPdfBuffer(
    [{ name: 'pixel.png', bytes: tinyPng, format: 'png' }],
    { pageSize: 'a4', orientation: 'portrait', fitMode: 'contain', marginPt: 24 }
  );
  assert.equal(imgPdf.ok, true);
  if (imgPdf.ok) assert.equal(imgPdf.pageCount, 1);
});

test('12-14. Writing tools count deterministically, handle Unicode graphemes, and format cleanly', () => {
  const empty = analyzeWords('   \n  ');
  assert.equal(empty.words, 0);
  assert.equal(empty.sentences, 0);
  assert.equal(empty.paragraphs, 0);

  const sample = analyzeWords('Hello world. Second sentence!\n\nNew paragraph here.', 200);
  assert.equal(sample.words, 7);
  assert.equal(sample.sentences, 3);
  assert.equal(sample.paragraphs, 2);

  // Emoji family (multiple code points, 1 grapheme cluster)
  const chars = analyzeCharacters('Hi 👨‍👩‍👧‍👦');
  assert.equal(chars.graphemesWithSpaces, 4); // H, i, space, family emoji
  assert.equal(chars.graphemesWithoutSpaces, 3);

  assert.equal(applyTextFormat('the lord of the rings', 'titlecase'), 'The Lord of the Rings');
  assert.equal(applyTextFormat('  hello   world \n\n\n bye ', 'trim-spaces'), 'hello world\n\n\nbye');
  assert.equal(applyTextFormat('a\n\n\nb\nc', 'remove-blank-lines'), 'a\nb\nc');
});

test('15-16. Flashcard Maker & Quiz Maker reorder, import, validate, and score accurately', () => {
  const reordered = reorderCards(
    [
      { id: '1', question: 'Q1', answer: 'A1', rating: 'unrated' },
      { id: '2', question: 'Q2', answer: 'A2', rating: 'known' },
    ],
    0,
    1
  );
  assert.deepEqual(reordered.map((c) => c.id), ['2', '1']);

  const imported = parseImportedDeckJson(JSON.stringify({ title: 'Bio', cards: [{ question: 'DNA', answer: 'Acid' }] }));
  assert.equal(imported.ok, true);

  assert.equal(validateQuizQuestion('Q?', ['Only one'], 0).valid, false);
  assert.equal(validateQuizQuestion('Q?', ['Opt A', 'Opt B'], 1).valid, true);

  const score = scoreQuiz(
    [
      { id: 'q1', prompt: '2+2?', options: ['3', '4'], correctIndex: 1 },
      { id: 'q2', prompt: '3+3?', options: ['5', '6'], correctIndex: 1 },
    ],
    { q1: 1 } // q2 unanswered
  );
  assert.equal(score.correctCount, 1);
  assert.equal(score.unansweredCount, 1);
  assert.equal(score.percentage, 50);
});

test('17-18. Budget Planner & Attendance Tracker totals and denominator rules match hand math', () => {
  assert.equal(validateBudgetInput({ amount: '-10', category: 'Food', date: '2026-12-07' }).valid, false);
  const summary = computeBudgetSummary([
    { id: '1', type: 'income', amount: 1200, category: 'Scholarship', date: '2026-12-01', note: '' },
    { id: '2', type: 'expense', amount: 450.5, category: 'Rent', date: '2026-12-02', note: '' },
    { id: '3', type: 'expense', amount: 49.5, category: 'Books', date: '2026-12-03', note: '' },
  ]);
  assert.equal(summary.totalIncome, 1200);
  assert.equal(summary.totalExpenses, 500);
  assert.equal(summary.balance, 700);

  const sessions = [
    { id: '1', date: '2026-12-01', status: 'attended' as const, note: '' },
    { id: '2', date: '2026-12-02', status: 'attended' as const, note: '' },
    { id: '3', date: '2026-12-03', status: 'absent' as const, note: '' },
    { id: '4', date: '2026-12-04', status: 'excused' as const, note: '' },
  ];
  // Exclude excused: 2 / 3 = 66.7%
  const excl = computeAttendanceStats(sessions, 'exclude');
  assert.equal(excl.percentage, 66.7);
  // Count excused as attended: 3 / 4 = 75%
  const asAttended = computeAttendanceStats(sessions, 'count-as-attended');
  assert.equal(asAttended.percentage, 75);
  // Count excused in denominator only: 2 / 4 = 50%
  const inDenom = computeAttendanceStats(sessions, 'count-in-denominator');
  assert.equal(inDenom.percentage, 50);
});

test('Architecture: preference keys and structured IndexedDB keys are disjoint and safe without IndexedDB', async () => {
  const prefValues = Object.values(PREFERENCE_KEYS);
  const structValues = Object.values(STRUCTURED_KEYS);
  assert.equal(prefValues.length, 4);
  assert.equal(structValues.length, 7);

  const overlap = prefValues.filter((k) => (structValues as readonly string[]).includes(k));
  assert.deepEqual(overlap, []);

  assert.equal(isIndexedDbAvailable(), false);
  const readRes = await readStructuredJSON(STRUCTURED_KEYS.STUDY_PLANNER, [{ id: 'fallback' }]);
  assert.equal(readRes.source, 'fallback');
  assert.equal(readRes.error, false);
  assert.deepEqual(readRes.value, [{ id: 'fallback' }]);

  const writeRes = await writeStructuredJSON(STRUCTURED_KEYS.STUDY_PLANNER, []);
  assert.equal(writeRes.ok, false);
  assert.equal(writeRes.backend, 'none');

  await clearAllStructuredData(structValues);
});

