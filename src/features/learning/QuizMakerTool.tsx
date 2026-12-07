import React, { useState } from 'react';
import { CheckCircle2, Pencil, Plus, RotateCcw, Trash2, XCircle } from 'lucide-react';
import {
  QuizQuestion,
  QuizRecord,
  QuizSubmissionResult,
  scoreQuiz,
  validateQuizQuestion,
} from '../../lib/tools/learning';
import { STRUCTURED_KEYS } from '../../lib/storage';
import { useStructuredStore } from '../../hooks/useStructuredStore';

const SAMPLE_QUIZ: QuizRecord = {
  id: 'sample-quiz-1',
  title: 'General Science Practice Quiz',
  updatedAt: Date.now(),
  questions: [
    {
      id: 'sq-1',
      prompt: 'What is the SI unit of electrical resistance?',
      options: ['Volt', 'Ohm', 'Ampere', 'Watt'],
      correctIndex: 1,
    },
    {
      id: 'sq-2',
      prompt: 'At standard atmospheric pressure, pure water boils at:',
      options: ['90 °C', '100 °C', '110 °C', '212 °C'],
      correctIndex: 1,
    },
  ],
};

const sanitizeQuizzes = (raw: unknown): QuizRecord[] | null =>
  Array.isArray(raw) ? (raw as QuizRecord[]) : null;

export function QuizMakerTool() {
  const [activeQuizId, setActiveQuizId] = useState<string>(SAMPLE_QUIZ.id);
  const [quizzes, setQuizzes] = useStructuredStore<QuizRecord[]>(
    STRUCTURED_KEYS.QUIZZES,
    [SAMPLE_QUIZ],
    {
      sanitize: sanitizeQuizzes,
      onHydrate: (loaded) => {
        setActiveQuizId((prev) => (loaded.some((q) => q.id === prev) ? prev : loaded[0]?.id ?? ''));
      },
    }
  );
  const [mode, setMode] = useState<'edit' | 'take'>('edit');

  // New quiz creation & delete confirmation
  const [newQuizTitle, setNewQuizTitle] = useState('');
  const [quizError, setQuizError] = useState<string | null>(null);
  const [confirmDeleteQuiz, setConfirmDeleteQuiz] = useState(false);

  // Add question form
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState<string[]>(['', '', '', '']);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [qError, setQError] = useState<string | null>(null);

  // Inline edit question state
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [editOptions, setEditOptions] = useState<string[]>(['', '', '', '']);
  const [editCorrectIndex, setEditCorrectIndex] = useState(0);
  const [editQError, setEditQError] = useState<string | null>(null);

  // Take quiz state
  const [selections, setSelections] = useState<Record<string, number | undefined>>({});
  const [submission, setSubmission] = useState<QuizSubmissionResult | null>(null);

  const activeQuiz = quizzes.find((q) => q.id === activeQuizId) ?? quizzes[0] ?? null;

  const handleCreateQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuizTitle.trim()) {
      setQuizError('Enter a quiz title.');
      return;
    }
    setQuizError(null);
    const created: QuizRecord = {
      id: crypto.randomUUID(),
      title: newQuizTitle.trim(),
      questions: [],
      updatedAt: Date.now(),
    };
    setQuizzes((prev) => [created, ...prev]);
    setActiveQuizId(created.id);
    setNewQuizTitle('');
    setConfirmDeleteQuiz(false);
    setEditingQuestionId(null);
    setSelections({});
    setSubmission(null);
  };

  const handleDeleteQuiz = () => {
    if (!activeQuiz) return;
    const rem = quizzes.filter((q) => q.id !== activeQuiz.id);
    setQuizzes(rem);
    setActiveQuizId(rem[0]?.id ?? '');
    setConfirmDeleteQuiz(false);
    setEditingQuestionId(null);
    setSubmission(null);
    setSelections({});
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuiz) return;
    const check = validateQuizQuestion(prompt, options, correctIndex);
    if (!check.valid) {
      setQError(check.error ?? 'Invalid question.');
      return;
    }
    setQError(null);

    // Compact out empty trailing/middle options while preserving correctIndex mapping
    const cleanedEntries = options
      .map((text, idx) => ({ text: text.trim(), isCorrect: idx === correctIndex }))
      .filter((item) => item.text.length > 0);
    const nextCorrectIdx = cleanedEntries.findIndex((item) => item.isCorrect);

    const newQuestion: QuizQuestion = {
      id: crypto.randomUUID(),
      prompt: prompt.trim(),
      options: cleanedEntries.map((c) => c.text),
      correctIndex: Math.max(0, nextCorrectIdx),
    };

    setQuizzes((prev) =>
      prev.map((q) =>
        q.id === activeQuiz.id
          ? { ...q, questions: [...q.questions, newQuestion], updatedAt: Date.now() }
          : q
      )
    );
    setPrompt('');
    setOptions(['', '', '', '']);
    setCorrectIndex(0);
    setSubmission(null);
  };

  const startEditQuestion = (q: QuizQuestion) => {
    setEditingQuestionId(q.id);
    setEditPrompt(q.prompt);
    const padded = [...q.options];
    while (padded.length < 4) padded.push('');
    setEditOptions(padded.slice(0, 4));
    setEditCorrectIndex(q.correctIndex);
    setEditQError(null);
  };

  const handleSaveEditedQuestion = (questionId: string) => {
    if (!activeQuiz) return;
    const check = validateQuizQuestion(editPrompt, editOptions, editCorrectIndex);
    if (!check.valid) {
      setEditQError(check.error ?? 'Invalid question.');
      return;
    }
    const cleanedEntries = editOptions
      .map((text, idx) => ({ text: text.trim(), isCorrect: idx === editCorrectIndex }))
      .filter((item) => item.text.length > 0);
    const nextCorrectIdx = cleanedEntries.findIndex((item) => item.isCorrect);

    setQuizzes((prev) =>
      prev.map((q) =>
        q.id === activeQuiz.id
          ? {
              ...q,
              updatedAt: Date.now(),
              questions: q.questions.map((item) =>
                item.id === questionId
                  ? {
                      ...item,
                      prompt: editPrompt.trim(),
                      options: cleanedEntries.map((c) => c.text),
                      correctIndex: Math.max(0, nextCorrectIdx),
                    }
                  : item
              ),
            }
          : q
      )
    );
    setEditingQuestionId(null);
    setEditQError(null);
    setSubmission(null);
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (!activeQuiz) return;
    setQuizzes((prev) =>
      prev.map((q) =>
        q.id === activeQuiz.id
          ? { ...q, questions: q.questions.filter((item) => item.id !== questionId), updatedAt: Date.now() }
          : q
      )
    );
    if (editingQuestionId === questionId) {
      setEditingQuestionId(null);
    }
  };

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuiz || activeQuiz.questions.length === 0) return;
    const res = scoreQuiz(activeQuiz.questions, selections);
    setSubmission(res);
  };

  const handleRetake = () => {
    setSelections({});
    setSubmission(null);
  };

  return (
    <div className="space-y-6">
      {/* Quiz Selector & Mode */}
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="w-full sm:w-72">
            <label htmlFor="quiz-select" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Select Quiz
            </label>
            <select
              id="quiz-select"
              value={activeQuiz?.id ?? ''}
              onChange={(e) => {
                setActiveQuizId(e.target.value);
                setConfirmDeleteQuiz(false);
                setEditingQuestionId(null);
                setSelections({});
                setSubmission(null);
              }}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
            >
              {quizzes.length === 0 && <option value="">No quizzes created</option>}
              {quizzes.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.title} ({q.questions.length} Qs)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
            <button
              type="button"
              onClick={() => setMode('edit')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                mode === 'edit'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Edit Quiz
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('take');
                setSubmission(null);
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                mode === 'take'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Take Quiz
            </button>
          </div>
        </div>

        <form onSubmit={handleCreateQuiz} className="flex flex-wrap items-end gap-3 pt-2 border-t border-[var(--border-hairline)]">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="quiz-new-title" className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Create new quiz
            </label>
            <input
              id="quiz-new-title"
              type="text"
              value={newQuizTitle}
              onChange={(e) => setNewQuizTitle(e.target.value)}
              placeholder="e.g., Microeconomics Midterm Prep"
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New quiz</span>
          </button>
        </form>
        {quizError && <p role="alert" className="text-xs text-[var(--status-error-ink)]">{quizError}</p>}
      </div>

      {!activeQuiz ? (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--ink-primary)]">No quizzes available</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">Create a quiz above to get started.</p>
        </div>
      ) : mode === 'edit' ? (
        <div className="space-y-6">
          <form onSubmit={handleAddQuestion} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Add question to “{activeQuiz.title}”
              </h2>
              {confirmDeleteQuiz ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--status-error-ink)]">Delete quiz?</span>
                  <button
                    type="button"
                    onClick={handleDeleteQuiz}
                    className="px-2.5 py-1 rounded bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-xs font-medium"
                  >
                    Confirm delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteQuiz(false)}
                    className="px-2.5 py-1 rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-xs text-[var(--ink-primary)]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteQuiz(true)}
                  className="text-xs text-[var(--ink-muted)] hover:text-[var(--status-error-ink)] transition-colors"
                >
                  Delete quiz
                </button>
              )}
            </div>

            <div>
              <label htmlFor="quiz-q-prompt" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                Question prompt
              </label>
              <input
                id="quiz-q-prompt"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter your multiple-choice question..."
                className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[var(--ink-muted)]">
                Answer options (fill at least 2 and mark the correct option)
              </p>
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <input
                    id={`quiz-correct-${idx}`}
                    type="radio"
                    name="correct-option"
                    checked={correctIndex === idx}
                    onChange={() => setCorrectIndex(idx)}
                    aria-label={`Mark option ${idx + 1} as correct`}
                    className="w-4 h-4 accent-[var(--accent-primary)]"
                  />
                  <label htmlFor={`quiz-opt-${idx}`} className="sr-only">
                    Option {idx + 1}
                  </label>
                  <input
                    id={`quiz-opt-${idx}`}
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...options];
                      next[idx] = e.target.value;
                      setOptions(next);
                    }}
                    placeholder={`Option ${idx + 1}${idx < 2 ? ' (required)' : ' (optional)'}`}
                    className="flex-1 px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                  />
                </div>
              ))}
            </div>

            {qError && <p role="alert" className="text-xs text-[var(--status-error-ink)]">{qError}</p>}

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add question</span>
            </button>
          </form>

          {activeQuiz.questions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
              <p className="text-sm font-medium text-[var(--ink-primary)]">No questions in this quiz yet</p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">Add questions above, then switch to Take Quiz.</p>
            </div>
          ) : (
            <ol className="space-y-3">
              {activeQuiz.questions.map((q, idx) => (
                <li key={q.id} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
                  {editingQuestionId === q.id ? (
                    <div className="space-y-3">
                      <div>
                        <label htmlFor={`edit-q-prompt-${q.id}`} className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                          Edit question {idx + 1}
                        </label>
                        <input
                          id={`edit-q-prompt-${q.id}`}
                          type="text"
                          value={editPrompt}
                          onChange={(e) => setEditPrompt(e.target.value)}
                          className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
                        />
                      </div>
                      <div className="space-y-2">
                        {editOptions.map((opt, oi) => (
                          <div key={oi} className="flex items-center gap-3">
                            <input
                              type="radio"
                              name={`edit-correct-${q.id}`}
                              checked={editCorrectIndex === oi}
                              onChange={() => setEditCorrectIndex(oi)}
                              aria-label={`Mark edited option ${oi + 1} as correct`}
                              className="w-4 h-4 accent-[var(--accent-primary)]"
                            />
                            <label htmlFor={`edit-opt-${q.id}-${oi}`} className="sr-only">
                              Option {oi + 1}
                            </label>
                            <input
                              id={`edit-opt-${q.id}-${oi}`}
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const next = [...editOptions];
                                next[oi] = e.target.value;
                                setEditOptions(next);
                              }}
                              placeholder={`Option ${oi + 1}${oi < 2 ? ' (required)' : ' (optional)'}`}
                              className="flex-1 px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                            />
                          </div>
                        ))}
                      </div>
                      {editQError && <p role="alert" className="text-xs text-[var(--status-error-ink)]">{editQError}</p>}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveEditedQuestion(q.id)}
                          className="px-3.5 py-1.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-xs font-semibold hover:bg-[var(--accent-primary-hover)]"
                        >
                          Save question
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingQuestionId(null);
                            setEditQError(null);
                          }}
                          className="px-3.5 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-xs text-[var(--ink-primary)]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-[var(--ink-primary)]">
                          {idx + 1}. {q.prompt}
                        </p>
                        <ul className="mt-2 space-y-1 text-xs text-[var(--ink-muted)]">
                          {q.options.map((o, oi) => (
                            <li key={oi} className={oi === q.correctIndex ? 'text-[var(--status-success-ink)] font-medium' : ''}>
                              {String.fromCharCode(65 + oi)}. {o} {oi === q.correctIndex ? '(Correct)' : ''}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditQuestion(q)}
                          aria-label={`Edit question ${idx + 1}`}
                          className="p-1.5 rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          aria-label={`Delete question ${idx + 1}`}
                          className="p-1.5 rounded-md text-[var(--ink-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-ink)]"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      ) : (
        /* Take Quiz Mode */
        <div className="space-y-6">
          {activeQuiz.questions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
              <p className="text-sm font-medium text-[var(--ink-primary)]">Add at least one question before taking this quiz</p>
              <button
                type="button"
                onClick={() => setMode('edit')}
                className="mt-3 px-4 py-2 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-xs font-semibold hover:bg-[var(--accent-primary-hover)]"
              >
                Go to Edit Quiz
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitQuiz} className="space-y-4">
              {submission && (
                <div
                  role="status"
                  className="rounded-lg border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      Score: {submission.correctCount} / {submission.totalQuestions} ({submission.percentage}%)
                    </p>
                    <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                      Answered {submission.answeredCount} of {submission.totalQuestions} questions
                      {submission.unansweredCount > 0 ? ` (${submission.unansweredCount} unanswered counted as incorrect)` : ''}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRetake}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Retake quiz</span>
                  </button>
                </div>
              )}

              {activeQuiz.questions.map((q, idx) => {
                const review = submission?.breakdown[idx];
                return (
                  <fieldset
                    key={q.id}
                    className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-3"
                  >
                    <legend className="text-sm font-semibold text-[var(--ink-primary)]">
                      {idx + 1}. {q.prompt}
                    </legend>
                    <div className="space-y-2">
                      {q.options.map((opt, oi) => {
                        const isSelected = selections[q.id] === oi;
                        const isCorrectOpt = oi === q.correctIndex;
                        let optStyle = 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-primary)]';
                        if (submission) {
                          if (isCorrectOpt) {
                            optStyle = 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--ink-primary)]';
                          } else if (isSelected && !isCorrectOpt) {
                            optStyle = 'border-[var(--status-error-border)] bg-[var(--status-error-bg)] text-[var(--ink-primary)]';
                          }
                        } else if (isSelected) {
                          optStyle = 'border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 text-[var(--ink-primary)]';
                        }

                        return (
                          <label
                            key={oi}
                            className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-md border text-sm cursor-pointer transition-colors ${optStyle}`}
                          >
                            <span className="flex items-center gap-2.5">
                              <input
                                type="radio"
                                name={`take-${q.id}`}
                                disabled={Boolean(submission)}
                                checked={isSelected}
                                onChange={() => setSelections((prev) => ({ ...prev, [q.id]: oi }))}
                                className="w-4 h-4 accent-[var(--accent-primary)]"
                              />
                              <span>{opt}</span>
                            </span>
                            {submission && isCorrectOpt && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-success-ink)]">
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Correct
                              </span>
                            )}
                            {submission && isSelected && !isCorrectOpt && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-error-ink)]">
                                <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                Your choice
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                    {review && review.selectedIndex === null && (
                      <p className="text-xs text-[var(--status-warn-ink)]">
                        Unanswered — correct answer: {q.options[q.correctIndex]}
                      </p>
                    )}
                  </fieldset>
                );
              })}

              {!submission && (
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
                >
                  Submit quiz
                </button>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
