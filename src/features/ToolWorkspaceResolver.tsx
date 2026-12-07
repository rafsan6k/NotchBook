import React, { Suspense, lazy } from 'react';

const PomodoroTool = lazy(() =>
  import('./study/PomodoroTool').then((m) => ({ default: m.PomodoroTool }))
);
const StudyPlannerTool = lazy(() =>
  import('./study/StudyPlannerTool').then((m) => ({ default: m.StudyPlannerTool }))
);
const ExamCountdownTool = lazy(() =>
  import('./study/ExamCountdownTool').then((m) => ({ default: m.ExamCountdownTool }))
);
const ScientificCalculatorTool = lazy(() =>
  import('./math/ScientificCalculatorTool').then((m) => ({ default: m.ScientificCalculatorTool }))
);
const GpaCalculatorTool = lazy(() =>
  import('./math/GpaCalculatorTool').then((m) => ({ default: m.GpaCalculatorTool }))
);
const PercentageCalculatorTool = lazy(() =>
  import('./math/PercentageCalculatorTool').then((m) => ({ default: m.PercentageCalculatorTool }))
);
const UnitConverterTool = lazy(() =>
  import('./math/UnitConverterTool').then((m) => ({ default: m.UnitConverterTool }))
);
const PdfMergerTool = lazy(() =>
  import('./pdf/PdfMergerTool').then((m) => ({ default: m.PdfMergerTool }))
);
const PdfSplitterTool = lazy(() =>
  import('./pdf/PdfSplitterTool').then((m) => ({ default: m.PdfSplitterTool }))
);
const PdfCompressorTool = lazy(() =>
  import('./pdf/PdfCompressorTool').then((m) => ({ default: m.PdfCompressorTool }))
);
const ImageToPdfTool = lazy(() =>
  import('./pdf/ImageToPdfTool').then((m) => ({ default: m.ImageToPdfTool }))
);
const WordCounterTool = lazy(() =>
  import('./writing/WordCounterTool').then((m) => ({ default: m.WordCounterTool }))
);
const CharacterCounterTool = lazy(() =>
  import('./writing/CharacterCounterTool').then((m) => ({ default: m.CharacterCounterTool }))
);
const TextFormatterTool = lazy(() =>
  import('./writing/TextFormatterTool').then((m) => ({ default: m.TextFormatterTool }))
);
const FlashcardMakerTool = lazy(() =>
  import('./learning/FlashcardMakerTool').then((m) => ({ default: m.FlashcardMakerTool }))
);
const QuizMakerTool = lazy(() =>
  import('./learning/QuizMakerTool').then((m) => ({ default: m.QuizMakerTool }))
);
const BudgetPlannerTool = lazy(() =>
  import('./student-life/BudgetPlannerTool').then((m) => ({ default: m.BudgetPlannerTool }))
);
const AttendanceTrackerTool = lazy(() =>
  import('./student-life/AttendanceTrackerTool').then((m) => ({ default: m.AttendanceTrackerTool }))
);

function WorkspaceLoadingFallback() {
  return (
    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-8 text-center">
      <p className="text-sm text-[var(--ink-muted)]">Loading workspace…</p>
    </div>
  );
}

export function ToolWorkspaceResolver({ toolId }: { toolId: string }) {
  let content: React.ReactNode;
  switch (toolId) {
    case 'pomodoro-timer':
      content = <PomodoroTool />;
      break;
    case 'study-planner':
      content = <StudyPlannerTool />;
      break;
    case 'exam-countdown':
      content = <ExamCountdownTool />;
      break;
    case 'scientific-calculator':
      content = <ScientificCalculatorTool />;
      break;
    case 'gpa-calculator':
      content = <GpaCalculatorTool />;
      break;
    case 'percentage-calculator':
      content = <PercentageCalculatorTool />;
      break;
    case 'unit-converter':
      content = <UnitConverterTool />;
      break;
    case 'pdf-merger':
      content = <PdfMergerTool />;
      break;
    case 'pdf-splitter':
      content = <PdfSplitterTool />;
      break;
    case 'pdf-compressor':
      content = <PdfCompressorTool />;
      break;
    case 'image-to-pdf':
      content = <ImageToPdfTool />;
      break;
    case 'word-counter':
      content = <WordCounterTool />;
      break;
    case 'character-counter':
      content = <CharacterCounterTool />;
      break;
    case 'text-formatter':
      content = <TextFormatterTool />;
      break;
    case 'flashcard-maker':
      content = <FlashcardMakerTool />;
      break;
    case 'quiz-maker':
      content = <QuizMakerTool />;
      break;
    case 'budget-planner':
      content = <BudgetPlannerTool />;
      break;
    case 'attendance-tracker':
      content = <AttendanceTrackerTool />;
      break;
    default:
      return (
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-6">
          <p className="text-sm text-[var(--ink-secondary)]">
            Tool workspace not found for “{toolId}”.
          </p>
        </div>
      );
  }

  return <Suspense fallback={<WorkspaceLoadingFallback />}>{content}</Suspense>;
}
